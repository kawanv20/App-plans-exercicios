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

## FitPlan App

**FitPlan** (`artifacts/fitplan`) — premium gym workout management web app for Brazilian personal trainers.

### Features
- Admin dashboard with student management, activity feed, search, and stats
- Multi-workout rotation per student (Treino A/B/C) with star/activate/delete
- AI workout generation (`POST /api/gerar-treino`) using GPT via Replit OpenAI integration
- Student access via unique 6-char code at `/treino/:codigo` (no login required)
- Exercise completion tracking (per-day)
- Support/FAQ page at `/suporte`
- Premium dark mode design (default)

### Architecture
- `artifacts/api-server` — Express 5 API on port 8080
- `artifacts/fitplan` — React + Vite frontend
- `lib/api-spec/openapi.yaml` — API contract (run codegen after changes)
- `lib/db/src/schema/fitplan.ts` — DB schema (alunos, treinos, exercicios, conclusoes)
- AI integration: `@workspace/integrations-openai-ai-server` (env vars auto-set by Replit)
