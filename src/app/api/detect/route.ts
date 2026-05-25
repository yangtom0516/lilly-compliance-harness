import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { runRule } from "@/lib/rule-runner";
import type { DetectionFinding } from "@/types/detection";

const DetectSchema = z.object({
  inputText: z.string().min(1, "输入文本不能为空"),
  pptOcr: z.string().optional(),
  pptImages: z.array(z.string()).optional(),
  ruleCodes: z.array(z.string()).min(1, "至少选择一条规则"),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = DetectSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { inputText, pptOcr, pptImages, ruleCodes } = parsed.data;
  const cookieHeader = request.headers.get("cookie") || undefined;

  try {
    const allFindings: DetectionFinding[] = [];

    for (const code of ruleCodes) {
      const findings = await runRule(code, inputText, pptOcr, pptImages, cookieHeader);
      allFindings.push(...findings);
    }

    const run = await prisma.detectionRun.create({
      data: {
        inputText,
        pptOcr: pptOcr ?? null,
        ruleCodes: JSON.stringify(ruleCodes),
        results: {
          create: allFindings.map((f) => ({
            original: f.original,
            riskType: f.riskType,
            operation: f.operation,
            suggestion: f.suggestion,
            explanation: f.explanation,
            rule: { connect: { code: ruleCodes[0] } },
          })),
        },
      },
    });

    return NextResponse.json({
      runId: run.id,
      findings: allFindings,
      modelUsed: "doubao",
    });
  } catch (error) {
    console.error("Detection error:", error);
    const message =
      error instanceof Error ? error.message : "Detection failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
