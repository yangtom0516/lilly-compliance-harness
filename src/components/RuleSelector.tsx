"use client";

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

const typeBadgeColors: Record<string, string> = {
  brand: "bg-blue-100 text-blue-800",
  general: "bg-green-100 text-green-800",
  medical: "bg-purple-100 text-purple-800",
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

  const isEnabled = (code: string) => code.startsWith("B-R01");
  const allEnabledCodes = rules.filter((r) => isEnabled(r.code)).map((r) => r.code);

  function toggle(code: string) {
    if (selected.includes(code)) {
      onChange(selected.filter((c) => c !== code));
    } else {
      onChange([...selected, code]);
    }
  }

  function selectGroup(codes: string[]) {
    const others = selected.filter((c) => !codes.includes(c));
    onChange([...others, ...codes]);
  }

  function clearGroup(codes: string[]) {
    onChange(selected.filter((c) => !codes.includes(c)));
  }

  const allEnabledSelected = allEnabledCodes.every((c) => selected.includes(c));

  return (
    <div className="space-y-4">
      {/* 顶部快捷操作 */}
      <div className="flex items-center justify-between text-xs pb-2 border-b border-gray-200">
        <span className="text-gray-500">启用规则</span>
        <button
          onClick={() => allEnabledSelected ? onChange([]) : onChange(allEnabledCodes)}
          className="text-red-600 hover:text-red-800 font-medium transition-colors"
        >
          {allEnabledSelected ? "清空全部" : "全选启用规则"}
        </button>
      </div>

      {Object.entries(grouped).map(([type, typeRules]) => {
        const enabledInGroup = typeRules.filter((r) => isEnabled(r.code)).map((r) => r.code);
        const allGroupSelected = enabledInGroup.length > 0 && enabledInGroup.every((c) => selected.includes(c));

        return (
          <div key={type}>
            <h3 className="flex items-center justify-between text-sm font-semibold text-gray-700 mb-2">
              <span
                className={`inline-block px-2 py-0.5 rounded text-xs ${typeBadgeColors[type] || ""}`}
              >
                {typeLabels[type] || type}
              </span>
              {enabledInGroup.length > 0 && (
                <button
                  onClick={() => allGroupSelected ? clearGroup(enabledInGroup) : selectGroup(enabledInGroup)}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {allGroupSelected ? "清空" : "全选"}
                </button>
              )}
            </h3>
            <div className="space-y-1">
              {typeRules.map((rule) => (
                <label
                  key={rule.code}
                  className="flex items-center gap-2 px-3 py-1.5 rounded hover:bg-gray-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(rule.code)}
                    onChange={() => toggle(rule.code)}
                    className="rounded border-gray-300"
                    disabled={!isEnabled(rule.code)}
                  />
                  <span className="text-sm text-gray-900 font-mono">
                    {rule.code}
                  </span>
                  <span className="text-sm text-gray-900">{rule.name}</span>
                  {!isEnabled(rule.code) && (
                    <span className="text-xs text-gray-500">(即将上线)</span>
                  )}
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
