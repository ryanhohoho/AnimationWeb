# gridlock_captures.py: the window captures and the card clip for the gridlock sheet
#
#   ../gridlock/.venv/bin/python tools/figures/gridlock_captures.py
#     -> src/assets/media/gridlock-hero.webp, gridlock-fields.webp,
#        card-gridlock.mp4 and card-gridlock.webp
#
# drawn by gridlock's own App, frame by frame with no window, so every overlay
# is what the program draws. the hero and the card pan over a real
# fuchs-rosenthal capture from gridlock's tests/data, moved by a known offset
# each frame. the fields capture is the simulator, as a whole plan of random
# fields needs more chamber than one photo holds. ffmpeg comes from the
# ffmpeg-static package the other bake tools use

import math
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
GRIDLOCK = ROOT.parent / "gridlock"
OUT = ROOT / "src" / "assets" / "media"
FFMPEG = ROOT / "node_modules" / "ffmpeg-static" / "ffmpeg"
sys.path.insert(0, str(GRIDLOCK))

import cv2  # noqa: E402
import numpy as np  # noqa: E402
from gridlock import app, chamber, coverage, session, sources  # noqa: E402

FR = chamber.CHAMBERS["fuchs-rosenthal"]
PHOTO = cv2.imread(str(GRIDLOCK / "tests" / "data" / "fr-protist.jpg"))
W, H = 960, 768
# a 1372 x 768 window fits the live view at exactly 960 x 768, with no strip
# under it, and leaves 411 px for the map
WINDOW = (1372, 768)
# organisms in the photo, in its own pixels: three cells and the chain
CELLS = [(800, 288, 0), (1190, 277, 0), (627, 585, 0), (400, 680, 1)]


class Pan:
    """A 960 x 768 window moving over the photo along a slow loop."""

    fps = 24.0

    def __init__(self):
        self.t = 0
        self.off = (0.0, 0.0)

    def at(self, t):
        return 160 + 150 * math.sin(t / 45), 128 + 118 * math.sin(t / 62 + 0.8)

    def read(self):
        self.t += 1
        self.off = self.at(self.t)
        m = np.float32([[1, 0, -self.off[0]], [0, 1, -self.off[1]]])
        return cv2.warpAffine(PHOTO, m, (W, H), flags=cv2.INTER_LINEAR)

    def close(self):
        pass


def ffmpeg(*args):
    subprocess.run([str(FFMPEG), "-hide_banner", "-loglevel", "error", "-y", *args], check=True)


def save_webp(img, name, width=None):
    tmp = Path(tempfile.mkdtemp()) / "f.png"
    cv2.imwrite(str(tmp), img)
    scale = ["-vf", f"scale={width}:-2:flags=area"] if width else []
    ffmpeg("-i", str(tmp), *scale, "-quality", "88", str(OUT / name))
    shutil.rmtree(tmp.parent)
    print(f"wrote {name} {img.shape[1]}x{img.shape[0]} ratio {img.shape[1] / img.shape[0]:.4f}")


def pan_app(folder):
    src = Pan()
    s = session.Session(FR, folder, kinds=("ciliate", "diatom"))
    a = app.App(src, s)
    return src, a


def click_photo(src, a, x, y, kind):
    k = a.size[0] / W
    a.kind = kind
    a.click((x - src.off[0]) * k, (y - src.off[1]) * k, "left")


def settle(src, a, label):
    for _ in range(60):
        a.step(src.read())
        if a.mode == "anchor":
            for ch in label:
                a.key(ord(ch))
            a.key(13)
        if a.mode == "count":
            return
    raise RuntimeError("the pan never locked")


def hero(tmp):
    src, a = pan_app(str(tmp / "hero"))
    settle(src, a, "B3")
    for x, y, kind in CELLS:
        click_photo(src, a, x, y, kind)
    first = None
    for i in range(70):
        a.step(src.read())
        if i == 20:
            first = a.session.square_of(*a.here())
            a.key(ord("d"))
    # a second square, unless the pan came back to the first one
    if a.session.square_of(*a.here()) != first:
        a.key(ord("d"))
    save_webp(a.render(*WINDOW), "gridlock-hero.webp")


def card(tmp):
    src, a = pan_app(str(tmp / "card"))
    settle(src, a, "B3")
    frames = tmp / "frames"
    frames.mkdir()
    clicks = {30: 0, 55: 1, 80: 2, 110: 3}
    still = None
    for i in range(200):
        a.step(src.read())
        if i in clicks:
            click_photo(src, a, *CELLS[clicks[i]])
        if i == 150:
            a.key(ord("d"))
        # cropped below the text band and without messages, as the card is too
        # small to read them
        a.msg = ""
        view = a.render(*WINDOW)[:, :W]
        crop = view[72:72 + 676]
        cv2.imwrite(str(frames / f"{i:04d}.png"), crop)
        if i == 170:
            still = crop
    ffmpeg("-framerate", "24", "-i", str(frames / "%04d.png"), "-vf", "scale=640:450:flags=area",
           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "30", "-preset", "slow", "-movflags", "+faststart",
           "-an", str(OUT / "card-gridlock.mp4"))
    print("wrote card-gridlock.mp4")
    save_webp(still, "card-gridlock.webp", width=960)


def fields(tmp):
    plan = coverage.random_fields(FR, 8, (450, 450), seed=11)
    s = session.Session(FR, str(tmp / "fields"), kinds=("ciliate", "flagellate"), field_um=(450, 450),
                        plan=plan, seed=11)
    src = sources.SimSource(FR, seed=3, drive=True, start=(plan[0].x_um - 300, plan[0].y_um + 200))
    a = app.App(src, s, plan=plan)
    rng = np.random.default_rng(2)
    for _ in range(80):
        a.step(src.read())
        if a.mode == "count":
            break
    # walk to each target, mark what is inside its frame and finish it
    for t in plan[:3]:
        for _ in range(500):
            here = a.here() or src.truth
            if coverage.reached(t, *here, FR):
                break
            d = np.array((t.x_um - here[0], t.y_um - here[1]))
            src.move(*(d / max(1.0, np.linalg.norm(d) / 30.0) * 0.3))
            a.step(src.read())
        # hands off the knobs
        src.vel[:] = 0
        for _ in range(6):
            a.step(src.read())
        cx, cy = src.truth
        w, h = a.size
        for o in src.slide.organisms(t.x_um - 225, t.y_um - 225, t.x_um + 225, t.y_um + 225):
            px, py = src.slide.to_pixel(o[0], o[1], cx, cy, w, h)
            a.kind = int(rng.random() < 0.4)
            a.click(px, py, "left")
        if t is plan[2]:
            # on the third field, marked but not finished, with its frame showing
            a.step(src.read())
            save_webp(a.render(*WINDOW), "gridlock-fields.webp")
            return
        a.key(ord("d"))


def main():
    tmp = Path(tempfile.mkdtemp())
    try:
        hero(tmp)
        fields(tmp)
        card(tmp)
    finally:
        shutil.rmtree(tmp)


if __name__ == "__main__":
    main()
