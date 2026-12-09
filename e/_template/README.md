# Public edition page: template and rules

For the Data Steward's job (issue #1021 D, Nick's answers of Tue 1 Dec 2026, `docs/plans/2026-10-23-public-edition-pages.md` section 9 in fidelio-app). The job writes `e/<slug>/index.html` (and `cover.jpg`) from `edition.template.html` and the edition's public facts, and writes only inside `e/`.

- **Template:** `edition.template.html`, Mustache-style (`{{name}}` escapes HTML; `{{#x}}…{{/x}}` shows a section when `x` is present and non-empty, and walks a list; `{{^x}}…{{/x}}` shows when it is not). The data's shape is `example.json` (made up).
- **Styles:** the site's `/assets/edition.css` (unchanged) plus `prices.css` here, for the price rows and the "Open in Fidelio" button. Fidelio's colors and type only; no JavaScript, no framework.
- **`noindex` on every page** (`<meta name="robots" content="noindex">`; robots.txt does NOT disallow `/e/`, so link-preview crawlers can read the page: Nick, order 2049). A page exists only when a member shares that edition.
- **Cover shown** (`cover.jpg` beside the page, with its credit line when there is one); with none, the typographic plate.
- **Every price with the time it was last checked, never dropped when stale:** one row per store (`store`, `amount`, `checked` as text such as "Dec 1, 9:10 a.m. PT"). A store links out only with its `buy_url` from the read layer (default-deny, as in the app), `rel="sponsored noopener"`, and then the commission line shows once (`has_links`).
- **No member data anywhere:** no shelves, owner counts, Second Run listings or names.
- **"Open in Fidelio"** is a plain link to `fidelio://e/<slug>`, for a browser that stays on the page; on a phone with Fidelio, tapping the shared `https://fidelio.film/e/<slug>` link opens the app at that edition once `/e/*` is in `.well-known/apple-app-site-association` (the Data Steward's one-line change, the day before the build that handles it).
- **Escape every value;** never put a key or a signed URL in a page.
- The older hand-made pages in `e/<slug>/` are the Business chat's and are left alone.
