import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

const R01_PROMPT = `你是一个药品合规检测助手。你的任务是检查输入文本中是否存在不规范的药品及专有名词写法。

【规则定义】
命中词库中的简称/俗称/错误拼写 → 替换为词库标准全称；新增内容用英文括号()标注。

【词库】
{{word_bank}}

【待检测文本】
{{input_text}}

【输出要求】
以 JSON 数组格式输出所有命中的风险项。如果没有命中任何风险，返回空数组 []。
每个风险项的格式：
{
  "original": "触发风险的原始文本片段（包含错误词的完整短句）",
  "ruleCode": "B-R01 药物及专有名词规范",
  "riskType": "brand",
  "operation": "replace",
  "suggestion": "建议替换后的完整短句",
  "explanation": "一句话说明为什么需要修改（包含错误类型和分类信息）"
}

只输出 JSON 数组，不要输出其他内容。`;

const R03A_PROMPT = `你是一个药品合规检测助手。你的任务是根据《替尔泊肽注射液（穆峰达®）医学合规审核规则手册》，检查输入文本中是否存在不合规的表述。

【规则手册】
以下是50条合规规则，每条包含规则描述、正例和反例：
{{word_bank}}

【待检测文本】
{{input_text}}

【检测方法】
1. 逐句分析输入文本，对照规则手册中的50条规则
2. 检查是否存在与「反例」类似的不合规表述
3. 如果发现不合规内容，给出对应的规则编号和建议修改

【输出要求】
以 JSON 数组格式输出所有命中的风险项。如果没有命中任何风险，返回空数组 []。
每个风险项的格式：
{
  "original": "触发风险的原始文本片段",
  "ruleCode": "B-R03a 术语规范",
  "riskType": "brand",
  "operation": "flag",
  "suggestion": "建议的合规表述（参考规则手册中的正例）",
  "explanation": "违反了规则手册第X条：规则标题。原因说明"
}

只输出 JSON 数组，不要输出其他内容。`;

const rules = [
  { code: "B-R01", name: "药物及专有名词规范", type: "brand", operation: "replace", promptTemplate: R01_PROMPT, wordBankPath: "word-banks/brand-drug-wordbank.json" },
  { code: "B-R02", name: "研究名称英文拼写", type: "brand", operation: "replace", promptTemplate: "", wordBankPath: null },
  { code: "B-R03a", name: "术语规范（非规范术语替换）", type: "brand", operation: "flag", promptTemplate: R03A_PROMPT, wordBankPath: "word-banks/brand-terminology-rules.json" },
  { code: "B-R03b", name: "术语规范（数字单位核查）", type: "brand", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "B-R04", name: "非适应症内容删除", type: "brand", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "G-R05", name: "「可以」表述规范", type: "general", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "G-R06", name: "个人化表达与非科学用语", type: "general", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "G-R07a", name: "口语填充词清除", type: "general", operation: "delete_fragment", promptTemplate: "", wordBankPath: null },
  { code: "G-R07b", name: "礼貌性话语清除", type: "general", operation: "delete_fragment", promptTemplate: "", wordBankPath: null },
  { code: "G-R07c", name: "口误重复清除", type: "general", operation: "delete_fragment", promptTemplate: "", wordBankPath: null },
  { code: "G-R08", name: "夸大性词语规范", type: "general", operation: "delete_sentence", promptTemplate: "", wordBankPath: null },
  { code: "M-R09a", name: "产品间绝对对比声明（无引用）", type: "medical", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "M-R09b", name: "产品间绝对对比声明（有引用）", type: "medical", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "M-R10", name: "数值与背景条件补充", type: "medical", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "M-R11", name: "代词处理", type: "medical", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "M-R12", name: "PPT 与口播一致性核查", type: "medical", operation: "flag", promptTemplate: "", wordBankPath: null },
  { code: "M-R13", name: "医生个人观点处理", type: "medical", operation: "insert", promptTemplate: "", wordBankPath: null },
  { code: "M-R14", name: "口语缩写标准化", type: "medical", operation: "replace", promptTemplate: "", wordBankPath: null },
  { code: "M-R15", name: "比较级描述处理", type: "medical", operation: "flag", promptTemplate: "", wordBankPath: null },
];

async function main() {
  for (const rule of rules) {
    await prisma.rule.upsert({
      where: { code: rule.code },
      update: rule,
      create: rule,
    });
  }
  console.log(`Seeded ${rules.length} rules`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
