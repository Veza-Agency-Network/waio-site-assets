# waio-site-assets

Shared front-end files for the WAIO pages on vezadigital.com (Webflow site "Veza Digital 6.0").
Served from tagged releases through jsDelivr, with SRI hashes, and loaded on WAIO pages only.

| File | Loaded on | What it is |
|---|---|---|
| `dist/waio.min.css` | all WAIO pages (WAIO Assets component) | Ported board CSS (tokenised to the WAIO variable collection) + template layer + `src/waio.layers.css` + `src/waio.template.css` |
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

## Changelog
- v0.3.22: Proof backdrop on the Overview rebuilt: drifting lines with light signals that dissolve into the next section; glows, clipped edge and ghost word removed (src/waio.proof.js).
- v0.3.21: Slim WAIO band is one line (logo and tagline), no links, no border or glow.
- v0.3.20: "Reading your score" is a tab bar with one result at a time on phones; service index and score tabs set aria-expanded.
- v0.3.19: Phones (767px and below): one type and spacing scale on all six pages (tokens --waio-m-*), fit check runs one question at a time (src/waio.fit.js), shorter result cards, left-aligned section heads. Desktop and tablet unchanged.
- v0.3.18: No animated blur in CSS or pictures, and none in the scroll effects on Safari (it crashes Safari's engine; found on the Agents hero). Phones: content always visible (no scroll reveal), no animated or background blur on cards and buttons, canvases at 1.5x, last sub nav tab scrolls clear, Ask chat fits its content, logos stay in a row without the script. One failing module no longer stops the rest of the page.
- v0.3.17: Launch fixes from Collin's review: Ask WAIO without the text field (links kept in answers), approval card placeholder removed, fit check wording and softer one-mismatch result, AI answer picture opens filled, step captions without numbers, current sub nav tab scrolls into view on phones, Agents cards stack on phones, slim band matches the company footer container, Overview hero width; glass buttons, tiles, merged disciplines section and proof cards adopted from the UX Experiments page.
- v0.3.16: liquid glass WAIO sub nav (bar and scroll pill); slim WAIO band styles (.waio_footer[data-slim], WAIO / Footer Slim) above the company footer.
- v0.3.15: Collin's review: all WAIO headings 500 weight; buttons pill-shaped; Score hero centred with a button to the WAIO app while the widget is pending (hide .waio-sc_launch to bring the widget column back); Ask answer link uses the Untitled UI arrow-right.
- v0.3.14: Book a Call hero intro: the hub blur-fade, headline colouring in from lavender to white, then the call list rows and advisor row fading up one by one, form panel easing in (hidden before paint by the head intro script; nothing moves with reduced motion). Call list tightened (7px rows) with no divider lines.
- v0.3.13: Book a Call: form panel starts higher (hero top padding 40px), hub fit-console border glow spins on the panel while the form is hovered or in use, condensed form (email and website share a row, 42px fields, 34px chips, 56px message box, tighter gaps), nothing under the button (the form component notes are hidden on this page), consent text 12px with the privacy and processing lines grouped, reCAPTCHA notice moved into the consent group.
- v0.3.12: Book a Call avatars: no animation; fixed 3px overlap.
- v0.3.11: Book a Call avatars: circle fill closer to the page background, shorter draw-in (each moves 12px), middle photo zoomed 14% inside its circle to match the others.
- v0.3.10: Book a Call avatars draw together more slowly (2.6s, gentle ease in and out, after 1.1s).
- v0.3.9: Book a Call avatars: solid dark blue circles, open spaced apart on load and slowly draw together into an overlapping row (none with reduced motion).
- v0.3.8: Book a Call: hidden reCAPTCHA badge taken out of the form flow (no gap above the button); consent checkbox 16px.
- v0.3.7: Book a Call: advisor avatars 52px without the purple ring (sharper, no ring crossing the next face); consent block tighter (13px, checkbox on the first line, HubSpot 20px indent removed, dark custom checkbox); reCAPTCHA badge hidden while reCAPTCHA keeps running, with the "This site is protected by reCAPTCHA." note under the form.
- v0.3.6: Ask WAIO orb settles smoothly: a critically damped follow in seconds (no overshoot or wobble when it returns to the ball, same speed on 60Hz and 120Hz screens) and a gentler idle surface. Scene tiles and the closing orb are unchanged. Book a Call: the divider in the hero proof pill hides on phones, where the pill wraps.
- v0.3.5: Book a Call page (`data-waio="book"`): two-column hero with sticky glass form panel, dark HubSpot form, results cards, restyled client stories grid and FAQ. Score widget boot now skips pages without the score input.
- v0.3.4: Edges blend into the page on every WAIO page: band sections fade their fill in and out over 160px with glows kept inside the section, dark sections start from the page colour, How it runs scene panels fade at their edges, intro statement aurora removed.
- v0.3.3: Readable scene (hub and template pages): Illustration chip removed, page blocks 30px apart, each machine row sits level with its block so the links run straight, quieter 1px reading line that sweeps through each block (was a 2px glowing bar), FAQ block no longer picks up the FAQ section border, Readable tag in the machine panel header. Source in `src/waio.readable.js`.
- v0.3.2: Growth globe switches market on click (or Enter/Space), not on hover, and no longer cycles by itself; cards are buttons with aria-pressed; card column at 1.08 with even gaps, chip aligned to the cards, full 16:9 stage with a softer fade. Proof cards on every WAIO page (hub included) lose their gradient fill and gradient figures.
- v0.3.1: Growth, Agents and Score. Growth globe chip and tag text as options (relabelled to AI answers on Growth), Growth dashboard and client strip on phones, step text wraps on every template page, Score layer (offers stack header, reading card, FAQ on phones), Score offers stack opens on a given layer (data-start), Score widget attribute fix.
- v0.3.0: Template pages (Foundations, Growth, Agents). Template CSS layer generated from the boards and scoped to `[data-waio=foundations|growth|agents]` (hub unchanged), `src/waio.template.css` (former inline styles, service links renamed from the board's `.sl` so they no longer clash with the hub slide, tablet and phone layouts for covers, steps, proof and the paths stack). Growth globe layout options. Sub nav marks the right tab on `-new` pages. Steps region labelled on phones for the template pages too.
- v0.2.3: Six disciplines slider on Swiper 14.5 (loaded near the slider, pinned with SRI); tabs and arrows keep the cross-fade. Pin to the second v0.2.3 commit (the first was minified by jsDelivr).
- v0.2.2: Mobile refinements: tighter logo strip, compact three stages, how-it-runs swipe row, six disciplines no longer flickers on scroll, tab row as full-width chips that keep the active tab centred.
- v0.2.1: Mobile wave drawn once and moved by CSS (no per-frame JavaScript).
- v0.2.0: Phones get a light 2D canvas wave hero instead of the three.js scene (not loaded on phones).
- v0.1.9: Tighter hero intro (copy 0.5s after the scene, never after 1.2s) to bring LCP back.
- v0.1.8: No floating tag labels in the hero scene on narrow screens.
- v0.1.7: Lighthouse pass: lazy board scenes, off-screen canvases and marquee pause, Ask note contrast.
- v0.1.6: Hero copy never waits past 2.6s for a late 3D scene.
- v0.1.5: Hero intro order (wave, mark, copy), logo strip lower, pause control shown on keyboard focus only.
- v0.1.4: How it runs scene sits 4rem under its heading.
- v0.1.3: Three stages connectors, fixed card column, gradient active card.
- v0.1.2: Blur fade-up reveals, centred sub nav, slider stays aligned.
- v0.1.1: Client logos as image assets, reveal guard.
- v0.1.0: Shared CSS/JS and hub hero.

Pin pages to a commit SHA, and only request a new SHA from jsDelivr once GitHub serves the file
(raw.githubusercontent.com). A request that beats GitHub makes jsDelivr cache its own minified
copy for that SHA permanently, and the SRI hash will not match.
