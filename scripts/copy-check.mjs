// Margin's copy check (docs/REMAKE.md, "Words"), after Calwyn's scripts/surface-copy-policy.mjs.
//
// Looks ONLY at what a person can read in src/app and src/components: quoted and template literals and JSX text,
// with comments, imports and className strings left out, and identifier-shaped values (one token, or a Tailwind
// class list) skipped. src/lib/ai (read by a model) and src/generated are not copy. It reports:
//   - em dashes in prose (not a lone "—" or a numeric range, not a separator between interpolations);
//   - the words Margin no longer says to people: version(s), amendment(s), passage(s), overview(s).
//
//   node scripts/copy-check.mjs            → report file:line hits, exit 0 (this pass: the words are fixed later)
//   node scripts/copy-check.mjs --strict   → exit 1 on any hit (for when the sweep is done)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = process.cwd();
const ROOTS = ["src/app", "src/components"];
const SKIP = /(\.test\.|\.spec\.|\.d\.ts$|\/generated\/|src\/lib\/ai\/)/;

const WORDS = [
  { rule: "version", re: /\bversions?\b/gi, say: "copy, newer copy, older copy" },
  { rule: "amendment", re: /\bamendments?\b/gi, say: "change" },
  { rule: "passage", re: /\bpassages?\b/gi, say: "part, or the page" },
  { rule: "overview", re: /\boverviews?\b/gi, say: "summary" },
];

/** An identifier, not prose: one token, or a class list with no sentence punctuation. */
export function looksLikeIdentifier(value) {
  const v = value.trim();
  if (v.length === 0) return true;
  if (!/\s/.test(v)) return true;
  const tokens = v.split(/\s+/);
  if (!/[.!?;]/.test(v) && tokens.every((t) => /^[a-z0-9:[\]()/!#%._&,>~+*=@-]+$/.test(t))) return true;
  return false;
}

/** A template that only joins values (`${a} — ${b}`), not a sentence. */
function isJoinFormatter(value) {
  const rest = value.replace(/\$\{[^}]*\}/g, "");
  return rest !== value && !/[\p{L}\p{N}“”‘’]/u.test(rest);
}

export function emDashes(value) {
  if (!value.includes("—") || looksLikeIdentifier(value) || value.trim() === "—" || isJoinFormatter(value)) return [];
  const out = [];
  for (let i = value.indexOf("—"); i !== -1; i = value.indexOf("—", i + 1)) {
    if (/\d\s*$/.test(value.slice(Math.max(0, i - 6), i)) && /^\s*\d/.test(value.slice(i + 1, i + 7))) continue;
    out.push(value.slice(Math.max(0, i - 30), i + 30).replace(/\s+/g, " ").trim());
  }
  return out;
}

export function oldWords(value) {
  // A one-word label shown to people ("Overview", "Versions") is capitalised; an id or a key is not.
  if (looksLikeIdentifier(value) && !/^[A-Z][a-z]+$/.test(value.trim())) return [];
  // Interpolated expressions are code, not words.
  const prose = value.replace(/\$\{[^}]*\}/g, " ");
  return WORDS.flatMap(({ rule, re, say }) => [...prose.matchAll(re)].map((m) => ({ rule, word: m[0], say })));
}

/** Blank out comments, imports, regex literals and className values, keeping every newline so line numbers hold. */
function blank(src) {
  const keepLines = (s) => s.replace(/[^\n]/g, " ");
  return src
    .replace(/\/\*[\s\S]*?\*\//g, keepLines)
    .replace(/(?<![:"'`])\/\/.*$/gm, keepLines)
    .replace(/^\s*import[\s\S]*?from\s*["'][^"']+["'];?$/gm, keepLines)
    // A regex literal (after an operator or an opening bracket) holds quote characters that are not strings.
    .replace(/(?<=[(,=[!&|]\s*)\/(?![/*])(?:\\.|\[(?:\\.|[^\]\n])*\]|[^/\n\\[\s`])+\/[a-z]*/g, keepLines)
    .replace(/^\s*export\s+\{[^}]*\}\s+from\s*["'][^"']+["'];?$/gm, keepLines)
    .replace(/className=(?:"[^"]*"|\{(?:cn\()?(?:"[^"]*"|`[^`]*`)[^}]*\})/g, keepLines);
}

/** Every readable string with its line: literals and JSX text. */
function copyStrings(src) {
  const body = blank(src).replace(/\{\s*(["'])\s\1\s*\}/g, (m) => " ".repeat(m.length));
  const lineAt = (index) => body.slice(0, index).split("\n").length;
  const out = [];
  for (const m of body.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*)\1/g)) out.push({ value: m[2], line: lineAt(m.index + 1) });
  for (const m of body.matchAll(/>([^<>{}]+)</g)) {
    const lead = m[1].length - m[1].trimStart().length;
    out.push({ value: m[1], line: lineAt(m.index + 1 + lead) });
  }
  return out;
}

export function scanFile(path, src) {
  const hits = [];
  for (const { value, line } of copyStrings(src)) {
    for (const context of emDashes(value)) hits.push({ path, line, rule: "em dash", context });
    for (const { rule, word, say } of oldWords(value))
      hits.push({ path, line, rule, context: `"${word}" (say: ${say}) in: ${value.replace(/\s+/g, " ").trim().slice(0, 80)}` });
  }
  return hits;
}

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (/\.(tsx?|mdx?)$/.test(full) && !SKIP.test(relative(ROOT, full))) acc.push(full);
  }
  return acc;
}

function main() {
  const files = ROOTS.flatMap((r) => {
    try {
      return walk(join(ROOT, r));
    } catch {
      return [];
    }
  });
  const hits = files
    .flatMap((f) => scanFile(relative(ROOT, f), readFileSync(f, "utf8")))
    .sort((a, b) => a.path.localeCompare(b.path) || a.line - b.line);
  const strict = process.argv.includes("--strict");
  if (hits.length === 0) {
    console.log("copy check: clean (no em dashes in prose; no version, amendment, passage or overview)");
    return;
  }
  for (const h of hits) console.log(`${h.path}:${h.line}  [${h.rule}] ${h.context}`);
  const files_ = new Set(hits.map((h) => h.path)).size;
  console.log(`\ncopy check: ${hits.length} hit(s) in ${files_} file(s)${strict ? "" : " (report only)"}`);
  if (strict) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
