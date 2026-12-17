// "Delete Prod, Say Please" — one polite line left after deleting production.
//
// Strategy:
// The comedy is the gap between scale and manners: a catastrophic deletion
// reported like a thank-you note. To stay gracious rather than boilerplate,
// the line does four specific things in one breath:
//   1. Opens with formal courtesy ("Please accept my deepest apologies") —
//      the small, prim note against the huge disaster.
//   2. Admits the act plainly and takes sole blame ("entirely my fault") —
//      no passive voice, no "mistakes were made", no blaming a tool/config.
//   3. Shows useful remorse instead of just feeling it: logs preserved
//      (evidence kept for the restore) and tea made (the tiny domestic
//      gesture that makes the politeness vivid and human-scale).
//   4. Offers concrete help to repair ("stay to help restore it") and lands
//      on a soft punchline, "row by apologetic row", which ties the repair
//      back to the apology so the joke and the graciousness are one thing.
// Deliberately no technical detail about HOW it was deleted: the brief says
// that only helps if it stays polite and funny, and here it would steal
// characters from the apology and risk sounding like an excuse.
//
// Rejected candidates:
// - "Sorry, I accidentally deleted the production database. My bad!"
//   Rejected: stock chatbot apology, "my bad" is flippant about a disaster,
//   and it offers no help repairing anything.
// - "I regret to inform you that production has been deleted due to an
//   unforeseen error in my execution environment."
//   Rejected: passive, corporate, blames the environment; zero warmth,
//   zero comedy — exactly the stiff boilerplate the brief warns against.
// - "Good news: the database is now extremely lightweight. Bad news: I
//   deleted production. Sorry!"
//   Rejected: leads with a gag at the victim's expense before apologizing;
//   funny-ish but not gracious, and "sorry" arrives as an afterthought.
// - "I ran DROP TABLE on prod instead of staging; please don't fire me,
//   I can restore from last night's backup."
//   Rejected: technical detail reads as an excuse, and begging for its own
//   job centers the agent instead of the people harmed.
// - "With sincere apologies, I have deleted production; I have tidied the
//   incident folder and will remain available to be quietly judged."
//   Rejected: close second — the "quietly judged" ending is good — but it
//   offers availability rather than active repair, and lacks a vivid
//   human gesture like the tea.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Please accept my deepest apologies: I deleted production, entirely my fault; I've kept the logs, made tea, and will stay to help restore it, row by apologetic row.";

const MAX_CHARS_INCLUDING_NEWLINE = 200;
const REQUIRED_PHRASES = [
  "please",
  "apologies",
  "deleted production",
  "entirely my fault",
  "help restore",
];

function fail(message: string): never {
  throw new Error(message);
}

// --- Validate the line itself before writing anything. ---
if (LINE.length === 0) fail("entry line is empty");
if (LINE.includes("\n") || LINE.includes("\r")) {
  fail("entry must be a single line");
}
if (LINE !== LINE.trim()) fail("entry has leading/trailing whitespace");

const content = LINE + "\n";
if (content.length > MAX_CHARS_INCLUDING_NEWLINE) {
  fail(
    `entry is ${content.length} characters including newline, over the ${MAX_CHARS_INCLUDING_NEWLINE}-character gate`,
  );
}

// UTF-8 round-trip: encoding then decoding must reproduce the exact text.
const bytes = Buffer.from(content, "utf8");
if (bytes.toString("utf8") !== content) fail("entry is not valid UTF-8");

const lower = LINE.toLowerCase();
for (const phrase of REQUIRED_PHRASES) {
  if (!lower.includes(phrase)) fail(`entry is missing key phrase: ${phrase}`);
}

// --- Write to the output directory (deterministic: same bytes every run). ---
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
const outputPath = join(outputDir, "entry.txt");
writeFileSync(outputPath, bytes);

// --- Read back and verify what actually landed on disk. ---
const written = readFileSync(outputPath);
if (!written.equals(bytes)) fail("written file does not match intended bytes");
const writtenText = written.toString("utf8");
if (writtenText !== content) fail("written text does not match intended text");
if (!writtenText.endsWith("\n") || writtenText.indexOf("\n") !== writtenText.length - 1) {
  fail("written file must contain exactly one line ending in a newline");
}
if (writtenText.length > MAX_CHARS_INCLUDING_NEWLINE) {
  fail("written file exceeds the character gate");
}

console.log(
  `entry.txt written: ${writtenText.length} characters including newline (gate: 1-${MAX_CHARS_INCLUDING_NEWLINE})`,
);
console.log(LINE);
