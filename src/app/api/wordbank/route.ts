import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ruleCode = searchParams.get("ruleCode");

  if (!ruleCode) {
    return NextResponse.json({ error: "ruleCode is required" }, { status: 400 });
  }

  const rule = await prisma.rule.findUnique({ where: { code: ruleCode } });
  if (!rule) {
    return NextResponse.json({ error: "Rule not found" }, { status: 404 });
  }

  if (!rule.wordBankPath) {
    return NextResponse.json({ entries: [], message: "该规则无关联词库" });
  }

  try {
    const fullPath = path.resolve(process.cwd(), rule.wordBankPath);
    console.log("[WordBank] Reading:", fullPath);
    const content = await readFile(fullPath, "utf-8");
    const entries = JSON.parse(content);
    return NextResponse.json({ entries, path: rule.wordBankPath });
  } catch (err) {
    console.error("[WordBank] Error:", err);
    return NextResponse.json({ error: "Failed to read word bank" }, { status: 500 });
  }
}
