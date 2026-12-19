# AURA — Autonomous Intelligence

AURA is an objective-driven AI command centre for planning, coordinating and supervising AI-assisted work.

## Implemented
- Responsive Next.js command-centre interface.
- Supabase email/password sign-in and sign-up foundation.
- Private workspace creation and listing.
- AURA database tables for workspaces, members, agents, tasks, task steps, approvals, activity logs, integration metadata and preferences.
- Row Level Security on AURA tables.
- Multi-provider task planning Edge Function (OpenAI, Anthropic, Gemini adapters with configurable order and fallback).
- Authenticated workspace-scoped task creation; plans are persisted as tasks and task steps.
- Explicit approval boundary: the model plans only; it does not send messages, browse, purchase, or perform external actions.

## Local setup
1. Use Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the Supabase publishable key.
4. Run `npm run dev` and open http://localhost:3000.

## Supabase Edge Function configuration
Deploy `supabase/functions/aura-orchestrator/index.ts` with JWT verification enabled. Configure these secrets in Supabase Dashboard > Edge Functions > Secrets. Never commit them:
- `OPENAI_API_KEY` and `OPENAI_MODEL`
- `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL`
- `GEMINI_API_KEY` and `GEMINI_MODEL`
- Optional `AI_PROVIDER_ORDER`, for example `openai,anthropic,gemini`

At least one provider key and matching model name are required. Provider credentials remain server-side. AURA tries configured providers in the order specified and falls back when one fails.

## Deployment preparation
Import this repository into Vercel and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Configure Supabase Auth Site URL and allowed redirect URLs for the deployed domain. Run `npm run typecheck` and `npm run build` before production.

## Platform capabilities and integration scope
Autonomous browser control, outbound messaging, long-running workers, mobile client, billing, production rate limiting and monitoring are not connected. Those features require separate scoped integrations, user permission and approval gates.

## Security
Never commit API keys, passwords, `.env.local`, or Supabase secret keys. The Edge Function verifies the caller's Supabase session and relies on workspace RLS. Treat goal text and retrieved content as untrusted input. All consequential external actions must require explicit human approval.
