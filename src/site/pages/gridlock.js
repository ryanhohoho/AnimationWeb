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
    ["ROLE", "Sole developer"],
    ["CONTEXT", "Protist counts in BIOL 342, UBC"],
    ["TOOLS", "Python  ·  NumPy  ·  OpenCV"]
  ].map(([k, v]) => `
        <div><p class="t dim">${esc(k)}</p><p class="t body">${esc(v)}</p></div>`).join("");

  return `
  <section data-e="plate-gl0" class="plate sheet" id="p0">
    <div data-e="sheet-in-gl0" class="sheet-in dc">
      <h1 data-e="d-gl0" class="d sheet-h dc-title">grid<em>lock</em></h1>
      <div class="conf-meta">${meta}
      </div>
      <p data-e="t-gl-lead" class="t body lead dc-lead">Live position tracking for hand counts on a counting chamber. gridlock reads the microscope camera, locks onto the chamber's ruled grid, and labels the square under the view while the stage is moved by hand. Clicked organisms stay attached to the chamber across views, and the finished squares give a density per mL with an exact Poisson interval.</p>
      <p class="t dc-links"><a class="link" href="${REPO}" target="_blank" rel="noopener noreferrer">Source on GitHub</a><span aria-hidden="true">·</span><a class="link" href="${GUIDE}" target="_blank" rel="noopener noreferrer">User guide</a></p>
      ${capture({ id: "gridlock-hero", ratio: "1.7865", alt: "The gridlock window over a Fuchs-Rosenthal chamber. The live view shows square B3 outlined on the ruled lines with two marked cells, and a map of the 16 by 16 grid on the right with the square counted in green.", e: "fig-gl-hero" })}
      <p class="t dim dc-cap">gridlock over a real Fuchs-Rosenthal capture, with square B3 counted and its outline drawn from the tracked position</p>

      <div data-e="gl-sum" class="dc-sum">
        <div><p class="t dim">Problem</p><p class="t body">Hand counts on a counting chamber lose their place among hundreds of identical squares, leading to skipped squares and cells counted twice across views.</p></div>
        <div><p class="t dim">Solution</p><p class="t body">Position tracking from the camera alone, using the chamber's own ruled lines as an absolute reference, with marking, sampling plans and exact intervals built in.</p></div>
        <div><p class="t dim">Outcome</p><p class="t body">1.1 µm median position error on a simulated chamber with no frame in the wrong square, sub-pixel tracking on real captures, and open source with CI.</p></div>
      </div>
    </div>
  </section>

  <section data-e="plate-gl1" class="plate sheet deep" id="p1">
    <div data-e="sheet-in-gl1" class="sheet-in dc">

      <div class="dc-sec">
        <p class="t dim dc-k">01 · problem</p>
        <h2 class="d sm dc-h">manual position tracking on counting chambers</h2>
        <p class="t body dc-p">In BIOL 342 my group counts protists from water samples on a Fuchs-Rosenthal chamber, a 4 x 4 mm grid of 256 squares of 250 µm, 0.2 mm deep. At 10x the camera view spans two to three squares, and every square looks the same. A hand count means keeping track of which square is in view, which squares are finished, and which cells were already counted in the previous view, all while turning the stage knobs.</p>
        <p class="t body dc-p">Losing one square shifts every count after it, and a cell near the edge of one view is easily counted again in the next. The counting statistics also assume randomly chosen squares, which are rarely picked by hand in the middle of a count.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">02 · existing tools</p>
        <h2 class="d sm dc-h">freehand mosaicking + motorized stages</h2>
        <p class="t body dc-p">Motorized stages report their own position, but cost more than a teaching lab can put on every microscope. Freehand mosaicking tools (OpenFlexure's stitching, Tessera Live and similar) build an image of the slide from a hand-moved stage by estimating motion from image content alone. A counting chamber is the worst case for that approach, as every square is identical and small motion errors add up across the grid. I could not find a tool that reports the position on a counting chamber live and ties the counts to it.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">03 · position reference</p>
        <h2 class="d sm dc-h">ruled grid as an absolute reference</h2>
        <p class="t body dc-p">The chamber already carries a reference: lines at an exact, known pitch. A frame showing a ruled line gives the position modulo one square with no drift, while frame-to-frame motion gives the number of whole squares moved. gridlock combines the two, taking whole squares from motion and the position inside the square from the lines. Motion error never accumulates as long as a line is seen before the error reaches half a square, which at 10x means a line every few seconds of scanning.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">04 · line detection</p>
        <h2 class="d sm dc-h">projected line energy profiles</h2>
        <p class="t body dc-p">Each frame is projected onto the two axes of the ruling by averaging every pixel into a 1 px bin along each axis, using a precomputed bin index and np.bincount. A ruled line that spans the frame becomes one sharp spike, while organisms and noise average out. Squaring a high-passed profile gives a line energy independent of polarity, as ruled lines image dark, bright, or as a bright core with dark shoulders depending on focus.</p>
        ${fig("LINES", "Fig. 1 | Ruling detection on a real Fuchs-Rosenthal capture. a, Projection sharpness against angle, peaking at −0.19°. b, Mean intensity along the ruling's u axis, and its line energy with the fitted lattice dashed.")}
        <p class="t body dc-p">The line positions come from the phase of the line energy's Fourier coefficient at the ruling's pitch. A fix only counts when both halves of the frame agree within 0.06 of a pitch, rejecting a single organism, a bubble edge or a diatom chain lying parallel to the lines.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">05 · calibration</p>
        <h2 class="d sm dc-h">lattice angle + pitch estimation</h2>
        <p class="t body dc-p">The angle search runs coarse to fine, from 1.5° steps on a quarter size frame down to 0.01° steps on the full frame, in about 0.2 s on a worker thread so that the live view keeps updating. The pitch comes from a periodogram of the line energy over 800 candidate pitches.</p>
        ${fig("PITCH", "Fig. 2 | Periodogram of the line energy in the same capture. Half and a third of the real 250 µm pitch score almost as high as the pitch itself.")}
        <p class="t body dc-p">With only two or three lines in view, half the pitch fits the lines just as well and only shows as an empty slot halfway between them. gridlock climbs to the largest multiple that still explains the lines, refuses any pitch that predicts a line in an empty slot, and refines the result with a least squares fit over every matched line. A line cut off by the frame edge also had its centre pulled inwards, putting the pitch 2% off on one test crop, leading me to leave edge lines out of the fit.</p>
        <p class="t body dc-p">The scale then follows from the chamber itself (250 µm over the measured pitch) without a stage micrometer. Every crop of the two real test captures finds the same pitch within 0.5%, or no pitch at all.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">06 · tracking</p>
        <h2 class="d sm dc-h">phase correlation snapped to the lattice</h2>
        <p class="t body dc-p">Motion between frames comes from phase correlation at half resolution, after a high pass that removes vignetting and uneven light. The peak search is centred on the previous velocity and refined to subpixel with a parabola. Dust on the sensor stays still while the slide moves, pulling the estimate towards zero motion. gridlock subtracts a slow running average of the frame, updated only while the stage moves, leaving only what rides with the camera in that average.</p>
        <p class="t body dc-p">After each motion update the position snaps onto the nearest value the lines allow. Corrections over 0.3 of a pitch are treated as conflicts and ignored, as they mean either the motion or the line fix is wrong.</p>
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
        <p class="t body dc-p">Fast slews can blur frames past the point of tracking. gridlock keeps up to 1500 keyframes at 128x96 in float16 (about 36 MB) and relocalizes against the 24 nearest when lost, refusing a match when another place scores within 80% of it, as the ruling repeats every square.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">07 · counting</p>
        <h2 class="d sm dc-h">touching-line rule + mark deduplication</h2>
        <p class="t body dc-p">The label of the starting square is typed once (C12 is row C, column 12), and every click after that becomes a mark at its chamber position in µm. Marks stay on the organism as the view moves, and a second click within 6 µm of a mark of the same kind is refused, preventing a cell from being counted again from the next view.</p>
        <p class="t body dc-p">Squares follow the usual hemocytometer rule, where a cell touching the top or left line counts for that square and one touching the bottom or right line counts for the next. Only squares marked done enter the density, meaning a half-counted square never changes the result. Every mark, square and capture is written to CSV as it happens, and a session folder can be reopened to carry on.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">08 · statistics</p>
        <h2 class="d sm dc-h">exact poisson intervals + random sampling plans</h2>
        <p class="t body dc-p">The interval is the exact Garwood interval for a Poisson mean, solved through the regularized incomplete gamma function and bisection with no SciPy dependency, and checked against SciPy to 1e-3 in the tests. An index of dispersion test on the per square counts flags a clumped sample, where the Poisson interval would be too narrow.</p>
        ${capture({ id: "gridlock-fields", ratio: "1.7865", alt: "gridlock running a plan of random 450 µm fields on the simulator. A yellow frame marks the third field with four marked cells inside, and the map shows the plan's eight fields with two counted.", e: "fig-gl-fields" })}
        <p class="t dim dc-cap">A plan of eight random 450 µm fields on the simulator, with the third field framed in yellow</p>
        <p class="t body dc-p">Sampling plans draw random squares or non-overlapping fields from a printed seed so that a plan can be repeated or audited. The window displays the directions to the next target and turns the cross green on arrival.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">09 · validation</p>
        <h2 class="d sm dc-h">simulated chamber with ground truth</h2>
        <p class="t body dc-p">A simulator renders chamber views at any position with an exact answer: the ruling with its triple lines, organisms and debris from a spatial hash of 100 µm buckets so that every view of a spot agrees, vignetting, noise, defocus, motion blur and sensor dust. Hand-driven paths mix smooth knob turns, pauses and fast slews.</p>
        ${fig("ERROR", "Fig. 3 | Tracking error over a 200 s hand-driven path at 15 fps. a, Position error with the grid lock and with motion alone on a Fuchs-Rosenthal. b, Cumulative error with the grid lock on both chambers.")}
        <ul class="conf-list dc-list">
          <li class="t body">Fuchs-Rosenthal at 1.05 µm/px: 1.1 µm median and 3.0 µm 95th percentile error, with no frame in the wrong square.</li>
          <li class="t body">Motion alone on the same path: 319 µm median, in the wrong square 70% of the time.</li>
          <li class="t body">Sedgewick-Rafter at 2.6 µm/px: 3.3 µm median, 0.1% wrong square.</li>
          <li class="t body">A real capture panned by known offsets: 0.4 px median error.</li>
        </ul>
        <p class="t body dc-p">The largest error was a single frame during a 1.2 mm/s slew, 77 µm off before the next line fix corrected it.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">10 · performance</p>
        <h2 class="d sm dc-h">frame time + memory</h2>
        <p class="t body dc-p">Tracking takes about 6.3 ms per 640x512 frame on an M2 Max, with 3 ms in the two projections and about 1 ms in the phase correlation. Drawing the window adds about 5 ms. The OpenCV window pushes and pops an Objective-C autorelease pool every frame, the same fix as the memory leak in DinoCam.</p>
        ${fig("MEM", "Fig. 4 | Resident memory over a 40,000 frame run of the tracking and drawing code, sampled every 2,000 frames.")}
        <p class="t body dc-p">Memory rose to 295 MB as the keyframe store and the simulator's cache filled, stayed flat from there, and ended the run at 244 MB. Both stores are capped.</p>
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
