// pages/dinocam.js: the dinocam sheet, the long one
//
// every other project sheet is cut to pages/sheet.js's two plates: a title and
// one argument. this one is a case study, so it is not. it reads top to bottom
// as the work happened: the problem, finding out what the camera is, getting a
// picture out, the bugs, making it light, shipping it, and the lab using it.
// a reader who only skims gets the three cell summary under the title and the
// pictures, and a reader who wants the detail gets the code and the numbers.
//
// still this site's sheet: the same column (.sheet-in), the same two type
// sizes, figures through capture() so the editor can replace any of them, and
// the diagrams drawn as labelled line work in the ink tokens rather than as
// pictures of diagrams. no die-cut: no other sheet carries one any more, and an
// empty one in the middle of a long read looked like a picture that failed.
//
// every figure is real. the captures are the lab's own samples, and the bayer
// and gamma figures are frames saved while debugging the driver (tools: the
// dinocam repo, docs/images). nothing here is a mock-up.
//
// the words are drafts in the owner's voice. edit them in the editor like any
// other sheet.

import { capture } from "../media.js";

const esc = (v) => String(v ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const REPO = "https://github.com/ryanhohoho/dinocam";
const GUIDE = `${REPO}/blob/main/docs/user-guide.md`;

// a code excerpt, set in the terminal face because it is a machine talking.
// escaped here so the excerpts can be pasted from the source as they are
const code = (src) => `<pre class="dc-code" data-noswipe><code>${esc(src.trim())}</code></pre>`;

// ── the diagrams ────────────────────────────────────────────────────────────
// drawn, not pictured: boxes and leader lines in the ink tokens, the site's own
// annotation register. viewBox units, so they scale with the column. each one
// also has a narrow drawing for the phone (the _N ones), stacked instead of side
// by side, because a 960 wide drawing squeezed onto a phone sets its words at
// 5 px. css shows one of the two.

const PATH_SVG = `
<svg class="dc-svg dc-wide" viewBox="0 70 960 180" role="img" aria-labelledby="dc-path-t">
  <title id="dc-path-t">The signal path: the MacBook talks USB to the SN9C20x bridge chip, which talks I2C to the MT9M111 image sensor.</title>
  <g class="dc-box"><rect x="10" y="80" width="210" height="96"/><rect x="375" y="80" width="210" height="96"/><rect x="740" y="80" width="210" height="96"/></g>
  <g class="dc-lbl">
    <text x="115" y="122">MacBook</text><text x="115" y="148" class="dc-sm">DinoCam + libusb</text>
    <text x="480" y="122">SN9C20x bridge</text><text x="480" y="148" class="dc-sm">registers 0x1000+</text>
    <text x="845" y="122">MT9M111 sensor</text><text x="845" y="148" class="dc-sm">1280 × 1024 Bayer</text>
  </g>
  <g class="dc-wire"><path d="M220 108 H375"/><path d="M375 148 H220"/><path d="M585 128 H740"/></g>
  <g class="dc-arrow"><path d="M365 102 L375 108 L365 114"/><path d="M230 142 L220 148 L230 154"/><path d="M730 122 L740 128 L730 134"/></g>
  <!-- each note sits in the gap between two boxes, two short lines so none runs into a box -->
  <g class="dc-note">
    <text x="297" y="96">control transfers</text>
    <text x="297" y="170">isochronous video</text><text x="297" y="188">endpoint 0x81</text>
    <text x="662" y="116">I2C, 8 byte rows</text><text x="662" y="150">via register 0x10C0</text>
  </g>
  <g class="dc-tick"><path d="M115 176 V214"/><path d="M480 176 V214"/><path d="M845 176 V214"/></g>
  <g class="dc-note dc-left">
    <text x="123" y="232">vendor 0xA168, product 0x0614</text>
    <text x="488" y="232">ported from linux gspca/sn9c20x.c</text>
    <text x="853" y="232">chip id 0x143A</text>
  </g>
</svg>`;

// one frame, as it arrives: packets, a header that starts it, a buffer that fills
const FRAME_SVG = (() => {
  // the packet strip: a header packet, data packets, one bad packet that is
  // skipped, and the next header that closes the frame
  const kinds = ["h", "d", "d", "d", "x", "d", "d", "d", "d", "d", "h"];
  const cells = kinds.map((k, i) =>
    `<rect class="dc-pk dc-pk-${k}" x="${10 + i * 62}" y="40" width="54" height="40"/>`).join("");
  return `
<svg class="dc-svg dc-wide" viewBox="0 0 960 300" role="img" aria-labelledby="dc-frame-t">
  <title id="dc-frame-t">How one frame is assembled: a packet starting with the header begins a frame, data packets are copied into one buffer, a packet with a bad status is skipped, and the next header closes the frame and sends it to the viewer.</title>
  ${cells}
  <g class="dc-note dc-left">
    <text x="10" y="26">isochronous packets, up to 3072 bytes each</text>
    <text x="10" y="106">header</text>
    <text x="258" y="106">bad status, skipped</text>
    <text x="630" y="106">next header closes the frame</text>
  </g>
  <g class="dc-tick"><path d="M37 80 V92"/><path d="M285 80 V92"/><path d="M657 80 V92"/></g>
  <g class="dc-wire"><path d="M90 120 V170"/><path d="M500 120 V170"/></g>
  <g class="dc-arrow"><path d="M84 162 L90 172 L96 162"/><path d="M494 162 L500 172 L506 162"/></g>
  <rect class="dc-fb" x="10" y="180" width="640" height="56"/>
  <rect class="dc-fb-fill" x="10" y="180" width="560" height="56"/>
  <g class="dc-note dc-left">
    <text x="10" y="262">one preallocated frame buffer, filled in place</text>
    <text x="10" y="284">a full size frame always arrives one row short, so the last row is repeated</text>
  </g>
  <g class="dc-wire"><path d="M650 208 H780"/></g>
  <g class="dc-arrow"><path d="M770 202 L780 208 L770 214"/></g>
  <rect class="dc-box-r" x="790" y="180" width="160" height="56"/>
  <g class="dc-lbl"><text x="870" y="214">viewer</text></g>
  <g class="dc-note dc-right"><text x="950" y="262">a queue that holds one frame,</text><text x="950" y="284">so the preview never lags</text></g>
</svg>`;
})();

// ── the same four, narrow ───────────────────────────────────────────────────
// 400 units wide, so the words land at about 12 px on a phone

const PATH_SVG_N = `
<svg class="dc-svg dc-narrow" viewBox="0 0 400 520" role="img" aria-labelledby="dc-path-tn">
  <title id="dc-path-tn">The signal path: the MacBook talks USB to the SN9C20x bridge chip, which talks I2C to the MT9M111 image sensor.</title>
  <g class="dc-box"><rect x="10" y="10" width="380" height="100"/><rect x="10" y="210" width="380" height="100"/><rect x="10" y="410" width="380" height="100"/></g>
  <g class="dc-lbl">
    <text x="200" y="46">MacBook</text><text x="200" y="70" class="dc-sm">DinoCam + libusb</text>
    <text x="200" y="246">SN9C20x bridge</text><text x="200" y="270" class="dc-sm">registers 0x1000+</text>
    <text x="200" y="446">MT9M111 sensor</text><text x="200" y="470" class="dc-sm">1280 × 1024 Bayer</text>
  </g>
  <g class="dc-note">
    <text x="200" y="94">vendor 0xA168, product 0x0614</text>
    <text x="200" y="294">ported from linux gspca/sn9c20x.c</text>
    <text x="200" y="494">chip id 0x143A</text>
  </g>
  <g class="dc-wire"><path d="M150 110 V210"/><path d="M250 210 V110"/><path d="M200 310 V410"/></g>
  <g class="dc-arrow"><path d="M144 200 L150 210 L156 200"/><path d="M244 120 L250 110 L256 120"/><path d="M194 400 L200 410 L206 400"/></g>
  <g class="dc-note dc-right"><text x="138" y="164">control transfers</text></g>
  <g class="dc-note dc-left">
    <text x="262" y="156">isochronous video</text><text x="262" y="174">endpoint 0x81</text>
    <text x="212" y="356">I2C, 8 byte rows</text><text x="212" y="374">via register 0x10C0</text>
  </g>
</svg>`;

const FRAME_SVG_N = (() => {
  const kinds = ["h", "d", "d", "d", "x", "d", "d", "d", "d", "d", "h"];
  const cells = kinds.map((k, i) =>
    `<rect class="dc-pk dc-pk-${k}" x="${10 + i * 34}" y="40" width="30" height="30"/>`).join("");
  return `
<svg class="dc-svg dc-narrow" viewBox="0 0 400 430" role="img" aria-labelledby="dc-frame-tn">
  <title id="dc-frame-tn">How one frame is assembled: a packet starting with the header begins a frame, data packets are copied into one buffer, a packet with a bad status is skipped, and the next header closes the frame and sends it to the viewer.</title>
  ${cells}
  <g class="dc-note dc-left">
    <text x="10" y="26">isochronous packets, up to 3072 bytes each</text>
    <text x="10" y="94">header</text>
    <text x="146" y="94">bad status, skipped</text>
  </g>
  <g class="dc-note dc-right"><text x="380" y="116">next header closes the frame</text></g>
  <g class="dc-tick"><path d="M25 70 V80"/><path d="M161 70 V80"/><path d="M365 70 V100"/></g>
  <g class="dc-wire"><path d="M60 126 V166"/><path d="M260 126 V166"/></g>
  <g class="dc-arrow"><path d="M54 158 L60 168 L66 158"/><path d="M254 158 L260 168 L266 158"/></g>
  <rect class="dc-fb" x="10" y="176" width="380" height="44"/>
  <rect class="dc-fb-fill" x="10" y="176" width="330" height="44"/>
  <g class="dc-note dc-left">
    <text x="10" y="242">one preallocated frame buffer, filled in place</text>
    <text x="10" y="262">a full size frame always arrives one row short,</text>
    <text x="10" y="280">so the last row is repeated</text>
  </g>
  <g class="dc-wire"><path d="M365 220 V320"/></g>
  <g class="dc-arrow"><path d="M359 312 L365 322 L371 312"/></g>
  <rect class="dc-box-r" x="290" y="330" width="100" height="46"/>
  <g class="dc-lbl"><text x="340" y="360">viewer</text></g>
  <g class="dc-note dc-right"><text x="390" y="402">a queue that holds one frame,</text><text x="390" y="420">so the preview never lags</text></g>
</svg>`;
})();

// memory over a run, before and after the fix. the after line is the soak test
// itself (one sample every 30 s for 5 minutes), the before line is the leak as
// it was measured over its first minute. same axes, so the after line lying on
// the floor is the point
const memSvg = (narrow) => {
  const W = narrow ? 320 : 880, H = narrow ? 200 : 220, X0 = narrow ? 50 : 60, Y0 = narrow ? 30 : 20, T = 300, M = 6000;
  const x = (t) => X0 + (t / T) * W, y = (mb) => Y0 + H - (mb / M) * H;
  const after = [68, 63, 63, 63, 63, 63, 77, 64, 64, 64, 63];
  const pts = after.map((mb, i) => `${x(i * 30).toFixed(1)},${y(mb).toFixed(1)}`).join(" ");
  const grid = [0, 2000, 4000, 6000].map((mb) =>
    `<path class="dc-grid" d="M${X0} ${y(mb)} H${X0 + W}"/><text class="dc-ax" x="${X0 - 10}" y="${y(mb) + 4}">${mb / 1000} GB</text>`).join("");
  const ticks = [0, 60, 120, 180, 240, 300].map((t) =>
    `<text class="dc-ax dc-mid" x="${x(t)}" y="${Y0 + H + 22}">${t / 60} min</text>`).join("");
  return `
<svg class="dc-svg ${narrow ? "dc-narrow" : "dc-wide"}" viewBox="0 0 ${narrow ? 400 : 960} ${narrow ? 270 : 280}" role="img" aria-labelledby="dc-mem-t${narrow ? "n" : ""}">
  <title id="dc-mem-t${narrow ? "n" : ""}">Memory use over five minutes. Before the fix it climbed to about 5 GB in the first minute. After the fix it stayed between 63 and 77 MB for the whole run.</title>
  ${grid}${ticks}
  <path class="dc-before" d="M${x(0)} ${y(68)} L${x(60)} ${y(5100)}"/>
  <polyline class="dc-after" points="${pts}"/>
  <g class="dc-note dc-left">
    <text x="${x(64)}" y="${y(5100) + 4}">before, about 84 MB a second</text>
    <text x="${narrow ? X0 + 24 : x(170)}" y="${y(63) - 14}">after, flat between 63 and 77 MB</text>
  </g>
</svg>`;
};
const MEM_SVG = memSvg(false), MEM_SVG_N = memSvg(true);

// cpu share of one core, first working version against now
const CPU_SVG = `
<svg class="dc-svg dc-wide" viewBox="0 0 960 150" role="img" aria-labelledby="dc-cpu-t">
  <title id="dc-cpu-t">CPU use of one core: 42% for the first working version, 21% after the changes.</title>
  <g class="dc-note dc-left"><text x="10" y="40">first working version</text><text x="10" y="110">now</text></g>
  <rect class="dc-bar-before" x="250" y="20" width="${(42 / 50) * 640}" height="30"/>
  <rect class="dc-bar-after" x="250" y="90" width="${(21 / 50) * 640}" height="30"/>
  <g class="dc-lbl dc-left"><text x="${250 + (42 / 50) * 640 + 14}" y="42">42%</text><text x="${250 + (21 / 50) * 640 + 14}" y="112">21%</text></g>
</svg>`;
const CPU_SVG_N = `
<svg class="dc-svg dc-narrow" viewBox="0 0 400 150" role="img" aria-labelledby="dc-cpu-tn">
  <title id="dc-cpu-tn">CPU use of one core: 42% for the first working version, 21% after the changes.</title>
  <g class="dc-note dc-left"><text x="10" y="22">first working version</text><text x="10" y="94">now</text></g>
  <rect class="dc-bar-before" x="10" y="32" width="${(42 / 50) * 300}" height="26"/>
  <rect class="dc-bar-after" x="10" y="104" width="${(21 / 50) * 300}" height="26"/>
  <g class="dc-lbl dc-left"><text x="${10 + (42 / 50) * 300 + 12}" y="53">42%</text><text x="${10 + (21 / 50) * 300 + 12}" y="125">21%</text></g>
</svg>`;

export function html(p) {
  const meta = [
    ["YEAR", "2026"],
    ["ROLE", "Sole developer"],
    ["FOR", "Dr. Celeste Leander's BIOL 342 lab, UBC"],
    ["TOOLS", "Python  ·  libusb  ·  NumPy  ·  OpenCV"]
  ].map(([k, v]) => `
        <div><p class="t dim">${esc(k)}</p><p class="t body">${esc(v)}</p></div>`).join("");

  return `
  <section data-e="plate-dc0" class="plate sheet" id="p0">
    <div data-e="sheet-in-dc0" class="sheet-in dc">
      <h1 data-e="d-dc0" class="d sheet-h dc-title">Dino<em>Cam</em></h1>
      <div class="conf-meta">${meta}
      </div>
      <p data-e="t-dc-lead" class="t body lead dc-lead">A Mac driver and capture app for the Dino-Lite microscope cameras in a university biology lab. The cameras had stopped working on every current MacBook, so I wrote a USB driver from the Linux kernel's source and built an app around it that anyone can open. It is now the regular way the lab's MacBooks use the microscope camera.</p>
      <p class="t dc-links"><a class="link" href="${REPO}" target="_blank" rel="noopener noreferrer">Source on GitHub</a><span aria-hidden="true">·</span><a class="link" href="${GUIDE}" target="_blank" rel="noopener noreferrer">The lab guide</a></p>
      ${capture({ id: "dinocam-hero", ratio: "1.2500", alt: "A chain of diatom cells on the counting grid of a water sample, captured through the microscope with DinoCam.", e: "fig-dc-hero" })}
      <p class="t dim dc-cap">A diatom chain from one of the class's water samples, captured with DinoCam</p>

      <div data-e="dc-sum" class="dc-sum">
        <div><p class="t dim">The problem</p><p class="t body">The lab's Dino-Lite cameras stopped working on current macOS, as the official app needs a driver Apple no longer supports.</p></div>
        <div><p class="t dim">What I built</p><p class="t body">A userspace USB driver ported from the Linux kernel, a live capture app around it, and a step-by-step guide for the class.</p></div>
        <div><p class="t dim">The result</p><p class="t body">DinoCam is the regular capture tool on the lab's MacBooks, and it is open source for anyone with the same camera.</p></div>
      </div>
    </div>
  </section>

  <section data-e="plate-dc1" class="plate sheet deep" id="p1">
    <div data-e="sheet-in-dc1" class="sheet-in dc">

      <div class="dc-sec">
        <p class="t dim dc-k">01 · the problem</p>
        <h2 class="d sm dc-h">a camera no mac could see</h2>
        <p class="t body dc-p">The lab photographs water samples through Dino-Lite AM423X cameras that sit in the microscope's eyepiece tube. On current macOS the official app, DinoXcope, stays on "Looking for a Dino-Lite..." forever, as the camera needs a legacy Sonix driver that current macOS no longer loads.</p>
        <p class="t body dc-p">The camera does not show up as a regular webcam either. It reports itself as a vendor specific USB device instead of a standard (UVC) camera, so Photo Booth, QuickTime and every webcam library on the Mac cannot see it. This meant students had no way to capture their own samples on their own laptops.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">02 · finding out what is inside</p>
        <h2 class="d sm dc-h">two chips and a kernel driver</h2>
        <p class="t body dc-p">The USB descriptors only gave a vendor and product id (a168:0614), so I opened the device with libusb and read the image sensor's chip id register over the camera's internal I2C bus. It returned 0x143A, a Micron MT9M111, which together with the vendor id pointed to a Sonix SN9C20x bridge chip sitting between the sensor and the USB port.</p>
        <p class="t body dc-p">Linux already supports that exact pair in its gspca driver (sn9c20x.c). Instead of guessing at an undocumented protocol, I ported the parts this camera needs into a userspace driver in Python that runs on macOS through libusb, with no kernel extension and nothing to install.</p>
        <figure class="dc-fig" data-noswipe>${PATH_SVG}${PATH_SVG_N}</figure>
        <p class="t body dc-p">Bridge registers are read and written with vendor control transfers. The sensor sits behind the bridge, so talking to it means writing an 8 byte I2C row into one bridge register and polling the same register until the bridge reports the sensor answered.</p>
        ${code(`
def i2c_w2(self, reg, val):
    self._i2c([I2C_INTF | (3 << 4), I2C_ADDR, reg, (val >> 8) & 0xFF, val & 0xFF, 0, 0, 0x10])

def _i2c(self, row):
    self.reg_w(0x10C0, bytes(row))
    for _ in range(5):
        st = self.reg_r(0x10C0, 1)[0]
        if st & 0x04:
            if st & 0x08:
                raise DinoLiteError("i2c error")
            return
        time.sleep(0.01)`)}
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">03 · getting a picture out</p>
        <h2 class="d sm dc-h">from packets to frames</h2>
        <p class="t body dc-p">Video arrives over an isochronous endpoint as a constant stream of small packets, eight thousand a second. DinoCam keeps six transfers of 64 packets queued so the bus never sits idle, then builds frames out of whatever arrives.</p>
        <figure class="dc-fig" data-noswipe>${FRAME_SVG}${FRAME_SVG_N}</figure>
        <p class="t body dc-p">At full size the bridge only sends raw Bayer data, where each pixel only has one of red, green or blue, so the colour has to be rebuilt on the Mac. There are four possible Bayer orders, so I rendered the same frame all four ways. Only one of them gives a white ruler on a white backlight.</p>
        ${capture({ id: "dinocam-bayer", ratio: "1.2500", alt: "The same raw frame of a microscope ruler demosaiced in the four Bayer orders RG, BG, GR and GB. Only RG shows a neutral white background.", e: "fig-dc-bayer" })}
        <p class="t dim dc-cap">The same raw frame in all four Bayer orders. RG is the right one</p>
        <p class="t body dc-p">At 640 by 480 the bridge can do the colour work itself and send YUV, at about twice the frame rate. Its YUV turned out to be ordinary I420 cut into 16 by 8 pixel tiles, which DinoCam puts back together with array reshapes only.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">04 · the colour bug</p>
        <h2 class="d sm dc-h">purple, green, and a fix that worked by accident</h2>
        <p class="t body dc-p">The first full colour frames had every bright area turned flat purple or green. Changing the sensor's pixel clock register made it disappear on my MacBook, so that looked like the fix. It came straight back on a second MacBook with a freshly plugged in camera, which meant the clock change had only worked by accident.</p>
        <div class="dc-pair">
          <div>
            ${capture({ id: "dinocam-gamma", ratio: "1.2500", alt: "A microscope ruler on a white backlight where every bright stripe is a flat purple or green.", e: "fig-dc-gamma" })}
            <p class="t dim dc-cap">Before: bright areas wrapped into flat colour</p>
          </div>
          <div>
            ${capture({ id: "dinocam-ruler", ratio: "2.5000", alt: "The same ruler after the fix, black lines on an even white background.", e: "fig-dc-ruler" })}
            <p class="t dim dc-cap">After: black lines on white, as the eye sees it</p>
          </div>
        </div>
        <p class="t body dc-p">The real cause was the bridge's gamma table, a 17 point curve stored in its registers. The bridge runs even raw data through that curve, and after the camera powers on it holds junk, which wraps bright values back around to dark ones. DinoCam now writes a straight line into the table every time it starts.</p>
        ${code(`
def set_gamma_linear(self):
    # straight line, so raw bayer values pass through unchanged
    self.reg_w(0x1190, bytes(min(255, 16 * i) for i in range(17)))`)}
        <p class="t body dc-p">To make sure it was really fixed this time, I filled the table with inverted, zeroed and random curves before starting the camera. Every case recovered to the same picture, with a correlation of 0.998 against a clean start.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">05 · colour you can trust</p>
        <h2 class="d sm dc-h">exposure and white balance</h2>
        <p class="t body dc-p">The sensor's own auto exposure left the picture much darker than the view down the eyepiece, so DinoCam raises its target and the + and - keys move it. White balance is gray world, which scales the red, green and blue channels until their averages match. This assumes the view is neutral on average, so the lab guide has students set it on an empty, lit slide. A green clump of algae filling the view would otherwise be "corrected" to grey.</p>
        <p class="t body dc-p">The correction runs through a lookup table per channel instead of floating point maths on every pixel, which took it from about 15 ms to 1.3 ms a frame.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">06 · making it light</p>
        <h2 class="d sm dc-h">half the cpu</h2>
        <p class="t body dc-p">The first working version used 42% of a CPU core and lagged behind the camera. Profiling it showed most of that time going to work nobody could see.</p>
        <figure class="dc-fig" data-noswipe>${CPU_SVG}${CPU_SVG_N}</figure>
        <ul class="conf-list dc-list">
          <li class="t body">OpenCV's thread pool was spinning between frames. One thread took the app from 34% to 22% on its own.</li>
          <li class="t body">White balance as a lookup table, 15 ms down to 1.3 ms per frame.</li>
          <li class="t body">Zero-copy NumPy views straight over libusb's packet buffers, copying only packets that carry picture data. The USB thread went from 12% to 8%.</li>
          <li class="t body">The preview is drawn at the window's size instead of the sensor's, and the frame queue holds one frame so nothing ever backs up.</li>
        </ul>
        <p class="t body dc-p">The full size frame rate, about 7 a second, is the camera's own limit, so the Mac now spends most of its time waiting on the camera.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">07 · the 80 GB leak</p>
        <h2 class="d sm dc-h">out of memory in twenty minutes</h2>
        <p class="t body dc-p">On another MacBook the app grew to around 80 GB of memory in 20 minutes, until the system ran out. The cause was OpenCV's Mac window code. Every call that asks for the window's size creates temporary Core Graphics objects that are only freed when an Objective-C autorelease pool drains, and a Python loop never drains one. That leaked about 3 MB per call, or roughly 84 MB a second.</p>
        <figure class="dc-fig" data-noswipe>${MEM_SVG}${MEM_SVG_N}</figure>
        <p class="t body dc-p">DinoCam now drains a pool on every frame by calling the Objective-C runtime directly through ctypes, and only asks for the window size twice a second. A five minute run after the fix stayed flat between 63 and 77 MB.</p>
        ${code(`
_objc = ctypes.CDLL("/usr/lib/libobjc.A.dylib")
_objc.objc_autoreleasePoolPush.restype = ctypes.c_void_p
_objc.objc_autoreleasePoolPop.argtypes = [ctypes.c_void_p]

while True:
    pool_pop(pool)
    pool = pool_push()
    frame = cam.read()
    ...`)}
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">08 · shipping it</p>
        <h2 class="d sm dc-h">one download, any mac</h2>
        <p class="t body dc-p">The app had to open on a lab MacBook with nothing installed, so it ships as one self-contained bundle with its own Python, NumPy, OpenCV and libusb, built with PyInstaller. The first build only opened on the newest macOS, as Homebrew's libusb and the current OpenCV wheels are both built for it. I checked every binary in the bundle with otool, swapped in a libusb build that targets macOS 11, and pinned OpenCV and NumPy to wheels tagged for macOS 11. The build script now only downloads those wheels, so the same app comes out on any Mac that builds it.</p>
        <p class="t body dc-p">The repository has unit tests that run without a camera, by replacing the USB side with small fakes and running the real code from the packet level up. GitHub Actions runs them on Apple Silicon, builds the app, and checks that the built app starts and reports that no camera is connected.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">09 · made for the lab</p>
        <h2 class="d sm dc-h">for people who never open a terminal</h2>
        <p class="t body dc-p">Most people using DinoCam are students in the middle of a lab, so it is one window with the controls printed across the top, and the rest happens on its own.</p>
        ${capture({ id: "dinocam-hud", ratio: "5.5130", alt: "The top of the DinoCam window: the picture size, frame rate, brightness and save folder, and a line listing the keys.", e: "fig-dc-hud" })}
        <ul class="conf-list dc-list">
          <li class="t body">Exposure and white balance are set automatically when it opens.</li>
          <li class="t body">A capture is one key, saved at full size as a PNG named by the date and time, so the files always sort in the order they were taken.</li>
          <li class="t body">The save folder can be changed with one key, and DinoCam remembers it.</li>
          <li class="t body">If the cable is pulled, the window stays open and the camera reconnects by itself once it is plugged back in.</li>
          <li class="t body">A folder the app is not allowed to write to brings up a popup explaining how to allow it, instead of closing the app.</li>
        </ul>
        <p class="t body dc-p">I also wrote a step-by-step guide for the class covering installation, the one-time macOS security prompt, white balance and common issues, and sent it to the course instructors along with the app.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">10 · from the lab</p>
        <h2 class="d sm dc-h">captures from the class</h2>
        <div class="dc-grid4">
          ${capture({ id: "dinocam-lab-1", ratio: "1.2500", alt: "A dark clump of material with a long stalk on the counting grid.", e: "fig-dc-lab1" })}
          ${capture({ id: "dinocam-lab-2", ratio: "1.2500", alt: "A large clump and fine filaments near the grid lines.", e: "fig-dc-lab2" })}
          ${capture({ id: "dinocam-lab-3", ratio: "1.2500", alt: "A bright field view with a long pale filament across the grid.", e: "fig-dc-lab3" })}
          ${capture({ id: "dinocam-lab-4", ratio: "1.2500", alt: "Several small cells scattered across one square of the grid.", e: "fig-dc-lab4" })}
        </div>
        <p class="t dim dc-cap">Water samples from the course's field sites, on a counting grid</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">11 · methods and tools</p>
        <div class="dc-tools">
          <div><p class="t dim">Hardware and protocol</p><p class="t body">USB descriptors, vendor control transfers, isochronous streaming, I2C through a bridge chip, porting from Linux kernel source</p></div>
          <div><p class="t dim">Image processing</p><p class="t body">Bayer demosaicing, YUV 4:2:0 untiling, gray world white balance, gamma curves, lookup tables</p></div>
          <div><p class="t dim">Performance</p><p class="t body">Profiling, zero-copy buffers, thread tuning, memory soak tests, Objective-C autorelease pools through ctypes</p></div>
          <div><p class="t dim">Packaging</p><p class="t body">PyInstaller, minimum macOS checks with otool, pinned macOS 11 wheels, code signing, Gatekeeper</p></div>
          <div><p class="t dim">Testing</p><p class="t body">pytest with fake USB transfers, GitHub Actions on Apple Silicon</p></div>
          <div><p class="t dim">Languages and libraries</p><p class="t body">Python, NumPy, OpenCV, libusb, ctypes, AppleScript, zsh</p></div>
        </div>
      </div>

      <div data-e="cols-dc" class="cols">
        <div><p class="t dim">STATUS</p><p class="t body">The regular capture tool for the Dino-Lite on the lab's MacBooks since November 2026.</p></div>
        <div><p class="t dim">SOURCE</p><p class="t body">Open source under GPL-2.0, with the driver credited to the Linux sn9c20x authors.</p></div>
        <div><p class="t dim">BUILT&nbsp;WITH</p><p class="t body">${esc(p?.skills || "")}</p></div>
      </div>
      <p class="t back-hint"><a class="link" href="/projects" data-route>← GO BACK</a></p>
    </div>
  </section>`;
}
