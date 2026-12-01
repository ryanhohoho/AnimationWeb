# gridlock_figures.py: the figures on the gridlock sheet, drawn like journal figures
#
#   ../gridlock/.venv/bin/python tools/figures/gridlock_figures.py   -> src/site/pages/gridlock-figures.js
#
# same house rules as dinocam_figures.py: every figure twice (7 in for desktop,
# 3 in for a phone), real text in the svg, and the ink hexes swapped for the
# site's css tokens. the data is computed here from the gridlock repo next to
# this one (../gridlock), so it needs that repo's venv plus matplotlib
#
# fig 1 and 2 come from a real fuchs-rosenthal capture in gridlock's tests/data.
# fig 3 is gridlock.bench, the same run as the repo's docs/images/bench.png.
# fig 4 is the 40,000 frame soak, sampled every 2000 frames, typed in from its log

import math
import re
import sys
from io import StringIO
from pathlib import Path

import matplotlib
matplotlib.use("svg")
import matplotlib.ticker  # noqa: E402
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
GRIDLOCK = ROOT.parent / "gridlock"
OUT = ROOT / "src" / "site" / "pages" / "gridlock-figures.js"
SIZES = ROOT / "src" / "site" / "pages" / "gridlock-figsizes.js"
sys.path.insert(0, str(GRIDLOCK))

import cv2  # noqa: E402
from gridlock import bench, chamber, grid  # noqa: E402

INK, INK_A, N3, N4 = "#16150f", "#005a7d", "#3d392f", "#9e9789"
TOKENS = {INK: "var(--ink)", INK_A: "var(--ink-a)", N3: "var(--n3)", N4: "var(--n4)"}
FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"
WIDE, NARROW = 7.0, 3.0
FPS = 15.0

# frames, resident MB
SOAK = [(2000, 225), (4000, 249), (6000, 274), (8000, 279), (10000, 284), (12000, 284),
        (14000, 284), (16000, 289), (18000, 289), (20000, 293), (22000, 293), (24000, 294),
        (26000, 294), (28000, 295), (30000, 295), (32000, 295), (34000, 295), (36000, 230),
        (38000, 254), (40000, 244)]

plt.rcParams.update({
    "svg.fonttype": "none",
    "font.family": "Helvetica Neue",
    "font.size": 7,
    "axes.linewidth": 0.6,
    "axes.edgecolor": INK,
    "axes.labelcolor": INK,
    "axes.labelsize": 7,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "xtick.color": INK,
    "ytick.color": INK,
    "xtick.labelsize": 6.5,
    "ytick.labelsize": 6.5,
    "xtick.major.width": 0.6,
    "ytick.major.width": 0.6,
    "xtick.major.size": 3,
    "ytick.major.size": 3,
    "xtick.minor.width": 0.4,
    "ytick.minor.width": 0.4,
    "xtick.minor.size": 1.8,
    "ytick.minor.size": 1.8,
    "lines.linewidth": 1.0,
    "legend.frameon": False,
    "legend.fontsize": 6.5,
    "text.color": INK,
})


def panel(ax, letter, x=-0.12, y=1.04):
    ax.text(x, y, letter, transform=ax.transAxes, fontsize=8, fontweight="bold", va="bottom", ha="left")


# ── data ─────────────────────────────────────────────────────────────────────

def real_frame():
    img = cv2.imread(str(GRIDLOCK / "tests" / "data" / "fr-protist.jpg"), cv2.IMREAD_GRAYSCALE)
    return cv2.resize(img, (640, 512), interpolation=cv2.INTER_AREA)


def calibration_data():
    img = real_frame()
    small = cv2.resize(img, (320, 256), interpolation=cv2.INTER_AREA).astype(np.float32)
    angles = np.arange(-45.0, 45.0, 0.25)
    sharp = np.array([grid._sharpness(small, math.radians(a)) for a in angles])
    angle = grid.estimate_angle(img)
    pr = grid.Projector(640, 512, angle)
    halves, (_, _, _, valid, centres) = pr.profiles(img)[0], pr.axes[0]
    prof = halves.mean(axis=0)
    energy = grid.line_energy(prof, valid)
    energies = []
    for h, (_, _, _, vd, c) in zip(pr.profiles(img), pr.axes):
        energies.append((grid.line_energy(h.mean(axis=0), vd), c))
    cand = np.geomspace(12, 400, 900)
    score = np.array([grid._period_score(energies, p) for p in cand])
    pitch, _ = grid.estimate_pitch(img, angle)
    c = grid._coeff(energy, centres, pitch)
    phase = -math.atan2(c.imag, c.real) * pitch / (2 * math.pi)
    return dict(angles=angles, sharp=sharp / sharp.max(), angle=math.degrees(angle), centres=centres,
                valid=valid, prof=prof, energy=energy / energy.max(), pitch=pitch, phase=phase,
                cand=cand, score=score)


# ── fig 1: line detection ───────────────────────────────────────────────────

def lines_axes(axes, d):
    a, b = axes
    um = 250.0 / d["pitch"]
    x = d["centres"] * um
    v = d["valid"]
    a.plot(x[v], d["prof"][v], color=N3, lw=0.8)
    a.set_ylabel("mean intensity")
    a.set_xlim(x[v][0], x[v][-1])
    a.tick_params(labelbottom=False)
    b.plot(x[v], d["energy"][v], color=INK_A, lw=0.9)
    k0 = math.ceil((d["centres"][v][0] - d["phase"]) / d["pitch"])
    k1 = math.floor((d["centres"][v][-1] - d["phase"]) / d["pitch"])
    for k in range(k0, k1 + 1):
        b.axvline((d["phase"] + k * d["pitch"]) * um, color=INK, lw=0.5, ls=(0, (3, 2.5)))
    b.set_xlim(x[v][0], x[v][-1])
    b.set_ylim(0, 1.1)
    b.set_xlabel("position along u (µm from frame centre)")
    b.set_ylabel("line energy")


def lines_wide():
    d = calibration_data()
    fig = plt.figure(figsize=(WIDE, 2.5))
    s = fig.add_axes([0.07, 0.19, 0.27, 0.72])
    s.plot(d["angles"], d["sharp"], color=INK_A, lw=0.9)
    s.set_xlim(-45, 45)
    s.set_xticks([-45, 0, 45])
    s.set_ylim(0, 1.08)
    s.set_xlabel("projection angle (deg)")
    s.set_ylabel("projection sharpness")
    s.text(d["angle"] + 4, 1.0, f"{d['angle']:.2f}°", fontsize=6.5, va="center")
    panel(s, "a", x=-0.22)
    a = fig.add_axes([0.45, 0.58, 0.52, 0.33])
    b = fig.add_axes([0.45, 0.19, 0.52, 0.33])
    lines_axes((a, b), d)
    panel(a, "b", x=-0.1)
    return fig


def lines_narrow():
    d = calibration_data()
    fig = plt.figure(figsize=(NARROW, 4.4))
    s = fig.add_axes([0.2, 0.71, 0.75, 0.25])
    s.plot(d["angles"], d["sharp"], color=INK_A, lw=0.9)
    s.set_xlim(-45, 45)
    s.set_xticks([-45, 0, 45])
    s.set_ylim(0, 1.08)
    s.set_xlabel("projection angle (deg)")
    s.set_ylabel("sharpness")
    s.text(d["angle"] + 5, 1.0, f"{d['angle']:.2f}°", fontsize=6.5, va="center")
    panel(s, "a", x=-0.25)
    a = fig.add_axes([0.2, 0.37, 0.75, 0.2])
    b = fig.add_axes([0.2, 0.1, 0.75, 0.2])
    lines_axes((a, b), d)
    b.set_xlabel("position along u (µm)")
    a.set_ylabel("intensity")
    b.set_ylabel("energy")
    panel(a, "b", x=-0.25)
    return fig


# ── fig 2: pitch ────────────────────────────────────────────────────────────

def pitch_fig(width, height, narrow):
    d = calibration_data()
    fig = plt.figure(figsize=(width, height))
    ax = fig.add_axes([0.16 if narrow else 0.08, 0.2, 0.8 if narrow else 0.89, 0.72])
    um = 250.0 / d["pitch"]
    ax.plot(d["cand"] * um, d["score"], color=INK_A, lw=0.9)
    ax.set_xscale("log")
    ax.set_xlim(12 * um, 400 * um)
    ax.set_ylim(0, max(d["score"]) * 1.25)
    ax.set_xticks([25, 50, 100, 250])
    ax.set_xticklabels(["25", "50", "100", "250"])
    ax.xaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
    ax.set_xlabel("candidate pitch (µm)")
    ax.set_ylabel("periodogram score")
    for m, name in ((1, "pitch"), (2, "1/2"), (3, "1/3")):
        x = 250.0 / m
        y = np.interp(x / um, d["cand"], d["score"])
        ax.annotate(name, (x, y), xytext=(0, 6), textcoords="offset points", ha="center", fontsize=6.5,
                    color=INK if m == 1 else N3)
    return fig


# ── fig 3: accuracy ─────────────────────────────────────────────────────────

_BENCH = {}


def bench_runs():
    if not _BENCH:
        fr, sr = chamber.CHAMBERS["fuchs-rosenthal"], chamber.CHAMBERS["sedgewick-rafter"]
        _BENCH["lock"] = bench.run(fr, 1.05, 3000, seed=4)
        _BENCH["drift"] = bench.run(fr, 1.05, 3000, seed=4, snap=False)
        _BENCH["sr"] = bench.run(sr, 2.6, 3000, seed=4)
    return _BENCH


def envelope(y, step=10):
    """min and max of every step samples, in time order, so spikes survive at a tenth of the points."""
    t, v = [], []
    for i in range(0, len(y), step):
        w = y[i:i + step]
        ok = ~np.isnan(w)
        if not ok.any():
            t += [i, i + step - 1]
            v += [np.nan, np.nan]
            continue
        lo, hi = int(np.nanargmin(w)), int(np.nanargmax(w))
        for j in sorted((lo, hi)):
            t.append(i + j)
            v.append(w[j])
    return np.array(t), np.array(v)


def error_trace(ax, r):
    n = len(r["lock"].truth)
    for run, colour, name in ((r["drift"], N4, "motion only"), (r["lock"], INK_A, "grid lock")):
        t, err = envelope(np.hypot(*(run.estimate - run.truth).T))
        ax.plot(t / FPS, err, color=colour, lw=0.7, label=name)
    ax.set_yscale("log")
    ax.set_ylim(0.05, 1000)
    ax.set_xlim(0, n / FPS)
    ax.axhline(125, color=INK, lw=0.5, ls=(0, (3, 2.5)))
    ax.text(2, 125 * 0.78, "half a square", ha="left", va="top", fontsize=6.5)
    ax.set_xlabel("time (s)")
    ax.set_ylabel("position error (µm)")
    # labelled on the lines, a legend box always lands on one of them
    ax.text(100, 480, "motion only", color=N3, fontsize=6.5, ha="center", va="bottom")
    ax.text(100, 12, "grid lock", color=INK_A, fontsize=6.5, ha="center", va="bottom")


def error_cdf(ax, r):
    q = np.linspace(0, 1, 401)
    ax.plot(np.quantile(r["lock"].errors, q), q, color=INK_A, lw=0.9)
    ax.plot(np.quantile(r["sr"].errors, q), q, color=INK, lw=0.9)
    ax.text(0.6, 0.62, "Fuchs-Rosenthal\n1.05 µm/px", color=INK_A, fontsize=6.5, ha="right", va="center")
    ax.text(5.0, 0.3, "Sedgewick-Rafter\n2.6 µm/px", color=INK, fontsize=6.5, ha="left", va="center")
    ax.set_xscale("log")
    ax.set_xlim(0.05, 50)
    ax.set_ylim(0, 1)
    ax.set_xlabel("position error (µm)")
    ax.set_ylabel("fraction of frames")


def error_wide():
    r = bench_runs()
    fig = plt.figure(figsize=(WIDE, 2.5))
    a = fig.add_axes([0.08, 0.19, 0.5, 0.72])
    b = fig.add_axes([0.7, 0.19, 0.28, 0.72])
    error_trace(a, r)
    error_cdf(b, r)
    panel(a, "a", x=-0.1)
    panel(b, "b", x=-0.2)
    return fig


def error_narrow():
    r = bench_runs()
    fig = plt.figure(figsize=(NARROW, 4.6))
    a = fig.add_axes([0.2, 0.6, 0.76, 0.35])
    b = fig.add_axes([0.2, 0.1, 0.76, 0.35])
    error_trace(a, r)
    error_cdf(b, r)
    panel(a, "a", x=-0.25)
    panel(b, "b", x=-0.25)
    return fig


# ── fig 4: memory ───────────────────────────────────────────────────────────

def memory(width, height, narrow):
    fig = plt.figure(figsize=(width, height))
    ax = fig.add_axes([0.2 if narrow else 0.08, 0.2, 0.76 if narrow else 0.89, 0.72])
    ax.plot([f / 1000 for f, _ in SOAK], [m for _, m in SOAK], color=INK_A, lw=1.0, marker="o",
            markersize=2.4, markerfacecolor=INK_A, markeredgewidth=0)
    ax.set_ylim(0, 400)
    ax.set_xlim(0, 40)
    ax.set_xticks(range(0, 41, 10))
    ax.set_xlabel("frames (thousands)")
    ax.set_ylabel("resident memory (MB)")
    return fig


# ── output ───────────────────────────────────────────────────────────────────

def to_svg(fig, name, narrow):
    plt.rcParams["svg.hashsalt"] = name
    buf = StringIO()
    fig.savefig(buf, format="svg", transparent=True)
    plt.close(fig)
    s = buf.getvalue()
    s = s[s.index("<svg"):]
    s = re.sub(r"<metadata>.*?</metadata>\s*", "", s, flags=re.S)
    s = re.sub(r' id="[A-Za-z][A-Za-z0-9.]*_\d+"', "", s)
    s = re.sub(r'<svg([^>]*?) width="[^"]+" height="[^"]+"', r"<svg\1", s, count=1)
    s = s.replace("<svg", f'<svg class="dc-svg {"dc-narrow" if narrow else "dc-wide"}" aria-hidden="true"', 1)
    s = re.sub(r"font-family:\s*'?Helvetica Neue'?", f"font-family: {FONT}", s)
    s = re.sub(r"font:\s*([0-9.]+px) 'Helvetica Neue'", rf"font-size: \1; font-family: {FONT}", s)
    for hexv, tok in TOKENS.items():
        s = re.sub(hexv, tok, s, flags=re.I)
    # two decimals of a point is far below a screen pixel, and the long traces
    # are most of the file
    s = re.sub(r' d="[^"]*"', lambda m: re.sub(r"(\d+\.\d\d)\d+", r"\1", m.group(0)), s)
    s = re.sub(r"\n\s*", "\n", s)
    return s.replace("`", "\\`").replace("${", "\\${")


FIGURES = {
    "LINES": (lines_wide, lines_narrow),
    "PITCH": (lambda: pitch_fig(WIDE, 2.2, False), lambda: pitch_fig(NARROW, 2.3, True)),
    "ERROR": (error_wide, error_narrow),
    "MEM": (lambda: memory(WIDE, 2.0, False), lambda: memory(NARROW, 2.2, True)),
}


def main():
    lines = [
        "// gridlock-figures.js: generated by tools/figures/gridlock_figures.py, do not edit by hand.",
        "// each figure twice, double column for desktop and single column for a phone.",
        "",
    ]
    sizes = {}
    for name, (wide, narrow) in FIGURES.items():
        w, n = wide(), narrow()
        sizes[name] = [f"{f.get_figwidth():g} / {f.get_figheight():g}" for f in (w, n)]
        lines.append(f"export const {name}_SVG = `{to_svg(w, name.lower() + '-w', False)}`;")
        lines.append(f"export const {name}_SVG_N = `{to_svg(n, name.lower() + '-n', True)}`;")
        lines.append("")
    OUT.write_text("\n".join(lines))
    # the sheet loads the svgs on demand, and holds their space with these
    # aspect ratios until they arrive, so nothing below them moves
    body = ",\n".join(f'  {k}: ["{v[0]}", "{v[1]}"]' for k, v in sizes.items())
    SIZES.write_text("// gridlock-figsizes.js: generated by tools/figures/gridlock_figures.py, do not edit by hand.\n"
                     "// wide and narrow aspect ratio of every figure in gridlock-figures.js.\n\n"
                     f"export const SIZES = {{\n{body}\n}};\n")
    print(f"wrote {OUT.relative_to(ROOT)} and {SIZES.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
