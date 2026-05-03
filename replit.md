# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## WriteFlow Mobile App

Premium mobile writing assistant. Located at `artifacts/writeflow/`.

### Features
- **Grammar Engine**: 17+ JavaScript grammar rules — misspellings, passive voice, redundant phrases, long sentences, wrong word choice — runs fully offline
- **AI Tools screen**: Text rewriting in 6 styles (clarity, simplify, professional, casual, academic, shorten)
- **Writing Score System**: 4-axis scoring (Grammar, Clarity, Style, Readability) displayed as animated rings/bars
- **Tone Detector**: Formal ↔ Casual spectrum + 4-attribute breakdown
- **Document History**: Searchable, filterable list with type badges and score indicators
- **Insights screen**: Readability grade, sentence analysis, weekly stats
- **Profile screen**: Streak, XP level, achievements, Harper Engine status, settings
- **Onboarding**: 3-step animated flow (intro → grammar demo → writing type/level selection)
- **Offline-first**: All data in AsyncStorage, no backend required

### Design System
- Colors: `constants/colors.ts` — full dark/light theme (`#0C0C0F` bg, `#7C6AF7` purple accent)
- Fonts: Playfair Display (logo), Lora (editor), JetBrains Mono (stats), Inter (UI)
- Components: `ScoreRing`, `GrammarSheet`, `FloatingAI`, `FormatToolbar`

### Key Files
- `app/_layout.tsx` — root layout with fonts, AppProvider, onboarding routing
- `app/(tabs)/_layout.tsx` — 5-tab layout (Home/Docs/AI/Insights/Profile) with NativeTabs/ClassicTabs
- `app/onboarding.tsx` — 3-step animated onboarding
- `app/editor/[id].tsx` — full editor with grammar checking, score bar, floating AI
- `app/(tabs)/ai.tsx` — AI rewriting tools
- `app/(tabs)/insights.tsx` — tone detector + writing analytics
- `context/AppContext.tsx` — document CRUD, user stats, AsyncStorage persistence
- `hooks/useGrammar.ts` — JS grammar rule engine (17+ rules)
- `constants/colors.ts` — WriteFlow design tokens (dark + light)
