# Avetre website

The static website for Avetre, full-service luxury villa management in Turks & Caicos, St. Barts and the Bahamas.

Plain HTML, CSS and JavaScript with no framework or build step beyond the shared header and footer.

## Pages

All pages live in `site/`:

| Page | File |
| --- | --- |
| Home | `index.html` |
| Partners | `partners.html` |
| Owners | `owners.html` |
| Charter | `charter.html` |
| Grace Bay Pavilion (Turks & Caicos) | `grace-bay-pavilion.html` |
| Colombier House (St. Barts) | `colombier-house.html` |
| Pink Sands Courtyard (Bahamas) | `pink-sands-courtyard.html` |

Charter and Owners are live pages but are not linked from the header, footer or phone menu.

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

The script writes the header and footer into Home, Partners and Owners, the footer into Charter (which keeps its own header), and refreshes the `?v=` versions on the shared stylesheets so browsers pick up changes.

## Styles

- `site/styles.css`: Home page styles.
- `site/nav.css`, `site/footer.css`, `site/nav.js`: shared header and footer.
- `site/type.css`: the shared type layer (Cormorant Garamond for headlines, Inter for everything else), linked last on every page.

When you change a stylesheet that a page links with a fixed `?v=` value, bump that value so browsers don't keep the old copy.
