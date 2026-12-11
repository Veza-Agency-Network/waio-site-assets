# waio-site-assets

Shared front-end files for the WAIO pages on vezadigital.com (Webflow site "Veza Digital 6.0").
Served from tagged releases through jsDelivr, with SRI hashes, and loaded on WAIO pages only.

| File | Loaded on | What it is |
|---|---|---|
| `dist/waio.min.css` | all WAIO pages (WAIO Assets component) | Ported board CSS (tokenised to the WAIO variable collection) + `src/waio.layers.css` |
| `dist/waio.min.js` | all WAIO pages (page footer code) | Board modules (scenes, slider, offers stack, steps, fit check, Ask WAIO, orb CTA, footer wordmark) + GSAP motion layer |
| `dist/waio-hub.min.js` | hub only | three.js broadcast hero (three tree-shaken and bundled), lite mode and poster fallback |

## Rules
- Edit `src/` and `build/`, never `dist/`. Rebuild, bump the version, tag, then update the URLs and SRI hashes in Webflow.
- Never point Webflow at a branch. Always a tag: `https://cdn.jsdelivr.net/gh/Veza-Agency-Network/waio-site-assets@vX.Y.Z/dist/...`
- Class names: `waio_` for page classes (Client-First), `waio-sc_` for JS-generated scene internals, `is-` for states. The map from the board's prototype names is `build/classmap.json` (bijective, so behaviour is preserved).
- GSAP comes from Webflow (3.15.0, loaded sitewide). `waio.js` adds ScrollTrigger from Webflow's CDN at the same version when it is missing.

## Build
```
node build/port.js hub        # board -> namespaced CSS/markup/JS (needs the board files, not in this repo)
node build/assemble.js 0.1.0  # -> dist/
```
