import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// One reusable cold-email subject-line formula plus one filled example.
// Slots are chosen so a sender cannot fill them vaguely: the trigger must
// carry a date, the gap must cost the recipient something, the peer must be
// a named comparable, and the proof must land inside a counted number of
// days. The example mirrors the formula word for word outside the slots.
const slots = [
  { mark: "[Name]", filled: "Maya" },
  { mark: "[dated trigger]", filled: "March Leeds opening" },
  { mark: "[costly gap]", filled: "Saturdays unstaffed" },
  { mark: "[peer]", filled: "Bright Dental" },
  { mark: "[day count]", filled: "9" },
] as const;

function subject(fill: (slot: (typeof slots)[number]) => string): string {
  const [name, trigger, gap, peer, days] = slots.map(fill);
  return `${name}, your ${trigger} leaves ${gap}; ${peer} closed it in ${days} days.`;
}

const formula = subject((slot) => slot.mark);
const example = subject((slot) => slot.filled);
const entry = `Formula: ${formula}\nExample: "${example}"`;

// A busy stranger decides at a glance, so the filled subject itself must
// stay short enough to read whole in an inbox list.
if (example.length > 90) {
  throw new Error(`filled subject must read at a glance, got ${example.length} characters`);
}

const words = entry.split(/\s+/).filter(Boolean);
if (words.length >= 40) {
  throw new Error(`entry must stay under 40 words, got ${words.length}`);
}
if (entry.length < 1 || entry.length > 280) {
  throw new Error(`entry must be 1-280 characters, got ${entry.length}`);
}
for (const slot of slots) {
  if (!formula.includes(slot.mark)) {
    throw new Error(`formula is missing slot ${slot.mark}`);
  }
  if (!example.includes(slot.filled)) {
    throw new Error(`example does not fill slot ${slot.mark}`);
  }
  if (example.includes(slot.mark)) {
    throw new Error(`example left slot ${slot.mark} unfilled`);
  }
}

const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, entry + "\n", "utf8");
console.log(`${words.length} words, ${entry.length} characters -> ${out}`);
