// projects.js — the work, and the colour system that identifies it.
//
// ORDER
// -----
// The projects card shows them in this order, and so do the arrow keys on a
// sheet, and the order is the owner's (2026-09-26): the motion graphics first,
// then the USB tooling and its confidential other half, then the case study.
// It was set in the editor as CSS `order` on the list at first, which the
// arrow keys could not see; it lives here now. Nothing is sorted by date.
// (2026-12-01) the editor's order lines came back and the list stopped
// matching the screen, so the entrance stagger (--i, from this index) ran
// bottom-up on the top cards. this list is the screen order again and
// edits.css carries no order lines.
//
// THE IDENTITY RULE
// -----------------
// Cerulean is the constant. It is the site's ink, it is the air in every
// plate this press ever pulls, and no project may have it. What a project owns
// is the SECOND ink -- one variable in a fixed process, which is a system rather
// than a palette. It is also the only way three differently-coloured frames can
// live on a sheet whose whole discipline is "one or two inks": you never see
// more than one of them at a time, because the gate shows one frame at a time.
//
// A project's plate is a whole night in miniature -- the same 19:00-to-01:00 run
// as the sheet, compressed into one frame, pulled in that project's pair. Every
// piece of work gets its own night.

export const PROJECTS = [
  {
    // the lab microscope camera tool (../dinocam, github.com/ryanhohoho/dinocam).
    // its page is the long case study (pages/dinocam.js). the editor keys its
    // card edits by position (li:nth-child in edits.css), so moving a project
    // in this list means moving its edits.css lines to the new position too
    slug: "dinocam",
    n: "05",
    title: "DinoCam",
    sub: "a mac driver and capture app for a lab microscope camera · ubc",
    kind: "PYTHON · LIBUSB · OPENCV",
    year: "2026",
    line: "Userspace USB driver and capture app for the Dino-Lite microscope cameras in a UBC biology lab. Standard capture tool on the lab's MacBooks.",
    skills: "PYTHON · LIBUSB · NUMPY · OPENCV · CTYPES · PYINSTALLER · PYTEST · GITHUB ACTIONS",
    // read off the camera's own captures (docs/images/capture-diatom.jpg in the
    // dinocam repo): the median of the counting field, and the median of the
    // diatom chain's chloroplasts
    inkA: "#46413E",   // the field
    ink: "#A07248",    // the chloroplasts
    inkName: "FIELD&nbsp;+&nbsp;OCHRE",
    inkWhy: "the counting field and a diatom's chloroplasts, read off one of the camera's own captures"
  },
  {
    // live position tracking for hand counts on a counting chamber (../gridlock,
    // github.com/ryanhohoho/gridlock)
    slug: "gridlock",
    n: "06",
    title: "gridlock",
    sub: "live position tracking on counting chambers · open source",
    kind: "PYTHON · OPENCV · NUMPY",
    year: "2026",
    line: "Tracks the microscope's position on a counting chamber by locking onto its ruled grid. Square labels, no double counts across views, and densities with exact intervals.",
    skills: "PYTHON · NUMPY · OPENCV · PHASE CORRELATION · FOURIER ANALYSIS · POISSON STATISTICS · PYTEST · GITHUB ACTIONS",
    // the map beside the live view: blue for what has been seen in focus,
    // green for the squares counted (gridlock/overlay.py)
    inkA: "#4476A8",   // seen
    ink: "#287828",    // counted
    inkName: "STEEL&nbsp;+&nbsp;GREEN",
    inkWhy: "the two fills of the chamber map, seen in focus and counted"
  },
  {
    // CONFIDENTIAL BY DESIGN (2026-09-26). The encryption side of the same RCMP
    // pipeline the USB sheet shows the engraving side of: the page says what
    // the work was and what the role was, and locks the rest, the way a studio
    // portfolio marks work under NDA (pages/rcmp-encryption.js). Every fact on
    // it is one the site already states elsewhere; nothing new is disclosed.
    slug: "rcmp-encryption",
    n: "03",
    title: "Softshield",
    sub: "drive encryption at fleet scale · rcmp · confidential",
    kind: "PROTECTED B · C · C++ · POWERSHELL",
    year: "2026",
    // PLACEHOLDER PROSE, drafted from the site's own copy: the owner rewrites it
    line: "Modifies private encryption protocol by reading and writing on encrypted drives. CLI for disk inspection and automatic disk malformation detection.",
    skills: "C  · C++  · POWERSHELL  · OTHER",
    // THE USB SHEET'S NAVY, WITH THE DETAIL PRINTED OUT: the same family as
    // the work beside it, and a cool redaction grey as the second ink
    inkA: "#16305C",   // deep navy
    ink: "#7D8594",    // redaction grey
    inkName: "NAVY&nbsp;+&nbsp;GREY",
    inkWhy: "the USB sheet's navy, with the detail printed out"
  },
  {
    slug: "usb-provisioning",
    n: "02",
    title: "Laser Processing",
    sub: "batch laser engraving files · rcmp",
    kind: "PYTHON · TYPESCRIPT · REACT",
    year: "2025",
    // ONE SENTENCE, WITH THE NUMBER IN IT.
    // This used to be a gate caption -- read while standing in front of one
    // project, with nothing competing for the attention. It is a CARD in a list
    // now, and someone is deciding in a few seconds which of three to open, so
    // the job changed: not "what is this worth" but "what is this, and why is it
    // hard". The argument still lives on the sheet it opens.
    line: "Automatic serial population directly connected to company database. Outputs laser-engraving files for every new company device in British Columbia.",
    skills: "PYTHON · TYPESCRIPT · REACT · ELECTRON · ZOD · JSON SCHEMA · HUNGARIAN ASSIGNMENT · PYTEST · VITEST",
    inkA: "#16305C",   // deep navy: the sky of this sheet
    ink: "#23262B",    // near-black
    inkName: "NAVY&nbsp;+&nbsp;BLACK",
    inkWhy: "the colour of the hardware it writes to"
  },
  {
    // "let me be a flower" (../VisualAudialExperience), shown by instruction as
    // a page named for what it is rather than for the film: no title of its own
    // on the site, every scene named instead (pages/motion-graphics.js). It took
    // closet's slot, which was scrapped on 2026-09-25.
    slug: "motion-graphics",
    n: "01",
    title: "Digital Motion graphics",
    sub: "a vertical visual-audio piece · rendered live in the browser",
    kind: "BLENDER · WEBGL + JAVASCRIPT",
    year: "2026",
    // PLACEHOLDER PROSE, like the other two: the owner rewrites it in the editor
    line: "Work-in-progress.\n\nExperimenting by combining programming and various different mediums to create digital interpretive media.",
    skills: "WEBGL2 · GLSL · RAYMARCHING · POST-EFFECT CHAINS · WEB AUDIO · BLENDER CYCLES · PHOTOGRAMMETRY · OPENCV TRACKING",
    // THE TWO INKS THE PIECE ENGRAVES IN. Its eye and its flower are cut as burin
    // lines in ultramarine with a second ink in crimson laid out of register on
    // the wet rims (iris.js, story.js ENGRAVE): the piece's own pair, and the only
    // red this site prints.
    inkA: "#1F24D6",   // ultramarine
    ink: "#B3122E",    // crimson
    inkName: "ULTRAMARINE&nbsp;+&nbsp;CRIMSON",
    inkWhy: "the two inks the piece engraves its eye and its flower in"
  },
  {
    slug: "iclicker",
    n: "04",
    title: "iclicker",
    sub: "classroom participation · security case study",
    kind: "DEVTOOLS · JAVASCRIPT",
    year: "2025",
    line: "Work in progress.",
    skills: "REVERSE ENGINEERING · CLIENT-SIDE TRUST · MV3 EXTENSIONS · DISCLOSURE",
    inkA: "#3576C4",   // his blue
    ink: "#4FAEA6",    // his teal
    inkName: "BLUE&nbsp;+&nbsp;TEAL",
    inkWhy: "the system's own colour, used to describe the system"
  }
];

export const bySlug = (slug) => PROJECTS.find((p) => p.slug === slug) || null;
