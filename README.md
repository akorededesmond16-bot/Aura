# AURA — Autonomous Intelligence

AURA is an early-stage web application prototype for planning and supervising AI-assisted work.

## Included
- Responsive Next.js dashboard
- Goal intake and local task queue
- Orchestrator and specialist-agent interface
- Simulated approvals and task status
- Safety notice explaining that external actions are not connected

## Run locally
1. Install Node.js 20 or later.
2. Clone this repository.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open http://localhost:3000.

## Current limitations
This is a frontend prototype. It does not yet connect to a live AI model, browse websites, send messages, persist user data, or execute external actions. Task queue and approval interactions are local UI state only.

## Planned milestones
1. Add authentication and database persistence.
2. Connect a server-side AI provider and orchestrator.
3. Add a permission-aware tool gateway.
4. Add browser and communication integrations with approval controls.
5. Add audit logs, budgets, pause/cancel controls and verification.
6. Build the mobile application.

## Security
Never commit API keys, passwords, access tokens, or other secrets. Keep credentials in server-side environment variables.
