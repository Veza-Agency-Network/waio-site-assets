# WAIO build pipeline (working tools, not served)

Copied from the build workspace so a new session can carry on. Expected layout when working:
`/home/claude/waio/{boards,build,port,out,tools,shots}` with this repo at `/home/claude/waio-site-assets`.

1. Boards: download `project/Page-waio-<page>.dc.html` from Claude Design artifact 2f4e9a71-c120-42a5-8860-4f0d1421802e to `boards/<page>.html`, then split into `<page>.clean.css` (inside the helmet <style>), `<page>.markup.html` (between </helmet> and the x-dc <script>) and `<page>.js` (the x-dc script).
2. `node build/port.js <page>` renames board classes to waio_ names (shared map in build/classmap.json) into `port/`.
3. `build/markup.py` (hub-specific today) makes Webflow-ready markup in `out/`; `build/wf_plan.py` splits it into insertion units (buttons and forms rebuilt as DOM elements).
4. `build/assemble.js` (in ../build) builds dist/ from the port + src/ layers. Run from /home/claude/waio/build after copying it there.
5. `node build/cssdiff.js <page>` / `cssdiff3.js <page>`: CSS rules a page board adds or changes against the hub board.
6. tools/: Playwright checks. netcache.py (live staging), localrel.py (serves local dist, strips SRI). qa.py / qa_local.py <url> <outdir>, tswiper.py, tflick.py, ttabs.py, mob.py and others. `npm i` in tools/ for axe-core; `pip install playwright` + chromium.

## Template pages (v0.3.0)
1. Port with the shared template map: `MAP=classmap.template.json node build/port.js foundations` (and growth, agents). The map is the hub's full map plus names for the template classes; template `.sl` (a link chip) maps to `waio_service-link`, not the hub slide.
2. `node build/tpl_layer.js` writes `port/template.css`: rules the template boards add or change against the hub board, scoped with `:where([data-waio=foundations|growth|agents])` so specificity is unchanged and the hub is untouched. The page wrapper keeps the hub's `overflow: clip`.
3. `python3 build/markup_tpl.py <page>` writes `out/<page>.sections.json` (Webflow-ready sections, component markers) and the link list.
4. `node build/assemble.js <version>` picks up `port/template.css` and `src/waio.template.css`, and the Growth globe from `port/growth.js`.
5. `python3 build/harness_tpl.py <page>` builds a local preview from the staging hub page (real Nav and components) for `tools/shot_tpl.py`.
