# Shiki Vaahan — Engineering notes

Use Node 24 and `npm ci`, then `npm run dev`. `npm run lint`, `npm test`, `npm run build` and `npm run check` cover source, numerical checks, static export and strict types. Serve `out/` with `python -m http.server 8080 -d out`. Run `node tests/browser.mjs http://localhost:8080` after `npx playwright install chromium --only-shell`.

Add an MDX body under `articles/`, a stable slug, summary and related slug in `app/catalog.ts`, and the corresponding import and map entry in `app/[slug]/page.tsx`. Add its slug to the appropriate collection or standalone essay group. Collection entries are ordered reading paths; their summaries appear on the homepage, their introduction and suggested route at `/collections/<slug>/`. Articles keep their own URLs when regrouped. Use dollar delimiters for maths and separate lines for display equations. Import figures directly from `app/<slug>/`. Native outlines are built from second-level headings. The catalogue drives navigation and the sitemap.

Keep recorded measurements separate from simulations. Include a script, input conditions and independent checks for each new study. Checked-in data makes the web build independent of Python. Run the scripts from the project root; the article footnotes describe study-specific dependencies. The quadrature study uses NumPy/SciPy, the SparseIR recount uses Python 3.10+ with network access to pinned public records. `tests/models.mjs` compares the interactive spectrum with the assembled CSV and checks the control and floating-point calculations.

Push to main to publish the exported site via GitHub Actions. Pages source must remain GitHub Actions. No environment secrets or external data are required. Verify the project-local Impeccable skill with `omp render-system`.
