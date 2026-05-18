# CLAUDE.md — Lilly Compliance Harness

## Project Overview

A standalone **Harness experimentation platform** for testing and iterating pharmaceutical compliance detection rules. Part of the AI Content Engine ecosystem, this tool enables rule engineers and medical consultants to:

- **Isolate-test individual rules**: input text -> select rule -> call LLM -> structured detection results
- **Iterate on rule prompts**: compare prompt versions, track improvements
- **Accumulate test cases**: build Good Case / Bad Case libraries for regression testing
- **Export validated rules**: migrate mature rules back to the main AI Content Engine

The platform covers 15 compliance rules (R01-R15) across three categories:
- **Brand rules (R01-R04)**: drug names, study names, terminology, off-label content
- **General rules (R05-R08)**: hedging language, informal expressions, filler words, hyperbolic claims
- **Medical rules (R09-R15)**: comparative claims, numerical context, pronouns, PPT consistency, personal opinions, abbreviations, comparative descriptions

### User Roles

| Role | Responsibility |
|------|----------------|
| Rule Engineer | Write/optimize detection rule prompts, run tests, analyze results |
| Medical Consultant | Provide domain knowledge, judge detection correctness, add test cases |
| Developer | Maintain platform, integrate LLM APIs |

## Tech Stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Framework | Next.js 15 (App Router) | Full-stack, no separate backend |
| UI | Tailwind CSS + shadcn/ui | Consistent with main project styling |
| Database | SQLite via Prisma | Lightweight, zero-config local dev |
| LLM | Volcengine Ark (Doubao) | Multi-model switching planned for Phase 2 |
| Validation | Zod | Input validation at API boundaries |
| Deployment | Vercel / local | MVP runs locally |

## Project Structure

```
lilly-compliance-harness/
├── CLAUDE.md                        # This file — project guide
├── docs/
│   ├── harness-prd.md               # Product requirements document
│   └── changelog.md                 # Project changelog (update on every notable change)
├── prisma/
│   └── schema.prisma                # Database schema (SQLite)
├── src/
│   ├── app/                         # Next.js App Router
│   │   ├── layout.tsx               # Root layout (required)
│   │   ├── page.tsx                 # Home / detection workbench
│   │   ├── error.tsx                # Root error boundary (must be 'use client')
│   │   ├── not-found.tsx            # Custom 404 page
│   │   ├── loading.tsx              # Root loading UI (Suspense boundary)
│   │   ├── rules/                   # Rule management pages
│   │   │   └── [ruleId]/
│   │   │       ├── page.tsx
│   │   │       └── error.tsx
│   │   ├── test-cases/              # Test case management pages
│   │   └── api/                     # Route Handlers (external/webhook APIs only)
│   │       ├── detect/              # POST — run detection
│   │       │   └── route.ts
│   │       ├── rules/               # CRUD for rules & prompts
│   │       │   └── route.ts
│   │       └── test-cases/          # CRUD for test cases
│   │           └── route.ts
│   ├── components/                  # React components
│   │   └── ui/                      # shadcn/ui primitives
│   ├── lib/                         # Shared utilities
│   │   ├── db.ts                    # Prisma client singleton
│   │   ├── llm.ts                   # Volcengine/Doubao API client
│   │   └── rule-runner.ts           # Core detection engine
│   └── types/                       # TypeScript type definitions
├── word-banks/                      # Word bank files (JSON/CSV)
├── .agents/
│   └── skills/
│       └── next-best-practices/     # Next.js coding standards skill
├── tailwind.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

### File Naming Conventions

- **Components**: PascalCase (`RuleSelector.tsx`, `DetectionResult.tsx`)
- **Utilities/libs**: kebab-case (`rule-runner.ts`, `llm.ts`)
- **Route handlers**: `route.ts` inside the appropriate `app/api/` directory
- **Pages**: `page.tsx` and `layout.tsx` following Next.js App Router conventions
- **Error boundaries**: `error.tsx` (must have `'use client'` directive)
- **Loading UI**: `loading.tsx` (acts as Suspense boundary)
- **Actions**: `actions.ts` with `'use server'` directive for mutations

## Build / Run / Test Commands

```bash
# Install dependencies
npm install

# Set up database
npx prisma generate
npx prisma db push          # Apply schema to SQLite

# Development
npm run dev                  # Start dev server (http://localhost:3000)

# Build
npm run build

# Lint
npm run lint

# Type check
npx tsc --noEmit

# Database management
npx prisma studio           # Visual DB browser
npx prisma db seed           # Seed initial rules & word banks
```

## Environment Variables

Create `.env.local` in the project root:

```
DATABASE_URL="file:./dev.db"
VOLCENGINE_API_KEY="your-api-key"
VOLCENGINE_MODEL_ID="your-model-endpoint-id"
```

**Important**: `NEXT_PUBLIC_*` vars are baked into the client bundle at build time. Keep secrets (API keys, DB URLs) server-side only — never prefix them with `NEXT_PUBLIC_`.

## Key Architectural Decisions

### 1. Full-stack Next.js (no API separation)

All backend logic lives in Next.js Route Handlers (`app/api/`) and Server Actions. No separate Express/Fastify server. This keeps deployment simple and eliminates CORS concerns.

### 2. SQLite + Prisma for persistence

SQLite is chosen for zero-config local development. Prisma provides type-safe database access. The database file lives at `prisma/dev.db` (gitignored). Key models:

- **Rule**: `id`, `code` (R01-R15), `name`, `type` (brand/medical/general), `operation`, `promptTemplate`, word bank associations
- **DetectionRun**: execution record with input text, selected rules, structured results, model info, prompt version

### 3. Rule Runner as the core engine

`src/lib/rule-runner.ts` is the central detection engine. It:
1. Loads the rule's prompt template + associated word banks
2. Fills variable slots (`{{input_text}}`, `{{ppt_ocr}}`, `{{word_bank}}`)
3. Calls the LLM via Volcengine API
4. Parses the structured output (JSON) into typed detection results
5. Handles multi-rule conflict resolution when multiple rules are selected

### 4. Structured LLM output format

Detection results follow a strict schema per finding:

| Field | Description |
|-------|-------------|
| `original` | The text fragment that triggered the finding |
| `ruleCode` | Rule ID + name (e.g., "R01 药物及专有名词规范") |
| `riskType` | `brand` / `medical` / `general` |
| `operation` | `replace` / `delete_sentence` / `delete_fragment` / `flag` / `insert` |
| `suggestion` | AI-suggested correction (for replace/insert ops) |
| `explanation` | One-line rationale for the finding |

### 5. Word banks as structured data

Word banks are stored as JSON files in `word-banks/` and referenced by rules in the database. Formats:
- **Mapping banks** (R01, R03, R14): `{ "incorrect": "correct" }` pairs
- **List banks** (R07, R08): arrays of terms to match

### 6. Server Components by default

Use React Server Components for all pages. Only add `"use client"` for components that need interactivity (form inputs, detection trigger buttons, result filtering). Keep data fetching in server components and pass data down.

## Coding Standards

### TypeScript

- **Strict mode** throughout — no `any` types at API boundaries
- Use Zod for input validation at API boundaries (route handlers, server actions)

### Styling

- **Tailwind CSS utility classes only** — no custom CSS files
- Use shadcn/ui components as the base UI kit
- Import CSS files, never use `<link>` tags (Next.js handles bundling)

### React Server Components (RSC) Rules

- **Server Components are the default.** Only add `'use client'` when the component needs hooks, event handlers, or browser APIs.
- **Client components cannot be async.** If a client component needs data, fetch in a server parent and pass it down as props.
- **Props crossing the server/client boundary must be JSON-serializable.** No functions (except Server Actions), no `Date` objects (use `.toISOString()`), no `Map`/`Set`/class instances.
- **Server Actions (`'use server'`) are the exception** — they can be passed from server to client components.

### Data Fetching Patterns

Follow this decision tree:

| Scenario | Pattern |
|----------|---------|
| Reading data in a page/layout | Fetch directly in Server Component (no API needed) |
| Mutations from UI (forms, buttons) | Server Actions (`'use server'`) |
| External API / webhook integration | Route Handlers (`app/api/`) |
| Client component needs data | Pass from server parent as props, or fetch from Route Handler |

**Avoid data waterfalls.** Use `Promise.all()` for parallel fetches, or wrap independent sections in `<Suspense>` boundaries for streaming.

### Async APIs (Next.js 15+)

In Next.js 15+, `params`, `searchParams`, `cookies()`, and `headers()` are **async**:

```tsx
// Pages and layouts — params is Promise
type Props = { params: Promise<{ slug: string }> }
export default async function Page({ params }: Props) {
  const { slug } = await params
}

// Route handlers — same pattern
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
}

// cookies and headers — must await
const cookieStore = await cookies()
const headersList = await headers()
```

### Error Handling

- Use `error.tsx` boundaries per route segment — they **must** have `'use client'` directive
- Use `global-error.tsx` for root layout errors (must include `<html>` and `<body>` tags)
- Use `not-found.tsx` for custom 404 pages
- API routes return structured `{ error: string }` responses with appropriate HTTP status codes
- **Never wrap `redirect()`, `notFound()`, or `permanentRedirect()` in try-catch** — they throw special errors that Next.js handles internally. Call them outside try-catch, or use `unstable_rethrow()` to re-throw them in catch blocks.

### Route Handlers

- A `route.ts` and `page.tsx` **cannot coexist in the same folder**
- Place API routes under `app/api/` to avoid conflicts with pages
- Route handlers run in a server environment — no React hooks or browser APIs
- **Prefer Server Actions** for mutations triggered from the UI; use Route Handlers for external integrations

### Navigation

- Use `next/link` (`<Link>`) for internal navigation, never plain `<a>` tags
- Use `useRouter` from `next/navigation` for programmatic navigation in client components

### Images

- Always use `next/image` over native `<img>` — it provides automatic optimization, lazy loading, and layout shift prevention
- Configure remote image domains in `next.config.ts` `images.remotePatterns`
- Use `priority` prop for above-the-fold (LCP) images
- Always provide `sizes` prop when using `fill`

### Fonts

- Use `next/font` for font loading — never `<link>` tags or `@import` in CSS
- Initialize fonts once in the root layout, expose via CSS variables
- Integrate with Tailwind via CSS variable references in `tailwind.config.ts`

### Suspense Boundaries

- `useSearchParams()` **always** requires a `<Suspense>` boundary — without it, the entire page becomes client-side rendered
- `usePathname()` requires `<Suspense>` in dynamic routes
- Wrap client components that use these hooks in `<Suspense fallback={...}>`

### Bundling

- If a package uses `window`/`document`/`localStorage`, either:
  - Import it with `dynamic(() => import('...'), { ssr: false })`
  - Or wrap usage in a `'use client'` component
- For packages with native bindings, add to `serverExternalPackages` in `next.config.ts`
- For ESM/CJS issues, add to `transpilePackages` in `next.config.ts`

### Runtime

- Use **Node.js runtime** by default (no `runtime` config needed)
- Only use Edge runtime if there's a specific latency/geographic requirement

### LLM Calls

- Always set timeouts and handle partial/malformed responses
- Log raw LLM output for debugging
- Parse structured JSON output with error recovery

## MVP Scope (Phase 1)

Currently building the MVP with this scope:

- Detection workbench: text input + single rule selection + structured result display
- R01 (drug & proper noun standardization) as the first rule
- Rule prompt online editing (single version, no version history yet)
- Brand drug word bank upload and association
- Basic test case CRUD and single-case execution

**Not in MVP**: batch testing, analytics dashboard, prompt versioning, multi-model comparison, all 15 rules, image input (PPT screenshots).

### MVP Milestones

| Phase | Timeline | Deliverable |
|-------|----------|-------------|
| Project initialization | Day 1 | Repo + Next.js framework + CLAUDE.md |
| Detection workbench UI | Day 2-3 | Input area + rule selection + result display |
| R01 rule engine | Day 4-5 | Prompt template + word bank loading + LLM call + structured output parsing |
| Rule editor | Day 6-7 | Prompt online editing + word bank management |
| Test cases | Day 8-9 | Test case CRUD + single execution + result comparison |
| Integration & polish | Day 10 | R01 end-to-end + first batch of test case validation |

## Compliance Rules Reference

### Brand Rules (R01-R04)

| Code | Name | Operation | Dependencies |
|------|------|-----------|--------------|
| R01 | Drug & proper noun standardization | Replace | ASR + brand drug word bank |
| R02 | Study name English spelling | Replace | ASR + PPT OCR + PPT image |
| R03 | Terminology standardization | Replace / Flag | ASR + brand terminology word bank |
| R04 | Off-label content removal | Delete | ASR + drug label data |

### General Rules (R05-R08)

| Code | Name | Operation | Dependencies |
|------|------|-----------|--------------|
| R05 | Hedging language standardization | Flag | ASR |
| R06 | Informal expressions | Flag | ASR |
| R07 | Filler word removal | Delete (partial) | ASR + filler word bank |
| R08 | Hyperbolic claims | Delete (sentence) | ASR + prohibited word bank |

### Medical Rules (R09-R15)

| Code | Name | Operation | Dependencies |
|------|------|-----------|--------------|
| R09 | Absolute comparative claims | Delete / Flag | ASR |
| R10 | Numerical context supplement | Flag | ASR + PPT OCR |
| R11 | Pronoun resolution | Replace | ASR |
| R12 | PPT-speech consistency check | Delete / Insert | ASR + PPT image |
| R13 | Personal opinion handling | Insert / Delete | ASR + PPT image |
| R14 | Abbreviation standardization | Replace (engineering) | ASR + medical abbreviation bank |
| R15 | Comparative description handling | Delete / Flag | ASR + PPT image |

### Word Banks

| Word Bank | Associated Rules | Format |
|-----------|-----------------|--------|
| Brand drug word bank | R01 | `{ "incorrect": "correct" }` mapping |
| Brand terminology bank | R03 | `{ "non-standard": "standard" }` mapping |
| Filler word bank | R07 | Array of terms to delete |
| Prohibited word bank | R08 | Array of hyperbolic terms |
| Medical abbreviation bank | R14 | `{ "abbreviation": "full_name" }` mapping (103 entries) |

## Changelog

All project changes are tracked in [`docs/changelog.md`](docs/changelog.md). Update the changelog whenever a feature is added, a bug is fixed, or a notable change is made.

## Bug List

All bugs are tracked in [`docs/bug-list.md`](docs/bug-list.md). When encountering a bug, record it with root cause and lesson learned. Review this list before making changes to avoid repeating past mistakes.
