"use client";

import { useEffect, useState } from "react";

interface MappingEntry {
  bad: string;
  good: string;
  category: string;
  errorType: string;
  note: string;
}

interface RuleEntry {
  id: number;
  title: string;
  description: string;
  goodExample: string;
  badExample: string;
}

type BankData = MappingEntry[] | RuleEntry[];

interface WordBankViewerProps {
  ruleCode: string;
}

function isMappingFormat(data: unknown[]): data is MappingEntry[] {
  return data.length > 0 && "bad" in (data[0] as object);
}

export function WordBankViewer({ ruleCode }: WordBankViewerProps) {
  const [data, setData] = useState<BankData>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [expanded, setExpanded] = useState(false);
  const PAGE_SIZE = 5;

  useEffect(() => {
    setLoading(true);
    setSearch("");
    setSelectedCategory("");
    setExpanded(false);
    fetch(`/api/wordbank?ruleCode=${ruleCode}`)
      .then((r) => r.json())
      .then((res) => {
        setData(res.entries || []);
      })
      .finally(() => setLoading(false));
  }, [ruleCode]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-5 h-5 border-2 border-obsidian/20 border-t-obsidian rounded-full animate-spin" />
      </div>
    );
  }

  if (data.length === 0) {
    return <div className="text-center py-12 text-gravel text-sm">暂无词库数据</div>;
  }

  if (isMappingFormat(data)) {
    return <MappingView entries={data} search={search} setSearch={setSearch} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} expanded={expanded} setExpanded={setExpanded} pageSize={PAGE_SIZE} />;
  }

  return <RulesView entries={data as RuleEntry[]} search={search} setSearch={setSearch} expanded={expanded} setExpanded={setExpanded} pageSize={PAGE_SIZE} />;
}

function MappingView({ entries, search, setSearch, selectedCategory, setSelectedCategory, expanded, setExpanded, pageSize }: { entries: MappingEntry[]; search: string; setSearch: (s: string) => void; selectedCategory: string; setSelectedCategory: (s: string) => void; expanded: boolean; setExpanded: (b: boolean) => void; pageSize: number }) {
  const categories = [...new Set(entries.map((e) => e.category).filter(Boolean))];
  const filtered = entries.filter((e) => {
    const matchSearch =
      !search ||
      e.bad.toLowerCase().includes(search.toLowerCase()) ||
      e.good.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !selectedCategory || e.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="搜索词库..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 text-sm border border-chalk rounded-lg outline-none focus:border-obsidian/30 transition-colors"
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 text-sm border border-chalk rounded-lg outline-none"
        >
          <option value="">全部分类 ({entries.length})</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat} ({entries.filter((e) => e.category === cat).length})
            </option>
          ))}
        </select>
      </div>

      {/* Stats + Expand/Collapse */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate">
          显示 {expanded ? filtered.length : Math.min(pageSize, filtered.length)} / {filtered.length} 条
        </p>
        {filtered.length > pageSize && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-gravel hover:text-obsidian transition-colors flex items-center gap-1"
          >
            <svg
              className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
            {expanded ? "收起" : `展开全部 (${filtered.length} 条)`}
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-chalk">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-powder/50 border-b border-chalk">
              <th className="text-left px-4 py-2.5 text-xs font-medium text-gravel">错误写法</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-gravel">正确写法</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-gravel">分类</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-gravel">错误类型</th>
              <th className="text-left px-4 py-2.5 text-xs font-medium text-gravel">说明</th>
            </tr>
          </thead>
          <tbody>
            {filtered.slice(0, expanded ? filtered.length : pageSize).map((entry, idx) => (
              <tr
                key={idx}
                className="border-b border-chalk last:border-0 hover:bg-powder/30 transition-colors"
              >
                <td className="px-4 py-2.5 text-obsidian font-mono">
                  <span className="bg-ember/10 px-1 rounded">{entry.bad}</span>
                </td>
                <td className="px-4 py-2.5 text-obsidian font-mono">
                  <span className="bg-signal-blue/10 px-1 rounded">{entry.good}</span>
                </td>
                <td className="px-4 py-2.5 text-gravel">{entry.category}</td>
                <td className="px-4 py-2.5 text-gravel">{entry.errorType}</td>
                <td className="px-4 py-2.5 text-slate">{entry.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RulesView({ entries, search, setSearch, expanded, setExpanded, pageSize }: { entries: RuleEntry[]; search: string; setSearch: (s: string) => void; expanded: boolean; setExpanded: (b: boolean) => void; pageSize: number }) {
  const filtered = entries.filter((e) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q) ||
      e.goodExample.toLowerCase().includes(q) ||
      e.badExample.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {/* Search */}
      <input
        type="text"
        placeholder="搜索规则..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full px-3 py-2 text-sm border border-chalk rounded-lg outline-none focus:border-obsidian/30 transition-colors"
      />

      {/* Stats + Expand/Collapse */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate">
          显示 {expanded ? filtered.length : Math.min(pageSize, filtered.length)} / {filtered.length} 条规则
        </p>
        {filtered.length > pageSize && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-gravel hover:text-obsidian transition-colors flex items-center gap-1"
          >
            <svg
              className={`w-3.5 h-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
            {expanded ? "收起" : `展开全部 (${filtered.length} 条)`}
          </button>
        )}
      </div>

      {/* Rules cards */}
      <div className="space-y-3">
        {filtered.slice(0, expanded ? filtered.length : pageSize).map((rule) => (
          <div key={rule.id} className="border border-chalk rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono bg-powder text-gravel px-2 py-0.5 rounded-full">
                #{rule.id}
              </span>
              <span className="text-sm font-medium text-obsidian">{rule.title}</span>
            </div>
            <p className="text-sm text-gravel">{rule.description}</p>
            {rule.goodExample && (
              <div className="text-sm">
                <span className="text-green-600">✅</span>{" "}
                <span className="text-gravel">{rule.goodExample}</span>
              </div>
            )}
            {rule.badExample && (
              <div className="text-sm">
                <span className="text-red-500">❌</span>{" "}
                <span className="text-gravel">{rule.badExample}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
