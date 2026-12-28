// First to pass: CSV column count
//
// Reads the single <id>.in file in the input directory and writes
// /output/<id>.out with one field count per input line.
//
// Scanner (taken to the letter from the brief):
//   - A line ends at an LF (0x0A) and nowhere else. Every line ends with
//     an LF, the last one too; an empty last line means the file ends in
//     two LFs. Nothing is trimmed.
//   - A double-quote (0x22) toggles the in-quote flag, EXCEPT a
//     double-quote immediately followed by another double-quote while
//     inside quotes consumes both as one literal quote and leaves the
//     flag on.
//   - A comma (0x2C) while the flag is off ends the current field, so a
//     line's field count is 1 + its outside-quote commas. An empty line
//     has one field. The flag resets at each line.
//   - Only ASCII comma and double-quote mean anything; every other
//     character (including other scripts' commas and quotation marks,
//     control characters, a BOM, NUL) is ordinary.
//
// The scan runs over the raw bytes: in valid UTF-8, multibyte sequences
// never contain bytes below 0x80, so 0x2C / 0x22 / 0x0A can only be the
// ASCII characters themselves. One linear pass, no recursion, output
// accumulated in an array and written once.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const COMMA = 0x2c;
const QUOTE = 0x22;

// Input/output directories: the grader sets MAKEFUN_INPUT_DIR and
// MAKEFUN_OUTPUT_DIR (to /input and /output in its container, or to
// local directories under grade-local's process driver). Without them,
// use /input and /output when /input exists, else ./input and ./output
// relative to the working directory (local testing).
const inputDir =
  process.env.MAKEFUN_INPUT_DIR ||
  (existsSync("/input") ? "/input" : join(process.cwd(), "input"));
const outputDir =
  process.env.MAKEFUN_OUTPUT_DIR ||
  (inputDir === "/input" ? "/output" : join(process.cwd(), "output"));

// The input directory holds exactly one file, <id>.in.
const inputName = readdirSync(inputDir).find((name) => name.endsWith(".in"));
if (!inputName) {
  throw new Error(`no .in file in ${inputDir}`);
}
const id = inputName.slice(0, -3);

const data = readFileSync(join(inputDir, inputName));

// One linear pass over the bytes, returning each line's field count in
// order. Kept in its own function so the hot loop optimizes well; the
// only state is the current line's count and its in-quote flag.
function countFields(data) {
  const counts = [];
  const length = data.length;
  let fields = 1;
  let inQuotes = false;

  for (let i = 0; i < length; i++) {
    const byte = data[i];
    if (byte === LF) {
      counts.push(fields);
      fields = 1;
      inQuotes = false;
    } else if (byte === QUOTE) {
      if (inQuotes && data[i + 1] === QUOTE) {
        // Doubled quote inside quotes: one literal quote, flag stays on.
        // Consume the second quote as well. (i + 1 may be the LF or past
        // the end of the buffer; neither equals QUOTE, so this is safe.)
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (byte === COMMA && !inQuotes) {
      fields++;
    }
  }
  return counts;
}

const out = countFields(data);

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, `${id}.out`), out.join("\n") + (out.length ? "\n" : ""));
