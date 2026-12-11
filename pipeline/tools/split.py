import sys
from PIL import Image
src, n = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 4
im = Image.open(src); w, h = im.size; step = -(-h // n)
for i in range(n):
    c = im.crop((0, i * step, w, min(h, (i + 1) * step)))
    s = min(1.0, 900 / w); c = c.resize((int(w * s), int(c.size[1] * s))); c.convert('RGB').save(src.replace('.png', f'-{i}.jpg'), quality=70)
