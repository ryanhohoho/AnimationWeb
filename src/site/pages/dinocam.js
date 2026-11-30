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
import { PATH_SVG, PATH_SVG_N, FRAME_SVG, FRAME_SVG_N, CPU_SVG, CPU_SVG_N, MEM_SVG, MEM_SVG_N } from "./dinocam-figures.js";

const esc = (v) => String(v ?? "")
  .replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const REPO = "https://github.com/ryanhohoho/dinocam";
const GUIDE = `${REPO}/blob/main/docs/user-guide.md`;

// a code excerpt, set in the terminal face because it is a machine talking.
// escaped here so the excerpts can be pasted from the source as they are
const code = (src) => `<pre class="dc-code" data-noswipe><code>${esc(src.trim())}</code></pre>`;

// ── the figures ─────────────────────────────────────────────────────────────
// drawn as journal figures by tools/figures/dinocam_figures.py (matplotlib),
// each one twice: double column for desktop, single column for a phone. css
// shows one of the two. the svgs keep real text and use the ink tokens, and
// the caption under each one is what a screen reader gets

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
      <p data-e="t-dc-lead" class="t body lead dc-lead">A macOS driver and capture app for the Dino-Lite microscope cameras used in a UBC biology lab. The official software stopped detecting the cameras on current MacBooks, leading me to port the camera's Linux kernel driver into a userspace driver and build a capture app around it. DinoCam is now the standard capture tool on the lab's MacBooks.</p>
      <p class="t dc-links"><a class="link" href="${REPO}" target="_blank" rel="noopener noreferrer">Source on GitHub</a><span aria-hidden="true">·</span><a class="link" href="${GUIDE}" target="_blank" rel="noopener noreferrer">Lab guide</a></p>
      ${capture({ id: "dinocam-hero", ratio: "1.2500", alt: "A chain of diatom cells on the counting grid of a water sample, captured through the microscope with DinoCam.", e: "fig-dc-hero" })}
      <p class="t dim dc-cap">A diatom chain from one of the class's water samples, captured with DinoCam</p>

      <div data-e="dc-sum" class="dc-sum">
        <div><p class="t dim">Problem</p><p class="t body">The lab's Dino-Lite cameras stopped working on current macOS, as the official app relies on a legacy driver that macOS no longer loads.</p></div>
        <div><p class="t dim">Solution</p><p class="t body">A userspace USB driver ported from the Linux kernel, a live capture app, and a step-by-step guide for the class.</p></div>
        <div><p class="t dim">Outcome</p><p class="t body">Standard capture tool on the lab's MacBooks since November 2026, and open source for anyone with the same camera.</p></div>
      </div>
    </div>
  </section>

  <section data-e="plate-dc1" class="plate sheet deep" id="p1">
    <div data-e="sheet-in-dc1" class="sheet-in dc">

      <div class="dc-sec">
        <p class="t dim dc-k">01 · problem</p>
        <h2 class="d sm dc-h">incompatibility with current macos</h2>
        <p class="t body dc-p">The lab photographs water samples through Dino-Lite AM423X cameras mounted in the microscope's eyepiece tube. On current macOS the official app (DinoXcope) stays on "Looking for a Dino-Lite..." indefinitely, as the camera depends on a legacy Sonix driver that current macOS no longer loads.</p>
        <p class="t body dc-p">The camera also does not enumerate as a standard USB video class (UVC) webcam. It reports a vendor-specific interface instead, leaving Photo Booth, QuickTime and every webcam library on the Mac unable to detect it. Students had no way to capture their own samples on their own laptops.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">02 · existing hardware</p>
        <h2 class="d sm dc-h">two chips + kernel driver</h2>
        <p class="t body dc-p">The USB descriptors only gave a vendor and product id (a168:0614). I opened the device with libusb and read the image sensor's chip id register over the camera's internal I2C bus, which returned 0x143A (a Micron MT9M111). Together with the vendor id, this identified a Sonix SN9C20x bridge chip between the sensor and the USB port.</p>
        <p class="t body dc-p">Linux already supports this exact pair in its gspca driver (sn9c20x.c). Instead of reverse engineering an undocumented protocol, I ported the parts this camera needs into a Python userspace driver running on macOS through libusb, with no kernel extension to install.</p>
        <figure class="dc-fig" data-noswipe>${PATH_SVG}${PATH_SVG_N}<figcaption class="t dim dc-cap">Fig. 1 | Signal path. DinoCam talks to the SN9C20x bridge over USB, and to the MT9M111 sensor through the bridge's I2C register.</figcaption></figure>
        <p class="t body dc-p">Bridge registers are read and written with vendor control transfers. Sensor registers are only reachable through the bridge, with each write sent as an 8-byte I2C row to bridge register 0x10C0 and the same register polled until the bridge reports an acknowledgement.</p>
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
        <p class="t dim dc-k">03 · readable output</p>
        <h2 class="d sm dc-h">isochronous frame assembly</h2>
        <p class="t body dc-p">Video arrives over an isochronous endpoint as a constant stream of packets, about 8,000 per second. DinoCam keeps six transfers of 64 packets queued to keep the bus saturated, then assembles frames from the incoming packets.</p>
        <figure class="dc-fig" data-noswipe>${FRAME_SVG}${FRAME_SVG_N}<figcaption class="t dim dc-cap">Fig. 2 | Frame assembly. A header packet starts each frame, data packets fill one preallocated buffer, and the newest finished frame replaces the one in the queue.</figcaption></figure>
        <p class="t body dc-p">At full resolution the bridge only sends raw Bayer data, where each pixel records one of red, green or blue, requiring demosaicing on the Mac. I rendered the same frame in all four possible Bayer orders, and only RG produced a white ruler on a white backlight.</p>
        ${capture({ id: "dinocam-bayer", ratio: "1.2500", alt: "The same raw frame of a microscope ruler demosaiced in the four Bayer orders RG, BG, GR and GB. Only RG shows a neutral white background.", e: "fig-dc-bayer" })}
        <p class="t dim dc-cap">One raw frame demosaiced in all four Bayer orders, with RG as the correct order</p>
        <p class="t body dc-p">At 640x480 the bridge can demosaic on-chip and send YUV at roughly twice the frame rate. Its YUV output turned out to be standard I420 split into 16x8 pixel tiles, which DinoCam reassembles using only array reshapes.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">04 · colour corruption</p>
        <h2 class="d sm dc-h">uninitialized gamma table</h2>
        <p class="t body dc-p">The first full colour frames had every bright area turned flat purple or green. Changing the sensor's pixel clock register removed it on my MacBook, but the corruption returned on a second MacBook with a freshly plugged-in camera, meaning the clock change had only worked by coincidence.</p>
        <div class="dc-pair">
          <div>
            ${capture({ id: "dinocam-gamma", ratio: "1.2500", alt: "A microscope ruler on a white backlight where every bright stripe is a flat purple or green.", e: "fig-dc-gamma" })}
            <p class="t dim dc-cap">Bright areas wrapped into flat colour before the fix</p>
          </div>
          <div>
            ${capture({ id: "dinocam-ruler", ratio: "2.5000", alt: "The same ruler after the fix, black lines on an even white background.", e: "fig-dc-ruler" })}
            <p class="t dim dc-cap">Black lines on white after the fix, matching the eyepiece</p>
          </div>
        </div>
        <p class="t body dc-p">The actual cause was the bridge's gamma table, a 17-point curve stored in its registers. The bridge applies this curve even to raw data, and the table holds uninitialized values after power-on, wrapping bright values around to dark ones. DinoCam now writes a linear curve into the table on every start.</p>
        ${code(`
def set_gamma_linear(self):
    # straight line, so raw bayer values pass through unchanged
    self.reg_w(0x1190, bytes(min(255, 16 * i) for i in range(17)))`)}
        <p class="t body dc-p">To verify the fix, I filled the table with inverted, zeroed and random curves before starting the camera. Every case recovered to the same picture, with a correlation of 0.998 against a clean start.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">05 · accurate colour</p>
        <h2 class="d sm dc-h">auto exposure + gray world white balance</h2>
        <p class="t body dc-p">The sensor's default auto exposure target left the picture much darker than the view through the eyepiece. DinoCam raises the target on start, and the + and - hotkeys adjust it. White balance uses the gray world method, scaling the red, green and blue channels until their averages match. The method assumes a neutral scene on average, which is why the lab guide has students set it on an empty, backlit slide (a view filled with green algae would otherwise be corrected towards grey).</p>
        <p class="t body dc-p">The correction is applied through a per-channel lookup table instead of floating point maths on every pixel, reducing its cost from about 15 ms to 1.3 ms per frame.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">06 · performance</p>
        <h2 class="d sm dc-h">cpu usage from 42% to 21%</h2>
        <p class="t body dc-p">The first working version used 42% of a CPU core and fell behind the camera. Profiling showed most of that time going to overhead outside the image pipeline.</p>
        <figure class="dc-fig" data-noswipe>${CPU_SVG}${CPU_SVG_N}<figcaption class="t dim dc-cap">Fig. 3 | CPU usage. a, CPU share of one core before and after each change, measured on an M2. b, Gray world white balance cost per 1280x1024 frame.</figcaption></figure>
        <ul class="conf-list dc-list">
          <li class="t body">OpenCV's thread pool spinning between frames. Limiting it to one thread reduced the app from 34% to 22% alone.</li>
          <li class="t body">White balance through a lookup table, from 15 ms to 1.3 ms per frame.</li>
          <li class="t body">Zero-copy NumPy views over libusb's packet buffers, copying only packets that carry image data. USB thread usage dropped from 12% to 8%.</li>
          <li class="t body">Preview drawn at the window size instead of the sensor size, with a single-frame queue to prevent a backlog.</li>
        </ul>
        <p class="t body dc-p">The full resolution frame rate of about 7 fps is the camera's own limit, leaving the CPU idle for most of each frame interval.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">07 · memory leak</p>
        <h2 class="d sm dc-h">objective-c autorelease pools</h2>
        <p class="t body dc-p">On another MacBook the app grew to around 80 GB of memory in 20 minutes, until the system ran out. The cause was OpenCV's Cocoa window backend. Calls that ask for the window size create temporary Core Graphics objects that are only released when an Objective-C autorelease pool drains, leading to a memory leak of about 3 MB per call, or roughly 84 MB/s, since the Python main loop runs outside a Cocoa run loop that would drain the pool.</p>
        <figure class="dc-fig" data-noswipe>${MEM_SVG}${MEM_SVG_N}<figcaption class="t dim dc-cap">Fig. 4 | Resident memory over a 5-minute run, log scale. The fixed build was sampled every 30 s. The dashed line is the measured 84 MB/s leak rate of the build before the fix.</figcaption></figure>
        <p class="t body dc-p">DinoCam now pushes and pops its own autorelease pool every frame through the Objective-C runtime (using ctypes), and only queries the window size twice per second. A five-minute run after the fix stayed flat between 63 and 77 MB.</p>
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
        <p class="t dim dc-k">08 · packaging</p>
        <h2 class="d sm dc-h">self-contained bundle for macos 11+</h2>
        <p class="t body dc-p">The app needed to open on lab MacBooks with nothing installed. It ships as a self-contained PyInstaller bundle with its own Python, NumPy, OpenCV and libusb. The first build only opened on the newest macOS, as Homebrew's libusb and the current OpenCV wheels both target it. I checked the minimum OS version of every binary in the bundle with otool, swapped in a libusb build targeting macOS 11, and pinned OpenCV and NumPy to wheels tagged for macOS 11. The build script is now limited to those downloads so that all builds are identical on any Mac.</p>
        <p class="t body dc-p">The repository has unit tests that run without a camera by replacing the USB layer with fakes and running the real code from the packet level up. GitHub Actions runs them on Apple silicon, builds the app, and checks that the built app launches and reports no connected camera.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">09 · usability</p>
        <h2 class="d sm dc-h">single-window lab interface</h2>
        <p class="t body dc-p">DinoCam is built for students in the middle of a lab, with a single window, every hotkey printed across the top, and no settings to configure.</p>
        ${capture({ id: "dinocam-hud", ratio: "5.5130", alt: "The top of the DinoCam window: the picture size, frame rate, brightness and save folder, and a line listing the keys.", e: "fig-dc-hud" })}
        <ul class="conf-list dc-list">
          <li class="t body">Exposure and white balance set automatically on launch.</li>
          <li class="t body">One hotkey per capture, saved at full resolution as a PNG named by date and time to keep files in capture order.</li>
          <li class="t body">Save folder changed with one hotkey and remembered between sessions.</li>
          <li class="t body">Automatic reconnection after the cable is pulled, with the window staying open.</li>
          <li class="t body">A popup explaining how to grant folder access when the save folder is not writable, instead of a crash.</li>
        </ul>
        <p class="t body dc-p">I also wrote a step-by-step guide for the class covering installation, the one-time macOS security prompt, white balance and common issues, and sent it to the course instructors along with the app.</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">10 · results</p>
        <h2 class="d sm dc-h">lab captures</h2>
        <div class="dc-grid4">
          ${capture({ id: "dinocam-lab-1", ratio: "1.2500", alt: "A dark clump of material with a long stalk on the counting grid.", e: "fig-dc-lab1" })}
          ${capture({ id: "dinocam-lab-2", ratio: "1.2500", alt: "A large clump and fine filaments near the grid lines.", e: "fig-dc-lab2" })}
          ${capture({ id: "dinocam-lab-3", ratio: "1.2500", alt: "A bright field view with a long pale filament across the grid.", e: "fig-dc-lab3" })}
          ${capture({ id: "dinocam-lab-4", ratio: "1.2500", alt: "Several small cells scattered across one square of the grid.", e: "fig-dc-lab4" })}
        </div>
        <p class="t dim dc-cap">Water samples from the course's field sites, on a counting grid</p>
      </div>

      <div class="dc-sec">
        <p class="t dim dc-k">11 · methods + tools</p>
        <div class="dc-tools">
          <div><p class="t dim">Hardware + protocol</p><p class="t body">USB descriptors, vendor control transfers, isochronous streaming, I2C through a bridge chip, porting from Linux kernel source</p></div>
          <div><p class="t dim">Image processing</p><p class="t body">Bayer demosaicing, YUV 4:2:0 untiling, gray world white balance, gamma curves, lookup tables</p></div>
          <div><p class="t dim">Performance</p><p class="t body">Profiling, zero-copy buffers, thread tuning, memory soak tests, Objective-C autorelease pools through ctypes</p></div>
          <div><p class="t dim">Packaging</p><p class="t body">PyInstaller, minimum macOS checks with otool, pinned macOS 11 wheels, code signing, Gatekeeper</p></div>
          <div><p class="t dim">Testing</p><p class="t body">pytest with fake USB transfers, GitHub Actions on Apple silicon</p></div>
          <div><p class="t dim">Languages + libraries</p><p class="t body">Python, NumPy, OpenCV, libusb, ctypes, AppleScript, zsh</p></div>
        </div>
      </div>

      <div data-e="cols-dc" class="cols">
        <div><p class="t dim">STATUS</p><p class="t body">Standard capture tool for the Dino-Lite on the lab's MacBooks since November 2026.</p></div>
        <div><p class="t dim">SOURCE</p><p class="t body">Open source under GPL-2.0, with the driver credited to the Linux sn9c20x authors.</p></div>
        <div><p class="t dim">BUILT&nbsp;WITH</p><p class="t body">${esc(p?.skills || "")}</p></div>
      </div>
      <p class="t back-hint"><a class="link" href="/projects" data-route>← GO BACK</a></p>
    </div>
  </section>`;
}
