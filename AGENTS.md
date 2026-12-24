# AGENTS.md — rules for every agent working on LEGACY

Several AI agents and humans commit to this repo. Read this before you change anything.

## Engineering habits
1. **Think first.** Write the success criteria in the PR body before you write code.
2. **Minimal code.** Add no abstraction until you need it twice. Delete before you add.
3. **Surgical edits.** Keep each PR to one concern. Don't reformat files you didn't change.
4. **Loop until green.** `npm test` and `npm run build` in `web/` must pass before you open a PR.
5. **Docs first.** Look up library APIs through the Context7 MCP rather than writing them from memory.

## Product truth
- LEGACY is a **sandbox** until a licensed partner (EMI/MSB) is signed. The UI must never claim real money moves.
- LEGACY is not a bank. Never imply a licence, a partnership or a live integration that does not exist.
- Rates are illustrative unless they come from a configured rate provider. Label them that way.
- Never commit secrets. Public keys use the `VITE_` prefix. Every other key lives in the Vercel, Render or Supabase secret stores.

## Design rules
- Identity: obsidian `#090A0B`, champagne gold `#D6B675`, emerald `#006B50`, ivory `#F7F5EF`, graphite `#202326`. Use the tokens in `web/src/brand.css`; dark is the default and light must work too.
- Marcellus for display and figures, Hanken Grotesk for everything else. Both are bundled.
- Gold foil and guilloche mark LEGACY objects (emblem, card, receipt). Don't use them as general decoration.
- No grids of identical cards. Vary rhythm and hierarchy.
- Motion has to explain something: state change, spatial origin or progress. Keep it away from figures people need to read. Respect `prefers-reduced-motion`.
- Text contrast must be WCAG AA or better in both themes. Every interactive element needs a visible focus ring.
- Check layouts at 375, 768 and 1440 px before you merge.

## Layout
| Path | What |
|---|---|
| `web/` | Vite + React app (Vercel, Cloudflare Pages mirror) |
| `api/` | Node API (Render) |
| `supabase/` | Postgres schema, RLS, migrations |
| `docs/` | Architecture, integrations, skills |

## PR checklist
- [ ] Success criteria stated
- [ ] Tests added or updated
- [ ] Reduced-motion path checked
- [ ] No secrets, no fake claims of live money movement
