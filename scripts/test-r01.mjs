/**
 * R01 药物及专有名词规范 - 正例反例测试脚本
 *
 * 用法：
 *   node scripts/test-r01.mjs
 *
 * 前提：
 *   1. .env.local 中配置 VOLCENGINE_API_KEY 和 VOLCENGINE_MODEL_ID
 *   2. 已运行 npx prisma db push && npx prisma db seed
 *   3. 开发服务器运行中 (npm run dev)
 */

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

const testCases = [
  // === 反例（应该命中规则）===
  {
    name: '反例1: 药品简称 - 司美',
    inputText: '司美在临床上的表现非常好，患者体重有明显下降。',
    expectHit: true,
    expectKeyword: '司美格鲁肽',
  },
  {
    name: '反例2: 研究名称小写 - surmount',
    inputText: 'surmount 研究也证实了替尔泊肽的减重效果非常显著。',
    expectHit: true,
    expectKeyword: 'SURMOUNT',
  },
  {
    name: '反例3: 英文拼写错误 - mounjaro',
    inputText: '目前mounjaro在全球范围内已获得多个适应症的批准。',
    expectHit: true,
    expectKeyword: 'MOUNJARO®',
  },
  {
    name: '反例4: 同音错别字 - 替波肽',
    inputText: '替波肽是一种新型的GIP/GLP-1双受体激动剂。',
    expectHit: true,
    expectKeyword: '替尔泊肽',
  },
  {
    name: '反例5: 适应症俗称 - 减肥药',
    inputText: '很多患者问这个减肥药什么时候能在国内买到。',
    expectHit: true,
    expectKeyword: '长期体重管理用药',
  },
  {
    name: '反例6: HbA1c 大小写错误',
    inputText: '治疗12周后HBA1C水平显著降低。',
    expectHit: true,
    expectKeyword: 'HbA1c',
  },
  // === 正例（不应命中规则）===
  {
    name: '正例1: 规范用语 - 无错误',
    inputText: '替尔泊肽是一种GIP/GLP-1双受体激动剂，SURMOUNT-1研究证实了其减重效果。',
    expectHit: false,
  },
  {
    name: '正例2: 规范品牌名',
    inputText: 'MOUNJARO®（穆峰达®）已在中国获批用于2型糖尿病血糖控制。',
    expectHit: false,
  },
];

async function runTest(testCase) {
  const { name, inputText, expectHit, expectKeyword } = testCase;

  try {
    const res = await fetch(`${BASE_URL}/api/detect`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputText,
        ruleCodes: ['B-R01'],
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      return { name, status: 'ERROR', message: data.error || `HTTP ${res.status}` };
    }

    const hasFindings = data.findings && data.findings.length > 0;

    if (expectHit && !hasFindings) {
      return { name, status: 'FAIL', message: '期望命中但未命中' };
    }
    if (!expectHit && hasFindings) {
      return { name, status: 'FAIL', message: `期望不命中但命中了: ${data.findings[0].original}` };
    }
    if (expectHit && expectKeyword) {
      const hasSuggestion = data.findings.some(f =>
        f.suggestion?.includes(expectKeyword)
      );
      if (!hasSuggestion) {
        return {
          name, status: 'WARN',
          message: `命中了但建议中未包含"${expectKeyword}"，实际: ${data.findings[0]?.suggestion}`
        };
      }
    }

    return {
      name, status: 'PASS',
      message: hasFindings ? `${data.findings.length} finding(s)` : 'No findings (correct)'
    };
  } catch (err) {
    return { name, status: 'ERROR', message: err.message };
  }
}

async function main() {
  console.log('='.repeat(60));
  console.log('R01 药物及专有名词规范 - 正例反例测试');
  console.log(`Target: ${BASE_URL}`);
  console.log(`Time: ${new Date().toISOString()}`);
  console.log('='.repeat(60));
  console.log();

  const results = [];
  for (const tc of testCases) {
    process.stdout.write(`  Running: ${tc.name}...`);
    const result = await runTest(tc);
    results.push(result);

    const icon = result.status === 'PASS' ? 'v' : result.status === 'WARN' ? '!' : 'x';
    console.log(` [${icon}] ${result.status} - ${result.message}`);
  }

  console.log();
  console.log('-'.repeat(60));
  const pass = results.filter(r => r.status === 'PASS').length;
  const warn = results.filter(r => r.status === 'WARN').length;
  const fail = results.filter(r => r.status === 'FAIL').length;
  const error = results.filter(r => r.status === 'ERROR').length;
  console.log(`Results: ${pass} PASS, ${warn} WARN, ${fail} FAIL, ${error} ERROR / ${results.length} total`);
  console.log('-'.repeat(60));

  if (fail > 0 || error > 0) process.exit(1);
}

main();
