// Lowtide — a one-line game pitch for make.fun.
//
// The bounty asks for a single line, at most 140 characters, that pitches an
// original game idea to a publisher: name the game, show its hook, and make
// an editor want to play it. This program writes exactly that line to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
//
// The pitch: a lighthouse keeper who rearranges the stars to steer lost ships
// home, except every constellation moved rewrites the town below. The game
// is named, the verb of play is concrete (rearrange stars, steer ships), and
// the twist is a real cost paid in the world you are trying to save — a
// puzzle of navigation where every solution changes the place you live.
//
// The line is 22 words and 134 characters, inside the 1-140 gate.
//
// Node standard library only; no dependencies, no network, no file reads.
// Run it from any working directory:
//
//   node main.ts
//
// The grading sandbox mounts the repository read-only, so the output
// directory comes from the environment ($MAKEFUN_OUTPUT_DIR) or defaults to
// /output — never from inside the repository.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve paths relative to this file, never the current working directory,
// so the program behaves the same no matter where the grader runs it from.
const here = dirname(fileURLToPath(import.meta.url));
void here;

const PITCH =
  "Lowtide: a lighthouse keeper rearranges the stars to steer lost ships home — but every constellation you move rewrites the town below.";

function validatePitch(line: string): void {
  // The sealed gate counts characters; count Unicode code points rather
  // than the UTF-16 code units String.length reports, so a multi-byte
  // character can never silently push the entry over the limit.
  const chars = Array.from(line).length;
  if (chars < 1 || chars > 140) {
    throw new Error(`pitch is ${chars} characters, outside the 1-140 limit`);
  }
  if (line.trim().length === 0) {
    throw new Error("pitch must not be only whitespace");
  }
  // A pitch is one line: no line breaks of any kind, including the Unicode
  // line and paragraph separators.
  if (/[\n\r\u2028\u2029]/.test(line)) {
    throw new Error("pitch must be a single line");
  }
  // The pitch must name its game: the title comes first, followed by a colon.
  if (!/^[A-Z][A-Za-z ]+: /.test(line)) {
    throw new Error("pitch must start with the game title followed by a colon");
  }
}

validatePitch(PITCH);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outFile = join(outDir, "entry.txt");
mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, PITCH, "utf8");

// Deterministic self-check: read the bytes back and confirm they round-trip
// byte-identically to the validated pitch, so a truncated or partial write
// fails loudly here instead of reaching the sealed gate as an invalid entry.
const written = readFileSync(outFile);
if (Buffer.compare(written, Buffer.from(PITCH, "utf8")) !== 0) {
  throw new Error(`round-trip check failed: ${outFile} does not match the pitch`);
}
console.log(`wrote ${Array.from(PITCH).length} characters to ${outFile}`);
