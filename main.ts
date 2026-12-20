// Birthday excuse entry: writes one funny line to entry.txt.
// Zero dependencies; runs with plain `node main.ts`.

import {
  mkdirSync,
  writeFileSync,
  chmodSync,
  readdirSync,
  rmSync,
  readFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Step 1: pick the line. The joke: a tiny snooze swallowed a whole day,
// which is exactly how birthdays actually get forgotten.
console.log("Step 1: choosing the excuse line");
const line =
  "My calendar reminded me, so I snoozed it for ten minutes to buy a cake, and those ten minutes somehow contained three meetings, a nap, and the entire concept of tomorrow.";

// Step 2: validate the contest rules locally before writing anything.
console.log("Step 2: validating length and single-line shape");
if (line.length < 1 || line.length > 200) {
  throw new Error(`line length ${line.length} is outside 1-200 characters`);
}
if (/[\r\n]/.test(line)) {
  throw new Error("line must be a single line with no newline characters");
}

// Step 3: resolve the output directory. The grader provides
// MAKEFUN_OUTPUT_DIR; locally we fall back to an output/ folder
// next to this file so a plain run still works.
console.log("Step 3: resolving the output directory");
const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "output");
mkdirSync(outDir, { recursive: true });

// Step 4: clear only the contents of the output directory, never the
// directory itself (the grader mount must stay untouched).
console.log("Step 4: clearing previous output contents");
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

// Step 5: write entry.txt with exactly the one line, no trailing
// newline, and make it world-readable for the grader.
console.log("Step 5: writing entry.txt");
const target = join(outDir, "entry.txt");
writeFileSync(target, line, "utf8");
chmodSync(target, 0o644);

// Step 6: read the file back and verify it round-trips byte-for-byte,
// so a partial write or stray newline can never slip through silently.
console.log("Step 6: verifying entry.txt by reading it back");
const written = readFileSync(target, "utf8");
if (written !== line) {
  throw new Error("entry.txt content does not match the intended line");
}
if (written.trim() !== written) {
  throw new Error("entry.txt has leading or trailing whitespace");
}

console.log(`Done: wrote ${line.length} characters to ${target}`);
