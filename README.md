# Avetre website

The static website for Avetre, full-service luxury villa management in Turks & Caicos, St. Barts and the Bahamas.

Plain HTML, CSS and JavaScript with no framework or build step beyond the shared header and footer.

## Pages

All pages live in `site/`:

| Page | File |
| --- | --- |
| Home (stays, for guests) | `index.html` |
| Owners (villa management) | `owners.html` |
| Partners | `partners.html` |
| Buy & Sell | `buy-sell.html` |
| Villas (mockup) | `villas.html` |
| Charter | `charter.html` |
| Grace Bay Pavilion (Turks & Caicos) | `grace-bay-pavilion.html` |
| Colombier House (St. Barts) | `colombier-house.html` |
| Pink Sands Courtyard (Bahamas) | `pink-sands-courtyard.html` |

Buy & Sell and Villas are live pages but are not linked from the header, footer or phone menu.

## Run it locally

```bash
python3 -m http.server 4174 --bind 127.0.0.1 --directory site
```

Then open http://localhost:4174.

## Header and footer

The header (`site/partials/nav.html`) and footer (`site/partials/footer.html`) are shared. Edit the partial, then rebuild so every page gets the change:

```bash
python3 tools/build_nav.py
```

The script writes the same header into every page, and the footer into every page except the three homes (which keep their own footers). It also refreshes the `?v=` versions on the shared stylesheets so browsers pick up changes.

Each page's header settings are in `PAGES` in `tools/build_nav.py`: the button on the right, the current page, a row of links to the page's own sections, a white or dark see-through bar, and whether it slides away while scrolling down.

## Styles

- `site/styles.css`: Home page styles.
- `site/nav.css`, `site/footer.css`, `site/nav.js`: shared header and footer.
- `site/type.css`: the shared type layer (Cormorant Garamond for headlines, Inter for everything else), linked last on every page.

When you change a stylesheet that a page links with a fixed `?v=` value, bump that value so browsers don't keep the old copy.

## Publishing

The live site is https://avetre.com, served by GitHub Pages from the `gh-pages` branch, which holds the contents of `site/`. After committing changes to `main`, publish them with:

```bash
git fetch origin gh-pages
SPLIT=$(git subtree split --prefix site main)
git push origin "$(git commit-tree "$SPLIT^{tree}" -p origin/gh-pages -p "$SPLIT" -m 'Publish site')":refs/heads/gh-pages
```

This adds a commit on top of whatever `gh-pages` holds, so it never needs a force push. That matters because GitHub writes its own commits to `gh-pages` whenever the custom domain is changed in the repo's Pages settings. GitHub Pages picks up the push within a minute or two. HTTPS is enforced; the certificate covers avetre.com and www.avetre.com and GitHub renews it automatically. DNS for avetre.com is at GoDaddy: four A records for `@` (185.199.108.153, .109.153, .110.153, .111.153) and a CNAME for `www` to `wafiasgar.github.io`. Email records (Microsoft 365) live there too and must stay as they are.
