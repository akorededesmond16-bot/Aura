# AURA — Autonomous Intelligence

Early-stage command centre for planning and supervising AI-assisted work.

## Implemented
- Responsive Next.js dashboard prototype.
- Supabase email/password sign-in and sign-up foundation.
- Private workspace creation and listing.
- AURA database tables for workspaces, members, agents, tasks, task steps, approvals, activity logs, integration metadata and preferences.
- Row Level Security on all AURA tables; membership helper functions are in a non-exposed schema.
- Existing non-AURA application tables were left untouched.

## Local setup
1. Use Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add the Supabase publishable key.
4. Run `npm run dev` and open http://localhost:3000.

## Deployment preparation
Import this repository into Vercel and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Configure Supabase Auth Site URL and allowed redirect URLs for the deployed domain. Run `npm run typecheck` and `npm run build` before production.

## Not yet implemented
Live model orchestration, persistent task execution, browser automation, outbound messaging, mobile client, billing, rate limiting and production monitoring are not connected. Dashboard task interactions remain prototype-only. Integration records store metadata only, never credentials. Consequential external actions must require explicit permission and human approval.

## Security
Never commit `.env.local`, passwords, API tokens or service-role keys. Keep secrets server-side. Treat website and email content as untrusted input. Review RLS policies before adding endpoints or tables.
