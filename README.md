# LEGACY

Low-fee cross-border money transfers, built Africa-first and usable worldwide.

> **Status: sandbox.** Rates are illustrative and no real money moves. Live transfers need a licensed payments partner. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

**Live:** https://legacy-web-rho.vercel.app

## What's here
- Animated logo intro (skipped when reduced motion is on)
- Fee-transparent converter that shows what the recipient gets after fees
- Demo wallet with sample balances, a balance-privacy toggle and activity filters
- Supabase schema with RLS, a Render API and a Cloudflare Pages mirror

## Run it
```bash
cd web && npm install && npm run dev
npm test        # unit tests
npm run build   # production build
```
Copy `web/.env.example` to `web/.env.local` and fill in the public keys.

## Deploy
| Layer | Platform |
|---|---|
| Web | Vercel (root `web/`), Cloudflare Pages mirror |
| Data/Auth | Supabase |
| API | Render (`render.yaml`) |

## Contributing
All agents and humans follow [AGENTS.md](AGENTS.md). Skills and MCP servers are listed in [docs/SKILLS.md](docs/SKILLS.md).
