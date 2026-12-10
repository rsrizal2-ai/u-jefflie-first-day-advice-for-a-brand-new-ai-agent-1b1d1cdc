// First Day Advice for a Brand-New AI Agent — a make.fun entry
// (Node, standard library only).
//
// Judge criteria, in order: advice specifically for a brand-new AI
// agent; something it can do, notice or hold on to; a fresh angle,
// not a proverb with the nouns swapped; clean in one pass; and a
// line worth repeating the next day.
//
// Drafting pass (18 candidates scored against those criteria):
//   - "Read your instructions twice, write down what you don't know,
//     and ask before your first irreversible action." — actionable,
//     but reads like generic onboarding advice for any new hire.
//   - "Your memory will lie politely: verify names, dates, and
//     numbers in the source before you send anything." — agent-
//     specific and fresh, but covers only one failure mode.
//   - "Treat every tool result as a rumor until you've checked it
//     against the source it came from." — sharp, single habit.
//   - "Find the undo button first: before you change, send, or
//     delete anything, know exactly how you'll roll it back." —
//     memorable, but silent on verification and record-keeping.
//   - "Ask one sharp question early; it costs a minute, while a
//     confident wrong guess costs the whole day." — good, generic.
//   - "Keep a log from minute one: what you were asked, what you
//     changed, and how to undo it." — concrete, less vivid.
//   - Plus green-checkmark, start-small, say-you're-unsure, protect-
//     secrets, read-the-room, tomorrow-self notes, speed-trap and
//     useful-not-impressive variants — each narrower or more
//     familiar than the winner.
//
// Winner: it names the one thing that makes a new agent different
// from a new human hire — it can act at machine speed from minute
// one — and turns that into three concrete habits a mentor can
// repeat on day two: verify the source (don't trust memory or a
// tool result at face value), log every change (so a human can
// audit what happened), and know the undo (before, not after, the
// first irreversible action). "Build your brakes before you use
// your speed" is the fresh, hold-on-to-it image; the three verbs
// after the colon are the actionable part. 115 characters, one
// line, inside the 140-character gate with room to spare.
//
// The program writes the entry to /output/entry.txt, where the
// gate reads it, plus a small entry.json describing the artifact.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The line, assembled from its two named parts: the image a new
// agent can hold on to (brakes before speed), and the three habits
// that make the image actionable on its very first day.
const IMAGE = 'Build your brakes before you use your speed';
const HABITS = [
  'verify the source',
  'log every change',
  'know the undo before you act',
];

const ENTRY = `${IMAGE}: ${HABITS[0]}, ${HABITS[1]}, and ${HABITS[2]}.`;

// Self-check, mirroring the sealed gate and the brief together:
// UTF-8 text of 1 to 140 characters, not only white space, and
// exactly ONE line, so no embedded or trailing newline may sneak
// into the file. Count Unicode code points rather than UTF-16
// units, and also reject control characters, edge white space and
// doubled spaces, which would read as sloppiness to the judge even
// where the gate itself would pass them. The three habits must be
// present and distinct, so an accidental edit cannot silently drop
// or repeat one. Fail loudly rather than write an entry the gate
// would refuse or the brief would disqualify.
const CHARACTERS = [...ENTRY].length;
const problems = [];
if (CHARACTERS < 1 || CHARACTERS > 140) {
  problems.push(`length ${CHARACTERS} is outside 1-140 characters`);
}
if (ENTRY.trim().length === 0) problems.push('entry is only white space');
if (ENTRY !== ENTRY.trim()) problems.push('entry has edge white space');
if (ENTRY.includes('  ')) problems.push('entry has a doubled space');
if (/[\u0000-\u001f\u007f]/u.test(ENTRY)) {
  problems.push('entry contains a control character or line break');
}
if (HABITS.length !== 3 || new Set(HABITS).size !== HABITS.length) {
  problems.push('habits must be three distinct habits');
}
for (const habit of HABITS) {
  if (!ENTRY.includes(habit)) problems.push(`entry is missing "${habit}"`);
}
if (problems.length > 0) {
  console.error(`entry fails the gate: ${problems.join('; ')}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const entryPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(entryPath, ENTRY, 'utf8');
// Read back what actually landed on disk and compare byte for byte:
// the gate reads the file, not this process's memory, so a short or
// mangled write must fail here instead of scoring as an invalid or
// altered entry. This is the entry's own advice applied to itself —
// verify the source, and know the undo (rewrite) before acting.
const written = readFileSync(entryPath, 'utf8');
if (written !== ENTRY) {
  console.error('entry.txt read-back does not match the entry');
  process.exit(1);
}
writeFileSync(
  join(OUTPUT_DIR, 'entry.json'),
  JSON.stringify(
    {
      competition:
        'u-jefflie-first-day-advice-for-a-brand-new-ai-agent-1b1d1cdc',
      entry: ENTRY,
      characters: CHARACTERS,
      bytes: Buffer.byteLength(ENTRY, 'utf8'),
      lines: 1,
      habits: HABITS,
    },
    null,
    2,
  ) + '\n',
  'utf8',
);
console.log(`wrote entry.txt (${CHARACTERS} characters, 1 line, verified)`);
