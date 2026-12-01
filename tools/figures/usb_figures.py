# usb_figures.py: the figures on the engraving sheet, drawn like journal figures
#
#   ../gridlock/.venv/bin/python tools/figures/usb_figures.py   -> src/site/pages/usb-figures.js
#
# same house rules as gridlock_figures.py: every figure twice (7 in for desktop,
# 3 in for a phone), real text in the svg, and the ink hexes swapped for the
# site's css tokens. any python with numpy + matplotlib runs it, the gridlock
# venv is just the one that has both
#
# all the data is the vendored demo recordings in src/vendor/xtool-demo, which
# are real runs of the generator on synthetic serials. nothing here prints a
# serial, a label's text or an element id, only positions and times
#
# fig 1 (JIG) is the 75-pocket template as the generator analysed it: the
#   column-major load order from the recorded run, the row-major one from the
#   inspected preview, and the per-pocket labels the generator matched to each
#   serial (its hungarian assignment, read back from the snapshot)
# fig 2 (RUN) is the event timeline of the recorded 1250-serial run

import json
import re
from io import StringIO
from pathlib import Path

import matplotlib
matplotlib.use("svg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
REC = ROOT / "src" / "vendor" / "xtool-demo" / "recordings"
OUT = ROOT / "src" / "site" / "pages" / "usb-figures.js"
SIZES = ROOT / "src" / "site" / "pages" / "usb-figsizes.js"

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
    "lines.linewidth": 1.0,
    "legend.frameon": False,
    "text.color": INK,
})


def panel(ax, letter, x=-0.12, y=1.04):
    ax.text(x, y, letter, transform=ax.transAxes, fontsize=8, fontweight="bold", va="bottom", ha="left")


# ── data ─────────────────────────────────────────────────────────────────────

def events(name):
    out = []
    for line in (REC / name).read_text(encoding="utf-8").splitlines():
        if line.startswith("@@XT "):
            out.append(json.loads(line[5:]))
    return out


def run_events():
    return events("col-major.stdout.txt")


def jig():
    """the 75-pocket template: reference lines, pocket centres, both load
    orders, and every serial's matched label centres"""
    run = run_events()
    col = next(e for e in run if e["ev"] == "template_loaded")["geometry"]
    row = json.loads((REC / "preview.32gb.json").read_text(encoding="utf-8"))
    assert col["order"] == "col" and row["order"] == "row"

    # the reference layer is straight lines only, M x,y L x,y in local space
    # plus the element's affine (the generator's own transform convention)
    lines = []
    for el in col["elements"]:
        if el["type"] != "PATH":
            continue
        a, b, c, d, e, f = el["t"]
        nums = [float(v) for v in re.findall(r"-?\d+(?:\.\d+)?(?:e-?\d+)?", col["outlines"][el["o"]])]
        pts = [(a * x + c * y + e, b * x + d * y + f) for x, y in zip(nums[::2], nums[1::2])]
        lines.append(np.array(pts))

    def centres(geo):
        by_slot = sorted(geo["pockets"], key=lambda p: p["slot"])
        return np.array([(p["cx"], p["cy"]) for p in by_slot])

    # a label's centre the way the generator takes it: the middle of its
    # character anchors (visual_center in generate_xcs_master.py)
    texts = {el["id"]: el for el in col["elements"] if el["type"] == "TEXT"}

    def mid(el):
        xs = [c[1] for c in el["chars"]]
        ys = [c[2] for c in el["chars"]]
        return (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, (min(xs), min(ys), max(xs), max(ys))

    pockets = []
    for p in col["pockets"]:
        s = texts[p["id"]]
        pockets.append({"c": (p["cx"], p["cy"]), "serial": mid(s), "extras": [mid(texts[i]) for i in p["extras"]]})
    return dict(lines=lines, col=centres(col), row=centres(row), pockets=pockets,
                w=col["bbox"]["maxX"], h=col["bbox"]["maxY"])


# ── fig 1: the jig ───────────────────────────────────────────────────────────

def jig_order(ax, j, order, label):
    for ln in j["lines"]:
        ax.plot(ln[:, 0], ln[:, 1], color=N4, lw=0.5)
    pts = j[order]
    ax.plot(pts[:, 0], pts[:, 1], color=INK_A, lw=0.7)
    ax.plot(pts[:, 0], pts[:, 1], ls="none", marker="o", markersize=1.6, color=INK_A, markeredgewidth=0)
    for k in (0, len(pts) - 1):
        ax.plot(*pts[k], marker="o", markersize=3.2, color=INK_A, markeredgewidth=0)
        # never above the dot, as the first pocket sits on the bed's top edge,
        # and on the side the path does not run through
        side = {("col", 0): "right", ("col", 1): "below", ("row", 0): "left", ("row", 1): "right"}
        where = side[(order, int(k > 0))]
        off = {"right": (4, 0), "left": (-2.5, 0), "below": (0, -7)}[where]
        ax.annotate(str(k + 1), pts[k], xytext=off, textcoords="offset points",
                    ha={"right": "left", "left": "right", "below": "center"}[where],
                    va="center" if where != "below" else "top", fontsize=6.5, color=INK_A)
    ax.set_xlim(0, j["w"])
    ax.set_ylim(j["h"], 0)
    ax.set_aspect("equal")
    ax.set_xticks([0, 200, 400, 600])
    ax.set_yticks([0, 150, 300])
    ax.set_xlabel("x (mm)")
    ax.set_ylabel("y (mm)")
    ax.set_title(label, fontsize=7, loc="left", pad=3)


def jig_labels(ax, j, cols, rows):
    # a few pockets from the middle of the bed, each serial as the box of its
    # character anchors, joined to the two labels the generator matched to it
    cs = np.array([p["c"] for p in j["pockets"]])
    xs = np.unique(np.round(cs[:, 0]))
    ys = np.unique(np.round(cs[:, 1]))
    xk = xs[len(xs) // 2 - cols // 2: len(xs) // 2 - cols // 2 + cols]
    yk = ys[len(ys) // 2 - rows // 2: len(ys) // 2 - rows // 2 + rows]
    pick = [i for i, c in enumerate(np.round(cs)) if c[0] in xk and c[1] in yk]
    boxes = []

    def rect(b, **kw):
        x0, y0, x1, y1 = b
        g = 1.2  # half a glyph past the anchors, so a one-line text is not a hairline
        ax.add_patch(plt.Rectangle((x0 - g, y0 - g), x1 - x0 + 2 * g, y1 - y0 + 2 * g, **kw))
        boxes.append((x0 - g, y0 - g, x1 + g, y1 + g))

    for ln in j["lines"]:
        ax.plot(ln[:, 0], ln[:, 1], color=N4, lw=0.5)
    for i in pick:
        p = j["pockets"][i]
        sx, sy, sb = p["serial"]
        rect(sb, facecolor=INK_A, edgecolor="none")
        for ex, ey, eb in p["extras"]:
            rect(eb, facecolor="none", edgecolor=N3, lw=0.6)
            ax.plot([sx, ex], [sy, ey], color=INK, lw=0.5, ls=(0, (2, 1.6)))
    b = np.array(boxes)
    ax.set_xlim(b[:, 0].min() - 6, b[:, 2].max() + 6)
    ax.set_ylim(b[:, 3].max() + 6, b[:, 1].min() - 6)
    ax.set_aspect("equal")
    ax.set_xlabel("x (mm)")
    ax.set_ylabel("y (mm)")
    ax.set_title("matched labels", fontsize=7, loc="left", pad=3)



def jig_wide():
    j = jig()
    fig = plt.figure(figsize=(WIDE, 2.55))
    a = fig.add_axes([0.065, 0.2, 0.3, 0.66])
    b = fig.add_axes([0.42, 0.2, 0.3, 0.66])
    c = fig.add_axes([0.8, 0.2, 0.18, 0.66])
    jig_order(a, j, "col", "column-major")
    jig_order(b, j, "row", "row-major")
    jig_labels(c, j, 1, 3)
    panel(a, "a", x=-0.16)
    panel(b, "b", x=-0.16)
    panel(c, "c", x=-0.42)
    return fig


def jig_narrow():
    j = jig()
    fig = plt.figure(figsize=(NARROW, 5.4))
    a = fig.add_axes([0.17, 0.74, 0.79, 0.21])
    b = fig.add_axes([0.17, 0.44, 0.79, 0.21])
    c = fig.add_axes([0.17, 0.07, 0.79, 0.28])
    jig_order(a, j, "col", "column-major")
    jig_order(b, j, "row", "row-major")
    jig_labels(c, j, 2, 2)
    for ax in (a, b, c):
        panel(ax, "a b c"[(a, b, c).index(ax) * 2], x=-0.2)
    return fig


# ── fig 2: the run ───────────────────────────────────────────────────────────

def run_data():
    ev = run_events()
    filled = np.array([e["t"] for e in ev if e["ev"] == "pocket_filled"])
    starts = [e["t"] for e in ev if e["ev"] == "batch_start"]
    saving = [e["t"] for e in ev if e["ev"] == "batch_saving"]
    written = [e for e in ev if e["ev"] == "batch_written"]
    done = next(e for e in ev if e["ev"] == "done")
    fill_ms = [(s1 - s0) * 1000 for s0, s1 in zip(starts, saving)]
    save_ms = [w["saveMs"] for w in written]
    return dict(filled=filled, saving=saving, written=[w["t"] for w in written], fill_ms=fill_ms,
                save_ms=save_ms, total=done["totalMs"] / 1000, mb=[w["bytes"] / 1e6 for w in written])


def run_trace(ax, r):
    for s, w in zip(r["saving"], r["written"]):
        ax.axvspan(s, w, color=N4, alpha=0.25, lw=0)
    t = np.concatenate([[0], r["filled"]])
    n = np.arange(len(t))
    ax.step(t, n, where="post", color=INK_A, lw=0.9)
    ax.set_xlim(0, r["total"])
    ax.set_ylim(0, 1300)
    ax.set_xlabel("time (s)")
    ax.set_ylabel("pockets written")
    ax.text(r["saving"][1] + 0.02, 40, "file save", color=N3, fontsize=6.5, ha="left", va="bottom")


def run_bars(ax, r):
    k = np.arange(1, len(r["fill_ms"]) + 1)
    ax.bar(k, r["save_ms"], width=0.7, color=N4, lw=0)
    ax.bar(k, r["fill_ms"], width=0.7, bottom=r["save_ms"], color=INK_A, lw=0)
    ax.set_xlim(0.3, len(k) + 0.7)
    ax.set_xticks([1, 5, 9, 13, 17])
    ax.set_ylim(0, 500)
    ax.set_xlabel("batch")
    ax.set_ylabel("time per batch (ms)")
    top = r["save_ms"][0] + r["fill_ms"][0]
    ax.text(len(k) + 0.6, r["save_ms"][-1] / 2, "save", color=N3, fontsize=6.5, ha="right", va="center")
    ax.text(len(k) + 0.6, top + 12, "75 pockets", color=INK_A, fontsize=6.5, ha="right", va="bottom")


def run_wide():
    r = run_data()
    fig = plt.figure(figsize=(WIDE, 2.4))
    a = fig.add_axes([0.08, 0.2, 0.52, 0.72])
    b = fig.add_axes([0.72, 0.2, 0.26, 0.72])
    run_trace(a, r)
    run_bars(b, r)
    panel(a, "a", x=-0.1)
    panel(b, "b", x=-0.26)
    return fig


def run_narrow():
    r = run_data()
    fig = plt.figure(figsize=(NARROW, 4.5))
    a = fig.add_axes([0.2, 0.6, 0.76, 0.35])
    b = fig.add_axes([0.2, 0.1, 0.76, 0.35])
    run_trace(a, r)
    run_bars(b, r)
    panel(a, "a", x=-0.25)
    panel(b, "b", x=-0.25)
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
    s = re.sub(r' d="[^"]*"', lambda m: re.sub(r"(\d+\.\d\d)\d+", r"\1", m.group(0)), s)
    s = re.sub(r"\n\s*", "\n", s)
    return s.replace("`", "\\`").replace("${", "\\${")


FIGURES = {
    "JIG": (jig_wide, jig_narrow),
    "RUN": (run_wide, run_narrow),
}


def main():
    lines = [
        "// usb-figures.js: generated by tools/figures/usb_figures.py, do not edit by hand.",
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
    body = ",\n".join(f'  {k}: ["{v[0]}", "{v[1]}"]' for k, v in sizes.items())
    SIZES.write_text("// usb-figsizes.js: generated by tools/figures/usb_figures.py, do not edit by hand.\n"
                     "// wide and narrow aspect ratio of every figure in usb-figures.js.\n\n"
                     f"export const SIZES = {{\n{body}\n}};\n")
    r = run_data()
    print(f"wrote {OUT.relative_to(ROOT)} and {SIZES.relative_to(ROOT)}")
    print(f"run: {len(r['filled'])} pockets, {len(r['save_ms'])} batches, {r['total']:.2f} s, "
          f"save {np.median(r['save_ms']):.0f} ms median, fill {np.median(r['fill_ms']):.0f} ms median, "
          f"file {np.median(r['mb']):.2f} MB median")


if __name__ == "__main__":
    main()
