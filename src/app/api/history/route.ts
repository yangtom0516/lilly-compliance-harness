import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const ruleCode = searchParams.get("ruleCode");

  const where = ruleCode
    ? { ruleCodes: { contains: ruleCode } }
    : {};

  const [runs, total] = await Promise.all([
    prisma.detectionRun.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        results: true,
      },
    }),
    prisma.detectionRun.count({ where }),
  ]);

  return NextResponse.json({
    runs,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
