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
      setTimeout(
        () =>
          resultsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          }),
        50
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-10">
      {/* Header with title + action button */}
      <header className="flex items-end justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-[48px] leading-[1.08] tracking-[-0.96px] font-light text-obsidian">
            合规检测工作台
          </h1>
          <p className="mt-3 text-base text-gravel leading-relaxed">
            输入文本，选择规则，执行检测，查看结构化结果
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gravel">
            已选 {selectedRules.length} 条规则
          </span>
          <button
            onClick={handleDetect}
            disabled={
              loading || !inputText.trim() || selectedRules.length === 0
            }
            className="px-7 py-2.5 bg-obsidian text-eggshell rounded-full text-sm font-medium shadow-[var(--shadow-button)] hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            {loading ? "检测中..." : "开始检测"}
          </button>
        </div>
      </header>

      {/* Rule selector — full width, on top */}
      <div className="bg-white rounded-2xl p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-sm font-medium text-obsidian mb-4">检测规则</h2>
        <RuleSelector
          rules={rules}
          selected={selectedRules}
          onChange={setSelectedRules}
        />
      </div>

      {/* Text inputs — side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Primary text input */}
        <div className="bg-white rounded-2xl p-6 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-obsidian">
              待检测文本
            </label>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate tabular-nums">
                {inputText.length} 字
              </span>
              {inputText.length > 0 && (
                <button
                  onClick={() => setInputText("")}
                  className="text-xs text-slate hover:text-obsidian transition-colors"
                >
                  清空
                </button>
              )}
            </div>
          </div>
          <textarea
            className="w-full h-52 px-4 py-3 bg-transparent border-b border-obsidian/20 focus:border-obsidian resize-y text-[15px] text-obsidian placeholder:text-slate outline-none transition-colors"
            placeholder="粘贴 ASR 转写文本..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          />
        </div>

        {/* PPT OCR input */}
        <div className="bg-white rounded-2xl p-6 shadow-[var(--shadow-card)]">
          <label className="text-sm font-medium text-obsidian mb-3 block">
            PPT OCR 文本
            <span className="ml-2 text-xs text-slate font-normal">可选</span>
          </label>
          <textarea
            className="w-full h-52 px-4 py-3 bg-transparent border-b border-obsidian/20 focus:border-obsidian resize-y text-[15px] text-obsidian placeholder:text-slate outline-none transition-colors"
            placeholder="对应 PPT 页面的 OCR 文本，部分规则需要..."
            value={pptOcr}
            onChange={(e) => setPptOcr(e.target.value)}
          />
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-3 px-5 py-4 bg-white border border-ember/20 rounded-2xl">
          <div className="w-2 h-2 rounded-full bg-ember flex-shrink-0" />
          <span className="text-sm text-obsidian">{error}</span>
        </div>
      )}

      {/* Results */}
      <div ref={resultsRef}>
        <DetectionResults
          findings={findings}
          loading={loading}
          hasRun={hasRun}
        />
      </div>
    </div>
  );
}
