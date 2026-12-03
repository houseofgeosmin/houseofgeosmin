"""Turn a photo into a soft, hand-drawn pencil sketch (same size as the photo).

Usage:  python3 tools/make_sketch.py images/project-3/cover.jpg
Writes: images/project-3/cover-sketch.jpg  (the website picks it up automatically)
Needs:  pip install opencv-python numpy
"""
import sys, numpy as np, cv2

def sketch(src, dst=None, seed=11, source=None):
    """source: optional bigger original of the same photo to draw from."""
    img = cv2.imread(source or src)
    # Draw at a large size (about 2600px wide) so strokes stay crisp on big screens.
    target = 2600
    if max(img.shape[:2]) < target:
        f = target / max(img.shape[:2])
        img = cv2.resize(img, None, fx=f, fy=f, interpolation=cv2.INTER_LANCZOS4)
        img = cv2.bilateralFilter(img, 7, 30, 7)              # smooth upscaling blur, keep edges
    h, w = img.shape[:2]
    rng = np.random.default_rng(seed)
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(np.float32)
    # lift very dark photos (night renders) so the drawing doesn't turn into a black block
    if g.mean() < 90:
        g = 255 * np.power(g / 255, 0.55)
    gs = cv2.GaussianBlur(g, (0, 0), 1.0)
    scale = max(w, h) / 2576                     # keep stroke width similar at any size
    inv = 255 - gs
    line = cv2.divide(gs, 255 - cv2.GaussianBlur(inv, (0, 0), 3.0 * scale) + 1e-3, scale=256)
    dark = 1 - np.power(np.clip(line, 0, 255) / 255, 2.6)   # firmer, clearer strokes
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    def field(s, a):
        f = cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), s * scale + .5)
        return f / f.std() * a * scale
    def warp(a, amp):
        return cv2.remap(a, xx + field(14, amp), yy + field(14, amp), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    strokes = np.maximum(warp(dark, 1.3), warp(dark, 2.2) * .45)
    tooth = cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), .7)
    tooth = (tooth - tooth.min()) / (tooth.max() - tooth.min())
    strokes = cv2.GaussianBlur(strokes * (.78 + .3 * tooth), (0, 0), .8)   # graphite texture, but no speckle
    pressure = .75 + .35 * cv2.GaussianBlur(rng.random((h, w)).astype(np.float32), (0, 0), 60 * scale + 1)
    strokes = np.clip(strokes * pressure, 0, 1)
    tone = 1 - cv2.GaussianBlur(gs, (0, 0), 3 * scale + .5) / 255
    def hatch(angle, length, s):
        r = np.random.default_rng(s).random((h, w)).astype(np.float32)
        length = max(9, int(length * scale) | 1); k = np.zeros((length, length), np.float32); c = length // 2
        dx, dy = np.cos(np.radians(angle)) * c, np.sin(np.radians(angle)) * c
        cv2.line(k, (int(c - dx), int(c - dy)), (int(c + dx), int(c + dy)), 1, 1); k /= k.sum()
        t = cv2.filter2D(r, -1, k); return (t - t.min()) / (t.max() - t.min())
    shade = tone * .55 * (.55 + .7 * hatch(-40, 31, 1))
    shade += np.clip(tone - .45, 0, 1) * .6 * (.4 + .8 * hatch(35, 25, 2))
    shade = cv2.GaussianBlur(shade * (.75 + .3 * tooth), (0, 0), .9)
    val = 255 * (1 - np.clip(strokes * .92, 0, 1)) * (1 - np.clip(shade * .55, 0, .85))
    val = np.clip(val + cv2.GaussianBlur(rng.normal(0, 1, (h, w)).astype(np.float32), (0, 0), 1.2) * 2, 0, 255)
    out = np.clip(np.dstack([val * .93 + 11, val * .95 + 9, val * .97 + 7]), 0, 255).astype(np.uint8)
    dst = dst or src.rsplit('.', 1)[0] + '-sketch.jpg'
    cv2.imwrite(dst, out, [cv2.IMWRITE_JPEG_QUALITY, 88, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
    return dst

if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(sketch(p))
