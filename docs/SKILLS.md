# Agent skills & tooling

These are the community skill packs the team wants agents to use. Star counts change and some names get forked or copied, so **check each repo URL and read its licence before you install it**. Put skills in `.claude/skills/` (project) or `~/.claude/skills/` (user).

## Workflow & engineering
| Skill | Use it for |
|---|---|
| Everything Claude Code (ECC) | Memory, security rules, research-first workflow |
| Karpathy-style rules | Think, then minimal and surgical edits, then loop until green (already in `AGENTS.md`) |
| Ponytail | Pragmatic senior-engineer guardrails |
| Anthropic Agent Skills (`anthropics/skills`) | Docs handling, code review, skill authoring |
| GStack | Specialist roles (QA, PM, debugger) and `/office-hours` |
| Addy Osmani agent skills | Performance audits, testing, architecture |
| GSD / BMAD Method | Spec-driven phases for large features |

## UI design (anti-slop)
| Skill | Use it for |
|---|---|
| UI UX Pro Max | Design system generation |
| Taste Skill | Art direction and multi-viewport visual checks |
| Impeccable | Design vocabulary plus critique and audit passes |
| Hallmark | Catching repetitive cards and template layouts |
| Superpowers | Brainstorm → plan → TDD → review loop |

## Context & research
| Tool | Use it for |
|---|---|
| Context7 (MCP, configured in `.mcp.json`) | Version-accurate library docs |
| Claude-Mem | Memory across sessions |
| Caveman | Token compression on long sessions |
| Graphify | Repo as a knowledge graph |
| Agent-Reach / Last30Days | Live web and community research |
| Humanizer | Removing AI patterns from copy and READMEs |

## MCP servers
Configured in `.mcp.json`: Context7, GitHub, Supabase, Vercel, Cloudflare, Sentry, Playwright.
Recommended next (Composio toolkits): Render, PostHog, Stripe, Linear, Slack, Resend, Figma, Notion, Twilio, Plaid, 21st.dev (UI components), Mobbin (fintech UI references).
