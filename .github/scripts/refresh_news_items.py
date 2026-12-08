#!/usr/bin/env python3
"""Refresh news/items.json from the catalog's public file (orders 1954 and 1961; no AI, no secret).

The catalog's daily job uploads the latest published stories to a public file; this script fetches it, checks it, and writes news/items.json only when it
differs. Exit 0: unchanged or written; exit 2: the file failed a check (nothing is written). Standard library only.
Usage: refresh_news_items.py [--url URL] [--file NEWS_ITEMS_JSON] [--from-file PATH]
"""
import argparse, json, os, re, sys, urllib.request

URL = "https://xtnxvgpbqhzgldrjvvcj.supabase.co/storage/v1/object/public/site-feeds/news/items.json"
KEYS = {"date", "headline", "label", "format", "street", "summary", "source"}
FORMATS = {"4K UHD", "Blu-ray", "4K UHD + Blu-ray", "DVD"}
DAY = re.compile(r"^\d{4}-\d{2}-\d{2}$")
MIN_ITEMS, MAX_ITEMS = 20, 80


def problems(items):
    """A list of what is wrong with the items (empty: valid)."""
    if not isinstance(items, list):
        return ["not a JSON array"]
    out = []
    if not MIN_ITEMS <= len(items) <= MAX_ITEMS:
        out.append(f"{len(items)} items (need {MIN_ITEMS} to {MAX_ITEMS})")
    last = None
    for n, i in enumerate(items, 1):
        if not isinstance(i, dict) or set(i) != KEYS:
            out.append(f"item {n}: keys are not exactly {sorted(KEYS)}")
            continue
        if not all(isinstance(i[k], str) for k in KEYS):
            out.append(f"item {n}: a value is not text")
            continue
        if not DAY.match(i["date"]):
            out.append(f"item {n}: date {i['date']!r}")
        elif last and i["date"] > last:
            out.append(f"item {n}: not newest first")
        last = i["date"] if DAY.match(i["date"]) else last
        if i["street"] and not DAY.match(i["street"]):
            out.append(f"item {n}: street {i['street']!r}")
        if i["format"] not in FORMATS:
            out.append(f"item {n}: format {i['format']!r}")
        if not i["headline"].strip() or not i["label"].strip() or not i["summary"].strip():
            out.append(f"item {n}: headline, label or summary empty")
        if not i["source"].startswith("https://") or " " in i["source"]:
            out.append(f"item {n}: source is not an https address")
        if re.search(r"[$£€]", i["summary"] + i["headline"]):
            out.append(f"item {n}: a price or currency sign")
    return out


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default=os.environ.get("NEWS_ITEMS_URL", URL))
    ap.add_argument("--file", default="news/items.json")
    ap.add_argument("--from-file")
    a = ap.parse_args(argv)
    if a.from_file:
        raw = open(a.from_file, "rb").read()
    else:
        req = urllib.request.Request(a.url, headers={"User-Agent": "fidelio-site-news-refresh"})
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
    try:
        items = json.loads(raw.decode("utf-8"))
    except ValueError as ex:
        print(f"the file is not JSON: {ex}")
        return 2
    bad = problems(items)
    if bad:
        print("the file failed its checks, nothing written:\n  " + "\n  ".join(bad[:20]))
        return 2
    text = json.dumps(items, indent=1, ensure_ascii=False) + "\n"
    old = open(a.file, encoding="utf-8").read() if os.path.exists(a.file) else ""
    if text == old:
        print(f"unchanged ({len(items)} items)")
        return 0
    with open(a.file, "w", encoding="utf-8") as fh:
        fh.write(text)
    print(f"written: {len(items)} items, newest {items[0]['date']}, oldest {items[-1]['date']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
