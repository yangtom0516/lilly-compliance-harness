import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "./db";
import { callLLM } from "./llm";
import type { DetectionFinding } from "@/types/detection";

async function loadWordBank(bankPath: string): Promise<string> {
  const fullPath = path.join(process.cwd(), bankPath);
  return readFile(fullPath, "utf-8");
}

function fillTemplate(
  template: string,
  vars: Record<string, string>
): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result;
}

export async function runRule(
  ruleCode: string,
  inputText: string,
  pptOcr?: string,
  images?: string[],
  cookieHeader?: string
): Promise<DetectionFinding[]> {
  const rule = await prisma.rule.findUnique({ where: { code: ruleCode } });
  if (!rule) throw new Error(`Rule ${ruleCode} not found`);
  if (!rule.promptTemplate) throw new Error(`Rule ${ruleCode} has no prompt template`);

  const vars: Record<string, string> = { input_text: inputText };
  if (pptOcr) vars.ppt_ocr = pptOcr;

  if (rule.wordBankPath) {
    vars.word_bank = await loadWordBank(rule.wordBankPath);
  }

  const prompt = fillTemplate(rule.promptTemplate, vars);
  const llmResponse = await callLLM(prompt, images, cookieHeader);

  try {
    const parsed = JSON.parse(llmResponse.content);
    const findings: DetectionFinding[] = Array.isArray(parsed) ? parsed : parsed.findings ?? [];
    return findings.map((f) => ({
      ...f,
      ruleCode: `${rule.code} ${rule.name}`,
      riskType: rule.type as DetectionFinding["riskType"],
    }));
  } catch {
    console.error("Failed to parse LLM output:", llmResponse.content);
    return [];
  }
}
