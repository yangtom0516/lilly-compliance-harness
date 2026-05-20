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
    <div className="min-h-screen bg-eggshell">
      <nav className="sticky top-0 z-50 bg-eggshell/80 backdrop-blur-sm border-b border-chalk">
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-obsidian" />
            <span className="font-[var(--font-display)] text-lg tracking-tight font-light">
              Compliance Harness
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span className="text-sm text-obsidian font-medium">工作台</span>
            <a href="/history" className="text-sm text-gravel hover:text-obsidian transition-colors">检测历史</a>
            <a href="/rules/prompt" className="text-sm text-gravel hover:text-obsidian transition-colors">规则管理</a>
          </div>
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto px-6 py-12">
        <DetectionWorkbench rules={rules} />
      </main>
    </div>
  );
}
