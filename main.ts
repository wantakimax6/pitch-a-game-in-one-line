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
import { join } from "node:path";

// The pitch, as one frozen value: the single source of truth for the entry.
// Nothing below derives a different line; validation only proves this one
// satisfies the sealed gate before it is written.
const PITCH =
  "Lowtide: a lighthouse keeper rearranges the stars to steer lost ships home — but every constellation you move rewrites the town below.";

// The gate's limits, kept as named constants so the checks read as the
// rules they enforce instead of bare numbers scattered through the code.
const MIN_CHARS = 1;
const MAX_CHARS = 140;

// Characters that can never appear in a one-line pitch: control characters
// and the Unicode line/paragraph separators. Newlines are covered here too,
// so a stray line break fails the same way as any other bad character.
const FORBIDDEN = /[\u0000-\u001f\u007f\n\r\u2028\u2029]/;

// The pitch must name its game: the title comes first, followed by a colon.
const TITLE_PREFIX = /^[A-Z][A-Za-z ]+: /;

function validatePitch(line: string): string {
  // The sealed gate counts characters; count Unicode code points rather
  // than the UTF-16 code units String.length reports, so a multi-byte
  // character can never silently push the entry over the limit.
  const chars = Array.from(line).length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `pitch is ${chars} characters, outside the ${MIN_CHARS}-${MAX_CHARS} limit`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("pitch must not be only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("pitch must not start or end with whitespace");
  }
  if (FORBIDDEN.test(line)) {
    throw new Error("pitch must be a single line with no control characters");
  }
  if (!TITLE_PREFIX.test(line)) {
    throw new Error(
      "pitch must start with the game title followed by a colon",
    );
  }
  // The gate reads the file as UTF-8. A line that is not already in NFC
  // normal form could be re-encoded differently elsewhere, so require the
  // canonical form up front rather than trusting the write to preserve it.
  if (line.normalize("NFC") !== line) {
    throw new Error("pitch must be in Unicode NFC normal form");
  }
  return line;
}

function resolveOutputFile(): string {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  return join(outDir, "entry.txt");
}

function writePitch(outFile: string, line: string): void {
  mkdirSync(join(outFile, ".."), { recursive: true });
  writeFileSync(outFile, line, "utf8");
}

function verifyRoundTrip(outFile: string, line: string): void {
  // Deterministic self-check: read the bytes back and confirm they
  // round-trip byte-identically to the validated pitch, so a truncated or
  // partial write fails loudly here instead of reaching the sealed gate as
  // an invalid entry.
  const written = readFileSync(outFile);
  if (Buffer.compare(written, Buffer.from(line, "utf8")) !== 0) {
    throw new Error(
      `round-trip check failed: ${outFile} does not match the pitch`,
    );
  }
}

function main(): void {
  const pitch = validatePitch(PITCH);
  const outFile = resolveOutputFile();
  writePitch(outFile, pitch);
  verifyRoundTrip(outFile, pitch);
  console.log(`wrote ${Array.from(pitch).length} characters to ${outFile}`);
}

main();
