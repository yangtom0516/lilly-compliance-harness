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

  const isEnabled = (code: string) => code.startsWith("B-R01");
  const allEnabledCodes = rules
    .filter((r) => isEnabled(r.code))
    .map((r) => r.code);

  function toggleGroup(type: string) {
    setExpandedGroups((prev) => ({ ...prev, [type]: !prev[type] }));
  }

  function toggle(code: string) {
    if (selected.includes(code)) {
      onChange(selected.filter((c) => c !== code));
    } else {
      onChange([...selected, code]);
    }
  }

  function selectGroupRules(codes: string[]) {
    const others = selected.filter((c) => !codes.includes(c));
    onChange([...others, ...codes]);
  }

  function clearGroupRules(codes: string[]) {
    onChange(selected.filter((c) => !codes.includes(c)));
  }

  const allEnabledSelected = allEnabledCodes.every((c) =>
    selected.includes(c)
  );

  return (
    <div className="space-y-2">
      {/* Quick actions */}
      <div className="flex items-center justify-between pb-3 mb-2 border-b border-chalk">
        <span className="text-xs text-slate">
          {selected.length} / {allEnabledCodes.length} 条已选
        </span>
        <button
          onClick={() =>
            allEnabledSelected ? onChange([]) : onChange(allEnabledCodes)
          }
          className="text-xs text-obsidian hover:opacity-60 transition-opacity"
        >
          {allEnabledSelected ? "清空" : "全选"}
        </button>
      </div>

      {/* Collapsible groups */}
      {Object.entries(grouped).map(([type, typeRules]) => {
        const expanded = expandedGroups[type] ?? false;
        const enabledInGroup = typeRules
          .filter((r) => isEnabled(r.code))
          .map((r) => r.code);
        const selectedInGroup = typeRules.filter((r) =>
          selected.includes(r.code)
        ).length;
        const allGroupSelected =
          enabledInGroup.length > 0 &&
          enabledInGroup.every((c) => selected.includes(c));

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
                {/* Group select/clear */}
                {enabledInGroup.length > 0 && (
                  <div className="flex justify-end mb-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        allGroupSelected
                          ? clearGroupRules(enabledInGroup)
                          : selectGroupRules(enabledInGroup);
                      }}
                      className="text-xs text-slate hover:text-obsidian transition-colors"
                    >
                      {allGroupSelected ? "清空该组" : "全选该组"}
                    </button>
                  </div>
                )}
                {typeRules.map((rule) => {
                  const enabled = isEnabled(rule.code);
                  const checked = selected.includes(rule.code);
                  return (
                    <label
                      key={rule.code}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                        checked ? "bg-powder" : "hover:bg-powder/50"
                      } ${!enabled ? "opacity-40 cursor-not-allowed" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(rule.code)}
                        disabled={!enabled}
                        className="w-3.5 h-3.5 rounded border-chalk accent-obsidian"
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
