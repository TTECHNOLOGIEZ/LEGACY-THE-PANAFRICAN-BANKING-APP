# LEGACY — Architecture & Integrations

## Deploy topology
| Layer | Platform | Path |
|---|---|---|
| Marketing + app (Vite/React) | **Vercel** (primary) | `web/` |
| Edge CDN / mirror, DNS, WAF, Turnstile | **Cloudflare** | `web/wrangler.toml` |
| Auth, Postgres, RLS, storage, edge functions | **Supabase** | `supabase/` |
| Transfer orchestration API, webhooks, workers | **Render** | `render.yaml` → `api/` |

## Money-movement partners (you need licensed partners — LEGACY must not hold funds itself without an MSB/EMI license)
- **Wise Platform** – payouts to 160+ countries at mid-market rate
- **Currencycloud (Visa)** / **Airwallex** / **Thunes** – FX + global payouts
- **Circle (USDC)** – stablecoin settlement corridors
- **Flutterwave / Paystack / Chipper** – African corridors (GHS, NGN, KES)
- **Stripe** – card funding & Treasury
- **Plaid / TrueLayer** – bank account linking (US / UK-EU)
- **Persona / Sumsub / Onfido** – KYC/KYB; **ComplyAdvantage** – AML/sanctions
- **Open Exchange Rates** – indicative FX

## MCP servers / Composio toolkits to connect
Already connected: GitHub, Google Drive, Vercel, Supabase, 21st.dev, Context7, Canva, ElevenLabs, Gemini, OpenRouter.
Add next: **Cloudflare**, **Render**, **Stripe**, **Sentry**, **Linear**, **Slack**, **Resend**, **PostHog**, **Figma**, **Notion**, **Plaid**, **Twilio**.

## API keys
See `web/.env.example`. Public keys use the `VITE_` prefix; everything else lives only in Vercel/Render/Supabase secret stores.

## Compliance (non-negotiable before launch)
MSB registration (FinCEN) / EMI or agent status (FCA, EU), Travel Rule, sanctions screening, transaction monitoring, SOC 2.
