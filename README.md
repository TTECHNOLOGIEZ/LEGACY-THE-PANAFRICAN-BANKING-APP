<p align="center"><img src="docs/readme/banner.svg" alt="LEGACY. The Pan-African banking app." width="100%"></p>

<p align="center"><a href="https://legacy-web-rho.vercel.app"><b>Open the live site</b></a></p>

<img src="https://raw.githubusercontent.com/ThaddeusHackz/ThaddeusHackz/main/assets/ttechnologies-mark.svg" width="56" alt="TTECHNOLOGIES">

# LEGACY · Cross-border transfer quotes

**What will the recipient actually get?** LEGACY is an Africa-first sandbox that shows how fees and exchange rates affect a transfer quote.

[Explore the demo](https://legacy-web-rho.vercel.app) · [Architecture](docs/ARCHITECTURE.md) · [TTECHNOLOGIES](https://github.com/TTECHNOLOGIEZ)

> **Simulation only.** Rates and balances are illustrative. No real money moves. Live transfers would require a licensed payments partner. Use fictional details only.

## Compare two quotes

Keep the send amount fixed and change the destination currency. Read the fee, rate and recipient amount together. Then work backwards from a target amount and check how rounding affects the quote.

| Explore | Source |
|---|---|
| Quote calculation | [Quote logic](quote.mjs) · [Reverse calculation](reverse.mjs) |
| Boundary cases | [Minimums](minimum.test.mjs) · [Rounding](rounding.test.mjs) |
| Demo wallet | [Web app](web) · sample balances, privacy toggle and activity filters |

## Run locally

From the repository root, test the quote logic and build the interface:

```sh
npm ci
npm test
npm run build
```

For the separate wallet demo:

```sh
cd web
npm install
cp .env.example .env.local
# Fill in public development settings.
npm run dev
```

The animated intro respects reduced motion. The web app targets Vercel with a Cloudflare Pages mirror; [Supabase](supabase) holds the schema and row-level policies, and [Render](render.yaml) hosts the API configuration.

## Contributing

Read [AGENTS.md](AGENTS.md) and [the skills guide](docs/SKILLS.md). For a calculation change, add a test with fictional amounts, currency pair, fee, rounding rule and expected recipient total.
