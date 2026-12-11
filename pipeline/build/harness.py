"""Build test/hub-site.html: the live staging /waio page with its <main> and site footer swapped
for the WAIO build, so the real Nav, Global Styles, site CSS and site scripts are all present.
WAIO variables are mirrored locally from the Webflow WAIO collection (base + modes)."""
import re, os
B = os.path.dirname(__file__); T = os.path.join(B, '..', 'test'); os.makedirs(T, exist_ok=True)
s = open('/tmp/waio-live.html').read()
inner = open(os.path.join(B, '..', 'out', 'hub.inner.html')).read()
tokens = """:root{--_waio---color--background:#05050f;--_waio---color--surface:#08081d;--_waio---color--blue:#2820ff;--_waio---color--blue-light:#4d45ff;
--_waio---color--violet:#7c3aed;--_waio---color--violet-soft:#c4b5fd;--_waio---color--purple:#a855f7;--_waio---color--purple-soft:#c084fc;--_waio---color--cyan:#22d3ee;
--_waio---color--cyan-soft:#a5f3fc;--_waio---color--lavender:#8f8bff;--_waio---color--lavender-soft:#aba7ff;--_waio---color--heading-accent:#a99cf5;--_waio---color--text:#fff;
--_waio---color--text-muted:rgba(255,255,255,.6);--_waio---color--text-subtle:rgba(255,255,255,.42);--_waio---color--line:rgba(255,255,255,.09);--_waio---color--line-strong:rgba(255,255,255,.16);
--_waio---font--sans:var(--_typography---font-family--sans);--_waio---font--mono:var(--_typography---font-family--mono);
--_waio---radius--s:.5rem;--_waio---radius--m:.75rem;--_waio---radius--l:1rem;--_waio---radius--pill:62.5rem;
--_waio---type--hero:clamp(2.375rem,1.2rem + 3.6vw,4.5rem);--_waio---type--display:clamp(2.25rem,1.25rem + 2.4vw,3.75rem);--_waio---type--h2:clamp(2rem,1.3rem + 1.7vw,2.75rem);
--_waio---type--cta:clamp(2.25rem,1.3rem + 2.5vw,3.5rem);--_waio---type--figure:clamp(2.75rem,1.8rem + 2.3vw,3.75rem);--_waio---type--h3-large:clamp(1.75rem,1.25rem + 1.2vw,2.375rem);
--_waio---type--body:clamp(1rem,.9rem + .3vw,1.125rem);--_waio---space--page-margin:4rem;--_waio---space--section:4.375rem;--_waio---space--container:90rem}
@media screen and (max-width:991px){:root{--_waio---space--page-margin:2.5rem;--_waio---space--section:4rem}}
@media screen and (max-width:767px){:root{--_waio---space--page-margin:1.5rem;--_waio---space--section:3.5rem}}
@media screen and (max-width:479px){:root{--_waio---space--page-margin:1.25rem}}"""
i = s.find('<main'); j = s.find('</main>') + 7
k = s.find('<footer', j); kk = s.find('</footer>', k) + 9
main = f'<main id="main-content" class="waio_main"><div class="waio_page" data-waio="hub">{inner}</div></main>'
out = s[:i] + main + s[kk:]
out = out.replace('</head>', f'<style>{tokens}</style><link rel="stylesheet" href="waio.css"></head>', 1)
out = out.replace('</body>', '<script src="waio.js" defer></script><script src="waio-hub.min.js" defer></script></body>', 1)
out = re.sub(r'<title>[^<]*</title>', '<title>WAIO hub (local test)</title>', out, count=1)
open(os.path.join(T, 'hub-site.html'), 'w').write(out)
print('ok', len(out))
