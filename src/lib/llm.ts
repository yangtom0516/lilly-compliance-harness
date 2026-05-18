import OpenAI from "openai";

const apiKey = process.env.VOLCENGINE_API_KEY || "sk-placeholder";
const baseURL =
  process.env.VOLCENGINE_BASE_URL ||
  "https://ark.cn-beijing.volces.com/api/v3";
const modelId =
  process.env.VOLCENGINE_MODEL_ID || "ep-20240101000000-placeholder";

console.log("[LLM Config]", {
  baseURL,
  modelId,
  apiKey: apiKey.slice(0, 8) + "..." + apiKey.slice(-4),
});

const client = new OpenAI({ apiKey, baseURL });

export interface LLMResponse {
  content: string;
  model: string;
}

export async function callLLM(prompt: string): Promise<LLMResponse> {
  console.log("[LLM] Calling model:", modelId);
  console.log("[LLM] Prompt length:", prompt.length, "chars");
  const startTime = Date.now();

  try {
    const response = await client.chat.completions.create(
      {
        model: modelId,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1,
      },
      { timeout: 60000 }
    );

    const elapsed = Date.now() - startTime;
    console.log("[LLM] Response received in", elapsed, "ms");
    console.log("[LLM] Model used:", response.model);

    const content = response.choices[0]?.message?.content;
    if (!content) {
      console.error("[LLM] Empty response from model");
      throw new Error("LLM returned empty response");
    }

    console.log("[LLM] Output length:", content.length, "chars");
    console.log("[LLM] Output preview:", content.slice(0, 200));

    return {
      content,
      model: response.model ?? modelId,
    };
  } catch (error) {
    const elapsed = Date.now() - startTime;
    console.error("[LLM] Error after", elapsed, "ms:", error);
    throw error;
  }
}
