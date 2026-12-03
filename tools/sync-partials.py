#!/usr/bin/env python3
"""Copy the shared partials into every page.

Each page marks where a partial goes:

    <!-- partial:head -->      ... <!-- /partial:head -->
    <!-- partial:header -->    ... <!-- /partial:header -->
    <!-- partial:footer -->    ... <!-- /partial:footer -->

Everything between the markers is replaced with partials/<name>.html, with:
  - {{root}} -> relative path back to the site root ("" or "../"; "/" for 404.html)
  - aria-current="page" added to links that point at the page itself
  - data-current added to the Solutions / Platform trigger on pages in that folder

Usage (from the repo root):
    python tools/sync-partials.py              # every .html page
    python tools/sync-partials.py about.html   # just these pages
    python tools/sync-partials.py --check      # exit 1 if any page is out of date (no writes)

Standard library only. The output is plain static HTML that gets committed;
nothing runs at deploy time.
"""
from __future__ import annotations

import posixpath
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PARTIALS = ROOT / "partials"
SKIP_DIRS = {".git", ".github", "partials", "tools", "node_modules"}
SECTIONS = {"solutions", "platform"}
# GitHub Pages serves 404.html at whatever URL was missed (e.g. /a/b/c), so its
# links must be root-absolute. Assumes the site is served from the domain root.
ABSOLUTE_ROOT = {"404.html"}

BLOCK = re.compile(
    r"(?P<open><!-- partial:(?P<name>[\w-]+) -->)(?P<body>.*?)(?P<close><!-- /partial:(?P=name) -->)",
    re.S,
)
HREF = re.compile(r'href="(?P<href>[^"#?:]+\.html)"')


def find_pages() -> list[Path]:
    return sorted(
        p for p in ROOT.rglob("*.html")
        if not SKIP_DIRS.intersection(p.relative_to(ROOT).parts[:-1])
    )


def render(name: str, page_rel: str, cache: dict[str, str]) -> str:
    if name not in cache:
        src = PARTIALS / f"{name}.html"
        if not src.exists():
            raise SystemExit(f"error: {page_rel} uses unknown partial '{name}' ({src} not found)")
        cache[name] = src.read_text(encoding="utf-8").strip()

    page_dir = posixpath.dirname(page_rel)
    root = "/" if page_rel in ABSOLUTE_ROOT else "../" * page_rel.count("/")
    html = cache[name].replace("{{root}}", root)

    def mark_current(m: re.Match) -> str:
        target = posixpath.normpath(posixpath.join(page_dir, m["href"]))
        return f'{m[0]} aria-current="page"' if target == page_rel else m[0]

    html = HREF.sub(mark_current, html)

    section = page_rel.split("/", 1)[0] if "/" in page_rel else ""
    if section in SECTIONS:
        html = html.replace(f'data-section="{section}"', f'data-section="{section}" data-current')
    return html


def sync(page: Path, cache: dict[str, str]) -> tuple[str, str]:
    page_rel = page.resolve().relative_to(ROOT).as_posix()
    before = page.read_text(encoding="utf-8")
    after = BLOCK.sub(
        lambda m: f"{m['open']}\n{render(m['name'], page_rel, cache)}\n{m['close']}",
        before,
    )
    return before, after


def main(argv: list[str]) -> int:
    check = "--check" in argv
    args = [a for a in argv if a != "--check"]
    pages = [Path(a).resolve() for a in args] if args else find_pages()

    cache: dict[str, str] = {}
    changed = []
    for page in pages:
        before, after = sync(page, cache)
        if before != after:
            changed.append(page.relative_to(ROOT).as_posix())
            if not check:
                page.write_text(after, encoding="utf-8", newline="\n")

    verb = "out of date" if check else "updated"
    print(f"{len(changed)} of {len(pages)} page(s) {verb}" + (": " + ", ".join(changed) if changed else ""))
    return 1 if (check and changed) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
