# Hrishita Paul (リシタ・ポール) — Artist Portfolio

Multilingual (English / Français / Italiano / 日本語) static portfolio website for Printmaker Artist **Hrishita Paul**, hosted on **GitHub Pages** at `https://hrishitapaul.github.io/`.

## Structure

- `index.html` — English portfolio (`/`) featuring hero slideshow, 4 curated archive views (Grid, Walk, Index, Atelier), Biography, Artist Statement, Exhibitions (2022–2026), and Contact
- `fr/index.html`, `it/index.html`, `ja/index.html` — Dedicated static localized pages with self-referencing canonical URLs, translated metadata, and reciprocal `hreflang` links
- `privacy.html` & `terms.html` — Privacy Policy and Terms of Use / Copyright Notice
- `styles.css` — Printmaking-atelier editorial styling with Daylight / Nocturne gallery lighting
- `script.js` — Multilingual UI & artwork metadata, medium filter, 4 gallery views, WebGL hero ripple lens, and lightbox with true-scale room view
- `assets/hrishita-paul-printmaker-artist.jpg` — Artist portrait
- `assets/hrishita-paul-logo.png` & `assets/hrishita-paul-seal-sm.png` — Vermilion horse seal mark master and lightweight web seal
- `assets/works/work-01.jpg` … `work-15.jpg` — 15 printmaking artworks (Collagraph, Mokuhanga, Woodcut, Etching Viscosity)
- `sitemap.xml` & `robots.txt` — Search engine crawl and image sitemap directives

## Adding More Artworks

1. Place new optimized image files in `assets/works/`.
2. Add a matching entry to the `WORKS` array in `script.js`.
3. Update `index.html`, `fr/index.html`, `it/index.html`, `ja/index.html` (JSON-LD & `<noscript>` list), and `sitemap.xml`.
4. Commit and push to `main` via GitHub Desktop.
