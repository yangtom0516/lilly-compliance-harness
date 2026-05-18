"use client";

import { useState } from "react";
import type { DetectionFinding } from "@/types/detection";

interface DetectionResultsProps {
  findings: DetectionFinding[];
  loading: boolean;
  hasRun: boolean;
}

const operationLabels: Record<string, string> = {
  replace: "改",
  delete_sentence: "删整句",
  delete_fragment: "删片段",
  flag: "标记",
  insert: "插",
};

const riskColors: Record<string, string> = {
  brand: "border-l-blue-500",
  general: "border-l-green-500",
  medical: "border-l-purple-500",
};

const riskBadgeColors: Record<string, string> = {
  brand: "bg-blue-100 text-blue-800",
  general: "bg-green-100 text-green-800",
  medical: "bg-purple-100 text-purple-800",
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
      className="ml-2 text-xs px-2 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
    >
      {copied ? "已复制" : "复制"}
    </button>
  );
}

export function DetectionResults({ findings, loading, hasRun }: DetectionResultsProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600" />
        <span className="ml-3 text-gray-600">检测中...</span>
      </div>
    );
  }

  if (hasRun && findings.length === 0) {
    return (
      <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
        <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="text-sm font-medium">未检测到合规风险</span>
      </div>
    );
  }

  if (!hasRun) {
    return null;
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold">
        检测结果
        <span className="ml-2 text-sm font-normal text-gray-500">
          共 {findings.length} 项
        </span>
      </h2>
      {findings.map((finding, idx) => (
        <div
          key={idx}
          className={`border-l-4 ${riskColors[finding.riskType] || "border-l-gray-400"} bg-white rounded-lg shadow-sm p-4`}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono text-gray-400">#{idx + 1}</span>
            <span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded">
              {finding.ruleCode}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded ${riskBadgeColors[finding.riskType] || "bg-gray-100 text-gray-700"}`}
            >
              {riskLabels[finding.riskType] || finding.riskType}
            </span>
            <span className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded">
              {operationLabels[finding.operation] || finding.operation}
            </span>
          </div>
          <div className="mb-2">
            <span className="text-sm text-gray-500">原文：</span>
            <span className="text-sm bg-red-50 px-1 rounded">
              {finding.original}
            </span>
          </div>
          {finding.suggestion && (
            <div className="mb-2 flex items-start gap-1">
              <span className="text-sm text-gray-500 flex-shrink-0">建议：</span>
              <span className="text-sm bg-green-50 px-1 rounded">
                {finding.suggestion}
              </span>
              <CopyButton text={finding.suggestion} />
            </div>
          )}
          <div className="text-sm text-gray-600">{finding.explanation}</div>
        </div>
      ))}
    </div>
  );
}
