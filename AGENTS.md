# AGENTS.md

## Project
AIRA: AI call assistant. pnpm monorepo.
- apps/api: Fastify + Drizzle + Postgres (Supabase), ElevenLabs agent config as code
- apps/mobile: Expo + Expo Router + NativeWind
- packages/shared: Zod schemas shared by both (CallSummary)

## Commands
- API dev: `pnpm dev` · Mobile: `pnpm dev:mobile`
- Tests: `pnpm --filter api test` · Evals: `pnpm --filter api eval:summary` and `eval:holdout`
- Agent config: `pnpm --filter api agent:sync` / `agent:pull`

## Conventions
- Mobile deps: `npx expo install <pkg> --pnpm` (never plain pnpm add for native packages)
- Imports in mobile: `@/` alias → `src/`. Components in `src/components`, UI primitives in `src/components/ui`.
- Before any UI work, read DESIGN.md. Use tokens and primitives; no raw hex values or StyleSheet in screens.
- Business rules go in code (`apps/api/src/calls/policy.ts`), not in prompts.
- Changing a prompt or model: run both evals before and after; log results in evals/tuning-log.md.
- Agent config changes go through `config.ts` + `agent:sync`, never the dashboard.
- Never commit `.env`.