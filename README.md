# Dyonisos Fergadiotis · Portfolio

Personal portfolio for native Apple apps, live at [dyonisosfergadiotis.de](https://dyonisosfergadiotis.de).

## Projects

- **NewsFeeder** – focused RSS reader with offline reading and widgets (`projects/NF`)
- **PayScope** – shift, working-time, tip and expected-earnings workspace (`projects/PS`)
- **TrackSaver** – save the playing Spotify track to the right playlist (`projects/TS`)
- **Wetterblatt** – privacy-friendly weather journal (`projects/WB`)

## Design

A SwiftUI-inspired design system in a single stylesheet: system colors with automatic dark mode,
inset grouped lists, segmented pickers, `.borderedProminent`-style buttons, material navigation bar
and spring-like reveal motion (respecting reduced motion).

## Structure

```text
.
├── index.html        Portfolio landing page
├── css/ui.css        The shared design system for every page
├── js/ui.js          Navigation bar, reveal motion, segmented pickers
├── assets/           Portrait and the SF-Symbols-style icon sprite (symbols.svg)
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
