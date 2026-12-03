# DAJ Plumbing & Heating: website

A static website with no build step: plain HTML, CSS and JavaScript. It can be hosted anywhere (Vercel, Netlify, GitHub Pages, any web host).

## Preview locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000.

## Structure
- `index.html`: the home page (hero, before/after slider, projects, ensuite journey, services, about, reviews, areas, contact)
- `terms.html`, `privacy.html`: legal pages, carried over from the old site
- `css/styles.css`: all styles
- `js/projects.js`: project data (titles, descriptions, photos)
- `js/main.js`: animations, slider, gallery pop-up, reviews, quote form
- `assets/`: original photos as supplied
- `img/`: web-optimised WebP versions generated from `assets/`
- `content/`: business info scraped from the old site

## Adding a project
1. Put the photos in `assets/projects/<new-folder>/` as `.jpg` (for example `before.jpg`, `after.jpg`).
2. Run `bash scripts/optimise-images.sh`.
3. Add an entry to `js/projects.js` (copy an existing one).

## Still to do
- Add the Gas Safe registration number, and the official Gas Safe badge if wanted.
- The quote form opens the visitor's email app (no server needed). To have enquiries sent straight to the inbox, connect a form service such as Formspree or Web3Forms.
- The privacy policy mentions Google Analytics. Add analytics or update that line.
