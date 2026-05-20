"use client";

import { useState } from "react";

interface DetectionResult {
  id: string;
  original: string;
  riskType: string;
  operation: string;
  suggestion: string | null;
  explanation: string;
}

interface DetectionRun {
  id: string;
  inputText: string;
  pptOcr: string | null;
  ruleCodes: string;
  modelUsed: string;
  createdAt: string;
  results: DetectionResult[];
}

interface HistoryListProps {
  runs: DetectionRun[];
}

const operationLabels: Record<string, string> = {
  replace: "替换",
  delete_sentence: "删句",
  delete_fragment: "删片段",
  flag: "标记",
  insert: "插入",
};

export function HistoryList({ runs }: HistoryListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (runs.length === 0) {
    return (
      <div className="text-center py-16 text-gravel">
        暂无检测记录
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {runs.map((run) => {
        const expanded = expandedId === run.id;
        const date = new Date(run.createdAt);
        const timeStr = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
        const preview = run.inputText.slice(0, 60) + (run.inputText.length > 60 ? "..." : "");
        let ruleCodes: string[] = [];
        try { ruleCodes = JSON.parse(run.ruleCodes); } catch { /* empty */ }

        return (
          <div key={run.id} className="bg-white rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
            <button
              onClick={() => setExpandedId(expanded ? null : run.id)}
              className="w-full px-5 py-4 flex items-center gap-4 hover:bg-powder/30 transition-colors text-left"
            >
              <span className="text-xs text-slate tabular-nums w-16 flex-shrink-0">
                {timeStr}
              </span>
              <span className="text-sm text-obsidian flex-1 truncate">
                {preview}
              </span>
              <div className="flex items-center gap-2 flex-shrink-0">
                {ruleCodes.map((code) => (
                  <span key={code} className="text-xs font-mono bg-powder text-gravel px-2 py-0.5 rounded-full">
                    {code}
                  </span>
                ))}
                <span className="text-xs text-slate">
                  {run.results.length} 项
                </span>
              </div>
              <svg
                className={`w-4 h-4 text-gravel transition-transform flex-shrink-0 ${expanded ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {expanded && (
              <div className="border-t border-chalk px-5 py-4 space-y-4">
                <div className="text-sm text-gravel bg-powder rounded-xl p-4 whitespace-pre-wrap">
                  {run.inputText}
                </div>

                {run.results.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-gravel">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    未检测到风险
                  </div>
                ) : (
                  <div className="space-y-2">
                    {run.results.map((r) => (
                      <div key={r.id} className="flex items-start gap-3 p-3 rounded-xl bg-powder/50">
                        <span className="text-xs bg-white text-gravel px-2 py-0.5 rounded-full flex-shrink-0">
                          {operationLabels[r.operation] || r.operation}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm text-obsidian">
                            <span className="border-b border-ember/30">{r.original}</span>
                            {r.suggestion && (
                              <>
                                <span className="text-gravel mx-2">→</span>
                                <span className="border-b border-signal-blue/30">{r.suggestion}</span>
                              </>
                            )}
                          </div>
                          <p className="text-xs text-gravel mt-1">{r.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
