"""Turns the "3 steps" illustration from blue to the brand red, in place.

    python tools-recolor-howitworks.py

The picture came in as a blue rendering, and blue is not one of the three
colours this site has. Repainting it was not worth it: measured over the
image, 93% of its coloured pixels sit in a 15 degree band around hue 218 and
99% within 180..270. One hue band in, one hue band out.

Collapsing the band rather than sliding it is the part that matters. A flat
-215 degree shift would carry the few pixels at 240 round to 25, which is
orange, and the illustration would come out two-tone. Mapping 180..270 onto a
narrow span centred on the brand red keeps the whole thing one colour, with
just enough spread left that the shading still reads as shading.

Saturation comes down slightly on the way through. Red at the saturation the
blue was carrying reads hotter than the blue did, and the illustration is
meant to sit quietly beside the text, not shout over it.

Idempotent: the output lands near hue 0, which is outside the input band, so
running it twice changes nothing the second time.
"""
import numpy as np
from PIL import Image

SRC = DST = 'assets/how-it-works-main.jpg'

IN_LO, IN_HI = 180.0, 270.0      # everything blue in the source
OUT_LO, OUT_HI = 354.0, 372.0    # a tight band straddling 0, centred on ~3
EDGE = 8.0                       # feather, so the band has no hard seam
MIN_SAT = 0.045                  # below this it is grey and stays grey
SAT_SCALE = 0.92

a = np.asarray(Image.open(SRC).convert('RGB'), dtype=np.float32) / 255.0
r, g, b = a[..., 0], a[..., 1], a[..., 2]

mx = a.max(axis=2)
mn = a.min(axis=2)
df = mx - mn
safe = np.where(df == 0, 1.0, df)

hue = np.where(mx == r, ((g - b) / safe) % 6,
      np.where(mx == g, (b - r) / safe + 2,
                        (r - g) / safe + 4)) * 60.0
sat = np.where(mx > 0, df / np.maximum(mx, 1e-6), 0.0)
val = mx

# how much each pixel counts as "in the band", 0..1, soft at both ends
w = np.clip((hue - (IN_LO - EDGE)) / EDGE, 0, 1) * \
    np.clip(((IN_HI + EDGE) - hue) / EDGE, 0, 1)
w = np.where(sat >= MIN_SAT, w, 0.0)

t = np.clip((hue - IN_LO) / (IN_HI - IN_LO), 0, 1)
target = OUT_LO + t * (OUT_HI - OUT_LO)

new_hue = (hue * (1 - w) + target * w) % 360.0
new_sat = sat * (1 - w) + sat * SAT_SCALE * w

# HSV back to RGB, vectorised
h6 = new_hue / 60.0
i = np.floor(h6).astype(np.int32) % 6
f = h6 - np.floor(h6)
p = val * (1 - new_sat)
q = val * (1 - new_sat * f)
u = val * (1 - new_sat * (1 - f))
ix = i[..., None]                 # the choices are RGB triples, so the
out = np.select(                  # conditions need the channel axis too
    [ix == 0, ix == 1, ix == 2, ix == 3, ix == 4, ix == 5],
    [np.stack([val, u, p], -1), np.stack([q, val, p], -1),
     np.stack([p, val, u], -1), np.stack([p, q, val], -1),
     np.stack([u, p, val], -1), np.stack([val, p, q], -1)])

img = Image.fromarray(np.clip(out * 255.0, 0, 255).astype(np.uint8))
img.save(DST, 'JPEG', quality=88, optimize=True, progressive=True)
print('%s  %dx%d  %.1f%% of pixels moved' % (DST, img.width, img.height,
                                             100.0 * (w > 0.01).mean()))
