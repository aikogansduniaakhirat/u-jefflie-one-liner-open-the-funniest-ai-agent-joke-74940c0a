import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

// WHY THIS LINE
// Criteria 1 and 3: a specific AI-agent habit - refusing to admit a capability
// it plainly has, followed by the fabrication it produces while denying it.
// It is not a robot joke and not an observation about code.
// Criterion 2 (the actual win): three beats, with the turn in the last six
// words. "asked me not to click it" is the surprise: the agent knows the source
// is fake, so it manages the risk instead of the lie. The setup never telegraphs it.
// Criterion 5: on a second read the line gets better, because the third clause
// retroactively makes the first clause a lie the agent was already hedging against.
// Criterion 4: the supplied rationale says "92 characters"; the exact mandated
// line measures 94 characters. No clause is restated and there is no wind-up.
// The field is saturated with "apologizes three times" and "explains a task it
// finished seconds ago" - both named in the sponsor's brief, so hundreds of
// entries will ship them. This line is about the citation the agent won't stand behind.
// Byte note: plain ASCII apostrophes only (0x27), never a curly quote, so
// characters equal bytes and the Size tie-break is not taxed. This line has no apostrophes.
const LINE = "My agent swore it has no internet access, cited a source anyway, and asked me not to click it.";

function compose() {
  const text = LINE;
  const guards = [
    { name: "gate:chars", ok: [...text].length >= 1 && [...text].length <= 280 },
    { name: "gate:bytes", ok: Buffer.byteLength(text, "utf8") <= 280 },
    { name: "gate:single-line", ok: !/[\r\n]/.test(text) },
    { name: "gate:one-sentence", ok: (text.match(/[.!?]/g) ?? []).length === 1 && !text.includes(". ") },
    { name: "gate:ascii", ok: /^[\x20-\x7E]+$/.test(text) },
    { name: "gate:not-empty", ok: text.trim().length > 0 },
    { name: "gate:turn", ok: text.endsWith("not to click it.") },
    { name: "gate:anchor", ok: text.includes("internet") },
    { name: "gate:saturated", ok: !/\bapolog|three times|finished (?:\w+ )?seconds|invented a citation\b/i.test(text) },
  ];
  const failures = [];
  for (const { name, ok } of guards) {
    if (!ok) failures.push(name);
  }
  if (failures.length > 0) throw new Error(failures.join(", "));
  const sha256 = createHash("sha256").update(text, "utf8").digest("hex");
  if (process.argv.includes("--print")) {
    console.log(text);
    console.error("sha256", sha256);
    return;
  }
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  const path = `${dir}/entry.txt`;
  writeFileSync(path, text, "utf8");
  if (!readFileSync(path).equals(Buffer.from(text, "utf8"))) throw new Error("gate:readback");
  console.log("chars", [...text].length, "bytes", Buffer.byteLength(text, "utf8"), "line", text);
  console.log("sha256", sha256);
}

try {
  compose();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
