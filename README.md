# Portfolio

Personal portfolio site of Dajin (Daiyun Chen), a 14-year-old high school freshman in Harlingen, Texas.

Static multi-page site: plain HTML, CSS and JavaScript. No build step.

## Pages

- `index.html` — overview: selected work (five main projects), more repos, now, about
- `projects/cinder/index.html` — Cinder
- `projects/occultation/index.html` — Occultation
- `projects/project-icarus/index.html` — Project Icarus (repo named VideoGame)
- `projects/synapse/index.html` — Synapse (repo named TSA-Webmaster)
- `projects/nstokes/index.html` — nStokes (live demo at https://dajinbuuuu-alt.github.io/nStokes/); the old `projects/copiliot/` URL redirects to it

Each project page is a folder with `index.html`, so it loads at `/Portfolio/projects/<name>/`.

## Shared files

- `styles.css` — paper-and-ink design, sticky index, project cards, project pages, mobile layout
- `script.js` — local time, section highlight, anime.js motion (home intro, project-page entrance, margin notes), in-place text editing ("Edit text" saves in this browser; "Save to site" commits the edited page HTML to GitHub `main` using a fine-grained token)
- `favicon.svg` — site icon
- `images/` — real WebP snapshots (1440×900, captured December 17, 2026 with headless Chrome):
  - `occultation.webp`, `occultation-solar.webp`, `occultation-black-hole.webp`
  - `project-icarus.webp`, `project-icarus-cockpit.webp`, `project-icarus-launch.webp`
  - `nstokes.webp`
- `vendor/anime.min.js` — anime.js v3.2.2, MIT license (`vendor/anime.LICENSE.md`)

## No screenshots

Cinder and Synapse have no live demo or screenshot, so their pages use a typographic hero panel instead. Synapse's built app is in its repo's `Preview` file; it is not deployed.

## Motion

Home: the red margin rule draws down and the five project cards settle in (under 1 s). Project pages: rule draw, then hero text and hero visual ease in (under 1 s). Margin notes: small hover/open tweens. Motion is skipped for `prefers-reduced-motion: reduce`; everything stays visible with JavaScript off.

## Type

Fraunces and Instrument Sans, loaded from Google Fonts (SIL Open Font License).

## Run locally

Open `index.html` in a browser.

## Live site

https://dajinbuuuu-alt.github.io/Portfolio/
