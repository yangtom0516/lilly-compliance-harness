import { prisma } from "@/lib/db";
import { DetectionWorkbench } from "@/components/DetectionWorkbench";

export const dynamic = "force-dynamic";

export default async function Home() {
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

  return (
    <div className="min-h-screen bg-gray-50">
      <DetectionWorkbench rules={rules} />
    </div>
  );
}
