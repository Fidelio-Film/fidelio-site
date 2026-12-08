# `app-insights` response the Insights page reads (order 1930; BS9's function, order 1928)

POST `/functions/v1/app-insights`, `Authorization: Bearer <member access token>`, body `{}`.
Answers **totals only**, and only for Nick's user id (401 no/invalid token, 403 anyone else, nothing in the body).
Every top-level key may be `null` or absent: the page then shows "Begins with build 104" for that section, never a placeholder number.

```jsonc
{
  "week_start": "2026-12-01", "week_end": "2026-12-07",        // the week being read (Mon..Sun, Pacific)
  "this_week": {                                                // each: {now, prev} (prev = the week before) or null
    "active_households": {"now": 0, "prev": 0},
    "returning_households": {"now": 0, "prev": 0},              // active this week, first seen in an earlier week
    "new_households": {"now": 0, "prev": 0},
    "active_installs": {"now": 0, "prev": 0}
  },
  "use": { "items": [                                           // plain list, in display order; now/prev null = not counted yet
    {"label": "Features opened", "now": 0, "prev": 0}           // feature_opened
    // Discs added to a Library, Wishlist adds, Lobby Cards made, Follows, Film Society joins, Letterboxd imports
  ]},
  "return": {
    "daily":   [{"day": "2026-11-10", "n": 0}],                 // installs in use per day, last 28 days, oldest first
    "weekly":  [{"week": "2026-11-30", "n": 0}],                // installs in use per week, oldest first
    "cohorts": [{"week": "2026-11-09", "size": 0, "returned": [100, 71, 57]}]   // % of that first-week group active in week 1, 2, 3...
  },
  "pay": {
    "steps": [                                                  // in order; "short" is the step's own short name ("views", "trials")
      {"label": "Opened the membership page", "n": 0, "short": "views"},
      {"label": "Started the free days",      "n": 0, "short": "trials"},
      {"label": "Founding Members",           "n": 0, "short": "Founding Members"}
    ],
    "renewals": null                                            // later: {"n": 0}
  },
  "scan": { "match_rate": 0.0, "gate": 0.9, "scans": 0,
    "top_missed": [{"gtin": "00715515237617", "misses": 0, "title": null}] },
  "say": { "themes": [{"theme": "Scanning", "n": 0}],
    "latest": [{"at": "2026-12-06", "text": "..."}] }           // text is escaped by the page
}
```
