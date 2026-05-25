"use client";

import { useState } from "react";

interface Rule {
  id: string;
  code: string;
  name: string;
  type: string;
  operation: string;
}

interface RuleSelectorProps {
  rules: Rule[];
  selected: string[];
  onChange: (codes: string[]) => void;
}

const typeLabels: Record<string, string> = {
  brand: "品牌规则",
  general: "通用规则",
  medical: "医学规则",
};

const typeDotColors: Record<string, string> = {
  brand: "bg-signal-blue",
  general: "bg-cinder",
  medical: "bg-ember",
};

export function RuleSelector({ rules, selected, onChange }: RuleSelectorProps) {
  const grouped = rules.reduce(
    (acc, rule) => {
      if (!acc[rule.type]) acc[rule.type] = [];
      acc[rule.type].push(rule);
      return acc;
    },
    {} as Record<string, Rule[]>
  );

  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {}
  );

  const isEnabled = (code: string) => code === "B-R01" || code === "B-R03a";

  function toggleGroup(type: string) {
    setExpandedGroups((prev) => ({ ...prev, [type]: !prev[type] }));
  }

  function selectRule(code: string) {
    onChange([code]);
  }

  return (
    <div className="space-y-2">
      {/* Selection info */}
      <div className="flex items-center justify-between pb-3 mb-2 border-b border-chalk">
        <span className="text-xs text-slate">
          已选：{selected.length > 0 ? selected[0] : "无"}
        </span>
        {selected.length > 0 && (
          <button
            onClick={() => onChange([])}
            className="text-xs text-obsidian hover:opacity-60 transition-opacity"
          >
            清空
          </button>
        )}
      </div>

      {/* Collapsible groups */}
      {Object.entries(grouped).map(([type, typeRules]) => {
        const expanded = expandedGroups[type] ?? false;
        const selectedInGroup = typeRules.filter((r) =>
          selected.includes(r.code)
        ).length;

        return (
          <div
            key={type}
            className="border border-chalk rounded-xl overflow-hidden"
          >
            {/* Group header — clickable to expand/collapse */}
            <button
              onClick={() => toggleGroup(type)}
              className="w-full flex items-center justify-between px-4 py-3 hover:bg-powder/50 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-2 h-2 rounded-full ${typeDotColors[type] || "bg-fog"}`}
                />
                <span className="text-sm font-medium text-obsidian">
                  {typeLabels[type] || type}
                </span>
                <span className="text-xs text-slate">
                  {selectedInGroup > 0 && `${selectedInGroup} 已选`}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-fog">
                  {typeRules.length} 条
                </span>
                <svg
                  className={`w-4 h-4 text-gravel transition-transform ${expanded ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </button>

            {/* Expanded content */}
            {expanded && (
              <div className="border-t border-chalk px-4 py-3 space-y-1">
                {typeRules.map((rule) => {
                  const enabled = isEnabled(rule.code);
                  const checked = selected.includes(rule.code);
                  return (
                    <label
                      key={rule.code}
                      onClick={() => enabled && selectRule(rule.code)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                        checked ? "bg-powder" : "hover:bg-powder/50"
                      } ${!enabled ? "opacity-40 cursor-not-allowed" : ""}`}
                    >
                      <input
                        type="radio"
                        name="ruleSelect"
                        checked={checked}
                        onChange={() => selectRule(rule.code)}
                        disabled={!enabled}
                        className="w-3.5 h-3.5 border-chalk accent-obsidian"
                      />
                      <span className="text-xs font-mono text-gravel w-8">
                        {rule.code
                          .replace("B-", "")
                          .replace("G-", "")
                          .replace("M-", "")}
                      </span>
                      <span className="text-sm text-obsidian">
                        {rule.name}
                      </span>
                      {!enabled && (
                        <span className="text-[10px] text-fog ml-auto">
                          soon
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
