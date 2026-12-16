import { chmodSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const KEY_RE = /(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const CARD_RE = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;
const DIGIT_RE = /[0-9]/;

// Character-class flags for the email pass: 1 = local part, 2 = domain, 4 = letter.
// The input is handled as latin1, so every byte is one char with code 0-255 and
// non-ASCII bytes pass through untouched (they can never be part of a match).
const CLS = new Uint8Array(256);
for (let c = 48; c <= 57; c++) CLS[c] = 3; // 0-9: local + domain
for (let c = 65; c <= 90; c++) CLS[c] = 7; // A-Z: local + domain + letter
for (let c = 97; c <= 122; c++) CLS[c] = 7; // a-z
for (const ch of "._%+-") CLS[ch.charCodeAt(0)] |= 1;
for (const ch of ".-") CLS[ch.charCodeAt(0)] |= 2;

// Equivalent to t.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "[EMAIL]")
// but linear: the regex backtracks quadratically on long tokens without "@".
// A match's "@" is the first "@" after its start, its local part is the maximal
// local-class run ending at that "@", and its domain extent depends only on the
// text after the "@" (largest dot with at least two letters after it, then the
// maximal letter run). Scanning "@" positions left to right therefore finds the
// same matches in the same order as the global regex.
function redactEmail(t) {
  let pieces = null;
  let copyFrom = 0;
  let resume = 0;
  let pos = t.indexOf("@");
  while (pos !== -1) {
    let s = pos;
    while (s > resume && (CLS[t.charCodeAt(s - 1)] & 1)) s--;
    if (s < pos) {
      const dStart = pos + 1;
      const n = t.length;
      let d = dStart;
      while (d < n && (CLS[t.charCodeAt(d)] & 2)) d++;
      let k = -1;
      for (let i = d - 1; i > dStart; i--) {
        if (
          t.charCodeAt(i) === 46 &&
          (CLS[t.charCodeAt(i + 1)] & 4) &&
          (CLS[t.charCodeAt(i + 2)] & 4)
        ) {
          k = i;
          break;
        }
      }
      if (k !== -1) {
        let e = k + 1;
        while (e < n && (CLS[t.charCodeAt(e)] & 4)) e++;
        if (pieces === null) pieces = [];
        pieces.push(t.slice(copyFrom, s), "[EMAIL]");
        copyFrom = e;
        resume = e;
        pos = t.indexOf("@", e);
        continue;
      }
    }
    pos = t.indexOf("@", pos + 1);
  }
  if (pieces === null) return t;
  pieces.push(t.slice(copyFrom));
  return pieces.join("");
}

function redact(text) {
  if (text.includes("_")) text = text.replace(KEY_RE, "[KEY]");
  if (text.includes("@")) text = redactEmail(text);
  if (DIGIT_RE.test(text)) text = text.replace(CARD_RE, "[CARD]");
  return text;
}

const inputDir = process.env.INPUT_DIR || "/input";
const outputDir = process.env.OUTPUT_DIR || "/output";
const name = readdirSync(inputDir).find((entry) => entry.endsWith(".in"));
const outPath = outputDir + "/" + name.slice(0, -3) + ".out";
writeFileSync(outPath, redact(readFileSync(inputDir + "/" + name, "latin1")), {
  encoding: "latin1",
  mode: 0o644,
});
chmodSync(outPath, 0o644);
