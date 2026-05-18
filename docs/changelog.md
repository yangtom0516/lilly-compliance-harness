# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### 2026-05-18 — R01 正例反例测试框架

- Created `scripts/test-r01.mjs`: 8 test cases (6 bad cases, 2 good cases) for B-R01 rule
- Created `scripts/seed-test-cases.mjs`: seed test cases into database
- Added `npm run test:r01` and `npm run db:seed` scripts
- Test cases cover: 药品简称、研究名称大小写、英文拼写错误、同音错别字、适应症俗称、HbA1c 格式
- Ready to run once VOLCENGINE_API_KEY is configured

### 2025-05-15 — Next.js Project Initialization

- Initialized Next.js 15 (App Router) with TypeScript, Tailwind CSS, ESLint
- Installed and configured Prisma with SQLite (`Rule`, `DetectionRun`, `DetectionResult`, `TestCase` models)
- Installed Zod for input validation
- Created core lib files: `db.ts` (Prisma singleton), `llm.ts` (Volcengine API client), `rule-runner.ts` (detection engine)
- Created type definitions: `detection.ts` (DetectionFinding, DetectionRequest, DetectionResponse)
- Set up project directory structure: `src/app/api/`, `src/lib/`, `src/types/`, `src/components/ui/`, `word-banks/`
- Added `.env.local` template with DATABASE_URL, VOLCENGINE_API_KEY, VOLCENGINE_MODEL_ID
- TypeScript strict mode passes with zero errors

### 2025-05-15 — CLAUDE.md Comprehensive Rewrite

- Rewrote `CLAUDE.md` to incorporate full PRD requirements (rules R01-R15, word banks, user roles, milestones)
- Integrated Next.js 15 best practices from `next-best-practices` skill: RSC boundaries, async APIs, data fetching patterns, error handling, Suspense boundaries, bundling, route handlers, image/font optimization
- Added coding standards section with concrete rules for server/client component boundaries, serialization, navigation APIs, and LLM call patterns
- Added compliance rules reference table and word bank documentation

### 2025-05-15 — Project Initialization

- Created project directory `lilly-compliance-harness`
- Added PRD document (`docs/harness-prd.md`)
- Installed `next-best-practices` skill
- Generated `CLAUDE.md` project guide
- Added changelog (`docs/changelog.md`)
