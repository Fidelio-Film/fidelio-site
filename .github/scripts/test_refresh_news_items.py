import copy, json, os, sys, tempfile, unittest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import refresh_news_items as r


def item(day, n=0):
    return {"date": day, "headline": f"Arrow Video announces T{n} on Blu-ray", "label": "Arrow Video", "format": "Blu-ray", "street": "2027-01-01",
            "summary": f"Arrow Video announced T{n} for release on Blu-ray.", "source": f"https://www.arrowfilms.com/p/t{n}"}


def good(n=30):
    return [item("2026-12-04" if k < 10 else "2026-12-01", k) for k in range(n)]


class Checks(unittest.TestCase):
    def test_a_good_list_passes(self):
        self.assertEqual(r.problems(good()), [])

    def test_the_count_keys_formats_sources_and_prices_are_checked(self):
        self.assertTrue(r.problems(good(5)))
        self.assertTrue(r.problems(good(90)))
        for edit in (lambda i: i.pop("label"), lambda i: i.update(extra="x"), lambda i: i.update(format="VHS"), lambda i: i.update(source="http://x.test/a"),
                     lambda i: i.update(summary="On sale for $19.99."), lambda i: i.update(street="Feb 2027"), lambda i: i.update(label=" ")):
            items = good(); edit(items[3])
            self.assertTrue(r.problems(items), items[3])

    def test_newest_first(self):
        items = good(); items[0]["date"] = "2026-11-01"
        self.assertTrue(r.problems(items))
        self.assertTrue(r.problems({"a": 1}))


class Run(unittest.TestCase):
    def run_with(self, content, existing=None):
        d = tempfile.mkdtemp()
        src, dst = os.path.join(d, "src.json"), os.path.join(d, "items.json")
        open(src, "w").write(content if isinstance(content, str) else json.dumps(content))
        if existing is not None:
            open(dst, "w").write(existing)
        code = r.main(["--from-file", src, "--file", dst])
        return code, (open(dst).read() if os.path.exists(dst) else None)

    def test_writes_only_a_valid_changed_list(self):
        code, out = self.run_with(good())
        self.assertEqual((code, json.loads(out)), (0, good()))
        code, out2 = self.run_with(good(), existing=out)
        self.assertEqual((code, out2), (0, out))
        code, out3 = self.run_with(good(5), existing=out)
        self.assertEqual((code, out3), (2, out))
        code, out4 = self.run_with("not json", existing=out)
        self.assertEqual((code, out4), (2, out))


if __name__ == "__main__":
    unittest.main()
