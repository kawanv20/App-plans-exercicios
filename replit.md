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
- **Build**: esbuild (API), Vite + Tailwind v4 (frontend)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## FitPlan App

**FitPlan** (`artifacts/fitplan`) — personal fitness tracking app for Kawan and his brother.

### Exercise Images
- Local anatomical GIFs in `artifacts/fitplan/public/exercises/`: agachamento.gif, panturrilha.gif, puxada-frontal.webp, remada-curvada.jpg, desenvolvimento.jpg, triceps-corda.avif
- Color-coded cards by muscle group for exercises without GIFs (red=Peito, blue=Costas, green=Pernas, amber=Ombros, purple=Bíceps, orange=Tríceps)

### Clickable Workout Days
- `GET /api/perfis/:id/hoje?diaId=N` — returns exercises for a specific workout day (or auto-picks today's if omitted)
- `WorkoutDayCard` in `perfil-home.tsx` — navigates to `/perfil/:id/treino?dia=:treinoDiaId`
- `treino-hoje.tsx` reads `?dia=` from URL, shows "Treino Selecionado" vs "Treino de Hoje" accordingly

### Design
- Dark blue theme (`hsl(222,40%,5%)` background)
- Primary: blue `#3b82f6` / blue-600 `#2563eb`
- Glassmorphism cards, blue glow effects
- Font: Inter (sans) + Teko (display/headings)
- Mobile-first, max-width content container
- Unsplash exercise images in workout cards

### Features
- **Profile selection**: Two profiles (Kawan + Irmão) with color-coded gradient cards
- **Profile dashboard**: Greeting, streak indicator, weekly day dots, today's workout CTA with progress ring, stats row, workout plan overview
- **Workout page**: Exercise cards with Unsplash hero images, sets/reps/weight info, toggle completion checkmarks, celebration when all done
- **Progress page**: Stats (streak, total, week), 30-day activity heatmap, goals with progress bars, achievements grid
- **Dynamic workout plans**: 3x/week (A=Peito+Tríceps, B=Costas+Bíceps, C=Pernas+Ombros) and 5x/week (A=Peito, B=Costas, C=Ombros, D=Pernas, E=Bíceps+Tríceps)
- **Rotation logic**: Sequential A→B→C→A based on last completed workout (not day-of-week based)

### Architecture
- `artifacts/api-server` — Express 5 API on port 8080, routed at `/api`
  - Routes in `src/routes/perfis.ts` (WITHOUT `/api` prefix — app.ts mounts at `/api`)
- `artifacts/fitplan` — React + Vite frontend on port 25858, base path `/`
  - Custom hooks in `src/lib/api.ts` (no @workspace/api-client-react)
  - Pages: home, perfil-home, treino-hoje, progresso
- `lib/db/src/schema/fitplan.ts` — DB schema
  - Tables: perfis, treinos_dia, exercicios_plano, exercicios_concluidos, treinos_concluidos, metas
  - Export: `@workspace/db/schema/fitplan` (added in lib/db/package.json)

### Routing (artifact proxy)
- `/` → fitplan frontend (port 25858)
- `/api` → api-server (port 8080)

### API Routes
- `GET /api/perfis` — list all profiles
- `POST /api/perfis` — create profile + seed workout plan
- `GET /api/perfis/:id` — profile with all workout days
- `GET /api/perfis/:id/hoje` — today's workout + completion status
- `POST /api/perfis/:id/exercicios/:exId/concluir` — mark exercise done
- `DELETE /api/perfis/:id/exercicios/:exId/concluir` — unmark exercise
- `POST /api/perfis/:id/treino-concluido` — mark full workout done
- `GET /api/perfis/:id/stats` — streak, weekly count, day heatmap
- `GET /api/perfis/:id/metas` — list goals
- `POST /api/perfis/:id/metas` — create goal
- `PATCH /api/metas/:id` — update goal progress
- `DELETE /api/metas/:id` — delete goal

### Profile Colors
- blue: gradient `#1d4ed8 → #3b82f6`, glow `rgba(59,130,246,...)`
- violet: gradient `#6d28d9 → #8b5cf6`, glow `rgba(139,92,246,...)`
- emerald: gradient `#047857 → #10b981`, glow `rgba(16,185,129,...)`
- rose: gradient `#be123c → #f43f5e`, glow `rgba(244,63,94,...)`
