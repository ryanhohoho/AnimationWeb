// bake_grid.mjs: the gridlock project's icon, from its grid
//
//   node tools/bake_grid.mjs     -> tools/icons/icon-gridlock.png
//   node tools/bake_icons.mjs    -> then into the atlas, like every icon
//
// a counting chamber's ruling on the same pixel grid as the microscope: four
// squares, one filled in (counted) and a dot in the one across from it (a
// cell). a ring read as an 8 at card size

import { writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import ffmpeg from "ffmpeg-static";

export const GRID = [
  "XXXXXXXXXXXXXXX",
  "XXXXXXXX......X",
  "XXXXXXXX......X",
  "XXXXXXXX......X",
  "XXXXXXXX......X",
  "XXXXXXXX......X",
  "XXXXXXXX......X",
  "XXXXXXXXXXXXXXX",
  "X......X......X",
  "X......X..XX..X",
  "X......X.XXXX.X",
  "X......X.XXXX.X",
  "X......X..XX..X",
  "X......X......X",
  "XXXXXXXXXXXXXXX"
];

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CELL = 32, SIDE = 640;
const gw = GRID[0].length, gh = GRID.length;
const ox = Math.round((SIDE - gw * CELL) / 2), oy = Math.round((SIDE - gh * CELL) / 2);
const px = Buffer.alloc(SIDE * SIDE);
GRID.forEach((row, y) => [...row].forEach((c, x) => {
  if (c !== "X") return;
  for (let j = 0; j < CELL; j++) px.fill(255, (oy + y * CELL + j) * SIDE + ox + x * CELL, (oy + y * CELL + j) * SIDE + ox + (x + 1) * CELL);
}));
const pgm = join(tmpdir(), `grid_${process.pid}.pgm`);
writeFileSync(pgm, Buffer.concat([Buffer.from(`P5\n${SIDE} ${SIDE}\n255\n`), px]));
const out = join(ROOT, "tools", "icons", "icon-gridlock.png");
execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-i", pgm, "-y", out]);
rmSync(pgm);
console.log(`wrote ${out}`);
