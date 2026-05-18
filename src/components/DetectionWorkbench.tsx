"use client";

import { useRef, useState } from "react";
import { RuleSelector } from "./RuleSelector";
import { DetectionResults } from "./DetectionResults";
import type { DetectionFinding } from "@/types/detection";

interface Rule {
  id: string;
  code: string;
  name: string;
  type: string;
  operation: string;
}

interface DetectionWorkbenchProps {
  rules: Rule[];
}

export function DetectionWorkbench({ rules }: DetectionWorkbenchProps) {
  const [inputText, setInputText] = useState("");
  const [pptOcr, setPptOcr] = useState("");
  const [selectedRules, setSelectedRules] = useState<string[]>(["B-R01"]);
  const [findings, setFindings] = useState<DetectionFinding[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  async function handleDetect() {
    if (!inputText.trim()) return;
    if (selectedRules.length === 0) return;

    setLoading(true);
    setError(null);
    setFindings([]);

    try {
      const res = await fetch("/api/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          inputText: inputText.trim(),
          pptOcr: pptOcr.trim() || undefined,
          ruleCodes: selectedRules,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "检测失败");
        return;
      }

      setFindings(data.findings);
      setHasRun(true);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch (e) {
      setError(e instanceof Error ? e.message : "网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          合规检测工作台
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          输入文本 → 选择规则 → 执行检测 → 查看结构化结果
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：输入区 */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">
                待检测文本 <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">{inputText.length} 字</span>
                {inputText.length > 0 && (
                  <button
                    onClick={() => setInputText("")}
                    className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    清空
                  </button>
                )}
              </div>
            </div>
            <textarea
              className="w-full h-40 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-y text-gray-900 placeholder:text-gray-500"
              placeholder="粘贴 ASR 转写文本..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              PPT OCR 文本（可选）
            </label>
            <textarea
              className="w-full h-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-y text-gray-900 placeholder:text-gray-500"
              placeholder="对应 PPT 页面的 OCR 文本，部分规则需要..."
              value={pptOcr}
              onChange={(e) => setPptOcr(e.target.value)}
            />
          </div>
        </div>

        {/* 右侧：规则选择 */}
        <div className="border rounded-lg p-4 bg-gray-50 h-fit">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">
            选择检测规则
          </h2>
          <RuleSelector
            rules={rules}
            selected={selectedRules}
            onChange={setSelectedRules}
          />
        </div>
      </div>

      {/* 错误提示 banner */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-300 rounded-lg text-red-700">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* 操作栏 */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleDetect}
          disabled={loading || !inputText.trim() || selectedRules.length === 0}
          className="px-6 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "检测中..." : "开始检测"}
        </button>
        <span className="text-sm text-gray-500">
          已选 {selectedRules.length} 条规则
        </span>
      </div>

      {/* 结果展示 */}
      <div ref={resultsRef}>
        <DetectionResults findings={findings} loading={loading} hasRun={hasRun} />
      </div>
    </div>
  );
}
