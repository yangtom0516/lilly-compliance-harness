import OpenAI from "openai";

const isOnPlatform = !!process.env.TEZIGN_PLATFORM || !!process.env.APP_URL;

const appUrl = process.env.APP_URL || "https://medical-compliance.tezign.net";
const apiKey = isOnPlatform
  ? "sk-placeholder"
  : process.env.VOLCENGINE_API_KEY || "sk-placeholder";
const baseURL = isOnPlatform
  ? `${appUrl}/api/llm/proxy`
  : process.env.VOLCENGINE_BASE_URL || "https://ark.cn-beijing.volces.com/api/v3";
const modelId = isOnPlatform
  ? (process.env.LLM_MODEL || "doubao-seed-2-0-pro")
  : process.env.VOLCENGINE_MODEL_ID || "ep-20240101000000-placeholder";

console.log("[LLM Config]", {
  isOnPlatform,
  baseURL,
  modelId,
  apiKey: apiKey.slice(0, 8) + "...",
});

export interface LLMResponse {
  content: string;
  model: string;
}

type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export async function callLLM(
  prompt: string,
  images?: string[],
  cookieHeader?: string
): Promise<LLMResponse> {
  console.log("[LLM] Calling model:", modelId, "isOnPlatform:", isOnPlatform);
  console.log("[LLM] Prompt length:", prompt.length, "chars");
  if (images?.length) console.log("[LLM] Images:", images.length);
  const startTime = Date.now();

  if (isOnPlatform && cookieHeader) {
    return callLLMViaProxy(prompt, images, cookieHeader, startTime);
  }

  const client = new OpenAI({ apiKey, baseURL });

  let messages: OpenAI.ChatCompletionMessageParam[];

  if (images && images.length > 0) {
    const content: ContentPart[] = [
      { type: "text", text: prompt },
      ...images.map((img) => ({
        type: "image_url" as const,
        image_url: { url: img },
      })),
    ];
    messages = [{ role: "user", content }];
  } else {
    messages = [{ role: "user", content: prompt }];
  }

  try {
    const response = await client.chat.completions.create(
      { model: modelId, messages, temperature: 0.1 },
      { timeout: 120000 }
    );

    const elapsed = Date.now() - startTime;
    console.log("[LLM] Response received in", elapsed, "ms");

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("LLM returned empty response");

    console.log("[LLM] Output length:", content.length, "chars");
    return { content, model: response.model ?? modelId };
  } catch (error) {
    const elapsed = Date.now() - startTime;
    console.error("[LLM] Error after", elapsed, "ms:", error);
    throw error;
  }
}

async function callLLMViaProxy(
  prompt: string,
  images: string[] | undefined,
  cookieHeader: string,
  startTime: number
): Promise<LLMResponse> {
  type MsgContent = string | ContentPart[];
  let content: MsgContent = prompt;

  if (images && images.length > 0) {
    content = [
      { type: "text", text: prompt },
      ...images.map((img) => ({
        type: "image_url" as const,
        image_url: { url: img },
      })),
    ];
  }

  const body = {
    model: modelId,
    messages: [{ role: "user", content }],
    temperature: 0.1,
  };

  const url = `${baseURL}/chat/completions`;
  console.log("[LLM Proxy] POST", url);

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120000),
  });

  if (!response.ok) {
    const errText = await response.text();
    const elapsed = Date.now() - startTime;
    console.error("[LLM Proxy] Error after", elapsed, "ms:", response.status, errText);
    throw new Error(`${response.status} ${errText}`);
  }

  const data = await response.json();
  const elapsed = Date.now() - startTime;
  console.log("[LLM Proxy] Response received in", elapsed, "ms");

  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("LLM returned empty response");

  console.log("[LLM Proxy] Output length:", text.length, "chars");
  return { content: text, model: data.model ?? modelId };
}
