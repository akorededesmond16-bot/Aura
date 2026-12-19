# AURA — Autonomous Intelligence

AURA is an AI task-planning workspace with authenticated access, persistent task records, and a multi-provider orchestration backend.

## Capabilities
- Secure email magic-link authentication through Supabase Auth.
- Private workspace and persistent task history.
- AI task planning through the `aura-orchestrator` Supabase Edge Function.
- Provider fallback across configured OpenAI, Anthropic, and Gemini models.
- Approval-first operating model: external actions are not performed by the planner.

## Local setup
1. Install Node.js 20 or later.
2. Clone this repository and run `npm install`.
3. Copy `.env.example` to `.env.local` and add your Supabase project URL and publishable key.
4. Configure the Supabase Edge Function secrets for at least one supported AI provider and model.
5. Run `npm run dev`.

## Required web environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Supabase publishable key; never use a service-role key here)

## Required Edge Function secrets
Configure at least one provider pair in Supabase Edge Function secrets:
- `OPENAI_API_KEY` and `OPENAI_MODEL`
- `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL`
- `GEMINI_API_KEY` and `GEMINI_MODEL`

Optional: `AI_PROVIDER_ORDER` (default: `openai,anthropic,gemini`).

## Security
Never commit provider keys, service-role keys, passwords, or access tokens. Keep all privileged credentials server-side. External integrations must require explicit user approval and be independently permission-scoped.
