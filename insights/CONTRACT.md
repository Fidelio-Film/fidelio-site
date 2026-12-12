# `app-insights` response the Insights page reads (order 1930; BS9's function; rewritten for the real shape, order 2170)

POST `/functions/v1/app-insights`, `Authorization: Bearer <member access token>`, body `{"days": 90}` (how many days of history to return).
Answers **totals only**, and only for Nick's user id (401 no/invalid token, 403 anyone else, nothing in the body).

```jsonc
{
  "rows": [                                   // daily totals from app.insights_daily; one row per day per metric
    {"day": "2026-12-09", "metric": "library_copies", "value": 1105}
  ],
  // Optional, when the function adds them (order 2171). The page shows them when present, counts only until then:
  "themes": [{"theme": "Scanning", "n": 3}],
  "latest": [{"at": "2026-12-09", "text": "..."}]   // text is escaped by the page; "day" or "date" also accepted for "at"
}
```

## How the page reads the rows
Per metric, the **latest day's value** and its change from **7 days earlier** (the last row on or before that day). With under a week of days the change reads "since <first day>" instead of "on last week": never a made-up week. A small ink trend line is drawn once a metric has **3 or more days**.

| Metric | Words on the page | Sections |
|---|---|---|
| `members_active` | Members active | This week |
| `library_copies` | Copies in Libraries | This week, What they use |
| `house_memberships_live` | House Memberships | This week, Do they pay |
| `feedback_total` | Messages | This week, What they're saying |
| `wishlist_rows` | Wishlist entries | What they use |
| `lobby_cards` | Lobby Cards | What they use |
| `follows` | Follows | What they use |
| `film_societies` | Film Societies | What they use |
| `letterboxd_films_saved` | Letterboxd films saved | What they use |
| `ideas_total` | Ideas | What they're saying |

### Tutorial picks (order 2200; app migration 0145, order 2201)
One row per day per path, the **count for that day** (not a running total), from `tutorial_pick` events: `tutorial_cinephile`, `tutorial_collector`, `tutorial_casual`, `tutorial_host`, `tutorial_filmmaker`, `tutorial_skip`. The page's "Tutorial picks" section reads them itself (they are not in the table above, because a day's count is not a running total): Total across the rows it gets, then the latest 7 days from the first day any pick was counted, a path with no row on a counted day is 0, and an All line. No pick rows yet: "Begins when members first see the tutorials." **If 0145 names the metrics differently, change the six names in `PICKS` (insights.js); nothing else moves.**

Any other metric (today: `feedback_day`, `events_stored`) is **ignored, never shown raw**. A section with no metric yet reads "Begins when members open build 107." Do they come back and Does the scan work have no metric yet and show that line. The page never shows a figure that is not in the rows.
