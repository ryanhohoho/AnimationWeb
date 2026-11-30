# dinocam_figures.py: the four figures on the dinocam sheet, drawn like journal figures
#
#   python3 tools/figures/dinocam_figures.py   -> src/site/pages/dinocam-figures.js
#
# needs matplotlib (pip install matplotlib). every figure comes out twice, a
# double column one (7 in) for desktop and a single column one (3.5 in) that the
# sheet swaps in on a phone, same as a paper sized for print and for a phone.
#
# the svg keeps its words as real text (svg.fonttype none), so they stay sharp at
# any size and the page can read them. the four ink hexes below are swapped for
# the site's css tokens on the way out, so the editor's colours reach the figures
#
# the numbers are the measured ones from the dinocam repo (docs/how-it-works.md):
# cpu from profiling on an m2, the memory soak sampled every 30 s for 5 minutes,
# and the leak rate from the before build. the before line is that rate drawn
# over its first minute, not a sample trace, and it is dashed for that reason

import re
from io import StringIO
from pathlib import Path

import matplotlib
matplotlib.use("svg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyArrowPatch, Rectangle

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "src" / "site" / "pages" / "dinocam-figures.js"

INK, INK_A, N3, N4 = "#16150f", "#005a7d", "#3d392f", "#9e9789"
TOKENS = {INK: "var(--ink)", INK_A: "var(--ink-a)", N3: "var(--n3)", N4: "var(--n4)"}
FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"
WIDE, NARROW = 7.0, 3.0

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
    "text.color": INK,
})


def panel(ax, letter, x=-0.06, y=1.04):
    ax.text(x, y, letter, transform=ax.transAxes, fontsize=8, fontweight="bold", va="bottom", ha="left")


def blank(ax, w, h):
    ax.set_xlim(0, w)
    ax.set_ylim(0, h)
    ax.axis("off")


def box(ax, x, y, w, h, title, sub, fill="none"):
    ax.add_patch(Rectangle((x, y), w, h, fill=fill != "none", facecolor=fill, edgecolor=INK, linewidth=0.7))
    ax.text(x + w / 2, y + h * 0.62, title, ha="center", va="center", fontsize=7.5, fontweight="bold")
    ax.text(x + w / 2, y + h * 0.30, sub, ha="center", va="center", fontsize=6.3, color=N3)


def arrow(ax, a, b, both=False, color=INK, lw=0.7):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="<|-|>" if both else "-|>", mutation_scale=6,
                                 color=color, linewidth=lw, shrinkA=0, shrinkB=0))


def note(ax, x, y, s, ha="center", va="center", color=N3, size=6.3):
    ax.text(x, y, s, ha=ha, va=va, color=color, fontsize=size)


# ── signal path ──────────────────────────────────────────────────────────────

def path_wide():
    fig = plt.figure(figsize=(WIDE, 1.75))
    ax = fig.add_axes([0, 0, 1, 1])
    blank(ax, 100, 25)
    box(ax, 0.5, 9, 21.5, 12, "MacBook", "dinolite.py + libusb")
    box(ax, 39, 9, 22, 12, "SN9C20x bridge", "USB to I2C, demosaic, YUV")
    box(ax, 78, 9, 21.5, 12, "MT9M111 sensor", "1280x1024 Bayer RG")
    arrow(ax, (22, 18), (39, 18))
    note(ax, 30.5, 19.6, "vendor control transfers")
    arrow(ax, (39, 12), (22, 12))
    note(ax, 30.5, 10.4, "isochronous, EP 0x81")
    arrow(ax, (61, 15), (78, 15), both=True)
    note(ax, 69.5, 16.6, "I2C through reg 0x10C0")
    note(ax, 69.5, 13.4, "8-byte rows")
    for cx, a, b in ((11.25, "USB id a168:0614", "macOS 11+, Apple silicon"),
                     (50, "registers 0x1000+", "gamma table at 0x1190"),
                     (88.75, "chip id 0x143A", "3 register pages")):
        note(ax, cx, 5.6, a)
        note(ax, cx, 2.6, b)
    return fig


def path_narrow():
    fig = plt.figure(figsize=(NARROW, 3.4))
    ax = fig.add_axes([0, 0, 1, 1])
    blank(ax, 50, 56)
    box(ax, 8, 44, 34, 11, "MacBook", "dinolite.py + libusb")
    box(ax, 8, 23, 34, 11, "SN9C20x bridge", "USB to I2C, demosaic, YUV")
    box(ax, 8, 2, 34, 11, "MT9M111 sensor", "1280x1024 Bayer RG")
    arrow(ax, (19, 44), (19, 34))
    note(ax, 17.5, 39, "control\ntransfers", ha="right")
    arrow(ax, (31, 34), (31, 44))
    note(ax, 32.5, 39, "isochronous\nEP 0x81", ha="left")
    arrow(ax, (25, 23), (25, 13), both=True)
    note(ax, 26.5, 18, "I2C through\nreg 0x10C0", ha="left")
    note(ax, 23.5, 18, "8-byte\nrows", ha="right")
    return fig


# ── frame assembly ───────────────────────────────────────────────────────────

def packets(ax, x0, y, w, gap, h, kinds):
    xs = []
    x = x0
    for k in kinds:
        if k == ".":
            note(ax, x + w / 2, y + h / 2, "...", color=N3, size=7)
        else:
            face = {"h": INK_A, "d": "white", "x": "white"}[k]
            edge = N4 if k == "x" else (INK_A if k == "h" else INK)
            r = Rectangle((x, y), w, h, facecolor=face, edgecolor=edge, linewidth=0.6,
                          linestyle=(0, (2, 1.5)) if k == "x" else "-")
            ax.add_patch(r)
        xs.append(x + w / 2)
        x += w + gap
    return xs


def frame_wide():
    fig = plt.figure(figsize=(WIDE, 2.1))
    ax = fig.add_axes([0, 0, 1, 1])
    blank(ax, 100, 30)
    kinds = ["h", "d", "d", "d", "x", "d", "d", ".", "d", "d", "h"]
    xs = packets(ax, 1, 21, 4.4, 1.0, 4.2, kinds)
    note(ax, 1, 28.2, "isochronous packets, up to 3072 B each, one per 125 µs microframe", ha="left", color=INK)
    for i, s in ((0, "header\nff ff 00 c4 c4 96"), (4, "bad status,\ndropped"), (10, "next header\ncloses the frame")):
        ax.plot([xs[i], xs[i]], [21, 19.6], color=N4, linewidth=0.5)
        note(ax, xs[i] - 2.2, 18.9, s, ha="left", va="top")
    arrow(ax, (xs[2], 20.6), (xs[2], 12.6))
    arrow(ax, (xs[8], 20.6), (xs[8], 12.6))
    ax.add_patch(Rectangle((1, 7.5), 58, 5, facecolor="none", edgecolor=INK, linewidth=0.7))
    ax.add_patch(Rectangle((1, 7.5), 50, 5, facecolor=INK_A, alpha=0.16, linewidth=0))
    ax.add_patch(Rectangle((57.6, 7.5), 1.4, 5, facecolor="none", edgecolor=INK, hatch="//////", linewidth=0.4))
    note(ax, 1, 5.2, "preallocated 1,310,720 B frame buffer (1280x1024 Bayer), filled in place", ha="left")
    note(ax, 1, 2.3, "every full frame arrives 1,280 B short, so the last row is repeated (hatched)", ha="left")
    arrow(ax, (59, 10), (68, 10))
    box(ax, 68, 6.5, 13, 7, "queue", "1 frame")
    arrow(ax, (81, 10), (86, 10))
    box(ax, 86, 6.5, 13, 7, "viewer", "newest frame")
    return fig


def frame_narrow():
    fig = plt.figure(figsize=(NARROW, 3.1))
    ax = fig.add_axes([0, 0, 1, 1])
    blank(ax, 50, 50)
    kinds = ["h", "d", "d", "x", "d", ".", "d", "h"]
    xs = packets(ax, 1, 40, 4.6, 1.4, 4.4, kinds)
    note(ax, 1, 47.6, "isochronous packets, up to 3072 B each", ha="left", color=INK)
    for i, s, y in ((0, "header", 38.2), (3, "bad status, dropped", 38.2), (7, "next header", 34.6)):
        ax.plot([xs[i], xs[i]], [40, y + 0.6], color=N4, linewidth=0.5)
        note(ax, xs[i] - 2.3 if i < 7 else xs[i] + 2.3, y, s, ha="left" if i < 7 else "right", va="top")
    arrow(ax, (xs[1], 33.5), (xs[1], 28.6))
    ax.add_patch(Rectangle((1, 23.5), 48, 5, facecolor="none", edgecolor=INK, linewidth=0.7))
    ax.add_patch(Rectangle((1, 23.5), 41, 5, facecolor=INK_A, alpha=0.16, linewidth=0))
    ax.add_patch(Rectangle((47.4, 23.5), 1.6, 5, facecolor="none", edgecolor=INK, hatch="//////", linewidth=0.4))
    note(ax, 1, 21.2, "1,310,720 B frame buffer, filled in place", ha="left")
    note(ax, 1, 18.2, "last row repeated, 1,280 B short (hatched)", ha="left")
    arrow(ax, (25, 16.4), (25, 12.6))
    box(ax, 6, 3, 17, 9.5, "queue", "1 frame")
    arrow(ax, (23, 7.75), (28, 7.75))
    box(ax, 28, 3, 17, 9.5, "viewer", "newest frame")
    return fig


# ── cpu ──────────────────────────────────────────────────────────────────────

CPU_ROWS = [
    ("Whole app, first to final version", 42, 21),
    ("Whole app, OpenCV limited to 1 thread", 34, 22),
    ("USB thread, zero-copy packet views", 12, 8),
]
WB = [("float maths per pixel", 15.0), ("lookup table per channel", 1.3)]


def dumbbell(ax, labels_left):
    for i, (label, a, b) in enumerate(CPU_ROWS):
        y = len(CPU_ROWS) - 1 - i
        ax.plot([b, a], [y, y], color=N4, linewidth=1.4, solid_capstyle="butt", zorder=1)
        ax.scatter([a], [y], s=16, facecolor="white", edgecolor=N3, linewidth=0.8, zorder=2)
        ax.scatter([b], [y], s=16, facecolor=INK_A, edgecolor=INK_A, linewidth=0.8, zorder=3)
        ax.text(a + 1.2, y, f"{a}%", va="center", ha="left", fontsize=6.3, color=N3)
        ax.text(b - 1.2, y, f"{b}%", va="center", ha="right", fontsize=6.3, color=INK_A)
        if not labels_left:
            ax.text(0, y + 0.36, label, va="bottom", ha="left", fontsize=6.5)
    ax.set_xlim(0, 50)
    ax.set_xticks(range(0, 51, 10))
    ax.set_xlabel("CPU (% of one core)")
    if labels_left:
        ax.set_yticks(range(len(CPU_ROWS)))
        ax.set_yticklabels([r[0] for r in reversed(CPU_ROWS)])
        ax.set_ylim(-0.6, len(CPU_ROWS) - 0.4)
    else:
        ax.set_yticks([])
        ax.spines["left"].set_visible(False)
        ax.set_ylim(-0.5, len(CPU_ROWS) - 0.1)
    ax.tick_params(axis="y", length=0)


def wb_bars(ax, labels_left):
    ys = [1, 0]
    ax.barh(ys, [v for _, v in WB], height=0.5, color=[N4, INK_A], edgecolor="none")
    for y, (label, v) in zip(ys, WB):
        ax.text(v + 0.3, y, f"{v:g} ms", va="center", ha="left", fontsize=6.3, color=N3 if y else INK_A)
        if not labels_left:
            ax.text(0, y + 0.3, label, va="bottom", ha="left", fontsize=6.5)
    ax.set_xlim(0, 18)
    ax.set_xticks([0, 5, 10, 15])
    ax.set_xlabel("white balance time per frame (ms)")
    if labels_left:
        ax.set_yticks(ys)
        ax.set_yticklabels([label for label, _ in WB])
        ax.set_ylim(-0.6, 1.6)
    else:
        ax.set_yticks([])
        ax.spines["left"].set_visible(False)
        ax.set_ylim(-0.4, 1.8)
    ax.tick_params(axis="y", length=0)


def legend_dots(ax, x, y):
    ax.scatter([x], [y], s=14, facecolor="white", edgecolor=N3, linewidth=0.8, transform=ax.transAxes, clip_on=False)
    ax.text(x + 0.025, y, "before", transform=ax.transAxes, va="center", fontsize=6.3, color=N3)
    ax.scatter([x + 0.16], [y], s=14, facecolor=INK_A, edgecolor=INK_A, transform=ax.transAxes, clip_on=False)
    ax.text(x + 0.185, y, "after", transform=ax.transAxes, va="center", fontsize=6.3, color=INK_A)


def cpu_wide():
    fig = plt.figure(figsize=(WIDE, 1.9))
    a = fig.add_axes([0.235, 0.24, 0.37, 0.66])
    b = fig.add_axes([0.80, 0.24, 0.18, 0.66])
    dumbbell(a, True)
    wb_bars(b, True)
    panel(a, "a", x=-0.62)
    panel(b, "b", x=-0.98)
    legend_dots(a, 0.70, 1.06)
    return fig


def cpu_narrow():
    fig = plt.figure(figsize=(NARROW, 3.3))
    a = fig.add_axes([0.06, 0.52, 0.88, 0.40])
    b = fig.add_axes([0.06, 0.11, 0.88, 0.25])
    dumbbell(a, False)
    wb_bars(b, False)
    panel(a, "a", x=-0.05, y=1.03)
    panel(b, "b", x=-0.05, y=1.03)
    legend_dots(a, 0.58, 1.06)
    return fig


# ── memory ───────────────────────────────────────────────────────────────────

SOAK = [68, 63, 63, 63, 63, 63, 77, 64, 64, 64, 63]   # MB, one sample every 30 s
LEAK_MB_S = 84


def memory(width, height, narrow):
    fig = plt.figure(figsize=(width, height))
    ax = fig.add_axes([0.2 if narrow else 0.1, 0.2 if narrow else 0.17, 0.76 if narrow else 0.875, 0.72])
    t = [i * 0.5 for i in range(len(SOAK))]
    # a constant rate is a curve on a log axis, so it is sampled rather than drawn
    # as one straight segment
    lt = [i / 60 for i in range(61)]
    ax.plot(lt, [SOAK[0] + LEAK_MB_S * 60 * m for m in lt], color=N3, linewidth=1.0, linestyle=(0, (4, 2.5)))
    ax.plot(t, SOAK, color=INK_A, linewidth=1.1, marker="o", markersize=2.6,
            markerfacecolor=INK_A, markeredgewidth=0)
    ax.set_yscale("log")
    ax.set_ylim(30, 20000)
    ax.set_yticks([100, 1000, 10000])
    ax.set_yticklabels(["100 MB", "1 GB", "10 GB"])
    ax.set_xlim(0, 5)
    ax.set_xticks(range(6))
    ax.set_xlabel("time since launch (min)")
    ax.set_ylabel("resident memory")
    ax.text(1.12, SOAK[0] + LEAK_MB_S * 60, "before fix, 84 MB/s",
            color=N3, fontsize=6.5, ha="left", va="center")
    ax.text(5, 95, "after fix, 63 to 77 MB over 5 min", color=INK_A, fontsize=6.5, ha="right", va="bottom")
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
    # matplotlib names every group figure_1, axes_1 and so on, which would repeat
    # across the eight svgs on one page. only the hashed clip and marker ids are
    # referenced, so the rest go
    s = re.sub(r' id="[A-Za-z][A-Za-z0-9.]*_\d+"', "", s)
    # sized by the page, not by the file
    s = re.sub(r'<svg([^>]*?) width="[^"]+" height="[^"]+"', r"<svg\1", s, count=1)
    s = s.replace("<svg", f'<svg class="dc-svg {"dc-narrow" if narrow else "dc-wide"}" aria-hidden="true"', 1)
    s = re.sub(r"font-family:\s*'?Helvetica Neue'?", f"font-family: {FONT}", s)
    s = re.sub(r"font:\s*([0-9.]+px) 'Helvetica Neue'", rf"font-size: \1; font-family: {FONT}", s)
    for hexv, tok in TOKENS.items():
        s = re.sub(hexv, tok, s, flags=re.I)
    s = re.sub(r"\n\s*", "\n", s)
    return s.replace("`", "\\`").replace("${", "\\${")


FIGURES = {
    "PATH": (path_wide, path_narrow),
    "FRAME": (frame_wide, frame_narrow),
    "CPU": (cpu_wide, cpu_narrow),
    "MEM": (lambda: memory(WIDE, 2.3, False), lambda: memory(NARROW, 2.3, True)),
}


def main():
    lines = [
        "// dinocam-figures.js: generated by tools/figures/dinocam_figures.py, do not edit by hand.",
        "// each figure twice, double column for desktop and single column for a phone.",
        "",
    ]
    for name, (wide, narrow) in FIGURES.items():
        lines.append(f"export const {name}_SVG = `{to_svg(wide(), name.lower() + '-w', False)}`;")
        lines.append(f"export const {name}_SVG_N = `{to_svg(narrow(), name.lower() + '-n', True)}`;")
        lines.append("")
    OUT.write_text("\n".join(lines))
    print(f"wrote {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
