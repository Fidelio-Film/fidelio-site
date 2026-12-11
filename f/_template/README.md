# Film page: template and rules

For the Data Steward's job (fidelio-catalog order 2018, Nick, Wed 9 Dec 2026: "Yes, build /f/ page"; rule line in the catalog's CLAUDE.md, "Film pages on fidelio.film"). The job writes `f/<TMDB movie id>/index.html` and nothing else in this repository, from `film.template.html` with `render.py`.

- **What a page is:** one small page per film a member owns, movies only: the film's title and year, its TMDB poster (hot-linked from the catalog's own public bucket, never TMDB's server) or the plain typographic plate when there is none, one line "On Fidelio.", an "Open in Fidelio" button and, once `app_store_url` is set, an App Store button.
- **Never on a page:** a price, spec, label, format, barcode, extras, edition or member data of any kind, or anything about who owns the film.
- **`noindex` on every page** (`<meta name="robots" content="noindex">`; robots.txt does NOT disallow `/f/`, so link-preview crawlers can read the page: Nick, order 2049).
- **A page is never removed** when a copy is retired: a shared link keeps working. The set only grows.
- **Data shape:** `example.json`. Only `tmdb_id` (a positive whole number) and `title` are required; `render.py` refuses a page without them and escapes every value. No JavaScript, no framework, Fidelio's own colours and type (`/assets/edition.css`, `/e/_template/prices.css`, `film.css`).
- **"Open in Fidelio"** is `fidelio://f/<id>` (like the edition page's), for a browser that stays on the page; a shared `https://fidelio.film/f/<id>` link opens the app at that film once the app handles `/f/*` (a later Build order); the `/f/*` line is in `.well-known/apple-app-site-association`.
- **App Store button:** shown only when the data carries `app_store_url` (an https address on apps.apple.com); left out until the app is on the App Store.
