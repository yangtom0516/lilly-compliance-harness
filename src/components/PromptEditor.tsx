"use client";

import { useState } from "react";

interface Rule {
  id: string;
  code: string;
  name: string;
  promptTemplate: string;
}

interface PromptEditorProps {
  rule: Rule;
}

export function PromptEditor({ rule }: PromptEditorProps) {
  const [content, setContent] = useState(rule.promptTemplate);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const hasChanges = content !== rule.promptTemplate;

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/rules/${rule.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promptTemplate: content }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } finally {
      setSaving(false);
    }
  }

  if (!content) {
    return (
      <div className="text-center py-12 text-gravel">
        <p className="text-sm">该规则暂无提示词模板</p>
        <button
          onClick={() => setContent("你是一个药品合规检测助手。\n\n【规则定义】\n\n【词库】\n{{word_bank}}\n\n【待检测文本】\n{{input_text}}\n\n【输出要求】\n以 JSON 数组格式输出所有命中的风险项。")}
          className="mt-4 text-sm text-obsidian underline hover:opacity-70"
        >
          使用默认模板
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate">
          变量插槽：
          <code className="mx-1 px-1.5 py-0.5 bg-powder rounded text-obsidian">{"{{input_text}}"}</code>
          <code className="mx-1 px-1.5 py-0.5 bg-powder rounded text-obsidian">{"{{word_bank}}"}</code>
          <code className="mx-1 px-1.5 py-0.5 bg-powder rounded text-obsidian">{"{{ppt_ocr}}"}</code>
        </p>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs text-green-600">已保存</span>}
          <button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="px-4 py-1.5 text-xs bg-obsidian text-eggshell rounded-full disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
          >
            {saving ? "保存中..." : "保存"}
          </button>
        </div>
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="w-full h-[480px] px-4 py-3 bg-powder/50 border border-chalk rounded-xl font-mono text-sm text-obsidian leading-relaxed resize-y outline-none focus:border-obsidian/30 transition-colors"
      />
    </div>
  );
}
