# TENTH

One frontend-only Next.js project for the TENTH studio and its real estate sales prototype.

## Run locally

Use Node.js 22+.

```sh
npm ci
npm run dev
```

`/` asks for a language, then opens English or Spanish. Every page below also exists under `/es/`.

- `/en/` — Studio landing page and portfolio categories.
- `/en/experience/` — Visual teaser for the future Unity browser experience.
- `/en/demo/agents/` — Lead pipeline, shortlists, notes, next actions, and tour links.
- `/en/demo/developers/` — Inventory, floor maps, and sale prices.
- `/en/properties/aster-house/?unit=304&room=living` — Public deep link with a 2D plan and optional Three.js tour.

The EN/ES control is in the navigation. It keeps the current page and query, and remembers the choice in this browser. User-facing copy lives in both dictionaries in `lib/i18n/messages.ts`.

## GitHub Pages

The published site is [https://mfleig.github.io/tenth-site/](https://mfleig.github.io/tenth-site/). Pages must use the GitHub Actions source. Pushing to `master` builds `out/` with the `/tenth-site` base path and deploys that directory. Local development does not use the base path.

## Walk through the demo

1. Open `/en/demo/agents/`. Select Maya Chen, shortlist Unit 304, copy the buyer link, and log the share. Move Maya to **Tour shared** or **Offer made**. Use **ES** in the navigation to see the same workspace in Spanish.
2. Open the link in a fresh browser session. Select **Explore in 3D** and choose a room. The floor plan is usable without WebGL.
3. In Developers, select Unit 304 on Floor 3 from the map or list. Mark it sold and enter a final price, for example $682,000. The asking price remains $695,000.
4. Return to Agents. Unit 304 shows as sold; close the lead manually. Use **Reset demo** to replay.

The property and all leads are fictional. Demo edits stay in local storage on the same origin and browser under `tenth:aster-house:v2`. Buyer links include the current language plus the public unit and room IDs. They don’t carry leads, sales, or inventory changes. The demo doesn’t send messages or track delivery. To share a link with another device, use a hosted static preview rather than `localhost`.

## Verify and build

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run build` exports the site to `out/`. Serve that directory with a static host that supports directory `index.html` files, or run `node scripts/serve-static.mjs` for a local preview. The Playwright suite tests the production static export.
