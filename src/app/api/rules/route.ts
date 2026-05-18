import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const rules = await prisma.rule.findMany({
    select: {
      id: true,
      code: true,
      name: true,
      type: true,
      operation: true,
    },
    orderBy: { code: "asc" },
  });

  return NextResponse.json(rules);
}
