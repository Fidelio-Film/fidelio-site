#!/usr/bin/env python3
"""Renders one film page from f/_template/film.template.html (a Mustache subset: {{x}} escaped, {{#x}}..{{/x}} section, {{^x}}..{{/x}} inverted, {{.}} the item)
and one film's data. No dependencies, no network. Used by the Data Steward's job and by tests.
  python3 f/_template/render.py data.json out.html"""
import html, json, re, sys

TOKEN = re.compile(r"\{\{([#^/]?)\s*([A-Za-z0-9_.]+)\s*\}\}")


def parse(tpl):
    root, stack, pos = [], [], 0
    cur = root
    for m in TOKEN.finditer(tpl):
        cur.append(("t", tpl[pos:m.start()]))
        pos = m.end()
        kind, name = m.group(1), m.group(2)
        if kind in ("#", "^"):
            node = (kind, name, [])
            cur.append(node)
            stack.append(cur)
            cur = node[2]
        elif kind == "/":
            cur = stack.pop()
        else:
            cur.append(("v", name))
    cur.append(("t", tpl[pos:]))
    return root


def look(ctx, name):
    if name == ".":
        return ctx[-1]
    for c in reversed(ctx):
        if isinstance(c, dict) and name in c:
            return c[name]
    return None


def truthy(v):
    return bool(v) and v != 0


def render(nodes, ctx):
    out = []
    for n in nodes:
        if n[0] == "t":
            out.append(n[1])
        elif n[0] == "v":
            v = look(ctx, n[1])
            out.append("" if v is None else html.escape(str(v), quote=True))
        elif n[0] == "#":
            v = look(ctx, n[1])
            if isinstance(v, list):
                for item in v:
                    out.append(render(n[2], ctx + [item]))
            elif truthy(v):
                out.append(render(n[2], ctx + [v] if isinstance(v, dict) else ctx))
        else:
            if not truthy(look(ctx, n[1])):
                out.append(render(n[2], ctx))
    return "".join(out)


def page(template_text, data):
    if not isinstance(data.get("tmdb_id"), int) or data["tmdb_id"] <= 0 or not str(data.get("title") or "").strip():
        raise ValueError("a film page needs a positive whole tmdb_id and a title")
    return render(parse(template_text), [data])


if __name__ == "__main__":
    tpl = open(__file__.rsplit("/", 1)[0] + "/film.template.html", encoding="utf-8").read()
    with open(sys.argv[2], "w", encoding="utf-8") as fh:
        fh.write(page(tpl, json.load(open(sys.argv[1], encoding="utf-8"))))
