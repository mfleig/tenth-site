<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# TENTH project

Update this file in the same change whenever routes, product behavior, languages, demo data, or verification steps change. Leave the Next.js managed blocks above intact.

## Product

Frontend-only Next.js static export for the TENTH XR studio and the fictional Aster House real estate prototype.

- `/` chooses English or Spanish from the saved choice or browser language, then opens `/en/` or `/es/`.
- Studio home, `/experience/` Unity teaser, `/demo/agents/`, `/demo/developers/`, and `/properties/aster-house/`.
- The Tenth Experience teaser is visual only. No Unity build is integrated.
- Unit 304 has the optional Three.js tour. Other units use floor plans.
- Demo edits stay in this browser at `tenth:aster-house:v2`. Buyer links include the locale and public unit or room ids only.
- GitHub Pages publishes the static `out/` directory through `.github/workflows/pages.yml`, not the repository root. The project URL uses `PAGES_BASE_PATH=/tenth-site`. Local `npm run dev` keeps an empty base path.

## Languages

English (`en`) and Spanish (`es`) are both required for every user-facing string. Add copy to both dictionaries in [lib/i18n/messages.ts](lib/i18n/messages.ts). Keep status, stage, room, and layout ids stable and translate their labels. Generated activity is stored as an event, not an English sentence. Notes typed by someone stay in the language they typed. The EN/ES control is in the navigation and preserves the path and query. Static export cannot use the Next.js `i18n` config.

## Verify

`npm run lint`, `npm run typecheck`, and `npm run test:e2e`.
