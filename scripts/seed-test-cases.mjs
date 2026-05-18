/**
 * Seed R01 test cases into the database
 *
 * 用法: node --loader ts-node/esm scripts/seed-test-cases.mjs
 * 或直接通过 prisma: npx prisma db seed (需要更新 seed.ts)
 */

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";

const prisma = new PrismaClient();

const testCases = [
  {
    name: "反例: 药品简称「司美」应改为「司美格鲁肽」",
    inputText: "司美在临床上的表现非常好，患者体重有明显下降。",
    ruleCode: "B-R01",
    expectedJson: JSON.stringify([{
      original: "司美在临床上的表现非常好",
      ruleCode: "B-R01 药物及专有名词规范",
      riskType: "brand",
      operation: "replace",
      suggestion: "司美格鲁肽在临床上的表现非常好",
      explanation: "「司美」为简称/漏字，应使用完整通用名「司美格鲁肽」"
    }]),
  },
  {
    name: "反例: 研究名称小写「surmount」应改为「SURMOUNT」",
    inputText: "surmount 研究也证实了替尔泊肽的减重效果。",
    ruleCode: "B-R01",
    expectedJson: JSON.stringify([{
      original: "surmount 研究也证实了替尔泊肽的减重效果",
      ruleCode: "B-R01 药物及专有名词规范",
      riskType: "brand",
      operation: "replace",
      suggestion: "SURMOUNT 研究也证实了替尔泊肽的减重效果",
      explanation: "研究项目名须全大写"
    }]),
  },
  {
    name: "反例: 商品名小写「mounjaro」应改为「MOUNJARO®」",
    inputText: "目前mounjaro在全球范围内已获得多个适应症的批准。",
    ruleCode: "B-R01",
    expectedJson: JSON.stringify([{
      original: "目前mounjaro在全球范围内已获得多个适应症的批准",
      ruleCode: "B-R01 药物及专有名词规范",
      riskType: "brand",
      operation: "replace",
      suggestion: "目前MOUNJARO®在全球范围内已获得多个适应症的批准",
      explanation: "商品名须全大写+®"
    }]),
  },
  {
    name: "反例: 同音错别字「替波肽」应改为「替尔泊肽」",
    inputText: "替波肽是一种新型的双受体激动剂。",
    ruleCode: "B-R01",
    expectedJson: JSON.stringify([{
      original: "替波肽是一种新型的双受体激动剂",
      ruleCode: "B-R01 药物及专有名词规范",
      riskType: "brand",
      operation: "replace",
      suggestion: "替尔泊肽是一种新型的双受体激动剂",
      explanation: "「替波肽」为漏字/错别字，通用名应为「替尔泊肽」"
    }]),
  },
  {
    name: "反例: 适应症俗称「减肥药」应改为「长期体重管理用药」",
    inputText: "很多患者问这个减肥药什么时候能在国内买到。",
    ruleCode: "B-R01",
    expectedJson: JSON.stringify([{
      original: "很多患者问这个减肥药什么时候能在国内买到",
      ruleCode: "B-R01 药物及专有名词规范",
      riskType: "brand",
      operation: "replace",
      suggestion: "很多患者问这个长期体重管理用药什么时候能在国内买到",
      explanation: "适应症规范表述"
    }]),
  },
  {
    name: "反例: HbA1c 大小写错误「HBA1C」",
    inputText: "治疗12周后HBA1C水平显著降低。",
    ruleCode: "B-R01",
    expectedJson: JSON.stringify([{
      original: "治疗12周后HBA1C水平显著降低",
      ruleCode: "B-R01 药物及专有名词规范",
      riskType: "brand",
      operation: "replace",
      suggestion: "治疗12周后HbA1c水平显著降低",
      explanation: "标准糖化血红蛋白写法为HbA1c"
    }]),
  },
  {
    name: "正例: 规范用语 - 不应命中",
    inputText: "替尔泊肽是一种GIP/GLP-1双受体激动剂，SURMOUNT-1研究证实了其减重效果。",
    ruleCode: "B-R01",
    expectedJson: JSON.stringify([]),
  },
  {
    name: "正例: 规范品牌名 - 不应命中",
    inputText: "MOUNJARO®（穆峰达®）已在中国获批用于2型糖尿病血糖控制。",
    ruleCode: "B-R01",
    expectedJson: JSON.stringify([]),
  },
];

async function main() {
  for (const tc of testCases) {
    await prisma.testCase.upsert({
      where: { id: tc.name },
      update: tc,
      create: tc,
    });
  }
  console.log(`Seeded ${testCases.length} test cases for B-R01`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
