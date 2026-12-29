# Shiki Vaahan — Engineering notes

Use Node 24 and `npm ci`, then `npm run dev`. `npm run lint`, `npm test`, `npm run build` and `npm run check` cover source, numerical checks, static export and strict types. Serve `out/` with `python -m http.server 8080 -d out`. Run `node tests/browser.mjs http://localhost:8080` after `npx playwright install chromium --only-shell`.

Add an MDX body under `articles/`, a unique stable slug, summary and related slug in `app/catalog.ts`, and the corresponding import and map entry in `app/[slug]/page.tsx`. Use dollar delimiters for maths and separate lines for display equations. Register optional React figures there as `Experiment`; keep numerical functions in `app/models.ts` and check them against independent references in `tests/models.mjs`. Cite original conditions and distinguish recorded runs from calculations. The catalogue drives navigation and the sitemap.

Push to main to publish the exported site via GitHub Actions. Pages source must remain GitHub Actions. No environment secrets or external data are required. The project design skill lives in `.agents/skills/emil-design-eng/`; verify detection with `omp render-system`.
