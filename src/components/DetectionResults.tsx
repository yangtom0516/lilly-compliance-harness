"use client";

import { useState } from "react";
import type { DetectionFinding } from "@/types/detection";

interface DetectionResultsProps {
  findings: DetectionFinding[];
  loading: boolean;
  hasRun: boolean;
}

const operationLabels: Record<string, string> = {
  replace: "替换",
  delete_sentence: "删句",
  delete_fragment: "删片段",
  flag: "标记",
  insert: "插入",
};

const riskDotColors: Record<string, string> = {
  brand: "bg-signal-blue",
  general: "bg-cinder",
  medical: "bg-ember",
};

const riskLabels: Record<string, string> = {
  brand: "品牌",
  medical: "医学",
  general: "通用",
};

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  function handleCopy() {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button
      onClick={handleCopy}
      className="text-xs px-2.5 py-1 rounded-full border border-chalk text-gravel hover:text-obsidian hover:border-obsidian/30 transition-colors"
    >
      {copied ? "已复制" : "复制"}
    </button>
  );
}

export function DetectionResults({
  findings,
  loading,
  hasRun,
}: DetectionResultsProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-5 h-5 border-2 border-obsidian/20 border-t-obsidian rounded-full animate-spin" />
        <span className="ml-3 text-sm text-gravel">检测中...</span>
      </div>
    );
  }

  if (hasRun && findings.length === 0) {
    return (
      <div className="flex items-center gap-3 px-5 py-4 bg-white rounded-2xl shadow-[var(--shadow-card)]">
        <div className="w-2 h-2 rounded-full bg-green-500" />
        <span className="text-sm text-obsidian">未检测到合规风险</span>
      </div>
    );
  }

  if (!hasRun) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-3">
        <h2 className="font-[var(--font-display)] text-[32px] leading-[1.17] tracking-[-0.64px] font-light text-obsidian">
          检测结果
        </h2>
        <span className="text-sm text-gravel">{findings.length} 项发现</span>
      </div>

      <div className="space-y-3">
        {findings.map((finding, idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl p-5 shadow-[var(--shadow-card)] space-y-3"
          >
            {/* Header row */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs text-slate tabular-nums">
                #{idx + 1}
              </span>
              <span className="text-xs font-mono text-gravel bg-powder px-2 py-0.5 rounded-full">
                {finding.ruleCode}
              </span>
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-1.5 h-1.5 rounded-full ${riskDotColors[finding.riskType] || "bg-fog"}`}
                />
                <span className="text-xs text-gravel">
                  {riskLabels[finding.riskType] || finding.riskType}
                </span>
              </div>
              <span className="text-xs text-obsidian bg-powder px-2.5 py-0.5 rounded-full">
                {operationLabels[finding.operation] || finding.operation}
              </span>
            </div>

            {/* Original text */}
            <div className="flex items-start gap-2">
              <span className="text-xs text-slate mt-0.5 flex-shrink-0">
                原文
              </span>
              <span className="text-sm text-obsidian border-b border-ember/30 pb-0.5">
                {finding.original}
              </span>
            </div>

            {/* Suggestion */}
            {finding.suggestion && (
              <div className="flex items-start gap-2">
                <span className="text-xs text-slate mt-0.5 flex-shrink-0">
                  建议
                </span>
                <span className="text-sm text-obsidian border-b border-signal-blue/30 pb-0.5 flex-1">
                  {finding.suggestion}
                </span>
                <CopyButton text={finding.suggestion} />
              </div>
            )}

            {/* Explanation */}
            <p className="text-sm text-gravel leading-relaxed">
              {finding.explanation}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
