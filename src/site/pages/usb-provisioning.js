// pages/usb-provisioning.js: the laser processing sheet, a case study like
// pages/gridlock.js
//
// same build as the gridlock and dinocam sheets: the shared column, the dc-*
// classes from site.css, and journal figures from tools/figures/usb_figures.py.
// plate 0 keeps the recorded run under the title, then the lead and the three
// cell summary. plate 1 reads in the order the generator works: the job, the
// file formats, the text, the template, the load order, then the app built
// over it and how all of it was checked.
//
// WHAT IS NOT ON THIS PAGE
// ------------------------
// No asset numbers, no serials, no volume identifiers, no key material, no
// credentials. The recorded run and both figures use sequential synthetic
// serials generated for them. The DISCLOSURE cell in the colophon says so on
// the page itself, and it must survive any edit to this file.

import { mountUsbDemo } from "../usbDemo.js";
import { SIZES } from "./usb-figsizes.js";

const esc = (v) => String(v ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const code = (src) => `<pre class="dc-code" data-noswipe><code>${esc(src.trim())}</code></pre>`;

// same lazy figures as the gridlock sheet: two empty slots with the wide and
// narrow aspect ratio, swapped for the svgs once usb-figures.js has loaded
const fig = (name, caption) => `<figure class="dc-fig" data-noswipe data-lp-fig="${name}">` +
  `<span class="dc-svg dc-wide dc-slot" style="aspect-ratio:${SIZES[name][0]}"></span>` +
  `<span class="dc-svg dc-narrow dc-slot" style="aspect-ratio:${SIZES[name][1]}"></span>` +
  `<figcaption class="t dim dc-cap">${caption}</figcaption></figure>`;

let figures = null;
export function prefetch() {
  figures ||= import("./usb-figures.js");
  return figures;
}

function mountFigures(scope) {
  let gone = false;
  scope?.add(() => { gone = true; });
  prefetch()
    .then((m) => {
      if (gone) return;
      for (const el of document.querySelectorAll("[data-lp-fig]")) {
        const name = el.dataset.lpFig;
        el.querySelectorAll(".dc-slot").forEach((slot) => slot.remove());
        el.insertAdjacentHTML("afterbegin", m[`${name}_SVG`] + m[`${name}_SVG_N`]);
      }
    })
    .catch((err) => { figures = null; console.error("[usb] figures failed to load:", err); });
}

export function html(p) {
  const meta = [
    ["YEAR", "2025 to present"],
    ["ROLE", "Junior Software Developer"],
    ["ORG", "Royal Canadian Mounted Police"],
    ["TOOLS", "Python  ·  TypeScript  ·  React  ·  Electron"]
  ].map(([k, v]) => `
        <div><p class="t dim">${esc(k)}</p><p class="t body">${esc(v)}</p></div>`).join("");

  return `
  <section data-e="plate-lp0" class="plate sheet" id="p0">
    <div data-e="sheet-in-lp0" class="sheet-in dc">
      <h1 data-e="d-zsf3" class="d sheet-h dc-title"><span style="letter-spacing: -4.32432px;"><b>Laser&nbsp;</b></span><br><span style="letter-spacing: -4.32432px;"><b>Processing</b></span></h1>
      <div class="conf-meta">${meta}
      </div>
      <p class="t body" data-e="text-6qwb"><br></p>
      <!-- ── FIG. 2 — THE SECOND TOOL, AND THE ONE THAT GOT A FACE ──────────
           A scroll track with a sticky child. The generator's terminal and the
           generator's UI are the same rectangle, playing the same run; the
           terminal is clipped away from the right as the reader goes down the
           track. site/usbDemo.js owns the number, site.css owns everything that
           reads it.

           NO data-ap ANYWHERE IN HERE, and this is the reason to say so out
           loud: a hole is measured where the document LIVES, and everything
           inside a sticky child moves under it. The plate's one aperture is on
           plate 1, below this, and it does not move. -->
      <div data-e="usb-stage-tw6h" class="usb-stage" data-usb-stage>
        <div class="usb-pin">
          <div class="usb-glow" data-usb-light aria-hidden="true"></div>
          <!-- data-noswipe: a shadow root retargets its events to this element,
               so the router's page-swipe would otherwise read a drag across the
               figure as a request to turn the page. -->
          <div class="usb-frame" data-usb-frame data-noswipe>
            <div class="usb-ui" data-usb-ui></div>
            <!-- aria-hidden for the same reason FIG. 1's played body is: at any
                 instant this holds a few lines of a run in progress, which is a
                 meaningless snapshot to anyone who cannot watch it arrive. The
                 sentence underneath says what it is instead. -->
            <div class="usb-cli" data-usb-cli aria-hidden="true">
              <!-- just CLI. It named one jig and one pocket count, and the figure
                   now runs two different fixtures — so the label was wrong half
                   the time, and it was labelling the obvious anyway. -->
              <div class="usb-cli-bar">CLI</div>
              <div class="usb-cli-body" data-usb-lines></div>
            </div>
            <!-- THE POINTER, over both halves. It belongs to the figure rather
                 than to the app: the script's cursor has to be visible while the
                 terminal is still covering the thing it is pressing, and the
                 terminal is not the app's to draw on. -->
            <div class="usb-cursor" data-usb-cursor aria-hidden="true"></div>
          </div>
        </div>
      </div>
      <p class="sr">A recording of the engraving generator being used. An operator
        chooses a jig, chooses whether it is loaded down the columns or across the
        rows, and generates one thousand two hundred and fifty synthetic serials
        into a seventy-five pocket jig. Then they do it again with a smaller
        eighteen-pocket fixture, three hundred and six serials and the other
        order. The same run is shown twice at once: the command line the
        tool has always had, and the desktop interface built over it. Scrolling
        wipes the terminal away to the left until only the interface is left. It
        plays on its own and cannot be operated.</p>
      <p data-e="t-5z65" class="t dim usb-cap">FIG.&nbsp;2 — THE SAME RUN, TWICE. SCROLL&nbsp;TO&nbsp;CROSS&nbsp;OVER.</p>

      <p data-e="t-lp-lead" class="t body lead dc-lead">A batch generator for the laser engraving files at the RCMP in British Columbia. New devices are engraved with their asset numbers in laser-cut jigs of 10 to 150 pockets, on an engraver that only accepts its own undocumented project files. I reverse-engineered both of xTool's project formats and wrote a generator that fills every pocket of a jig from a list of serials, in the order the jig is loaded, and saves one ready-to-engrave file per batch. I then built a desktop app over it that draws the jig filling in as each pocket is written.</p>

      <div data-e="lp-sum" class="dc-sum">
        <div><p class="t dim">Problem</p><p class="t body">Every new device needs its own serial engraved in the right jig pocket, and the engraver's software has no G-code support or batch input for a list of serials.</p></div>
        <div><p class="t dim">Solution</p><p class="t body">I decoded the xcs and xs project formats and wrote a generator that fills each pocket in load order, keeps the text centred, and writes one file per batch. A desktop app runs it and shows each pocket as it is written.</p></div>
        <div><p class="t dim">Outcome</p><p class="t body">Used daily by the RCMP, with engraving files output for over ten thousand devices as of September 4th, 2026.</p></div>
      </div>
    </div>
  </section>

  <section data-e="plate-lp1" class="plate sheet deep" id="p1">
    <div data-e="sheet-in-lp1" class="sheet-in dc">

      <div class="dc-sec">
        <p class="t dim dc-k">01 · problem</p>
        <h2 class="d sm dc-h">per-device serial engraving</h2>
        <p class="t body dc-p">Each new device the RCMP issues in British Columbia is engraved with its asset number. The devices sit in a laser-cut jig with one pocket per device, and the engraver burns the whole jig in one job. Depending on the device, a jig holds between 10 and 150 pockets.</p>
        <p class="t body dc-p">Every pocket needs a different serial, and the serials have to fill the pockets in the same order the operator loads the devices. If the order is off by one pocket, every device after it gets the wrong number. Some pockets also carry other engraved labels that belong to that pocket's device. On the last batch of a list, the empty pockets have to be left out of the laser path entirely.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">02 · existing tools</p>
        <h2 class="d sm dc-h">proprietary project files</h2>
        <p class="t body dc-p">The engraver is an xTool desktop CO2 laser driven from xTool Studio. It has no G-code support and only opens its own project files, which are not documented. In the editor, filling a jig means changing each placeholder serial one at a time and hiding the unused pockets by hand. With hundreds of devices in a list, I needed a way to write those project files directly.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">03 · file format</p>
        <h2 class="d sm dc-h">xcs + xs project containers</h2>
        <p class="t body dc-p">xTool Studio saves two formats. The older .xcs file is a single JSON document. Since version 1.8, the .xs file is a ZIP of JSON parts, with the canvas split into display chunks, the laser settings in a separate file per device, and the ignored elements kept in their own list. I wrote one Project interface over both formats, so the rest of the generator never checks which one it has.</p>
        <p class="t body dc-p">In .xs files, every element also stores an affine transform next to its position, scale and angle. I worked out the matrix from saved files as [sx·cos θ, sx·sin θ, −sy·sin θ, sy·cos θ, x, y] and checked it against all 1,832 elements of a reference file with no mismatches. When the generator moves text, it recomputes the transform and rounds the geometry to 6 decimals like xTool Studio does. ZIP entries that it does not change are copied byte for byte.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">04 · text rendering</p>
        <h2 class="d sm dc-h">outline glyphs + visual centring</h2>
        <p class="t body dc-p">xTool does not store engraved text as a string for the laser to typeset. Each character is saved as its own outline path, and the font data keeps the glyph metrics twice, in a legacy map by character and a newer layout by glyph id. To write a serial, the generator copies the outlines for each character from a reference file and rebuilds both copies of the metrics. The text element keeps its id, since xTool links the laser power, speed and density of each element to that id.</p>
        <p class="t body dc-p">A new serial is rarely the same width as the placeholder it replaces. Keeping the old anchor point would shift the text off the pocket, as the anchor sits on the text's edge and not its centre. For each angle the templates use (0° and ±90°), I measured which point stays fixed in the saved templates and solved for the new anchor so the visual centre does not move.</p>
        ${code(`
if a == 0:
    # preserved invariants:
    #   center_x = parent.offsetX + (sum_aw * s) / 2
    #   center_y = parent.offsetY - max_maxY * s / 2  (with min_minY = 0)
    center_x = text_el["offsetX"] + (old_sum_aw * scale) / 2.0
    center_y = text_el["offsetY"] - (old_max_maxY * scale) / 2.0
    new_offsetX = center_x - (new_sum_aw * scale) / 2.0
    new_offsetY = center_y + (new_max_maxY * scale) / 2.0`)}
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">05 · template analysis</p>
        <h2 class="d sm dc-h">placeholder detection + label matching</h2>
        <p class="t body dc-p">The generator reads the jig's layout from the template, with no config per jig. A serial placeholder is any single-line text made of optional letters followed by only X's or only digits. Other text in a template can match that pattern too, so the generator keeps the largest group of matches that share a layer colour.</p>
        <p class="t body dc-p">For the other labels in each pocket, any text that appears exactly once per pocket is treated as a pocket label. Matching each label to its nearest serial fails when a label sits closer to the next pocket's serial than its own. Instead, I assign all of them at once with the Hungarian algorithm on squared distance. If any match is over 200 mm, the run stops, since it means a text happened to repeat once per pocket by coincidence. On a partial batch, the unused serials and their matched labels are hidden and excluded from the laser path.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">06 · load order</p>
        <h2 class="d sm dc-h">row- and column-major pocket ordering</h2>
        <p class="t body dc-p">Operators load a jig either down the columns or across the rows, and the serials have to follow the same path. Pocket centres in a column are not exactly aligned, as some templates were drawn by hand. On one template, two pockets sit 0.48 mm off their column. Sorting by x and then y would split that column in two and shuffle every serial after it.</p>
        <p class="t body dc-p">To avoid this, the generator groups the pocket centres into columns or rows first. The tolerance is a quarter of the median gap between groups, clamped between 1 and 5 mm, and the pockets are then sorted inside each group. The chosen order is saved per template, so an operator only picks it once.</p>
        ${fig("JIG", "Fig. 1 | Pocket order and label matching on the 75-pocket jig, drawn from the generator's own output. a, Column-major order. b, Row-major order on the same pockets. c, Pockets from the middle of the jig, with each serial (filled) linked to the two labels matched to it (outlined).")}
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">07 · event protocol</p>
        <h2 class="d sm dc-h">ndjson events from the generator</h2>
        <p class="t body dc-p">The generator first ran from a .bat file with single-keypress prompts and printed plain text as it worked. To build an app over it without rewriting the tested Python, I added an --events flag that prints one JSON line per event to stdout, prefixed with @@XT to keep it apart from the existing output. There are 11 event kinds, each sent the moment its change is made in the file, which lets the app draw a pocket as soon as it is filled.</p>
        <p class="t body dc-p">I defined the protocol once as a JSON Schema and mirrored it in zod for the TypeScript side. A corpus of 565 valid and invalid documents runs through both validators, and either test suite fails if they give different results.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">08 · desktop app</p>
        <h2 class="d sm dc-h">electron front end + process bridge</h2>
        <p class="t body dc-p">The app is built with Electron, React and Tailwind. Its main process starts Python and holds a single-run lock, and the window only talks to it through a typed bridge. Every argument is passed as --flag=value, because argparse reads a prefix starting with a dash as a new option and exits. I also close stdin so a prompt in the script can never hang a run. Cancelling sends SIGTERM and then SIGKILL after 3 s, or taskkill on Windows, where neither signal reaches the process tree. Events are batched every 16 ms, which turns a 75-pocket burst into a few messages to the window.</p>
        <p class="t body dc-p">For the design, I matched a macOS kit in Figma. Its sidebar uses blend modes, so the fills in the file are not the colours on screen. I measured all 38 colour tokens against the kit's rendered pixels, and a contrast audit of the tokens found three failures, which I fixed.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">09 · viewer</p>
        <h2 class="d sm dc-h">jig viewer from template geometry</h2>
        <p class="t body dc-p">The viewer draws the jig from the template file. Templates repeat the same few outlines thousands of times, so the generator's inspect mode sends each unique outline once. On the 75-pocket template, this reduced 5,333 paths to 34 outlines, and the snapshot is 256 KB.</p>
        <p class="t body dc-p">Element positions in xTool are anchors and not corners, and their meaning changes with the element type and rotation. A drawing from the raw positions looks right while being slightly off. I compared the TypeScript renderer with a Python reference renderer coordinate by coordinate on three real templates. When a run fills a pocket, the viewer only updates that pocket's attributes, without a React render. A full 75-pocket burst costs 2.00 ms on the frame it arrives, and 0.80 ms per frame at the median while the laser traces play.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">10 · performance</p>
        <h2 class="d sm dc-h">batch timing + console throughput</h2>
        <p class="t body dc-p">I recorded a full run of 1,250 synthetic serials into the 75-pocket jig to see where the time goes. The 17 batches took 7.64 s in total. Saving each file took a median of 292 ms, while filling the 75 pockets took 147 ms, about 2 ms per pocket. Each output file is about 11 MB.</p>
        ${fig("RUN", "Fig. 2 | A recorded run of 1,250 synthetic serials into the 75-pocket jig. a, Pockets written over time, with file saves shaded. b, Time per batch, split into saving the file and filling its 75 pockets.")}
        <p class="t body dc-p">The console keeps the last 20,000 lines in a ring buffer and only renders the rows in view. A burst of 33 lines, one frame at 2,000 lines per second, takes 0.80 ms at the median and 2.50 ms at the 95th percentile in a development build. I found the virtualization bug behind it from a pasted run that had lost every newline. While reproducing it, I saw the console was rendering all 2,079 rows it held in a 37,430 px container, since one grid in the layout let the scroll area grow to fit its content. I gave the console a fixed pixel height and handled copy myself, joining the selected rows with newlines.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">11 · verification</p>
        <h2 class="d sm dc-h">recorded fixtures + mutation testing</h2>
        <p class="t body dc-p">The app's test fixtures are recordings of the real generator across 18 cases. Recording them found behaviour that reading the code had missed. A file with only a header row succeeds with 0 batches, a warning can arrive before the template has loaded, and a DeprecationWarning line was being classed as an error.</p>
        <p class="t body dc-p">To check the tests themselves, I broke the code on purpose and looked at which changes the suites missed. On the process manager, four changes survived, and two of them led to real bugs. The app sorted templates with ICU collation, which puts punctuation before digits, while Python sorts by code point, so the two listed templates in different orders. Two saves of the load order file could also share one temp file name, and the second save would fail. After covering the survivors, the suites caught every change, including 31 of 31 on the viewer.</p>
        <ul class="conf-list dc-list">
          <li class="t body">Generator: 147 pytest tests, including a check that the event output changes no byte of the generated files.</li>
          <li class="t body">App: over 1,100 Vitest tests, including an end-to-end suite that runs the real script through the process bridge.</li>
          <li class="t body">Viewer geometry matched the reference renderer on all three test templates on the first run.</li>
        </ul>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">12 · methods + tools</p>
        <div class="dc-tools">
          <div><p class="t dim">File formats</p><p class="t body">JSON and ZIP project containers, affine transforms, glyph outlines and metrics</p></div>
          <div><p class="t dim">Algorithms</p><p class="t body">Hungarian assignment, gap-based clustering, placeholder pattern matching</p></div>
          <div><p class="t dim">Desktop app</p><p class="t body">Electron, React, Tailwind, zod, virtualized lists, SVG rendering</p></div>
          <div><p class="t dim">Process bridge</p><p class="t body">NDJSON event protocol, JSON Schema, single-run lock, cancellation on macOS and Windows</p></div>
          <div><p class="t dim">Testing</p><p class="t body">pytest, Vitest, recorded fixtures, mutation testing, schema corpus</p></div>
          <div><p class="t dim">Languages</p><p class="t body">Python, TypeScript</p></div>
        </div>
      </div>

      <div data-e="cols-lp" class="cols">
        <div><p class="t dim">STATUS</p><p class="t body">In daily use at the RCMP, with files output for over ten thousand devices as of September 4th, 2026.</p></div>
        <div><p class="t dim">DISCLOSURE</p><p class="t body">Serial numbers, IDs, encryption architecture, volume identifiers, key material or credentials are confidential and have not been shared on this site.</p></div>
        <div><p class="t dim">BUILT&nbsp;WITH</p><p class="t body">${esc(p?.skills || "")}</p></div>
      </div>
      <p class="t back-hint"><a class="link" href="/projects" data-route>← GO BACK</a></p>
    </div>
  </section>`;
}

export function mount({ scope, world, settled, onLeave }) {
  // FIG. 2 is the one live thing on this sheet. It puts its own teardown on the page scope and returns null when the track is not in the
  // markup, which is what the router harness renders. Its expensive parts wait
  // for the page to arrive (settled) and stop as it is left (onLeave).
  const demo = mountUsbDemo({ scope, world, settled, onLeave });
  if (demo) {
    window.__USBDEMO__ = demo;
    scope?.add(() => { if (window.__USBDEMO__ === demo) delete window.__USBDEMO__; });
  }
  mountFigures(scope);
}
