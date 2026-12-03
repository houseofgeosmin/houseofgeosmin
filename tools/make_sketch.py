"""Turn a photo into a soft coloured-pencil sketch (drawn at about 2600px wide).

Usage:  python3 tools/make_sketch.py images/project-3/cover.jpg
Writes: images/project-3/cover-sketch.jpg  (the website picks it up automatically)
Needs:  pip install opencv-python numpy
"""
import sys, numpy as np, cv2

PAPER = np.array([232, 241, 247], np.float32)   # warm sketchbook paper (B, G, R)
GRAPHITE = np.array([52, 58, 66], np.float32)  # soft warm graphite (B, G, R)

def _norm(a):
    return (a - a.min()) / (a.max() - a.min() + 1e-6)

def sketch(src, dst=None, seed=11, source=None):
    """source: optional bigger original of the same photo to draw from."""
    img = cv2.imread(source or src)
    target = 2600
    if max(img.shape[:2]) < target:
        f = target / max(img.shape[:2])
        img = cv2.resize(img, None, fx=f, fy=f, interpolation=cv2.INTER_LANCZOS4)
    img = cv2.bilateralFilter(img, 9, 40, 9)
    h, w = img.shape[:2]
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)

    def field(s, a):
        f = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), s)
        return f / f.std() * a
    def warp(a, amp):
        return cv2.remap(a, xx + field(14, amp), yy + field(14, amp), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    def strokes_tex(angle, length, s):
        r = np.random.default_rng(s).random((h, w)).astype(np.float32)
        k = np.zeros((length, length), np.float32); c = length // 2
        dx, dy = np.cos(np.radians(angle)) * c, np.sin(np.radians(angle)) * c
        cv2.line(k, (int(c - dx), int(c - dy)), (int(c + dx), int(c + dy)), 1, 1); k /= k.sum()
        return _norm(cv2.filter2D(r, -1, k))

    # paper tooth: pencil skips over the high points of the paper
    tooth = _norm(cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), 0.9))

    # --- graphite outlines (light, hand-wobbled) ---
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    if g.mean() < 90:                                   # night renders: lift so lines read
        g = 255 * np.power(g / 255, 0.55)
    gs = cv2.GaussianBlur(g, (0, 0), 1.0)
    line = cv2.divide(gs, 255 - cv2.GaussianBlur(255 - gs, (0, 0), 3.0) + 1e-3, scale=256)
    dark = 1 - np.power(np.clip(line, 0, 255) / 255, 2.4)
    lines = np.maximum(warp(dark, 1.3), warp(dark, 2.2) * .4)
    lines = cv2.GaussianBlur(lines * (.75 + .3 * tooth), (0, 0), .8)
    lines = np.clip(lines * .85, 0, 1)

    # --- coloured pencil: the photo's own colours, lightened and laid down in hatched strokes ---
    col = img.astype(np.float32)
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    lab[..., 0] = 255 - (255 - lab[..., 0]) * .72         # lighter, like pencil on paper
    lab[..., 1:] = 128 + (lab[..., 1:] - 128) * 1.05      # keep the colours true
    col = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
    col = cv2.GaussianBlur(col, (0, 0), 1.6)               # pencil can't hold photo-sharp detail
    h1, h2 = strokes_tex(-38, 41, 1), strokes_tex(-52, 33, 2)
    density = 1 - cv2.GaussianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32), (0, 0), 3) / 255
    cover = .5 + .35 * density                          # darker areas get more pencil
    cover = cover * (.55 + .55 * (.6 * h1 + .4 * h2)) * (.8 + .25 * tooth)
    cover = np.clip(cover, 0, 1)[..., None]
    out = PAPER * (1 - cover) + col * cover

    # --- graphite on top ---
    out = out * (1 - lines[..., None]) + GRAPHITE * lines[..., None]

    # soft paper grain
    out += cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 1.2)[..., None] * 2.5
    out = np.clip(out, 0, 255).astype(np.uint8)
    dst = dst or src.rsplit('.', 1)[0] + '-sketch.jpg'
    cv2.imwrite(dst, out, [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
    return dst

if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(sketch(p))
