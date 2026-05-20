"use client";

import { useState } from "react";
import { WordBankViewer } from "./WordBankViewer";
import { PromptEditor } from "./PromptEditor";

interface Rule {
  id: string;
  code: string;
  name: string;
  type: string;
  operation: string;
  promptTemplate: string;
  wordBankPath: string | null;
}

interface RuleManagerProps {
  rules: Rule[];
}

const typeLabels: Record<string, string> = {
  brand: "品牌",
  general: "通用",
  medical: "医学",
};

const typeDotColors: Record<string, string> = {
  brand: "bg-signal-blue",
  general: "bg-cinder",
  medical: "bg-ember",
};

export function RuleManager({ rules }: RuleManagerProps) {
  const [selectedRule, setSelectedRule] = useState<Rule | null>(null);
  const [activeTab, setActiveTab] = useState<"prompt" | "wordbank">("prompt");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left: Rule list */}
      <div className="space-y-2">
        {rules.map((rule) => {
          const isSelected = selectedRule?.id === rule.id;
          return (
            <button
              key={rule.id}
              onClick={() => setSelectedRule(rule)}
              className={`w-full text-left px-4 py-3 rounded-xl transition-colors ${
                isSelected
                  ? "bg-obsidian text-eggshell"
                  : "bg-white shadow-[var(--shadow-card)] hover:bg-powder/50"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-2 h-2 rounded-full ${isSelected ? "bg-eggshell" : typeDotColors[rule.type] || "bg-fog"}`}
                />
                <span className={`text-xs font-mono ${isSelected ? "text-eggshell/70" : "text-gravel"}`}>
                  {rule.code}
                </span>
                <span className={`text-sm ${isSelected ? "text-eggshell" : "text-obsidian"}`}>
                  {rule.name}
                </span>
              </div>
              <div className={`mt-1 ml-[18px] text-xs ${isSelected ? "text-eggshell/50" : "text-slate"}`}>
                {typeLabels[rule.type]} · {rule.operation}
                {rule.wordBankPath && " · 有词库"}
              </div>
            </button>
          );
        })}
      </div>

      {/* Right: Detail panel */}
      <div className="lg:col-span-2">
        {!selectedRule ? (
          <div className="bg-white rounded-2xl shadow-[var(--shadow-card)] p-12 text-center text-gravel">
            点击左侧规则查看详情
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-[var(--shadow-card)] overflow-hidden">
            {/* Tab header */}
            <div className="flex items-center border-b border-chalk">
              <button
                onClick={() => setActiveTab("prompt")}
                className={`px-6 py-3 text-sm transition-colors ${
                  activeTab === "prompt"
                    ? "text-obsidian border-b-2 border-obsidian font-medium"
                    : "text-gravel hover:text-obsidian"
                }`}
              >
                提示词模板
              </button>
              <button
                onClick={() => setActiveTab("wordbank")}
                disabled={!selectedRule.wordBankPath}
                className={`px-6 py-3 text-sm transition-colors ${
                  activeTab === "wordbank"
                    ? "text-obsidian border-b-2 border-obsidian font-medium"
                    : "text-gravel hover:text-obsidian"
                } ${!selectedRule.wordBankPath ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                词库
                {!selectedRule.wordBankPath && (
                  <span className="ml-1 text-xs">(无)</span>
                )}
              </button>
              <div className="flex-1" />
              <span className="px-6 text-xs text-slate">
                {selectedRule.code} · {selectedRule.name}
              </span>
            </div>

            {/* Tab content */}
            <div className="p-6">
              {activeTab === "prompt" ? (
                <PromptEditor rule={selectedRule} />
              ) : (
                <WordBankViewer ruleCode={selectedRule.code} />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
