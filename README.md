# Portfolio

Personal portfolio site of Dajin (Daiyun Chen), a high school student in Harlingen, Texas.

Static single-page site: plain HTML, CSS and JavaScript. No build step.

## Files

- `index.html` — page content: selected work, more repos, now, about
- `styles.css` — paper-and-ink design, sticky index, mobile layout
- `script.js` — section highlight, local time, anime.js motion
- `favicon.svg` — site icon
- `images/` — live snapshots of Occultation and Project Icarus (WebP, 1440×900)
- `vendor/anime.min.js` — anime.js v3.2.2, MIT license (`vendor/anime.LICENSE.md`)

## Snapshots

Captured from the live sites with headless Chrome on December 17, 2026 at 1440×900, saved as WebP. Synapse, Copiliot, Cinder and Alearn have no live page or show only a placeholder, so they stay text-only.

## Motion

anime.js draws the red margin rule, settles the project entries once on load, and adds small hover/open tweens on the margin notes. Motion is skipped when `prefers-reduced-motion: reduce` is set. With JavaScript off, the page stays fully visible.

## Type

Fraunces and Instrument Sans, loaded from Google Fonts (SIL Open Font License).

## Run locally

Open `index.html` in a browser.

## Live site

https://dajinbuuuu-alt.github.io/Portfolio/
