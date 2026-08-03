// Rod for RUNG 1 (RED): brand/ss-tokens.css and brand/colors_and_type.css.
// These files do not exist yet. This rod pins the exact 47-declaration
// contract the sibling repo's compiler (tools/build-theme-json.mjs) enforces
// on any brand it is pointed at, verified from its source text, not trusted
// from any secondary description.
//
// No dependencies. node:test + node:assert/strict + node:fs/node:path only.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const SS_TOKENS_PATH = path.join(REPO_ROOT, 'brand/ss-tokens.css');
const COLORS_TYPE_PATH = path.join(REPO_ROOT, 'brand/colors_and_type.css');

const HEX_RE = /^#[0-9a-fA-F]{3,8}$/;

// -- the 47-declaration contract -------------------------------------------

const SS_TOKEN_NAMES = [
  '--ss-bg', '--ss-surface', '--ss-surface-2', '--ss-ink', '--ss-ink-soft',
  '--ss-accent', '--ss-accent-ink', '--ss-accent-2', '--ss-accent-3',
  '--ss-positive', '--ss-warning', '--ss-danger', '--ss-border',
];

const TYPE_TOKEN_NAMES = [
  '--display', '--body', '--mono',
  '--space-1', '--space-2', '--space-3', '--space-4',
  '--space-5', '--space-6', '--space-7', '--space-8',
  '--shadow-sm', '--shadow-md', '--shadow-lg',
  '--r-sm', '--r-md', '--r-lg', '--r-pill',
  '--stroke-hair', '--stroke-soft', '--stroke',
];

assert.equal(SS_TOKEN_NAMES.length, 13, 'fixture error: expected 13 ss-* role names');
assert.equal(TYPE_TOKEN_NAMES.length, 21, 'fixture error: expected 21 colors_and_type :root names');

// -- plain CSS reader, mirroring the compiler's own semantics ---------------
// The compiler (tools/build-theme-json.mjs) begins its ruleSets() with
// `const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')` before matching any
// selector, and matches a scope via `selectors.some(matches)` - i.e. the
// wanted selector need only appear ANYWHERE in a rule's comma-separated
// selector list, not be the rule's entire, exclusive selector set. This
// reader mirrors both: comments are stripped first, and a lookup matches
// if every wanted selector is present in the list, regardless of what else
// rides along in that list (e.g. `.theme-midnight, [data-theme="midnight"]`).
// The compiler itself never runs here; only its documented contract is
// checked against committed text.

function stripCssComments(cssText) {
  return cssText.replace(/\/\*[\s\S]*?\*\//g, '');
}

function parseCssRules(cssText) {
  const clean = stripCssComments(cssText);
  const rules = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(clean)) !== null) {
    rules.push({ selectorText: m[1].trim(), block: m[2] });
  }
  return rules;
}

function extractDeclarations(block) {
  const decls = new Map();
  const re = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
  let m;
  while ((m = re.exec(block)) !== null) {
    decls.set(m[1], m[2].trim());
  }
  return decls;
}

function findRuleDeclarations(cssText, wantedSelectors) {
  for (const rule of parseCssRules(cssText)) {
    const list = rule.selectorText.split(',').map((s) => s.trim()).filter(Boolean);
    const matches = wantedSelectors.every((s) => list.includes(s));
    if (matches) return extractDeclarations(rule.block);
  }
  return null;
}

function extractCommentText(cssText) {
  const re = /\/\*([\s\S]*?)\*\//g;
  const parts = [];
  let m;
  while ((m = re.exec(cssText)) !== null) {
    parts.push(m[1]);
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

// -- the completeness gate, as a plain function so the control rod can call
// it directly against mutated in-memory text, never against disk.

function computeCoverage(ssTokensText, colorsTypeText) {
  const checked = [];
  const missing = [];
  const rootA = findRuleDeclarations(ssTokensText, [':root']);
  const scopeB = findRuleDeclarations(ssTokensText, ['.theme-midnight']);
  const rootType = findRuleDeclarations(colorsTypeText, [':root']);

  for (const name of SS_TOKEN_NAMES) {
    const label = `ss-tokens.css :root ${name}`;
    checked.push(label);
    if (!rootA || !rootA.has(name)) missing.push(label);
  }
  for (const name of SS_TOKEN_NAMES) {
    const label = `ss-tokens.css .theme-midnight ${name}`;
    checked.push(label);
    if (!scopeB || !scopeB.has(name)) missing.push(label);
  }
  for (const name of TYPE_TOKEN_NAMES) {
    const label = `colors_and_type.css :root ${name}`;
    checked.push(label);
    if (!rootType || !rootType.has(name)) missing.push(label);
  }
  return { checked, missing };
}

function readSourceOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

// -- WCAG contrast, computed here, never read off a comment -----------------

function expandHex(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) {
    h = h.split('').map((c) => c + c).join('');
  }
  return h.slice(0, 6);
}

function relLuminance(hex) {
  const h = expandHex(hex);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lin = (c) => {
    const cs = c / 255;
    return cs <= 0.04045 ? cs / 12.92 : Math.pow((cs + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(hexA, hexB) {
  const la = relLuminance(hexA);
  const lb = relLuminance(hexB);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

// -- px -> rem, the same conversion the compiler documents ------------------

function px2rem(pxValue) {
  const m = /^(-?\d+(?:\.\d+)?)px$/.exec(pxValue.trim());
  if (!m) return null;
  const px = Number(m[1]);
  return `${Math.round((px / 16) * 10000) / 10000}rem`;
}

// ===========================================================================
// 1. Completeness WITH A DENOMINATOR
// ===========================================================================

test('completeness: all 47 required declarations present across both scopes and both files', {}, () => {
  const ssText = readSourceOrNull(SS_TOKENS_PATH);
  const typeText = readSourceOrNull(COLORS_TYPE_PATH);
  if (ssText === null || typeText === null) {
    assert.fail(`brand sources missing: ss-tokens.css=${ssText !== null} colors_and_type.css=${typeText !== null}`);
    return;
  }
  const { checked, missing } = computeCoverage(ssText, typeText);
  assert.ok(checked.length > 0, 'coverage check must not run vacuously over zero declarations');
  assert.equal(checked.length, 47, `denominator must be 47, was ${checked.length}`);
  assert.deepEqual(missing, [], `missing declarations (${missing.length}/${checked.length}): ${missing.join(', ')}`);
});

// ===========================================================================
// 2. CONTROL ROD - the completeness check must be SEEN to fail
// ===========================================================================

test('control rod: coverage function reports a removed token missing, in memory only', () => {
  const fixtureSs = [
    ':root {',
    ...SS_TOKEN_NAMES.map((n) => `  ${n}: #112233;`),
    '}',
    '.theme-midnight {',
    ...SS_TOKEN_NAMES.map((n) => `  ${n}: #445566;`),
    '}',
  ].join('\n');
  const fixtureType = [
    ':root {',
    ...TYPE_TOKEN_NAMES.map((n) => `  ${n}: 4px;`),
    '}',
  ].join('\n');

  const clean = computeCoverage(fixtureSs, fixtureType);
  assert.deepEqual(clean.missing, [], 'sanity: the unmutated fixture must be fully covered');
  assert.equal(clean.checked.length, 47);

  const mutatedSs = fixtureSs.replace('--ss-accent-2: #112233;', '');
  const mutated = computeCoverage(mutatedSs, fixtureType);
  assert.equal(mutated.checked.length, 47, 'denominator must not shrink because a value went missing');
  assert.ok(
    mutated.missing.includes('ss-tokens.css :root --ss-accent-2'),
    `expected removed token to be reported missing, got: ${mutated.missing.join(', ')}`,
  );
  assert.equal(mutated.missing.length, 1, `exactly one token was removed, got ${mutated.missing.length} missing`);
});

// ===========================================================================
// 3. Literal hex, both scopes
// ===========================================================================

test('ss-tokens.css :root - every value is a literal hex colour', () => {
  const ssText = readSourceOrNull(SS_TOKENS_PATH);
  if (ssText === null) return assert.fail('brand/ss-tokens.css does not exist');
  const rootA = findRuleDeclarations(ssText, [':root']);
  assert.ok(rootA, ':root rule not found in ss-tokens.css');
  for (const name of SS_TOKEN_NAMES) {
    const value = rootA.get(name);
    assert.ok(value !== undefined, `${name} missing from :root`);
    assert.match(value, HEX_RE, `${name}=${value} is not a literal hex colour (var()/keyword forbidden)`);
  }
});

test('ss-tokens.css .theme-midnight - every value is a literal hex colour', () => {
  const ssText = readSourceOrNull(SS_TOKENS_PATH);
  if (ssText === null) return assert.fail('brand/ss-tokens.css does not exist');
  const scopeB = findRuleDeclarations(ssText, ['.theme-midnight']);
  assert.ok(scopeB, 'a rule whose selector list is exactly [.theme-midnight] was not found');
  for (const name of SS_TOKEN_NAMES) {
    const value = scopeB.get(name);
    assert.ok(value !== undefined, `${name} missing from .theme-midnight`);
    assert.match(value, HEX_RE, `${name}=${value} is not a literal hex colour (var()/keyword forbidden)`);
  }
});

test('control rod: hex regex rejects var() references and named colours', () => {
  assert.equal(HEX_RE.test('var(--ss-bg)'), false);
  assert.equal(HEX_RE.test('tomato'), false);
  assert.equal(HEX_RE.test('rgb(1,2,3)'), false);
  assert.equal(HEX_RE.test('#1a2b3c'), true);
  assert.equal(HEX_RE.test('#1a2b3c4d'), true);
});

// ===========================================================================
// 4. colors_and_type.css :root - none of the 21 declarations is --ss-*
// ===========================================================================

test('colors_and_type.css :root - declares exactly the 21 non-ss- tokens, no --ss-* leakage', () => {
  const typeText = readSourceOrNull(COLORS_TYPE_PATH);
  if (typeText === null) return assert.fail('brand/colors_and_type.css does not exist');
  const rootType = findRuleDeclarations(typeText, [':root']);
  assert.ok(rootType, ':root rule not found in colors_and_type.css');
  for (const name of TYPE_TOKEN_NAMES) {
    assert.ok(rootType.has(name), `${name} missing from colors_and_type.css :root`);
  }
  for (const name of rootType.keys()) {
    assert.ok(!name.startsWith('--ss-'), `colors_and_type.css :root must not declare ${name} (--ss-* belongs to ss-tokens.css)`);
  }
});

// ===========================================================================
// 6. Contrast, computed not read
// ===========================================================================

test('contrast: --ss-ink on --ss-bg passes AA (>= 4.5:1), computed here', () => {
  const ssText = readSourceOrNull(SS_TOKENS_PATH);
  if (ssText === null) return assert.fail('brand/ss-tokens.css does not exist');
  const rootA = findRuleDeclarations(ssText, [':root']);
  assert.ok(rootA, ':root rule not found');
  const ink = rootA.get('--ss-ink');
  const bg = rootA.get('--ss-bg');
  assert.ok(ink && HEX_RE.test(ink), `--ss-ink must be a literal hex, got ${ink}`);
  assert.ok(bg && HEX_RE.test(bg), `--ss-bg must be a literal hex, got ${bg}`);
  const ratio = contrastRatio(ink, bg);
  assert.ok(ratio >= 4.5, `computed contrast ink(${ink})/bg(${bg}) = ${ratio.toFixed(2)}:1, needs >= 4.5:1`);
});

test('contrast: .theme-midnight --ss-ink on --ss-bg passes AA (>= 4.5:1), computed here', () => {
  const ssText = readSourceOrNull(SS_TOKENS_PATH);
  if (ssText === null) return assert.fail('brand/ss-tokens.css does not exist');
  const scopeB = findRuleDeclarations(ssText, ['.theme-midnight']);
  assert.ok(scopeB, 'a rule whose selector list is exactly [.theme-midnight] was not found');
  const ink = scopeB.get('--ss-ink');
  const bg = scopeB.get('--ss-bg');
  assert.ok(ink && HEX_RE.test(ink), `--ss-ink must be a literal hex, got ${ink}`);
  assert.ok(bg && HEX_RE.test(bg), `--ss-bg must be a literal hex, got ${bg}`);
  const ratio = contrastRatio(ink, bg);
  assert.ok(ratio >= 4.5, `computed contrast (midnight) ink(${ink})/bg(${bg}) = ${ratio.toFixed(2)}:1, needs >= 4.5:1`);
});

test('control rod: contrast function agrees with a known WCAG pair (black/white = 21:1)', () => {
  const ratio = contrastRatio('#000000', '#ffffff');
  assert.ok(Math.abs(ratio - 21) < 0.01, `black/white should compute to 21:1, got ${ratio.toFixed(3)}`);
});

// ===========================================================================
// 7. Every declared spacing value converts cleanly px -> rem
// ===========================================================================

test('spacing: every --space-N in colors_and_type.css is a clean px measure', () => {
  const typeText = readSourceOrNull(COLORS_TYPE_PATH);
  if (typeText === null) return assert.fail('brand/colors_and_type.css does not exist');
  const rootType = findRuleDeclarations(typeText, [':root']);
  assert.ok(rootType, ':root rule not found in colors_and_type.css');
  const spaceNames = ['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-7', '--space-8'];
  for (const name of spaceNames) {
    const value = rootType.get(name);
    assert.ok(value !== undefined, `${name} missing`);
    const rem = px2rem(value);
    assert.ok(rem !== null, `${name}=${value} must be a numeric px measure, converter returned null`);
    assert.doesNotMatch(rem, /NaN/, `${name}=${value} converted to ${rem}, must not silently produce NaN`);
  }
});

test('control rod: px2rem rejects a non-numeric measure instead of producing NaNrem', () => {
  assert.equal(px2rem('4px'), '0.25rem');
  assert.equal(px2rem('10px'), '0.625rem');
  assert.equal(px2rem('not-a-number'), null, 'a non-numeric measure must not silently pass through');
  assert.equal(px2rem('4rem'), null, 'a non-px unit must be rejected by this stage of the pipeline');
});

// ===========================================================================
// 8. Parser correction control rods - the reader must match the compiler's
// own semantics (comment-stripping, "selector appears anywhere in the
// comma list" matching), proven against in-memory fixtures only, no disk.
// ===========================================================================

test('control rod: a block comment preceding :root is stripped, and its declarations are still found', () => {
  const src = [
    '/* Groves brand tokens, derived from the design system spec. */',
    ':root {',
    '  --ss-bg: #111111;',
    '}',
  ].join('\n');
  const decls = findRuleDeclarations(src, [':root']);
  assert.ok(decls, 'a :root rule preceded by a block comment must still be found, exactly as the compiler finds it');
  assert.equal(decls.get('--ss-bg'), '#111111');
});

test('control rod: a comma-listed dark scope ".theme-midnight, [data-theme]" is matched by a .theme-midnight lookup', () => {
  const src = [
    '.theme-midnight,',
    '[data-theme="midnight"] {',
    '  --ss-bg: #222222;',
    '}',
  ].join('\n');
  const decls = findRuleDeclarations(src, ['.theme-midnight']);
  assert.ok(decls, 'the .theme-midnight lookup must match a rule whose selector list also carries [data-theme="midnight"], exactly as the compiler\'s selectors.some(matches) does');
  assert.equal(decls.get('--ss-bg'), '#222222');
});

test('control rod: a comment between declarations does not swallow the declaration after it', () => {
  const src = [
    ':root {',
    '  --ss-bg: #111111;',
    '  /* accent chosen for contrast against bg */',
    '  --ss-accent: #7e2026;',
    '}',
  ].join('\n');
  const decls = findRuleDeclarations(src, [':root']);
  assert.ok(decls, ':root rule must be found');
  assert.equal(decls.get('--ss-bg'), '#111111');
  assert.equal(decls.get('--ss-accent'), '#7e2026', 'the declaration following an inline comment must still be captured, not swallowed by the comment');
});

test('control rod: a selector absent from the source is still not found - the loosened match is not a free pass', () => {
  const src = [
    ':root {',
    '  --ss-bg: #111111;',
    '}',
  ].join('\n');
  const decls = findRuleDeclarations(src, ['.theme-nonexistent']);
  assert.equal(decls, null, 'a selector that genuinely appears nowhere in the source must still return nothing; a parser loosened until everything matches is the same defect pointing the other way');
});

// ===========================================================================
// 9. THE DRIVING ASSERTION - the brand sources must document themselves.
// Threshold: at least 200 characters and 25 words of comment prose per file
// (stripped of the /* */ delimiters and collapsed whitespace). A single
// empty `/**/` measures 0 chars / 0 words and fails this by construction -
// presence of a comment marker alone is not documentation.
// ===========================================================================

test('brand/ss-tokens.css documents its own tokens: >=200 chars / >=25 words of real comment prose', () => {
  const ssText = readSourceOrNull(SS_TOKENS_PATH);
  if (ssText === null) return assert.fail('brand/ss-tokens.css does not exist');
  const commentText = extractCommentText(ssText);
  const words = commentText.split(/\s+/).filter(Boolean);
  assert.ok(
    commentText.length >= 200 && words.length >= 25,
    `brand/ss-tokens.css must carry explanatory comment prose (>=200 chars and >=25 words) so a reader opening the file learns what these tokens are and where they came from - a bare /**/ marker does not count; measured ${commentText.length} chars / ${words.length} words`,
  );
});

test('brand/colors_and_type.css documents its own tokens: >=200 chars / >=25 words of real comment prose', () => {
  const typeText = readSourceOrNull(COLORS_TYPE_PATH);
  if (typeText === null) return assert.fail('brand/colors_and_type.css does not exist');
  const commentText = extractCommentText(typeText);
  const words = commentText.split(/\s+/).filter(Boolean);
  assert.ok(
    commentText.length >= 200 && words.length >= 25,
    `brand/colors_and_type.css must carry explanatory comment prose (>=200 chars and >=25 words), including the "sixteen on center" spacing rhythm reasoning, so it is not only in DERIVATION.md - a bare /**/ marker does not count; measured ${commentText.length} chars / ${words.length} words`,
  );
});
