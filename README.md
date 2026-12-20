# Dyonisos Fergadiotis · Portfolio

Personal portfolio for native Apple apps, live at [dyonisosfergadiotis.de](https://dyonisosfergadiotis.de).

## Projects

- **NewsFeeder** – focused RSS reader with offline reading and widgets (`projects/NF`)
- **PayScope** – shift, working-time, tip and expected-earnings workspace (`projects/PS`)
- **TrackSaver** – save the playing Spotify track to the right playlist (`projects/TS`)
- **Wetterblatt** – privacy-friendly weather journal (`projects/WB`)

## Design

An editorial, photographic CV. Full-page blocks alternate between paper and night; pinned scenes
move objects with scroll progress and let text flow in and out, in the spirit of Apple's product
pages. The CV section prints as a clean one-page PDF ("Save as PDF").

Scroll choreography is declared in HTML and driven by `js/site.js`:
`data-scene` (pinned section, exposes `--p`), `data-step`, `data-show`, `data-flow`,
`data-words`, `data-focus` and `data-theme`. Everything respects reduced motion.

## Structure

```text
.
├── index.html        Portfolio landing page
├── css/site.css      Styles for every page, incl. print CV
├── js/site.js        Scroll choreography and navigation
├── assets/           Portrait photo (full size + 960 px)
├── AppIcons/         App icons (256 px web exports)
├── icon/             Favicons and web manifest
├── projects/         One product page per app, with screenshots
└── scripts/          Swift helpers that render icon/celestial assets
```

## Run locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. No build step is required.

## Deployment

The site is static and deployed by Vercel from the `master` branch.
