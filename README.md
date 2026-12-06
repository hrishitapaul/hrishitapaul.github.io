# Hrishita Paul (リシタ・ポール) — Artist Portfolio

Bilingual (English / 日本語) static portfolio website for Printmaker Artist **Hrishita Paul**, designed for deployment on **GitHub Pages** at `https://hrishitapaul.github.io/`.

## Structure

- `index.html` — Main single-page portfolio (Hero, Artist Statement & Education, Portfolio PDF & Discipline Plates, Techniques Matrix, Exhibitions 2022–2026, Contact)
- `styles.css` — Printmaking-atelier editorial styling
- `script.js` — EN/日本語 language toggle, medium filter, inline PDF preview toggle, and lightbox modal
- `assets/portrait.jpg` — Artist portrait
- `assets/works/` — Optional folder for adding individual artwork images

## How to Publish on GitHub Pages (`https://github.com/hrishitapaul`)

1. Sign in to GitHub at `https://github.com/hrishitapaul`.
2. Click **New repository** and name it exactly **`hrishitapaul.github.io`** (set visibility to **Public**).
3. Click **uploading an existing file** (or push via Git) and upload all files & folders from this directory (`index.html`, `styles.css`, `script.js`, `.nojekyll`, `README.md`, and `assets/`).
4. Commit the files to the `main` branch.
5. Open **Settings → Pages** and confirm **Deploy from a branch** (`main` / `/ (root)`) is selected.
6. Your portfolio will go live within 1–2 minutes at **`https://hrishitapaul.github.io/`**.

## Adding Your Own Artwork Images

By default, the discipline cards display custom printmaking vector motifs alongside your Google Drive Portfolio PDF (`Preview PDF Inline` / `View Full PDF`). To replace any card with a real photo of your print or artwork:

1. Place your image inside `assets/works/` (for example, `assets/works/woodcut-01.jpg`).
2. Open `script.js`, find the matching item in the `PLATES` array, and set:
   ```js
   image: "assets/works/woodcut-01.jpg",
   ```
3. You can also add new cards by duplicating an object in `PLATES`.
