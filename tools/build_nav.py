"""Write the shared Avetre nav and footer into Home, Partners, Owners and Stays, and the shared footer into Charter.
(Charter keeps its own header; the property pages keep their own navs and footers and are never touched.)

    python3 tools/build_nav.py

Source of truth: site/partials/nav.html (markup), site/nav.css (styles), site/nav.js (behaviour).
Each page gets the same nav; only these per-page settings differ:
  - where the Contact button on the right leads (the page's own form)
  - which item is underlined as the current page
  - Home only: the announcement bar and section underlining as you scroll

The footer comes from site/partials/footer.html (markup) and site/footer.css (styles). On Home its links
are in-page anchors and Privacy / Terms open as pop-ups; elsewhere they point back to Home (index.html#privacy
and #terms open the same pop-ups there).

Each block sits between its markers (<!-- nav:start --> … <!-- nav:end -->, <!-- footer:start --> … <!-- footer:end -->)
and is replaced on every run. The script also keeps nav.css, nav.js and footer.css linked on each page, with a fresh
version so browsers reload them.
"""
import hashlib
import os
import re

SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
ARROW = '<span class="cta-arrow" aria-hidden="true">→</span>'

ANNOUNCEMENT = """    <a class="announcement" href="#how-it-works">
      <span class="announcement-badge" aria-hidden="true">A</span>
      <span class="announcement-text">Now taking new homes in three Caribbean markets</span>
      <span class="announcement-cta">See where we operate <span aria-hidden="true">↗</span></span>
    </a>"""

PAGES = {
    "index.html": dict(
        current=None, home=True, solid=False, sub="", announcement=ANNOUNCEMENT,
        cta=f'<a class="nav-cta" href="#property-review"><span>Contact</span>{ARROW}</a>'),
    "partners.html": dict(
        current="partners", home=False, solid=False, sub="", announcement="",
        cta=f'<a class="nav-cta" href="#apply" data-form="apply"><span>Contact</span>{ARROW}</a>'),
    "owners.html": dict(
        current="owners", home=False, solid=False, sub="", announcement="",
        cta=f'<a class="nav-cta" href="#introduce"><span>Contact</span>{ARROW}</a>'),
    "stays.html": dict(
        current="stays", home=False, solid=False, sub="", announcement="",
        cta=f'<a class="nav-cta" href="#enquire"><span>Contact</span>{ARROW}</a>'),
    # footer only: Charter's header is its own (it changes colour with the panels)
    "charter.html": dict(nav=False, home=False),
}


def render(tpl, cfg):
    out = tpl
    out = out.replace("{{H}}", "" if cfg["home"] else "index.html")
    out = out.replace("{{BRAND}}", "#top" if cfg["home"] else "index.html")
    out = out.replace("{{SOLID}}", cfg.get("attrs") or (" data-solid" if cfg["solid"] else ""))
    out = out.replace("{{ANNOUNCEMENT}}\n", cfg["announcement"] + "\n" if cfg["announcement"] else "")
    out = out.replace("{{SUB}}\n", cfg["sub"] + "\n" if cfg["sub"] else "")
    out = out.replace("{{CTA}}", cfg["cta"])
    out = re.sub(r"\{\{SPY:([a-z-]+)\}\}", lambda m: f' data-spy="{m.group(1)}"' if cfg["home"] else "", out)
    out = re.sub(r"\{\{CUR:([a-z-]+)\}\}", lambda m: ' aria-current="page"' if cfg["current"] == m.group(1) else "", out)
    leftover = re.findall(r"\{\{[^}]+\}\}", out)
    assert not leftover, f"unfilled template tokens: {leftover}"
    return out


def render_footer(tpl, cfg):
    home = cfg["home"]
    out = tpl.replace("{{H}}", "" if home else "index.html").replace("{{TOP}}", "#top" if home else "index.html")
    out = out.replace("{{PRIVACY}}", '<a href="#privacy" data-dialog="privacy-dialog">Privacy Policy</a>' if home
                      else '<a href="index.html#privacy">Privacy Policy</a>')
    out = out.replace("{{TERMS}}", '<a href="#terms" data-dialog="terms-dialog">Terms of Service</a>' if home
                      else '<a href="index.html#terms">Terms of Service</a>')
    leftover = re.findall(r"\{\{[^}]+\}\}", out)
    assert not leftover, f"unfilled footer tokens: {leftover}"
    return out


def replace_block(html, name, block, page):
    start, end = html.find(f"<!-- {name}:start"), html.find(f"<!-- {name}:end -->")
    assert start != -1 and end != -1, f"{page}: add <!-- {name}:start --> / <!-- {name}:end --> markers first"
    return html[:start] + block + html[end + len(f"<!-- {name}:end -->"):]


def asset_version():
    h = hashlib.sha1()
    for name in ("nav.css", "nav.js", "partials/nav.html", "footer.css", "partials/footer.html"):
        with open(os.path.join(SITE, name), "rb") as f:
            h.update(f.read())
    return h.hexdigest()[:8]


def link_assets(html, ver, nav=True):
    css = f'<link rel="stylesheet" href="nav.css?v={ver}">'
    fcss = f'<link rel="stylesheet" href="footer.css?v={ver}">'
    js = f'<script src="nav.js?v={ver}"></script>'
    if not nav:
        if re.search(r'<link rel="stylesheet" href="footer\.css\?v=[^"]*"\s*/?>', html):
            return re.sub(r'<link rel="stylesheet" href="footer\.css\?v=[^"]*"\s*/?>', fcss, html)
        # before type.css, which stays last so its type layer wins
        if '<link rel="stylesheet" href="type.css' in html:
            return html.replace('<link rel="stylesheet" href="type.css', f'{fcss}\n<link rel="stylesheet" href="type.css', 1)
        return html.replace("</head>", f"{fcss}\n</head>", 1)
    if re.search(r'<link rel="stylesheet" href="nav\.css\?v=[^"]*"\s*/?>', html):
        html = re.sub(r'<link rel="stylesheet" href="nav\.css\?v=[^"]*"\s*/?>', css, html)
    else:
        html = html.replace("</head>", f"{css}\n</head>", 1)
    if re.search(r'<link rel="stylesheet" href="footer\.css\?v=[^"]*"\s*/?>', html):
        html = re.sub(r'<link rel="stylesheet" href="footer\.css\?v=[^"]*"\s*/?>', fcss, html)
    else:
        html = html.replace("</head>", f"{fcss}\n</head>", 1)
    if re.search(r'<script src="nav\.js\?v=[^"]*"></script>', html):
        html = re.sub(r'<script src="nav\.js\?v=[^"]*"></script>', js, html)
    else:
        # before the page's own scripts, so the nav is ready first
        first_script = re.search(r"\n<script[ >]|\n\s*<script src=", html)
        idx = first_script.start() if first_script else html.rindex("</body>")
        html = html[:idx] + "\n" + js + html[idx:]
    return html


def main():
    with open(os.path.join(SITE, "partials", "nav.html"), encoding="utf-8") as f:
        tpl = f.read().rstrip("\n")
    with open(os.path.join(SITE, "partials", "footer.html"), encoding="utf-8") as f:
        ftpl = f.read().rstrip("\n")
    # the logo drawings the footer's logo points at; a footer-only page carries its own copy
    symbols = tpl[tpl.index('<svg width="0"'):]
    symbols = symbols[:symbols.index("</svg>") + len("</svg>")]
    ver = asset_version()
    for page, cfg in PAGES.items():
        path = os.path.join(SITE, page)
        with open(path, encoding="utf-8") as f:
            html = f.read()
        has_nav = cfg.get("nav", True)
        if has_nav:
            html = replace_block(html, "nav", render(tpl, cfg), page)
        footer = render_footer(ftpl, cfg)
        if not has_nav:
            footer = footer.replace("\n<footer", "\n" + symbols + "\n<footer", 1)
        html = replace_block(html, "footer", footer, page)
        html = link_assets(html, ver, has_nav)
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)
        print(f"{page}: {'nav + footer' if has_nav else 'footer'} written (assets v={ver})")


if __name__ == "__main__":
    main()
