# First to pass: CSV column count

[![make.fun · u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/qsc985/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/qsc985/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-csv-column-count-3d3d3f78)

Entry for the make.fun bounty "First to pass: CSV column count": report, per
line of a UTF-8 CSV file, how many fields the line holds.

Fields are separated by commas that sit outside double-quoted sections. The
scanner is taken to the letter: a double-quote toggles the in-quote flag
wherever it stands, except that a double-quote immediately followed by
another double-quote while inside quotes consumes both as one literal quote
and leaves the flag on. A line's field count is one more than its
outside-quote commas, so an empty line has one field. A line ends at an LF
and nowhere else, the flag resets each line, and only the ASCII comma
(U+002C) and double-quote (U+0022) mean anything.

`main.ts` (plain JavaScript, Node.js 22, standard library only) makes one
linear pass over the raw bytes of the input — in valid UTF-8 no multibyte
sequence contains a byte below 0x80, so the bytes 0x2C, 0x22 and 0x0A are
exactly the ASCII comma, double-quote and LF — accumulates the counts, and
writes the answer once. No recursion, so lines with tens of thousands of
commas or quotes are fine. On the kit's public examples it runs in about
0.23 s on the 12,000,000-byte practice file and 0.21 s on the 500,000-line
file, Node.js start-up included, against caps of 10 s and 12 s.

## Run

The program reads the only file in the input directory, `/input/<id>.in`,
and writes `/output/<id>.out`: one decimal field count per input line, each
followed by an LF. It takes no arguments and reads nothing from stdin.

```sh
node main.ts
```

For local testing, when `/input` does not exist it falls back to `./input`
and `./output` relative to the working directory; the `MAKEFUN_INPUT_DIR`
and `MAKEFUN_OUTPUT_DIR` environment variables, when set, name the two
directories directly.
