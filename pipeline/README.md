# WAIO build pipeline (working tools, not served)

Copied from the build workspace so a new session can carry on. Expected layout when working:
`/home/claude/waio/{boards,build,port,out,tools,shots}` with this repo at `/home/claude/waio-site-assets`.

1. Boards: download `project/Page-waio-<page>.dc.html` from Claude Design artifact 2f4e9a71-c120-42a5-8860-4f0d1421802e to `boards/<page>.html`, then split into `<page>.clean.css` (inside the helmet <style>), `<page>.markup.html` (between </helmet> and the x-dc <script>) and `<page>.js` (the x-dc script).
2. `node build/port.js <page>` renames board classes to waio_ names (shared map in build/classmap.json) into `port/`.
3. `build/markup.py` (hub-specific today) makes Webflow-ready markup in `out/`; `build/wf_plan.py` splits it into insertion units (buttons and forms rebuilt as DOM elements).
4. `build/assemble.js` (in ../build) builds dist/ from the port + src/ layers. Run from /home/claude/waio/build after copying it there.
5. `node build/cssdiff.js <page>` / `cssdiff3.js <page>`: CSS rules a page board adds or changes against the hub board.
6. tools/: Playwright checks. netcache.py (live staging), localrel.py (serves local dist, strips SRI). qa.py / qa_local.py <url> <outdir>, tswiper.py, tflick.py, ttabs.py, mob.py and others. `npm i` in tools/ for axe-core; `pip install playwright` + chromium.
