import { prisma } from "@/lib/db";
import { HistoryList } from "@/components/HistoryList";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const rawRuns = await prisma.detectionRun.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { results: true },
  });

  const runs = rawRuns.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-eggshell">
      <nav className="sticky top-0 z-50 bg-eggshell/80 backdrop-blur-sm border-b border-chalk">
        <div className="max-w-[1200px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-3 hover:opacity-70 transition-opacity">
              <div className="w-6 h-6 rounded-full bg-obsidian" />
              <span className="font-[var(--font-display)] text-lg tracking-tight font-light">
                Compliance Harness
              </span>
            </a>
          </div>
          <div className="flex items-center gap-6">
            <a href="/" className="text-sm text-gravel hover:text-obsidian transition-colors">工作台</a>
            <a href="/history" className="text-sm text-obsidian font-medium">检测历史</a>
            <a href="/rules/prompt" className="text-sm text-gravel hover:text-obsidian transition-colors">规则管理</a>
          </div>
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto px-6 py-12">
        <header className="mb-10">
          <h1 className="font-[var(--font-display)] text-[48px] leading-[1.08] tracking-[-0.96px] font-light text-obsidian">
            检测历史
          </h1>
          <p className="mt-3 text-base text-gravel">
            共 {runs.length} 条检测记录
          </p>
        </header>

        <HistoryList runs={runs} />
      </main>
    </div>
  );
}
