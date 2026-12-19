"""Write the shared Avetre nav (header) into every page, and the shared footer into every page except the three
homes (Grace Bay Pavilion, Colombier House, Pink Sands Courtyard), which keep their own footers.

    python3 tools/build_nav.py

Source of truth: site/partials/nav.html (markup), site/nav.css (styles), site/nav.js (behaviour).
Each page gets the same nav; only these per-page settings differ:
  - cta: the button on the right. CONTACT opens the shared "Tell us the trip" pop-up (partials/request.html),
    which is written into the page whenever its header uses it; other labels lead to the page's own section
  - current: which item is underlined as the current page (stays, tci, sbh, bah, charter, access, owners, partners);
    the Stays or Charter dropdown is underlined too when the page is one of its items
  - sections: a second row of links to the page's own sections, underlined as you scroll past them;
    sub_aside: quiet information on the right of that row (Access: local times)
  - solid / bar="dark" / over: a white bar from the start / a see-through dark bar / see-through while over
    that element, then white
  - autohide: the header slides away while scrolling down (only the section row stays) and returns on scroll up
  - announcement: the green bar on top (Owners)

Home (index.html) is the guest-facing stays page; Owners (owners.html) is the owner pitch, and holds the
Privacy and Terms pop-ups. In the footer, stay links ({{S}}) are in-page on Home and owner links ({{O}}) are
in-page on Owners; elsewhere they point to those pages, and owners.html#privacy / #terms open the pop-ups there.

Each block sits between its markers (<!-- nav:start --> … <!-- nav:end -->, <!-- footer:start --> … <!-- footer:end -->)
and is replaced on every run. The script also keeps nav.css, nav.js and footer.css linked on each page, with a fresh
version so browsers reload them.
"""
import hashlib
import os
import re

SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "site")
ARROW = '<span class="cta-arrow" aria-hidden="true">→</span>'
# Contact: opens the shared "Tell us the trip" pop-up (partials/request.html), written into each page that uses it
# (it opens on Stay, or on Charter from the Charter page; visitors can switch between the two)
CONTACT = f'<button class="nav-cta" type="button" data-request="stay"><span>Contact</span>{ARROW}</button>'
CONTACT_CHARTER = CONTACT.replace('data-request="stay"', 'data-request="charter"')

ANNOUNCEMENT = """    <a class="announcement" href="#how-it-works">
      <span class="announcement-badge" aria-hidden="true">A</span>
      <span class="announcement-text">Now taking new homes in three Caribbean markets</span>
      <span class="announcement-cta">See where we operate <span aria-hidden="true">↗</span></span>
    </a>"""

PAGES = {
    # Home: the guest-facing stays page
    "index.html": dict(
        current="stays", home=True, solid=False, sub="", announcement="",
        cta=CONTACT),
    # Owners: the owner pitch (was Home); keeps the announcement bar and the Privacy / Terms pop-ups
    "owners.html": dict(
        current="owners", home=False, owners=True, solid=False, sub="", announcement=ANNOUNCEMENT,
        cta=CONTACT),
    "partners.html": dict(
        current="partners", home=False, solid=False, sub="", announcement="",
        cta=CONTACT),
    # Buy & Sell (was owners.html); not linked from the header or footer
    "buy-sell.html": dict(
        current=None, home=False, solid=False, sub="", announcement="",
        cta=CONTACT),
    # mockup: a concierge-led alternative to Stays; live but not linked from the header, footer or phone menu
    "villas.html": dict(
        current=None, home=False, solid=False, sub="", announcement="",
        cta=CONTACT),
    # Charter: a see-through dark bar over the stacked panels; Contact opens the request form
    "charter.html": dict(
        current="charter", home=False, solid=False, bar="dark", sub="", announcement="",
        cta=CONTACT_CHARTER),
    # Avetre Access: dark bar, with its own sections
    "access.html": dict(
        current="access", home=False, solid=False, bar="dark", autohide=True, announcement="",
        sections=[("included", "Membership"), ("network", "Network"), ("faq", "FAQ")],
        # local times on the right of the section row (filled in by the page's own script)
        sub_aside=('<p class="nav-sub-aside" aria-label="Local times">'
                   '<span><i>Providenciales</i> <time data-tz="America/Grand_Turk"></time></span>'
                   '<span><i>Gustavia</i> <time data-tz="America/St_Barthelemy"></time></span>'
                   '<span><i>Harbour Island</i> <time data-tz="America/Nassau"></time></span></p>'),
        cta=f'<a class="nav-cta" href="#apply"><span>Apply<span class="cta-long"> for access</span></span>{ARROW}</a>'),
}

# The three homes: see-through over the hero, white bar after it, the home's own sections below; own footers
HOME_SECTIONS = [("villa", "The villa"), ("location", "Location"), ("floors", "The house"),
                 ("amenities", "Amenities"), ("services", "Your stay"), ("stay", "Availability")]
for _page, _code in (("grace-bay-pavilion.html", "tci"), ("colombier-house.html", "sbh"), ("pink-sands-courtyard.html", "bah")):
    PAGES[_page] = dict(
        current=_code, home=False, solid=False, over="#hero", autohide=True, footer=False, announcement="",
        sections=HOME_SECTIONS,
        cta=f'<a class="nav-cta" href="#stay"><span><span class="cta-long">Check </span>Availability</span>{ARROW}</a>')


def render(tpl, cfg):
    out = tpl
    out = out.replace("{{BRAND}}", "#top" if cfg["home"] else "index.html")
    attrs = (" data-solid" if cfg.get("solid") else "") + (f' data-bar="{cfg["bar"]}"' if cfg.get("bar") else "")
    attrs += (f' data-over="{cfg["over"]}"' if cfg.get("over") else "") + (" data-autohide" if cfg.get("autohide") else "")
    out = out.replace("{{SOLID}}", attrs)
    out = out.replace("{{ANNOUNCEMENT}}\n", cfg["announcement"] + "\n" if cfg["announcement"] else "")
    sub = cfg.get("sub", "")
    if cfg.get("sections"):
        links = "".join(f'<a href="#{i}" data-spy="{i}">{label}</a>' for i, label in cfg["sections"])
        aside = cfg.get("sub_aside", "")
        sub = f'  <div class="nav-sub" role="navigation" aria-label="On this page"><div class="nav-sub-links">{links}</div>{aside}</div>'
    out = out.replace("{{SUB}}\n", sub + "\n" if sub else "")
    out = out.replace("{{CTA}}", cfg["cta"])
    out = out.replace("{{REQUEST}}\n", REQUEST if "data-request" in cfg["cta"] else "")
    out = out.replace("{{S}}", "" if cfg["home"] else "index.html")
    out = re.sub(r"\{\{SPY:([a-z-]+)\}\}", lambda m: f' data-spy="{m.group(1)}"' if cfg["home"] else "", out)
    out = out.replace("{{C}}", "" if cfg["current"] == "charter" else "charter.html")
    # a dropdown is underlined when the page is one of its items
    out = re.sub(r"\{\{GCUR:([a-z,-]+)\}\}", lambda m: " nav-group--current" if cfg["current"] in m.group(1).split(",") else "", out)
    out = re.sub(r"\{\{CUR:([a-z-]+)\}\}", lambda m: ' aria-current="page"' if cfg["current"] == m.group(1) else "", out)
    leftover = re.findall(r"\{\{[^}]+\}\}", out)
    assert not leftover, f"unfilled template tokens: {leftover}"
    return out


def render_footer(tpl, cfg):
    home, owners = cfg["home"], cfg.get("owners", False)
    out = tpl.replace("{{S}}", "" if home else "index.html").replace("{{TOP}}", "#top" if home else "index.html")
    out = out.replace("{{O}}", "" if owners else "owners.html")
    out = out.replace("{{PRIVACY}}", '<a href="#privacy" data-dialog="privacy-dialog">Privacy Policy</a>' if owners
                      else '<a href="owners.html#privacy">Privacy Policy</a>')
    out = out.replace("{{TERMS}}", '<a href="#terms" data-dialog="terms-dialog">Terms of Service</a>' if owners
                      else '<a href="owners.html#terms">Terms of Service</a>')
    leftover = re.findall(r"\{\{[^}]+\}\}", out)
    assert not leftover, f"unfilled footer tokens: {leftover}"
    return out


def replace_block(html, name, block, page):
    start, end = html.find(f"<!-- {name}:start"), html.find(f"<!-- {name}:end -->")
    assert start != -1 and end != -1, f"{page}: add <!-- {name}:start --> / <!-- {name}:end --> markers first"
    return html[:start] + block + html[end + len(f"<!-- {name}:end -->"):]


def asset_version():
    h = hashlib.sha1()
    for name in ("nav.css", "nav.js", "partials/nav.html", "partials/request.html", "footer.css", "partials/footer.html"):
        with open(os.path.join(SITE, name), "rb") as f:
            h.update(f.read())
    return h.hexdigest()[:8]


def link_assets(html, ver, nav=True, footer=True):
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
    elif '<link rel="stylesheet" href="type.css' in html:
        # before type.css, which stays last so its type layer wins
        html = html.replace('<link rel="stylesheet" href="type.css', f'{css}\n<link rel="stylesheet" href="type.css', 1)
    else:
        html = html.replace("</head>", f"{css}\n</head>", 1)
    if re.search(r'<link rel="stylesheet" href="footer\.css\?v=[^"]*"\s*/?>', html):
        html = re.sub(r'<link rel="stylesheet" href="footer\.css\?v=[^"]*"\s*/?>', fcss, html)
    elif footer:
        html = html.replace("</head>", f"{fcss}\n</head>", 1)
    if re.search(r'<script src="nav\.js\?v=[^"]*"></script>', html):
        html = re.sub(r'<script src="nav\.js\?v=[^"]*"></script>', js, html)
    else:
        # before the page's own scripts that follow the nav (not any small script in <head>), so the nav is ready first
        after = html.find("<!-- nav:end -->")
        first_script = re.compile(r"\n<script[ >]|\n\s*<script src=").search(html, after)
        idx = first_script.start() if first_script else html.rindex("</body>")
        html = html[:idx] + "\n" + js + html[idx:]
    return html


def main():
    global REQUEST
    with open(os.path.join(SITE, "partials", "request.html"), encoding="utf-8") as f:
        REQUEST = f.read()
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
        has_footer = cfg.get("footer", True)
        if has_footer:
            footer = render_footer(ftpl, cfg)
            if not has_nav:
                footer = footer.replace("\n<footer", "\n" + symbols + "\n<footer", 1)
            html = replace_block(html, "footer", footer, page)
        html = link_assets(html, ver, has_nav, has_footer)
        with open(path, "w", encoding="utf-8") as f:
            f.write(html)
        parts = " + ".join(p for p, on in (("nav", has_nav), ("footer", has_footer)) if on)
        print(f"{page}: {parts} written (assets v={ver})")


if __name__ == "__main__":
    main()
