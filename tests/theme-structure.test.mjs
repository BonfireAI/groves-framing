// Rod for RUNG 2 (RED): the structural half of a real WordPress block theme
// under themes/groves/. Rung 1 is merged beneath this and its rod (30/30,
// tests/brand-tokens.test.mjs + tests/theme-artifact.test.mjs) is not
// duplicated here: this file never re-checks brand-token traceability. It
// checks the THEME rung 1's compiled theme.json sits inside: the style.css
// header, the five block templates and two template parts, block-grammar
// well-formedness, that theme.json stays byte-identical (no hand edit while
// building templates), a thin functions.php, the absence of any page
// builder, and the one contrast pair rung 1's rod left unmeasured.
//
// No dependencies. node:test + node:assert/strict + node:fs/node:path only.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const THEME_DIR = path.join(REPO_ROOT, 'themes/groves');
const STYLE_CSS_PATH = path.join(THEME_DIR, 'style.css');
const THEME_JSON_PATH = path.join(THEME_DIR, 'theme.json');
const FUNCTIONS_PHP_PATH = path.join(THEME_DIR, 'functions.php');
const SS_TOKENS_PATH = path.join(REPO_ROOT, 'brand/ss-tokens.css');

// The WordPress template hierarchy, applied to the five pages the brief
// names. This is a judgment call, argued: Home is the static front page
// (front-page.html); "one service page" is an ordinary content page with
// no page-specific override, so it uses the generic page.html fallback;
// Contact is a *specific* page that needs its own template, so it takes
// the more specific page-{slug}.html override; Projects is modelled as a
// custom post type ("project"), so its index and single views follow
// archive-{post_type}.html / single-{post_type}.html.
const REQUIRED_TEMPLATES = [
  'front-page.html', // Home
  'page.html', // the one service page (generic page fallback)
  'archive-project.html', // Projects index
  'single-project.html', // one Project
  'page-contact.html', // Contact (specific override)
];
const REQUIRED_PARTS = ['header.html', 'footer.html'];

const PAGE_BUILDER_NAMES = ['elementor', 'divi', 'wpbakery', 'beaver', 'bricks'];

// A page builder leaves its name behind as a WORD: a class prefix
// "elementor-widget", a comment "Built with Divi", a file "divi-child.php", a
// handle "divi_module". It does not leave the four letters of "divi" inside
// "individual", which is exactly what a bare substring scan reported once the
// OFL licence files for the three fonts this theme ships landed under
// themes/groves/assets/fonts. Those files are the legal notice for shipped
// fonts and they stay; the instrument is what was wrong.
//
// So this is a CORRECTION to the instrument, not a softening of the check,
// and it is control-rodded in BOTH directions below: the scan still catches
// Divi, divi, "Built with Divi", elementor-widget, wpbakery, a name at the
// very first and the very last byte of a file, and a name touching
// punctuation, a hyphen or an underscore; and it no longer flags individual,
// individually, dividing, division, or the real sentence out of the OFL text
// that broke it.
//
// The boundary is "not a letter and not a digit" rather than the regex \b,
// because \b counts an underscore as a word character, and "divi_module" is a
// genuine reference this rod must still catch.
const BUILDER_BOUNDARY = '[^a-z0-9]';

function builderNameRe(name) {
  return new RegExp(`(^|${BUILDER_BOUNDARY})${name}(${BUILDER_BOUNDARY}|$)`, 'i');
}

function builderHits(text) {
  return PAGE_BUILDER_NAMES.filter((name) => builderNameRe(name).test(text));
}

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

function walkFiles(root) {
  const out = [];
  if (!fs.existsSync(root)) return out;
  const stack = [root];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else out.push(full);
    }
  }
  return out;
}

// ===========================================================================
// A1. style.css carries a valid, non-empty WordPress theme header
// ===========================================================================

const REQUIRED_HEADER_KEYS = [
  'Theme Name', 'Version', 'Requires at least', 'Tested up to', 'Requires PHP', 'License', 'Text Domain',
];

function parseThemeHeader(cssText) {
  const commentMatch = /\/\*([\s\S]*?)\*\//.exec(cssText);
  if (!commentMatch) return null;
  const body = commentMatch[1];
  const fields = new Map();
  for (const line of body.split('\n')) {
    const m = /^\s*([A-Za-z][A-Za-z ]*?)\s*:\s*(.*)$/.exec(line);
    if (m) fields.set(m[1].trim(), m[2].trim());
  }
  return fields;
}

test('style.css: opens with a WordPress theme header carrying all 7 required, non-empty keys', () => {
  const cssText = readTextOrNull(STYLE_CSS_PATH);
  assert.ok(cssText !== null, 'themes/groves/style.css does not exist');
  const fields = parseThemeHeader(cssText);
  assert.ok(fields, 'no leading block comment found in style.css to parse as a theme header');
  const missing = [];
  const empty = [];
  for (const key of REQUIRED_HEADER_KEYS) {
    if (!fields.has(key)) missing.push(key);
    else if (fields.get(key).length === 0) empty.push(key);
  }
  assert.deepEqual(missing, [], `theme header missing required keys (checked ${REQUIRED_HEADER_KEYS.length}): ${missing.join(', ')}`);
  assert.deepEqual(empty, [], `theme header keys present but empty: ${empty.join(', ')}`);
});

test('control rod: parseThemeHeader catches a missing key and an empty value, never silently', () => {
  const fixture = [
    '/*',
    'Theme Name: Groves Residential Framing',
    'Version: ',
    'Requires at least: 6.5',
    'Tested up to: 6.8',
    'Requires PHP: 8.1',
    'License: GPL-2.0-or-later',
    '*/',
  ].join('\n');
  const fields = parseThemeHeader(fixture);
  assert.ok(fields, 'sanity: the fixture must actually parse a header comment');
  assert.ok(!fields.has('Text Domain'), 'sanity: fixture must be missing Text Domain');
  assert.equal(fields.get('Version'), '', 'sanity: fixture must carry an empty Version value');
});

// ===========================================================================
// A2. The five block templates and two template parts exist, named from
// the WordPress template hierarchy
// ===========================================================================

test('themes/groves/templates: all 5 required block templates exist', () => {
  const missing = REQUIRED_TEMPLATES.filter((name) => !fs.existsSync(path.join(THEME_DIR, 'templates', name)));
  assert.deepEqual(missing, [], `missing templates (checked ${REQUIRED_TEMPLATES.length}): ${missing.join(', ')}`);
});

test('themes/groves/parts: both required template parts exist', () => {
  const missing = REQUIRED_PARTS.filter((name) => !fs.existsSync(path.join(THEME_DIR, 'parts', name)));
  assert.deepEqual(missing, [], `missing template parts (checked ${REQUIRED_PARTS.length}): ${missing.join(', ')}`);
});

// ===========================================================================
// A3. Block grammar is well formed: balanced comments, valid nesting,
// parseable JSON attribute objects. A template that parsed zero blocks
// must fail, not pass quietly.
// ===========================================================================

const BLOCK_TOKEN_RE = /<!--\s*(\/?)wp:([a-zA-Z0-9\/_-]+)((?:\s+\{[\s\S]*?\})?)\s*(\/?)-->/g;

function parseBlocks(text) {
  const errors = [];
  let count = 0;
  const stack = [];
  BLOCK_TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = BLOCK_TOKEN_RE.exec(text)) !== null) {
    const [, closingSlash, name, jsonRaw, selfClosingSlash] = m;
    if (closingSlash === '/') {
      const top = stack.pop();
      if (top === undefined) errors.push(`stray closer <!-- /wp:${name} --> with no matching opener`);
      else if (top !== name) errors.push(`mismatched closer: expected /wp:${top}, got /wp:${name}`);
      continue;
    }
    count += 1;
    const jsonText = jsonRaw.trim();
    if (jsonText.length > 0) {
      try {
        JSON.parse(jsonText);
      } catch (err) {
        errors.push(`unparsable JSON attributes on wp:${name}: ${err.message}`);
      }
    }
    if (selfClosingSlash !== '/') stack.push(name);
  }
  for (const unclosed of stack) errors.push(`unclosed block: wp:${unclosed} never met a closer`);
  return { count, errors };
}

test('block grammar: every required template file parses with balanced, valid block grammar', () => {
  let totalBlocks = 0;
  const allErrors = [];
  const missing = [];
  for (const name of REQUIRED_TEMPLATES) {
    const p = path.join(THEME_DIR, 'templates', name);
    const text = readTextOrNull(p);
    if (text === null) {
      missing.push(name);
      continue;
    }
    const { count, errors } = parseBlocks(text);
    totalBlocks += count;
    if (count === 0) allErrors.push(`${name}: parsed zero blocks`);
    for (const e of errors) allErrors.push(`${name}: ${e}`);
  }
  assert.deepEqual(missing, [], `templates absent, cannot parse block grammar (checked ${REQUIRED_TEMPLATES.length}): ${missing.join(', ')}`);
  assert.deepEqual(allErrors, [], `block grammar errors across ${REQUIRED_TEMPLATES.length} templates, ${totalBlocks} blocks parsed: ${allErrors.join('; ')}`);
  assert.ok(totalBlocks > 0, `parsed zero blocks total across ${REQUIRED_TEMPLATES.length} templates - vacuous pass forbidden`);
});

test('control rod: parseBlocks catches an unclosed block, a mismatched closer, and malformed JSON', () => {
  const balanced = '<!-- wp:group --><!-- wp:paragraph -->hi<!-- /wp:paragraph --><!-- /wp:group -->';
  const balancedResult = parseBlocks(balanced);
  assert.equal(balancedResult.count, 2, 'sanity: balanced fixture must count 2 blocks');
  assert.deepEqual(balancedResult.errors, [], 'sanity: balanced fixture must report zero errors');

  const selfClosing = '<!-- wp:separator /-->';
  assert.deepEqual(parseBlocks(selfClosing), { count: 1, errors: [] }, 'sanity: self-closing block must count and report clean');

  const unclosed = '<!-- wp:group --><!-- wp:paragraph -->hi<!-- /wp:paragraph -->';
  const unclosedResult = parseBlocks(unclosed);
  assert.ok(unclosedResult.errors.some((e) => e.includes('unclosed block: wp:group')), `expected an unclosed-block error, got: ${unclosedResult.errors.join('; ')}`);

  const mismatched = '<!-- wp:group --><!-- /wp:paragraph -->';
  const mismatchedResult = parseBlocks(mismatched);
  assert.ok(mismatchedResult.errors.some((e) => e.includes('mismatched closer')), `expected a mismatched-closer error, got: ${mismatchedResult.errors.join('; ')}`);

  const badJson = '<!-- wp:group {not json} -->x<!-- /wp:group -->';
  const badJsonResult = parseBlocks(badJson);
  assert.ok(badJsonResult.errors.some((e) => e.includes('unparsable JSON')), `expected an unparsable-JSON error, got: ${badJsonResult.errors.join('; ')}`);

  const empty = parseBlocks('plain text, no blocks at all');
  assert.equal(empty.count, 0, 'sanity: a blockless template must parse to zero, which the real test then fails on');
});

// ===========================================================================
// A4. theme.json is untouched by this rung: still byte-exact re-serialised
// JSON, so a hand edit made while building templates is caught here too
// ===========================================================================

test('theme.json: still byte-exact JSON.stringify(doc, null, tab) + trailing newline, untouched by this rung', () => {
  const raw = readTextOrNull(THEME_JSON_PATH);
  assert.ok(raw !== null, 'themes/groves/theme.json does not exist');
  let doc;
  try {
    doc = JSON.parse(raw);
  } catch (err) {
    assert.fail(`themes/groves/theme.json is not valid JSON: ${err.message}`);
  }
  const reserialised = `${JSON.stringify(doc, null, '\t')}\n`;
  assert.equal(reserialised, raw, 'theme.json bytes drifted from compiler formatting - a hand edit made while building this rung\'s templates would show up exactly here');
});

test('control rod: byte-exact re-serialisation catches a hand-formatted rewrite of theme.json', () => {
  const doc = { z: 1, a: 2 };
  const handEdited = `${JSON.stringify(doc, null, 2)}\n`;
  const reserialised = `${JSON.stringify(doc, null, '\t')}\n`;
  assert.notEqual(reserialised, handEdited, 'sanity: the fixture must actually disagree, or this control rod proves nothing');
});

// ===========================================================================
// A5. functions.php stays thin: a defensible line ceiling, no HTML output,
// no business rules
// ===========================================================================

const FUNCTIONS_PHP_LINE_CEILING = 60;
const HTML_OUTPUT_MARKERS = ['<div', '<section', '<html', '<body', '<img', '<script', '<style'];
const BUSINESS_RULE_MARKERS = ['$wpdb', 'INSERT INTO', 'UPDATE ', 'DELETE FROM', 'wp_mail('];

test(`functions.php: exists, stays under a ${FUNCTIONS_PHP_LINE_CEILING}-line ceiling, contains no HTML output and no business rules`, () => {
  const text = readTextOrNull(FUNCTIONS_PHP_PATH);
  assert.ok(text !== null, 'themes/groves/functions.php does not exist');
  const lines = text.split('\n');
  assert.ok(
    lines.length <= FUNCTIONS_PHP_LINE_CEILING,
    `functions.php is ${lines.length} lines, ceiling is ${FUNCTIONS_PHP_LINE_CEILING}: behaviour belongs in a plugin`,
  );
  const lower = text.toLowerCase();
  const htmlHits = HTML_OUTPUT_MARKERS.filter((m) => lower.includes(m));
  assert.deepEqual(htmlHits, [], `functions.php must not emit HTML directly (checked ${HTML_OUTPUT_MARKERS.length} markers): found ${htmlHits.join(', ')}`);
  const ruleHits = BUSINESS_RULE_MARKERS.filter((m) => text.includes(m));
  assert.deepEqual(ruleHits, [], `functions.php must not carry business rules (checked ${BUSINESS_RULE_MARKERS.length} markers): found ${ruleHits.join(', ')}`);
});

// ===========================================================================
// C14. No page builder, anywhere in the theme
// ===========================================================================

test('no page builder name (Elementor, Divi, WPBakery, Beaver, Bricks) appears anywhere in themes/groves', () => {
  const files = walkFiles(THEME_DIR);
  assert.ok(files.length > 0, 'scanned zero files under themes/groves - vacuous pass forbidden');
  const hits = [];
  let readable = 0;
  for (const f of files) {
    const text = readTextOrNull(f);
    if (text === null) continue;
    readable += 1;
    for (const name of PAGE_BUILDER_NAMES) {
      if (builderNameRe(name).test(text)) hits.push(`${path.relative(REPO_ROOT, f)}: "${name}"`);
    }
  }
  assert.ok(readable > 0, `walked ${files.length} file(s) under themes/groves and could read 0 of them, so this scan examined nothing - vacuous pass forbidden`);
  assert.deepEqual(hits, [], `page builder reference(s) found (scanned ${readable} of ${files.length} files, ${PAGE_BUILDER_NAMES.length} names, each matched as a whole word): ${hits.join('; ')}`);
});

test('control rod: the page-builder scan catches "Elementor" mentioned in a fixture file', () => {
  const text = 'This theme was compatibility-tested against Elementor.';
  const hits = builderHits(text);
  assert.deepEqual(hits, ['elementor'], 'sanity: the fixture must actually be caught, or this control rod proves nothing');
});

// The both-direction rod for the word-boundary correction. Said plainly, so
// nobody reads it as a check being softened: matching on word boundaries
// REMOVES a false positive and REMOVES NOTHING ELSE. Every real reference
// shape below is still caught, and each innocent word below is prose that a
// substring scan flagged and a word scan does not.
test('control rod: the page-builder scan matches whole words, so it still catches every real reference shape and no longer flags prose that merely contains the letters', () => {
  const mustCatch = [
    ['a bare name', 'Divi', ['divi']],
    ['a lower case bare name', 'divi', ['divi']],
    ['a name inside a sentence', 'Built with Divi', ['divi']],
    ['a class prefix behind a hyphen', 'class="elementor-widget elementor-widget-heading"', ['elementor']],
    ['a name behind an underscore', 'add_action("divi_module_loaded", "x");', ['divi']],
    ['a name at the very first byte of a file', 'wpbakery page builder shortcodes follow', ['wpbakery']],
    ['a name at the very last byte of a file', 'this template was exported from Bricks', ['bricks']],
    ['a name against punctuation', 'Compatible with: Beaver, and nothing else.', ['beaver']],
    ['a name on its own line', '\nDivi\n', ['divi']],
    ['a name inside a file path', 'wp-content/themes/divi-child/style.css', ['divi']],
  ];
  for (const [why, text, expected] of mustCatch) {
    assert.deepEqual(builderHits(text), expected, `${why}: "${text}" is a genuine page builder reference and must still be caught (checked ${PAGE_BUILDER_NAMES.length} names)`);
  }

  const mustNotCatch = [
    ['the word that broke the substring scan', 'Neither the Font Software nor any of its individual components,'],
    ['the plural', 'individuals working on the crew'],
    ['the adverb', 'each board was individually cut'],
    ['a different word sharing the letters', 'dividing the span into four bays'],
    ['another one', 'division of labour on the framing crew'],
    ['the letters glued to a longer word', 'subdivision plans for the parcel'],
    ['a longer word ending in the letters', 'the beavers built a dam'],
  ];
  for (const [why, text] of mustNotCatch) {
    assert.deepEqual(builderHits(text), [], `${why}: "${text}" names no page builder and must not be flagged (checked ${PAGE_BUILDER_NAMES.length} names)`);
  }

  assert.equal(mustCatch.length + mustNotCatch.length, 17, `this control rod must drive both directions over a stated denominator: ${mustCatch.length} reference shape(s) that must be caught and ${mustNotCatch.length} innocent phrase(s) that must not`);
});

// And the world, not only fixtures: the three OFL licence files really are in
// the theme, they really do carry the word that broke the substring scan, and
// the corrected scan really does leave them alone. A licence notice for a font
// we ship is not a page builder.
test('the OFL font licence files ship under themes/groves/assets/fonts, carry the word "individual", and the page-builder scan leaves all of them alone', () => {
  const fontsDir = path.join(THEME_DIR, 'assets/fonts');
  const licences = walkFiles(fontsDir).filter((f) => path.basename(f).startsWith('OFL-'));
  assert.ok(licences.length > 0, `walked ${walkFiles(fontsDir).length} file(s) under themes/groves/assets/fonts and found 0 OFL licence file(s); shipping font bytes with no licence beside them is its own defect, and a check over zero files proves nothing`);
  const withoutWord = [];
  const flagged = [];
  for (const f of licences) {
    const text = readTextOrNull(f);
    const rel = path.relative(REPO_ROOT, f);
    if (text === null || !/individual/i.test(text)) {
      withoutWord.push(rel);
      continue;
    }
    const hits = builderHits(text);
    if (hits.length > 0) flagged.push(`${rel}: ${hits.join(', ')}`);
  }
  assert.deepEqual(withoutWord, [], `read ${licences.length} OFL licence file(s) and ${withoutWord.length} of them do not carry the word "individual", so those files cannot demonstrate the false positive this correction removes: ${withoutWord.join(', ')}`);
  assert.deepEqual(flagged, [], `scanned ${licences.length} OFL licence file(s) against ${PAGE_BUILDER_NAMES.length} page builder name(s); ${licences.length - flagged.length} of ${licences.length} are clean; still flagged: ${flagged.join('; ')}`);
});

// ===========================================================================
// LOOK PASS. THEME LAW 1, SPLIT INTO ITS THREE REAL CLAUSES.
//
// THE LAW: themes/groves/style.css writes NO literal hex, NO literal
// font-family and NO literal px. Every value resolves through
// var(--wp--preset--*) or var(--wp--custom--*), and a new literal lives in
// theme.json, which is the one file a re-skin rewrites.
//
// WHY THIS IS THREE ASSERTIONS AND NOT ONE. The conductor MEASURED the
// tree before this rod was authored, and the three clauses are in three
// different states:
//
//   zero literal hex                 -> 0 violations today   -> already true
//   zero literal font-family         -> 0 violations today   -> already true
//   zero literal px outside comments -> 1 violation today    -> NOT true yet
//                                       (`@media (max-width: 781px)`)
//
// Written as one assertion it fails on the red run and reads as "the look
// pass broke a lower rung", which is a lie about which clause moved. Split,
// the two that hold are visibly held and the one that must move is visibly
// the rod. A px literal inside a COMMENT is not a value the browser ever
// reads, so comments are blanked before the scan and the blanking is counted
// in the denominator rather than taken quietly.
//
// AND WHY EVERY SCANNER BELOW IS CONTROL-RODDED IN BOTH DIRECTIONS. The
// conductor's own first draft of this grep was VACUOUS: it looked for a
// literal not preceded by `var(`, wrote the gap as `\s*`, and since `\s*`
// matches the empty string the negated class caught the space in front of
// every declaration and flagged the whole file. A scan that flags everything
// and a scan that flags nothing are the same defect wearing different
// clothes, and neither can be told from a healthy one by reading its output.
// So each scanner below is driven over fixtures that MUST be caught and
// fixtures that MUST NOT be, over a stated denominator.
// ===========================================================================

// Blanks every /* ... */ comment, preserving byte count and newlines so the
// line numbers a failure prints still point at the real line in the file.
function blankCssComments(cssText) {
  let blanked = 0;
  const out = cssText.replace(/\/\*[\s\S]*?\*\//g, (m) => {
    blanked += m.length;
    return m.replace(/[^\n]/g, ' ');
  });
  return { text: out, blankedBytes: blanked };
}

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

// A colour written as a literal: a hex, or an rgb/hsl function call. Scanned
// over comment-blanked text, so a hex quoted in a note is not a value.
const CSS_LITERAL_COLOUR_RE = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\s*\(/g;

// A pixel measure written as a literal: a number glued to px, scanned over
// comment-blanked text.
//
// The naive form of this pattern is where the vacuity lives. A negated class
// in front (`[^-]`) throws away `-1px`, which is a real measure and must be
// caught. No boundary at all reads the `2px` inside a custom property NAME
// such as `--hatch-2px-step` as a measure, which is a false red. So the match
// is plain and the REJECTION is explicit: a hit is discarded only when the
// identifier run it sits in begins `--` or already carries a letter, which is
// the definition of an identifier rather than a value.
const CSS_LITERAL_PIXEL_RE = /\d+(?:\.\d+)?px\b/g;

function sitsInsideIdentifier(text, index) {
  let i = index;
  while (i > 0 && /[A-Za-z0-9_-]/.test(text[i - 1])) i -= 1;
  const runBefore = text.slice(i, index);
  return /^--/.test(runBefore) || /[A-Za-z_]/.test(runBefore);
}

// A font-family DECLARATION, captured as key and value so the value can be
// judged on whether it resolves. Looking for family NAMES instead would need
// a list of every typeface in the world, and a list of forbidden shapes is
// always incomplete; the positive rule is that the value must be nothing but
// var() references, commas and whitespace, or one of the CSS-wide keywords.
const CSS_FONT_FAMILY_DECL_RE = /font-family\s*:\s*([^;{}]*)/gi;
const CSS_WIDE_KEYWORDS = new Set(['inherit', 'initial', 'unset', 'revert', 'revert-layer']);

function fontFamilyValueResolves(value) {
  const withoutVars = value.replace(/var\(\s*--[a-zA-Z0-9-]+\s*\)/g, '');
  const remainder = withoutVars.replace(/[\s,]/g, '');
  if (remainder === '') return true;
  return CSS_WIDE_KEYWORDS.has(remainder.toLowerCase());
}

// Each scanner returns { hits, scanned }, where `scanned` is the denominator
// it examined and `hits` names line and text. Nothing here selects what it
// examines by the property it is guarding: the colour scan reads the whole
// stylesheet, the pixel scan reads the whole stylesheet, and the family scan
// reads every font-family declaration in it, violating or not.

function scanLiteralColours(cssText) {
  const { text, blankedBytes } = blankCssComments(cssText);
  const hits = [];
  CSS_LITERAL_COLOUR_RE.lastIndex = 0;
  let m;
  while ((m = CSS_LITERAL_COLOUR_RE.exec(text)) !== null) {
    hits.push(`line ${lineOf(text, m.index)}: ${m[0]}`);
  }
  return { hits, scanned: { lines: text.split('\n').length, bytes: cssText.length, blankedCommentBytes: blankedBytes } };
}

function scanLiteralPixels(cssText) {
  const { text, blankedBytes } = blankCssComments(cssText);
  const hits = [];
  CSS_LITERAL_PIXEL_RE.lastIndex = 0;
  let m;
  while ((m = CSS_LITERAL_PIXEL_RE.exec(text)) !== null) {
    if (sitsInsideIdentifier(text, m.index)) continue;
    hits.push(`line ${lineOf(text, m.index)}: ${m[0]}`);
  }
  return { hits, scanned: { lines: text.split('\n').length, bytes: cssText.length, blankedCommentBytes: blankedBytes } };
}

function scanLiteralFontFamilies(cssText) {
  const { text, blankedBytes } = blankCssComments(cssText);
  const hits = [];
  let declarations = 0;
  CSS_FONT_FAMILY_DECL_RE.lastIndex = 0;
  let m;
  while ((m = CSS_FONT_FAMILY_DECL_RE.exec(text)) !== null) {
    declarations += 1;
    const value = m[1].trim();
    if (!fontFamilyValueResolves(value)) hits.push(`line ${lineOf(text, m.index)}: font-family: ${value}`);
  }
  return { hits, scanned: { declarations, lines: text.split('\n').length, bytes: cssText.length, blankedCommentBytes: blankedBytes } };
}

function styleCssOrFail() {
  const cssText = readTextOrNull(STYLE_CSS_PATH);
  assert.ok(
    cssText !== null,
    'CONTRACT: themes/groves/style.css exists and is readable, because theme law 1 is a statement about what it writes. WORLD: it could not be read at all. FAILURE: a scan of a file that was never opened examined nothing, and nothing is not a pass.',
  );
  assert.ok(
    cssText.length > 0,
    'CONTRACT: themes/groves/style.css carries the theme stylesheet. WORLD: it is 0 bytes. FAILURE: every literal scan over an empty file is vacuously clean, so an emptied stylesheet must fail rather than read green.',
  );
  return cssText;
}

test('theme law 1 (colour): style.css writes zero literal hex or rgb/hsl colour outside a comment, every colour resolving through a preset', () => {
  const cssText = styleCssOrFail();
  const { hits, scanned } = scanLiteralColours(cssText);
  assert.deepEqual(
    hits,
    [],
    `CONTRACT: style.css writes no literal colour at all. Every colour resolves through var(--wp--preset--color--*) or var(--wp--custom--*), because a hex in the stylesheet is exactly the value a one-hex re-skin cannot reach: it keeps rendering perfectly and it never changes. WORLD: scanned ${scanned.lines} line(s) / ${scanned.bytes} byte(s) of themes/groves/style.css with ${scanned.blankedCommentBytes} byte(s) of comment blanked out first, so a colour quoted in a note is not counted as a value. FAILURE: ${hits.length} literal colour(s): ${hits.join('; ')}.`,
  );
});

test('theme law 1 (typeface): style.css writes zero literal font-family outside a comment, every family resolving through a preset', () => {
  const cssText = styleCssOrFail();
  const { hits, scanned } = scanLiteralFontFamilies(cssText);
  assert.ok(
    scanned.declarations > 0,
    `CONTRACT: style.css sets type through font-family declarations that resolve through presets. WORLD: scanned ${scanned.lines} line(s) / ${scanned.bytes} byte(s) and found ${scanned.declarations} font-family declaration(s). FAILURE: a family scan with no declaration in it is vacuously clean, so a stylesheet that stopped setting type at all must not read as one that sets it correctly.`,
  );
  assert.deepEqual(
    hits,
    [],
    `CONTRACT: every font-family value in style.css is nothing but var() references, so a change of typeface is one edit in theme.json. A literal stack survives that edit untouched and the page keeps rendering in the old face. WORLD: examined ${scanned.declarations} font-family declaration(s) across ${scanned.lines} line(s), with ${scanned.blankedCommentBytes} byte(s) of comment blanked out first. FAILURE: ${hits.length} of ${scanned.declarations} declare a family that resolves through nothing: ${hits.join('; ')}.`,
  );
});

test('theme law 1 (measure): style.css writes zero literal pixel measure outside a comment, every length resolving through a preset or a custom token', () => {
  const cssText = styleCssOrFail();
  const { hits, scanned } = scanLiteralPixels(cssText);
  assert.deepEqual(
    hits,
    [],
    `CONTRACT: style.css writes no literal pixel measure. Every length, INCLUDING the breakpoint a media query switches at, resolves through var(--wp--preset--spacing--*) or var(--wp--custom--*), so the scale is declared in one file and the stylesheet only ever refers to it. A bare px is a decision taken in a place no re-skin reads. WORLD: scanned ${scanned.lines} line(s) / ${scanned.bytes} byte(s) of themes/groves/style.css with ${scanned.blankedCommentBytes} byte(s) of comment blanked out first, so a measure quoted in a note is deliberately NOT counted. FAILURE: ${hits.length} literal pixel measure(s) outside comments: ${hits.join('; ')}.`,
  );
});

test('control rod: each of the three style.css literal scans catches its own defect shape, leaves the other two shapes and a comment alone, and reports a denominator over a stated set of fixtures', () => {
  const mustCatchColour = [
    ['a six digit hex', 'a { color: #7e2026; }'],
    ['a three digit hex', 'a { color: #f00; }'],
    ['an eight digit hex with alpha', 'a { color: #7e2026cc; }'],
    ['an rgb function', 'a { color: rgb(126, 32, 38); }'],
    ['an rgba function with spacing before the paren', 'a { color: rgba (126, 32, 38, 0.5); }'],
    ['an hsl function', 'a { color: hsl(357 60% 31%); }'],
  ];
  for (const [why, css] of mustCatchColour) {
    const { hits } = scanLiteralColours(css);
    assert.ok(hits.length > 0, `${why}: "${css}" writes a literal colour and MUST be caught, or the colour scan is decorative`);
  }
  const mustNotCatchColour = [
    ['a colour resolving through a preset', 'a { color: var(--wp--preset--color--accent); }'],
    ['a colour resolving through a custom token', 'a { color: var(--wp--custom--plate--tint); }'],
    ['a hex quoted inside a comment', '/* the accent used to be #7e2026 before the compile */\na { color: var(--wp--preset--color--accent); }'],
    ['a media query, which carries no colour at all', '@media (max-width: 781px) { a { color: var(--wp--preset--color--ink); } }'],
    ['a font stack, which is a different defect', 'a { font-family: "Oswald", sans-serif; }'],
  ];
  for (const [why, css] of mustNotCatchColour) {
    const { hits } = scanLiteralColours(css);
    assert.deepEqual(hits, [], `${why}: "${css}" writes no literal colour and must not be flagged; got ${hits.join('; ')}`);
  }

  const mustCatchFamily = [
    ['a quoted face with a generic fallback', 'h1 { font-family: "Oswald", sans-serif; }'],
    ['a bare generic on its own', 'p { font-family: sans-serif; }'],
    ['a preset with one literal fallback glued on the end', 'p { font-family: var(--wp--preset--font-family--body), Helvetica; }'],
    ['a single quoted face', 'p { font-family: \'IBM Plex Mono\'; }'],
  ];
  for (const [why, css] of mustCatchFamily) {
    const { hits, scanned } = scanLiteralFontFamilies(css);
    assert.ok(hits.length > 0, `${why}: "${css}" writes a literal family and MUST be caught over ${scanned.declarations} declaration(s), or the typeface clause is decorative`);
  }
  const mustNotCatchFamily = [
    ['a family resolving through a preset', 'p { font-family: var(--wp--preset--font-family--body); }'],
    ['two presets, comma separated', 'p { font-family: var(--wp--preset--font-family--display), var(--wp--preset--font-family--body); }'],
    ['a CSS-wide keyword, which names no face', 'p { font-family: inherit; }'],
    ['a stack quoted inside a comment', '/* font-family: "Oswald", sans-serif was the pre-compile stack */\np { font-family: var(--wp--preset--font-family--display); }'],
  ];
  for (const [why, css] of mustNotCatchFamily) {
    const { hits } = scanLiteralFontFamilies(css);
    assert.deepEqual(hits, [], `${why}: "${css}" declares no literal family and must not be flagged; got ${hits.join('; ')}`);
  }

  const mustCatchPixel = [
    ['the breakpoint this rung has to move', '@media (max-width: 781px) { a { display: none; } }'],
    ['a border width', 'a { border-width: 2px; }'],
    ['a fractional measure', 'a { border-width: 1.5px; }'],
    ['a measure inside a calc', 'a { width: calc(100% - 24px); }'],
    ['a NEGATIVE measure, which a naive boundary in front silently throws away', 'a { margin-top: -1px; }'],
  ];
  for (const [why, css] of mustCatchPixel) {
    const { hits } = scanLiteralPixels(css);
    assert.ok(hits.length > 0, `${why}: "${css}" writes a literal pixel measure and MUST be caught, or the measure clause is decorative`);
  }
  const mustNotCatchPixel = [
    ['a breakpoint resolving through a custom token', '@media (max-width: var(--wp--custom--breakpoint--fold)) { a { display: none; } }'],
    ['a length resolving through a preset', 'a { padding: var(--wp--preset--spacing--30); }'],
    ['a rem, which is a different unit and outside this clause', 'a { height: 15rem; }'],
    ['a measure quoted inside a comment, which no browser reads', '/* was 496px before the plate landed */\na { height: var(--wp--custom--plate--ratio-card); }'],
    ['an identifier that merely contains the letters', 'a { width: var(--wp--custom--stroke--base); }'],
    ['a custom property NAME carrying a measure in its own spelling', 'a { width: var(--wp--custom--plate--hatch-2px-step); }'],
  ];
  for (const [why, css] of mustNotCatchPixel) {
    const { hits } = scanLiteralPixels(css);
    assert.deepEqual(hits, [], `${why}: "${css}" writes no literal pixel measure and must not be flagged; got ${hits.join('; ')}`);
  }

  // The exact vacuity that bit the conductor: a scan that flags every line
  // prints as a confident red and is worthless. A clean sheet must come back
  // with an EMPTY hit list from all three scanners at once.
  const cleanSheet = [
    '/* Theme Name: fixture */',
    '.plate { background-color: var(--wp--preset--color--surface); }',
    '.plate h1 { font-family: var(--wp--preset--font-family--display); }',
    '.plate p { padding: var(--wp--preset--spacing--30); font-family: var(--wp--preset--font-family--body); }',
    '@media (max-width: var(--wp--custom--breakpoint--fold)) { .plate { display: block; } }',
  ].join('\n');
  assert.deepEqual(scanLiteralColours(cleanSheet).hits, [], 'a stylesheet resolving every colour through a preset must come back clean, or the colour scan can only ever print red');
  assert.deepEqual(scanLiteralFontFamilies(cleanSheet).hits, [], 'a stylesheet resolving every family through a preset must come back clean, or the typeface scan can only ever print red');
  assert.deepEqual(scanLiteralPixels(cleanSheet).hits, [], 'a stylesheet resolving every length through a preset must come back clean, or the measure scan can only ever print red');
  assert.equal(scanLiteralFontFamilies(cleanSheet).scanned.declarations, 2, 'sanity: the clean fixture must actually present font-family declarations to scan, or its clean result proves nothing');

  // The line number a failure prints must point at the real line.
  const twoLines = '.a { color: var(--wp--preset--color--ink); }\n.b { border-width: 3px; }';
  assert.deepEqual(scanLiteralPixels(twoLines).hits, ['line 2: 3px'], 'a failure must name the line the literal is really on, or an implementer has to search the file by hand');

  // And the comment blanking must preserve line numbers rather than shift them.
  const afterComment = '/* a long\n   multi line note\n   about nothing */\n.b { border-width: 4px; }';
  assert.deepEqual(scanLiteralPixels(afterComment).hits, ['line 4: 4px'], 'blanking a multi line comment must not shift the line numbers of everything after it');

  const denominator = mustCatchColour.length + mustNotCatchColour.length + mustCatchFamily.length + mustNotCatchFamily.length + mustCatchPixel.length + mustNotCatchPixel.length;
  assert.equal(denominator, 30, `this control rod must drive all three scanners in BOTH directions over a stated denominator: ${mustCatchColour.length}+${mustCatchFamily.length}+${mustCatchPixel.length} defect shapes that must be caught and ${mustNotCatchColour.length}+${mustNotCatchFamily.length}+${mustNotCatchPixel.length} sound shapes that must not, ${denominator} in total`);
});

// ===========================================================================
// C16. --ss-accent-ink on --ss-accent passes AA. Button text on button
// background; rung 1's rod does not measure this pair. Computed here from
// the committed brand tokens, never read off a comment.
// ===========================================================================

const HEX_RE = /^#[0-9a-fA-F]{3,8}$/;

function findRuleDeclarations(cssText, wantedSelectors) {
  const clean = cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(clean)) !== null) {
    const list = m[1].trim().split(',').map((s) => s.trim()).filter(Boolean);
    if (wantedSelectors.every((s) => list.includes(s))) {
      const decls = new Map();
      const dre = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
      let dm;
      while ((dm = dre.exec(m[2])) !== null) decls.set(dm[1], dm[2].trim());
      return decls;
    }
  }
  return null;
}

function expandHex(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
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

test('contrast: --ss-accent-ink on --ss-accent passes AA (>= 4.5:1), computed from committed tokens', () => {
  const ssText = readTextOrNull(SS_TOKENS_PATH);
  assert.ok(ssText !== null, 'brand/ss-tokens.css does not exist');
  const rootA = findRuleDeclarations(ssText, [':root']);
  assert.ok(rootA, ':root rule not found in ss-tokens.css');
  const accent = rootA.get('--ss-accent');
  const accentInk = rootA.get('--ss-accent-ink');
  assert.ok(accent && HEX_RE.test(accent), `--ss-accent must be a literal hex, got ${accent}`);
  assert.ok(accentInk && HEX_RE.test(accentInk), `--ss-accent-ink must be a literal hex, got ${accentInk}`);
  const ratio = contrastRatio(accentInk, accent);
  assert.ok(ratio >= 4.5, `computed contrast accent-ink(${accentInk})/accent(${accent}) = ${ratio.toFixed(2)}:1, needs >= 4.5:1 (this is button text on button background)`);
});

test('control rod: contrastRatio agrees with a known WCAG pair (black/white = 21:1)', () => {
  const ratio = contrastRatio('#000000', '#ffffff');
  assert.ok(Math.abs(ratio - 21) < 0.01, `black/white should compute to 21:1, got ${ratio.toFixed(3)}`);
});
