// bake_microscope.mjs: the dinocam project's icon, from its grid
//
//   node tools/bake_microscope.mjs   -> tools/icons/icon-dinocam.png
//   node tools/bake_icons.mjs        -> then into the atlas, like every icon
//
// a microscope on the same kind of pixel grid as the padlock and the flower:
// cells, no curves. tried a straighter, thinner tube first and it read as a
// desk lamp at card size, so the tube is three cells wide and the arm is a
// solid c, which is what still says "microscope" at 24 px.

import { writeFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import ffmpeg from "ffmpeg-static";

export const MICROSCOPE = [
  "....XXX.........",
  "....XXX.........",
  ".....XXX........",
  "......XXX.......",
  ".......XXX......",
  "......XXXXX..XX.",
  ".......XXX..XXXX",
  "........X....XXX",
  "........X....XXX",
  "..XXXXXXXXXX.XXX",
  "..XXXXXXXXXX.XX.",
  "............XXX.",
  "...........XXX..",
  "...........XX...",
  "....XXXXXXXXXXX.",
  "..XXXXXXXXXXXXXX",
  "..XXXXXXXXXXXXXX"
];

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CELL = 32, SIDE = 640;
const gw = MICROSCOPE[0].length, gh = MICROSCOPE.length;
const ox = Math.round((SIDE - gw * CELL) / 2), oy = Math.round((SIDE - gh * CELL) / 2);
const px = Buffer.alloc(SIDE * SIDE);
MICROSCOPE.forEach((row, y) => [...row].forEach((c, x) => {
  if (c !== "X") return;
  for (let j = 0; j < CELL; j++) px.fill(255, (oy + y * CELL + j) * SIDE + ox + x * CELL, (oy + y * CELL + j) * SIDE + ox + (x + 1) * CELL);
}));
const pgm = join(tmpdir(), `microscope_${process.pid}.pgm`);
writeFileSync(pgm, Buffer.concat([Buffer.from(`P5\n${SIDE} ${SIDE}\n255\n`), px]));
const out = join(ROOT, "tools", "icons", "icon-dinocam.png");
execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-i", pgm, "-y", out]);
rmSync(pgm);
console.log(`wrote ${out}`);
