// pages/gridlock.js: the gridlock sheet, a case study like pages/dinocam.js
//
// same build as the dinocam sheet: the shared column, the two type sizes, the
// dc-* classes from site.css, figures through capture() so the editor can swap
// any of them, and journal figures from tools/figures/gridlock_figures.py.
// it reads in the order the method works: the problem, why nothing else does
// it, the reference the chamber already carries, then detection, calibration,
// tracking, counting, statistics and how all of it was checked.
//
// every figure is real output. the hero and the card are gridlock's own window
// over a real fuchs-rosenthal capture, panned by known offsets, the fields shot
// is the program on its simulator, and the plots are computed from the gridlock
// repo (tools/figures/gridlock_captures.py and gridlock_figures.py).

import { capture } from "../media.js";
import { SIZES } from "./gridlock-figsizes.js";

const esc = (v) => String(v ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const REPO = "https://github.com/ryanhohoho/gridlock";
const GUIDE = `${REPO}/blob/main/docs/user-guide.md`;

const code = (src) => `<pre class="dc-code" data-noswipe><code>${esc(src.trim())}</code></pre>`;

// the four plots are about 34 kB gzipped, too much to ship in the main bundle
// for one page. each figure starts as two empty slots holding its wide and
// narrow aspect ratio, and mount() swaps in the svgs once gridlock-figures.js
// has loaded. the fetch starts as soon as a move towards this page does
const fig = (name, caption) => `<figure class="dc-fig" data-noswipe data-gl-fig="${name}">` +
  `<span class="dc-svg dc-wide dc-slot" style="aspect-ratio:${SIZES[name][0]}"></span>` +
  `<span class="dc-svg dc-narrow dc-slot" style="aspect-ratio:${SIZES[name][1]}"></span>` +
  `<figcaption class="t dim dc-cap">${caption}</figcaption></figure>`;

let figures = null;
export function prefetch() {
  figures ||= import("./gridlock-figures.js");
  return figures;
}

export function mount(ctx) {
  let gone = false;
  ctx.scope?.add(() => { gone = true; });
  prefetch()
    .then((m) => {
      if (gone) return;
      for (const el of document.querySelectorAll("[data-gl-fig]")) {
        const name = el.dataset.glFig;
        el.querySelectorAll(".dc-slot").forEach((slot) => slot.remove());
        el.insertAdjacentHTML("afterbegin", m[`${name}_SVG`] + m[`${name}_SVG_N`]);
      }
    })
    .catch((err) => { figures = null; console.error("[gridlock] figures failed to load:", err); });
}

export function html(p) {
  const meta = [
    ["YEAR", "2026"],
    ["CONTEXT", "Counting Protists for UBC"],
    ["TOOLS", "Python  ·  NumPy  ·  OpenCV"]
  ].map(([k, v]) => `
        <div><p class="t dim">${esc(k)}</p><p class="t body">${esc(v)}</p></div>`).join("");

  return `
  <section data-e="plate-gl0" class="plate sheet" id="p0">
    <div data-e="sheet-in-gl0" class="sheet-in dc">
      <h1 data-e="d-gl0" class="d sheet-h dc-title">grid<em>lock</em></h1>
      <div class="conf-meta">${meta}
      </div>
      <p data-e="t-gl-lead" class="t body lead dc-lead">Live position tracking for hand counts on a counting chamber. gridlock finds the chamber's ruled lines in the microscope camera picture and uses them to label the square in view as the user moves the stage by hand. Each clicked organism is saved at its position on the chamber, so clicking it again from another view does nothing. When the count is finished, gridlock gives the density per mL with an exact Poisson interval.</p>
      <p class="t dc-links"><a class="link" href="${REPO}" target="_blank" rel="noopener noreferrer">Source on GitHub</a><span aria-hidden="true">·</span><a class="link" href="${GUIDE}" target="_blank" rel="noopener noreferrer">User guide</a></p>
      ${capture({ id: "gridlock-hero", ratio: "1.7865", alt: "The gridlock window over a Fuchs-Rosenthal chamber. The live view shows square B3 outlined on the ruled lines with two marked cells, and a map of the 16 by 16 grid on the right with the square counted in green.", e: "fig-gl-hero" })}
      <p class="t dim dc-cap">gridlock on a real Fuchs-Rosenthal capture, with square B3 counted</p>

      <div data-e="gl-sum" class="dc-sum">
        <div><p class="t dim">Problem</p><p class="t body">When counting by hand, it is easy to lose track of the current square among 256 identical ones, resulting in skipped squares and cells counted twice.</p></div>
        <div><p class="t dim">Solution</p><p class="t body">I used the chamber's ruled lines as a position reference to track the current square from the camera alone. Marking, random sampling plans and exact intervals are built into the same window.</p></div>
        <div><p class="t dim">Outcome</p><p class="t body">Median position error of 1.1 µm on a simulated chamber with no frames in the wrong square, and 0.4 px on a real capture. Open source with tests on Linux and macOS.</p></div>
      </div>
    </div>
  </section>

  <section data-e="plate-gl1" class="plate sheet deep" id="p1">
    <div data-e="sheet-in-gl1" class="sheet-in dc">

      <div class="dc-sec">
        <p class="t dim dc-k">01 · problem</p>
        <h2 class="d sm dc-h">manual position tracking on counting chambers</h2>
        <p class="t body dc-p">The lab was previously counting protists from water samples on a Fuchs-Rosenthal chamber (a 4 x 4 mm grid of 256 squares of 250 µm, 0.2 mm deep). At 10x, the camera only shows two to three identical squares at a time. While turning the stage knobs, the user has to remember which square is in view, which squares are done, and which cells were already counted in the last view.</p>
        <p class="t body dc-p">If the user loses track of the current square, they can skip a square or count one twice, which changes the area the density is calculated from. Cells near the edge of the view are also easy to count again after moving the stage, as they appear in both views. Additionally, picking squares at random by hand during a count is difficult, even though the counting statistics assume it.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">02 · existing tools</p>
        <h2 class="d sm dc-h">freehand mosaicking + motorized stages</h2>
        <p class="t body dc-p">Motorized stages solve this by reporting their own position, however, they cost too much to put on every microscope in a teaching lab. For manual stages, freehand mosaicking tools (OpenFlexure's stitching, Tessera Live and similar) estimate the motion from the picture alone and stitch the views into one image. This does not work well on a counting chamber since every square looks identical and small motion errors build up across the grid. I could not find any tool that tracks the position on a counting chamber live and records the counts by square.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">03 · position reference</p>
        <h2 class="d sm dc-h">ruled grid as an absolute reference</h2>
        <p class="t body dc-p">I used the chamber's ruled lines as the position reference, since they are spaced at an exact known pitch and cross at 90°. When a line is in view, its position in the picture gives the position inside the current square with no drift. However, it cannot tell which square is in view, as every square looks the same. To count whole squares, gridlock measures the motion between frames and adds it up. On every frame with a clear line, the line position then corrects the position inside the square. This resets the motion error, as long as it stays under half a square between corrections. At 10x there are always at least two lines in view, so tracking only drops out when a fast move blurs the lines.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">04 · line detection</p>
        <h2 class="d sm dc-h">projected line energy profiles</h2>
        <p class="t body dc-p">To find the lines, I average each frame along the two directions of the ruling into a 1 px profile per direction, using np.bincount with a precomputed bin index. Since ruled lines cross the whole frame, they show up as sharp spikes in the profile. Organisms and noise mostly average out as they only cover part of each row. Depending on focus, a ruled line can look dark, bright, or bright with dark edges. I high-pass the profile and square it to get a line energy that peaks on the line in all three cases.</p>
        ${fig("LINES", "Fig. 1 | Ruling detection on a real Fuchs-Rosenthal capture. a, Projection sharpness against angle, peaking at −0.19°. b, Mean intensity along the ruling's u axis, and its line energy with the fitted lattice dashed.")}
        <p class="t body dc-p">I take the line positions from the phase of the line energy's Fourier coefficient at the ruling's pitch. To reject false lines from a single organism, a bubble edge, or a diatom chain lying parallel to the ruling, I only accept the result when both halves of the frame agree within 0.06 of a pitch.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">05 · calibration</p>
        <h2 class="d sm dc-h">lattice angle + pitch estimation</h2>
        <p class="t body dc-p">To find the angle of the ruling, gridlock searches from 1.5° steps on a quarter-size frame down to 0.01° steps on the full frame. The search takes about 0.2 s and runs on a separate thread to keep the live view updating. For the pitch, I compute a periodogram of the line energy over 800 candidate pitches.</p>
        ${fig("PITCH", "Fig. 2 | Periodogram of the line energy in the same capture. Half and a third of the real 250 µm pitch score almost as high as the pitch itself.")}
        <p class="t body dc-p">With only two or three lines in view, half the real pitch fits the lines almost as well. The difference is that half the pitch predicts an extra line between each pair, where the picture is empty. gridlock takes the largest multiple of the peak that still matches the lines, rejects any pitch that predicts a line in an empty slot, and refines the result with a least squares fit over the matched lines. On one test crop the pitch came out 2% off, as a line cut off by the frame edge had its centre pulled inwards. I now leave lines touching the edge out of the fit.</p>
        <p class="t body dc-p">Since the chamber's pitch is known (250 µm on a Fuchs-Rosenthal), the measured pitch in pixels also gives the scale in µm/px without a stage micrometer. On every crop of the two real test captures, the calibration either found the same pitch within 0.5% or found no pitch.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">06 · tracking</p>
        <h2 class="d sm dc-h">phase correlation snapped to the lattice</h2>
        <p class="t body dc-p">I measure the motion between frames with phase correlation at half resolution, after a high-pass filter removes vignetting and uneven lighting. The peak search is centred on the previous velocity and refined to subpixel with a parabola fit. Dust on the camera sensor does not move with the slide and pulls the motion estimate towards zero. To remove it, gridlock subtracts a slow running average of the frame that only updates while the stage is moving. Anything on the slide averages out over that time, leaving only the dust in the average.</p>
        <p class="t body dc-p">After each motion update, the position is moved to the nearest value that matches the lines. I ignore corrections over 0.3 of a pitch, as either the motion or the line fix has to be wrong.</p>
        ${code(`
for k, fix in enumerate(fixes):
    if not fix.ok:
        continue
    pos = self.u if k == 0 else self.v
    # a line at local phase means pos + phase is a multiple of the pitch
    corr = grid.wrap(-fix.phase - pos, self.pitch)
    if abs(corr) <= SNAP_MAX * self.pitch or not self.acquired[k]:
        self.acquired[k] = True
        ...`)}
        <p class="t body dc-p">Moving the stage quickly can blur the frames too much to track. To recover from this, gridlock stores up to 1500 keyframes at 128x96 in float16 (about 36 MB). When the position is lost, it compares the current frame with the 24 nearest keyframes. Since the ruling repeats every square, I reject a match if a second keyframe scores within 80% of the best one.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">07 · counting</p>
        <h2 class="d sm dc-h">touching-line rule + mark deduplication</h2>
        <p class="t body dc-p">The user types the label of the starting square once (C12 is row C, column 12). After that, every click is saved as a mark at its position on the chamber in µm. The marks stay on the organisms while the view moves. A click within 6 µm of an existing mark of the same kind is ignored, so the same cell cannot be counted again from the next view.</p>
        <p class="t body dc-p">For cells on a line, I used the usual hemocytometer rule. A cell touching the top or left line counts for that square. If it touches the bottom or right line, it counts for the next square. Half-counted squares are left out of the density until the user marks them as done. Each mark, finished square and capture is saved to CSV immediately, and a session folder can be reopened later to continue the count.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">08 · statistics</p>
        <h2 class="d sm dc-h">exact poisson intervals + random sampling plans</h2>
        <p class="t body dc-p">For the confidence interval, I used the exact Garwood interval for a Poisson mean. I solve it with the regularized incomplete gamma function and bisection to avoid a SciPy dependency, and checked it against SciPy to within 1e-3 in the tests. If the cells are clumped, the Poisson interval comes out too narrow. To detect this, the report includes an index of dispersion test on the per-square counts.</p>
        ${capture({ id: "gridlock-fields", ratio: "1.7865", alt: "gridlock running a plan of random 450 µm fields on the simulator. A yellow frame marks the third field with four marked cells inside, and the map shows the plan's eight fields with two counted.", e: "fig-gl-fields" })}
        <p class="t dim dc-cap">A plan of eight random 450 µm fields on the simulator, with the third field framed in yellow</p>
        <p class="t body dc-p">For random sampling, gridlock picks squares or non-overlapping fields from a seed it prints at the start. Running it with the same seed gives the same plan, so a count can be repeated or checked later. During the count, the window shows directions to the next target and turns the cross green once the user reaches it.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">09 · validation</p>
        <h2 class="d sm dc-h">simulated chamber with ground truth</h2>
        <p class="t body dc-p">To measure the tracking error, I needed to know the true position for every frame. I wrote a simulator that renders the chamber at any position, including the ruling with its triple lines, organisms, debris, vignetting, noise, defocus, motion blur and sensor dust. Organisms and debris come from a spatial hash of 100 µm buckets so that every view of the same spot shows the same objects. The simulated stage moves like a hand-driven one, with smooth knob turns, pauses and fast slews.</p>
        ${fig("ERROR", "Fig. 3 | Tracking error over a 200 s hand-driven path at 15 fps. a, Position error with the grid lock and with motion alone on a Fuchs-Rosenthal. b, Cumulative error with the grid lock on both chambers.")}
        <ul class="conf-list dc-list">
          <li class="t body">Fuchs-Rosenthal at 1.05 µm/px: 1.1 µm median and 3.0 µm 95th percentile error, with no frame in the wrong square.</li>
          <li class="t body">Motion alone on the same path: 319 µm median, in the wrong square 70% of the time.</li>
          <li class="t body">Sedgewick-Rafter at 2.6 µm/px: 3.3 µm median, 0.1% wrong square.</li>
          <li class="t body">A real capture panned by known offsets: 0.4 px median error.</li>
        </ul>
        <p class="t body dc-p">The largest error was 77 µm on a single frame during a 1.2 mm/s slew, before the next line fix corrected it.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">10 · performance</p>
        <h2 class="d sm dc-h">frame time + memory</h2>
        <p class="t body dc-p">On an M2 Max, tracking takes about 6.3 ms per 640x512 frame. Of that, 3 ms goes to the two projections and about 1 ms to the phase correlation. Drawing the window adds another 5 ms. I reused DinoCam's memory leak fix here by pushing and popping an Objective-C autorelease pool every frame.</p>
        ${fig("MEM", "Fig. 4 | Resident memory over a 40,000 frame run of the tracking and drawing code, sampled every 2,000 frames.")}
        <p class="t body dc-p">Over a 40,000 frame run, memory use climbed to 295 MB while the keyframe store and the simulator's cache filled up. Both have a size cap, so memory did not grow after they filled. The run ended at 244 MB.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">11 · methods + tools</p>
        <div class="dc-tools">
          <div><p class="t dim">Image analysis</p><p class="t body">Projection profiles, Fourier phase, periodograms, least squares lattice fits, phase correlation, Laplacian focus measure</p></div>
          <div><p class="t dim">Statistics</p><p class="t body">Garwood intervals, regularized incomplete gamma, index of dispersion test, seeded random sampling</p></div>
          <div><p class="t dim">Validation</p><p class="t body">Synthetic rendering with ground truth, real-capture pans, benchmarks, memory soak tests</p></div>
          <div><p class="t dim">Lab methods</p><p class="t body">Fuchs-Rosenthal and Sedgewick-Rafter chambers, hemocytometer counting rules, random field sampling</p></div>
          <div><p class="t dim">Testing</p><p class="t body">pytest (103 tests), GitHub Actions on Ubuntu and macOS for Python 3.10 and 3.13</p></div>
          <div><p class="t dim">Languages + libraries</p><p class="t body">Python, NumPy, OpenCV, Matplotlib, ctypes</p></div>
        </div>
      </div>

      <div data-e="cols-gl" class="cols">
        <div><p class="t dim">STATUS</p><p class="t body">Validated on simulated and real captures. Not yet used for a live lab count.</p></div>
        <div><p class="t dim">SOURCE</p><p class="t body">Open source under MIT, with a user guide for lab users.</p></div>
        <div><p class="t dim">BUILT&nbsp;WITH</p><p class="t body">${esc(p?.skills || "")}</p></div>
      </div>
      <p class="t back-hint"><a class="link" href="/projects" data-route>← GO BACK</a></p>
    </div>
  </section>`;
}
