// Rod (RED) for the theme.json half of the PAGES AND BLOCKS rung: the four
// mapped pages, the 404 and the search results page introduce core blocks this
// theme has never styled, because no template had ever used one. A block the
// theme does not style renders at USER AGENT DEFAULTS, and this site's ground
// is near black, so an unstyled search field is a white box with black text
// dropped onto a dark page and an unstyled list is dark text on a dark ground.
//
// This file grades a DECLARATION and says so out loud. It reads
// themes/groves/theme.json as JSON and judges what that file declares. It
// cannot prove that any block renders, and it makes no claim to. The rod that
// grades what a reader actually sees is tests-live/pages-and-blocks.test.mjs,
// which measures painted colours in a real browser. Both are needed: the live
// rod cannot see a token quietly introduced into a preset it never reads, and
// this one cannot see a page.
//
// WHAT THIS FILE IS REALLY GUARDING, and why it is worth a whole rod.
//
// ONE: THE LAW RATCHET. themes/groves/theme.json is COMPILED from the brand
// source in brand/ss-tokens.css and brand/colors_and_type.css by the sibling
// repo's compiler, and the entire "one hex re skin" promise rests on the
// preset vocabulary being exactly what that compiler emitted. A styling
// fragment that quietly adds one colour, one type size or one spacing step is
// invisible to every visual test ever written: the page looks right, and the
// theme has silently grown a token that no brand source declares and no re
// skin will ever update. So the full preset vocabulary is compared here in
// BOTH directions, value by value, with a denominator.
//
// TWO: GROWTH, NOT REPLACEMENT. styles.blocks must keep every key it carries
// today, with the values it carries today, and gain more. A fragment merged by
// overwriting the object rather than merging into it passes a naive "the new
// block is styled" check while silently deleting five blocks that were styled
// two rungs ago, and nothing on the pages this rung builds would show it.
//
// THREE: NO LITERAL UNDER A NEW ENTRY. Every value under a newly added
// styles.blocks entry must resolve through a preset or a custom property. A
// literal hex, a literal font stack or a literal pixel measure under a block
// style is exactly the thing that keeps working perfectly and breaks the re
// skin, and nothing about the rendered page can distinguish the two. It is
// otherwise untestable, so it is pinned here.
//
// No dependencies. node:test, node:assert/strict, node:fs, node:path and
// node:url only, in keeping with every other file in tests/.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const THEME_JSON_PATH = path.join(REPO_ROOT, 'themes/groves/theme.json');

// ===========================================================================
// The world this rod was authored against, held as CONSTANTS on purpose.
//
// Every value below was read out of themes/groves/theme.json at authoring
// time. They are pinned here rather than re read from the same file at
// comparison time because a check that reads its expectation from the source
// the implementer edits accepts any rewrite at all: it would compare the
// palette to itself and print a confident green over a fragment that
// introduced three new colours.
// ===========================================================================

// The five blocks the theme styles today. The fragment must keep all five.
const EXISTING_BLOCK_KEYS = [
  'candypress/sweet-hours',
  'core/code',
  'core/pullquote',
  'core/quote',
  'core/separator',
];

// settings.color.palette, slug by slug, hex by hex.
const EXPECTED_PALETTE = [
  { slug: 'bg', color: '#131110' },
  { slug: 'surface', color: '#1b1817' },
  { slug: 'surface-2', color: '#252120' },
  { slug: 'ink', color: '#f4efe6' },
  { slug: 'ink-soft', color: '#c7bfb2' },
  { slug: 'accent', color: '#7e2026' },
  { slug: 'accent-ink', color: '#f4efe6' },
  { slug: 'accent-2', color: '#a92e33' },
  { slug: 'accent-3', color: '#6c8eb4' },
  { slug: 'positive', color: '#94a87b' },
  { slug: 'warning', color: '#c79a5e' },
  { slug: 'danger', color: '#c6512c' },
  { slug: 'border', color: '#3a3430' },
];

// settings.typography.fontSizes, slug by slug, size by size.
const EXPECTED_FONT_SIZES = [
  { slug: 'small', size: '0.875rem' },
  { slug: 'medium', size: '1.0625rem' },
  { slug: 'large', size: '1.75rem' },
  { slug: 'x-large', size: '2.5rem' },
  { slug: 'xx-large', size: '3.5rem' },
];

// settings.typography.fontFamilies, slug by slug, stack by stack.
const EXPECTED_FONT_FAMILIES = [
  { slug: 'display', fontFamily: '"Oswald", "Archivo Narrow", "Helvetica Neue Condensed", Impact, sans-serif' },
  { slug: 'body', fontFamily: '"Source Sans 3", "Source Sans Pro", -apple-system, "Segoe UI", Helvetica, Arial, sans-serif' },
  { slug: 'mono', fontFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' },
];

// settings.spacing.spacingSizes, slug by slug, size by size.
const EXPECTED_SPACING_SIZES = [
  { slug: '10', size: '0.5rem' },
  { slug: '20', size: '1rem' },
  { slug: '30', size: '1.5rem' },
  { slug: '40', size: '2rem' },
  { slug: '50', size: '3rem' },
  { slug: '60', size: '4rem' },
  { slug: '70', size: '6rem' },
  { slug: '80', size: '8rem' },
];

// A fixture error here is a rod error, and it is louder than any red below.
assert.equal(EXISTING_BLOCK_KEYS.length, 5, 'fixture error: the theme styles exactly five blocks today');
assert.equal(EXPECTED_PALETTE.length, 13, 'fixture error: the compiled palette carries exactly thirteen colour roles');
assert.equal(EXPECTED_FONT_SIZES.length, 5, 'fixture error: the compiled type scale carries exactly five tiers');
assert.equal(EXPECTED_FONT_FAMILIES.length, 3, 'fixture error: the compiled theme carries exactly three families');
assert.equal(EXPECTED_SPACING_SIZES.length, 8, 'fixture error: the compiled spacing scale carries exactly eight steps');

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

// The production theme.json, read once per call so a test never grades a
// parse this file did somewhere else. A file that will not read and a file
// that will not parse are DIFFERENT failures and are reported differently:
// "the theme has no theme.json" and "the theme has a broken theme.json" send
// an implementer to two different places.
function loadThemeJson() {
  const text = readTextOrNull(THEME_JSON_PATH);
  if (text === null) return { text: null, json: null, why: `${THEME_JSON_PATH} could not be read at all` };
  let json = null;
  let why = '';
  try {
    json = JSON.parse(text);
  } catch (err) {
    why = `${THEME_JSON_PATH} is ${text.length} byte(s) and is not valid JSON: ${err.message}`;
  }
  return { text, json, why };
}

function themeJsonOrFail() {
  const loaded = loadThemeJson();
  assert.ok(
    loaded.json !== null,
    `CONTRACT: themes/groves/theme.json exists and parses, because every contract in this file is a statement about what it declares. WORLD: ${loaded.why}. FAILURE: a rod that cannot read the artifact it grades reports nothing about it, and nothing is not a pass.`,
  );
  return loaded.json;
}

// ===========================================================================
// The seal. Every judgement below is published through it. A verdict whose own
// diagnostic carries the text "undefined" or "NaN" is a receipt proving the
// quantity it compared against was not a value at all, so the verdict beside
// it means nothing in either direction and is refused rather than printed.
// ===========================================================================

const POISONED_MESSAGE = /undefined|NaN/;

function sealed(name, judge) {
  return (...args) => {
    const verdict = judge(...args);
    if (verdict === null || typeof verdict !== 'object' || typeof verdict.ok !== 'boolean' || typeof verdict.message !== 'string') {
      throw new Error(`${name} returned something that is not a verdict, so there is no ok and no diagnostic to report: ${JSON.stringify(verdict)}`);
    }
    const hit = POISONED_MESSAGE.exec(verdict.message);
    if (hit !== null) {
      throw new Error(`diagnostic hygiene FAILED in ${name}: its message carries the text "${hit[0]}", which means a quantity this judgement compared against was not a value. The verdict it reported (ok=${verdict.ok}) is worthless in both directions and is refused rather than printed. The message was: ${verdict.message}`);
    }
    return verdict;
  };
}

// ===========================================================================
// Judgement one: the preset vocabulary is UNCHANGED, compared both directions.
//
// Both directions matters and is the whole point. A one direction check asking
// "is every colour I expect still there" is green over a palette that grew a
// fourteenth colour, and a fragment that adds one colour is precisely the
// defect this rod exists to stop. So a slug present in the file and absent
// from the vocabulary this rod pins is as loud as a slug that vanished.
// ===========================================================================

function judgePresetSetRaw(label, actualList, expectedList, valueKey) {
  const actual = Array.isArray(actualList) ? actualList : null;
  if (actual === null) {
    return { ok: false, message: `CONTRACT: theme.json declares ${label} as a list this rod can compare. WORLD: it is ${actualList === null || actualList === undefined ? 'absent altogether' : `a ${typeof actualList} rather than a list`}. FAILURE: a preset vocabulary that cannot be read cannot be proven unchanged, and an unread vocabulary is not an unchanged one.` };
  }
  const entries = actual.map((e, i) => ({
    slug: e && typeof e.slug === 'string' ? e.slug : `(entry ${i} declares no slug)`,
    value: e && typeof e[valueKey] === 'string' ? e[valueKey] : `(entry ${i} declares no ${valueKey})`,
  }));
  const seen = new Map(entries.map((e) => [e.slug, e.value]));
  const want = new Map(expectedList.map((e) => [e.slug, e[valueKey]]));

  const missing = [...want.keys()].filter((s) => !seen.has(s));
  const added = [...seen.keys()].filter((s) => !want.has(s));
  const changed = [...want.entries()]
    .filter(([s, v]) => seen.has(s) && seen.get(s) !== v)
    .map(([s, v]) => `${s} declares ${JSON.stringify(seen.get(s))} where the compiled brand declares ${JSON.stringify(v)}`);
  const duplicated = entries
    .map((e) => e.slug)
    .filter((s, i, all) => all.indexOf(s) !== i);

  const denominator = `compared ${entries.length} declared ${label} entr(ies) against the ${expectedList.length} the compiled brand carries, in both directions`;
  const failures = [];
  if (missing.length > 0) failures.push(`${missing.length} of ${expectedList.length} expected slug(s) are gone: ${missing.join(', ')}`);
  if (added.length > 0) failures.push(`${added.length} slug(s) exist that the compiled brand never declared: ${added.join(', ')}`);
  if (changed.length > 0) failures.push(`${changed.length} slug(s) changed value: ${changed.join('; ')}`);
  if (duplicated.length > 0) failures.push(`${duplicated.length} slug(s) are declared more than once: ${[...new Set(duplicated)].join(', ')}`);

  if (entries.length === 0) {
    return { ok: false, message: `CONTRACT: ${label} is a non empty vocabulary. WORLD: ${denominator} and the file declares none at all. FAILURE: a comparison against an empty vocabulary is vacuously true, and this rung must not be able to empty the brand and pass.` };
  }
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: this rung adds styling for blocks the theme never styled and changes the preset vocabulary NOT AT ALL: ${label} keeps every slug and every value the compiled brand emitted, and gains none. A fragment that quietly introduces one token is invisible to every visual test, because the page looks right and the re skin is silently broken. WORLD: ${denominator}. FAILURE: ${failures.join('; ')}.` };
  }
  return { ok: true, message: `${denominator}: every slug and every value is identical, none missing, none added, none changed` };
}
const judgePresetSet = sealed('judgePresetSet', judgePresetSetRaw);

// ===========================================================================
// Judgement two: styles.blocks GROWS and keeps what it carries.
// ===========================================================================

function judgeBlockRatchetRaw(blocks, baseline) {
  if (blocks === null || typeof blocks !== 'object' || Array.isArray(blocks)) {
    return { ok: false, message: `CONTRACT: theme.json declares styles.blocks as an object of block styles. WORLD: it is ${blocks === null || blocks === undefined ? 'absent altogether' : `a ${Array.isArray(blocks) ? 'list' : typeof blocks}`}. FAILURE: without styles.blocks every core block on the new pages renders at user agent defaults on a near black ground, which is the leak this rung exists to close.` };
  }
  const keys = Object.keys(blocks);
  const kept = baseline.filter((k) => Object.prototype.hasOwnProperty.call(blocks, k));
  const dropped = baseline.filter((k) => !Object.prototype.hasOwnProperty.call(blocks, k));
  const fresh = keys.filter((k) => !baseline.includes(k));
  const emptied = keys.filter((k) => {
    const v = blocks[k];
    return v === null || typeof v !== 'object' || Array.isArray(v) || Object.keys(v).length === 0;
  });

  const denominator = `examined ${keys.length} styles.blocks key(s): ${kept.length} of the ${baseline.length} this theme already styled are kept, ${dropped.length} dropped, ${fresh.length} newly styled (${fresh.length === 0 ? 'none' : fresh.join(', ')})`;
  const failures = [];
  if (dropped.length > 0) failures.push(`${dropped.length} block(s) the theme already styled are no longer styled at all: ${dropped.join(', ')}, which is what merging a fragment by overwriting styles.blocks rather than merging into it does, silently`);
  if (fresh.length === 0) failures.push(`styles.blocks gained nothing, so every core block the new templates introduce still renders at user agent defaults: dark text on a near black ground, present in the DOM and invisible to a reader`);
  if (emptied.length > 0) failures.push(`${emptied.length} key(s) declare no style at all: ${emptied.join(', ')}`);

  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: styles.blocks GROWS. It keeps all ${baseline.length} keys the theme carries today (${baseline.join(', ')}) and gains styling for the core blocks the new pages render. WORLD: ${denominator}. FAILURE: ${failures.join('; ')}.` };
  }
  return { ok: true, message: `${denominator}: every existing key survives and the set grew` };
}
const judgeBlockRatchet = sealed('judgeBlockRatchet', judgeBlockRatchetRaw);

// ===========================================================================
// Judgement three: the values the theme already declared for the five blocks
// it already styled are untouched. This rung styles blocks that were NEVER
// styled; it does not restyle the ones a previous rung shipped.
// ===========================================================================

function stable(value) {
  if (value === null || typeof value !== 'object') return JSON.stringify(value === undefined ? null : value);
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
}

function judgeExistingBlockValuesRaw(blocks, baselineEntries) {
  if (blocks === null || typeof blocks !== 'object' || Array.isArray(blocks)) {
    return { ok: false, message: 'CONTRACT: styles.blocks is an object whose existing entries can be compared. WORLD: it is not an object at all. FAILURE: nothing was compared, and nothing compared is not nothing changed.' };
  }
  const failures = [];
  let compared = 0;
  for (const [key, expectedShape] of baselineEntries) {
    if (!Object.prototype.hasOwnProperty.call(blocks, key)) {
      failures.push(`${key} is absent, so the style this theme already shipped for it is gone`);
      continue;
    }
    compared += 1;
    const got = stable(blocks[key]);
    if (got !== expectedShape) {
      failures.push(`${key} no longer declares what it declared before this rung: it now declares ${got.slice(0, 220)}`);
    }
  }
  const denominator = `compared ${compared} of ${baselineEntries.length} already styled block(s), value by value, against the shape they carried before this rung`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: this rung styles blocks the theme NEVER styled and leaves the ${baselineEntries.length} it already styled exactly as they are. WORLD: ${denominator}. FAILURE: ${failures.join('; ')}.` };
  }
  if (compared === 0) {
    return { ok: false, message: `CONTRACT: every already styled block is compared. WORLD: ${denominator}. FAILURE: a comparison that examined nothing is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every one is unchanged` };
}
const judgeExistingBlockValues = sealed('judgeExistingBlockValues', judgeExistingBlockValuesRaw);

// The exact shape the five already styled blocks carry before this rung, read
// out of themes/groves/theme.json at authoring time and pinned here.
const EXISTING_BLOCK_STYLES = {
  'candypress/sweet-hours': {
    border: {
      color: 'var(--wp--preset--color--border)',
      radius: '8px',
      style: 'solid',
      width: '2px',
    },
    color: {
      background: 'var(--wp--preset--color--surface)',
      text: 'var(--wp--preset--color--ink)',
    },
    shadow: 'var(--wp--preset--shadow--sm)',
    spacing: {
      padding: {
        top: 'var(--wp--preset--spacing--50)',
        right: 'var(--wp--preset--spacing--50)',
        bottom: 'var(--wp--preset--spacing--50)',
        left: 'var(--wp--preset--spacing--50)',
      },
    },
    typography: {
      fontFamily: 'var(--wp--preset--font-family--body)',
    },
  },
  'core/code': {
    color: { background: 'var(--wp--preset--color--surface-2)' },
    typography: {
      fontFamily: 'var(--wp--preset--font-family--mono)',
      fontSize: 'var(--wp--preset--font-size--small)',
    },
  },
  'core/pullquote': {
    color: { text: 'var(--wp--preset--color--accent-3)' },
    typography: {
      fontFamily: 'var(--wp--preset--font-family--display)',
      fontSize: 'var(--wp--preset--font-size--large)',
    },
  },
  'core/quote': {
    border: {
      color: 'var(--wp--preset--color--accent)',
      style: 'solid',
      width: '2px',
    },
    color: { background: 'var(--wp--preset--color--surface-2)' },
    spacing: {
      padding: {
        top: 'var(--wp--preset--spacing--40)',
        right: 'var(--wp--preset--spacing--50)',
        bottom: 'var(--wp--preset--spacing--40)',
        left: 'var(--wp--preset--spacing--50)',
      },
    },
  },
  'core/separator': {
    color: { text: 'var(--wp--preset--color--border)' },
  },
};

const EXISTING_BLOCK_ENTRIES = EXISTING_BLOCK_KEYS.map((k) => [k, stable(EXISTING_BLOCK_STYLES[k])]);

// ===========================================================================
// Judgement four: no literal under a NEW styles.blocks entry.
//
// SCOPED TO THE NEW ENTRIES, OUT LOUD, AND HERE IS WHY. Two of the five
// entries the theme already carries hold a literal "2px" border width and one
// holds a literal "8px" radius. That is an inherited debt, it predates this
// rung, and a rod that fails this rung's fragment for a literal another rung
// wrote would be a red an implementer can only close by editing work this rung
// was told not to touch. So the scan reports the scoped denominator it
// examined, names the entries it did not scan, and never pretends the whole
// object is clean. An exemption that cannot be seen in the denominator is how
// a gate goes vacuous.
//
// THE POSITIVE RULE, because a list of forbidden shapes is always incomplete:
// every leaf under a new entry must RESOLVE, through var(--wp--preset--*),
// var(--wp--custom--*) or a var:preset| reference, with a short allowlist for
// the keys whose values are keywords or bare numbers rather than measures
// (a border style, a font weight, a unitless line height). Anything else is
// reported, and the report classifies WHAT kind of literal it found so the
// message names the defect rather than the rule.
// ===========================================================================

// A resolved reference is var(--wp--preset--<group>--<slug>) or the custom
// equivalent. The group itself carries hyphens (font-family, font-size), so
// the group and the slug are matched as separate hyphenated runs joined by the
// double dash WordPress emits, rather than as one loose run of word
// characters: a pattern that accepted anything after the prefix would accept
// var(--wp--preset--anything-at-all) and this scan would stop scanning.
const RESOLVED_VAR_RE = /^var\(\s*--wp--(preset|custom)--[a-z0-9]+(-[a-z0-9]+)*--[a-z0-9-]+\s*\)$/;
const RESOLVED_REF_RE = /^var:(preset|custom)\|[a-z0-9|-]+$/;
const KEYWORD_KEYS = new Set(['style', 'fontStyle', 'textTransform', 'textDecoration', 'textDecorationStyle', 'textTransformStyle', 'display', 'position']);
const NUMERIC_KEYS = new Set(['fontWeight', 'lineHeight', 'opacity']);
const KEYWORD_VALUE_RE = /^[a-z][a-z-]*$/;
const NUMERIC_VALUE_RE = /^[0-9]+(\.[0-9]+)?$/;

const LITERAL_HEX_RE = /#[0-9a-fA-F]{3,8}\b|\brgba?\s*\(|\bhsla?\s*\(/;
const LITERAL_FAMILY_RE = /"|'|\b(sans-serif|serif|monospace|ui-monospace|system-ui|-apple-system|helvetica|arial|impact|oswald|source sans|ibm plex|segoe|menlo|consolas)\b/i;
const LITERAL_PIXEL_RE = /[0-9](\.[0-9]+)?\s*px\b/;
const LITERAL_MEASURE_RE = /[0-9](\.[0-9]+)?\s*(rem|em|ch|ex|vw|vh|vmin|vmax|pt|pc|cm|mm|in|%)\b/;

function classifyLiteral(value) {
  if (LITERAL_HEX_RE.test(value)) return 'a literal colour, which no re skin will ever update';
  if (LITERAL_FAMILY_RE.test(value)) return 'a literal font family, which survives a change of typeface untouched';
  if (LITERAL_PIXEL_RE.test(value)) return 'a literal pixel measure, which stands outside the spacing scale the rest of the theme is built on';
  if (LITERAL_MEASURE_RE.test(value)) return 'a literal measure, which stands outside the spacing and type scales';
  return 'a value that resolves through no preset and no custom property';
}

function walkLeaves(node, prefix, out) {
  if (node === null || node === undefined) {
    out.push({ path: prefix, key: prefix.split('.').pop(), value: String(node) });
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((v, i) => walkLeaves(v, `${prefix}[${i}]`, out));
    return;
  }
  if (typeof node === 'object') {
    for (const k of Object.keys(node)) walkLeaves(node[k], `${prefix}.${k}`, out);
    return;
  }
  out.push({ path: prefix, key: prefix.replace(/\[[0-9]+\]$/, '').split('.').pop(), value: String(node) });
}

function judgeNewEntryLiteralsRaw(blocks, baseline) {
  if (blocks === null || typeof blocks !== 'object' || Array.isArray(blocks)) {
    return { ok: false, message: 'CONTRACT: styles.blocks is an object whose new entries can be scanned for literals. WORLD: it is not an object at all. FAILURE: a scan that examined nothing is not a scan.' };
  }
  const fresh = Object.keys(blocks).filter((k) => !baseline.includes(k));
  const leaves = [];
  for (const key of fresh) walkLeaves(blocks[key], key, leaves);

  const offenders = [];
  for (const leaf of leaves) {
    const value = leaf.value;
    if (RESOLVED_VAR_RE.test(value) || RESOLVED_REF_RE.test(value)) continue;
    if (KEYWORD_KEYS.has(leaf.key) && KEYWORD_VALUE_RE.test(value)) continue;
    if (NUMERIC_KEYS.has(leaf.key) && NUMERIC_VALUE_RE.test(value)) continue;
    offenders.push(`${leaf.path} declares ${JSON.stringify(value)}, which is ${classifyLiteral(value)}`);
  }

  const denominator = `scanned ${leaves.length} leaf value(s) under the ${fresh.length} newly styled block(s) (${fresh.length === 0 ? 'none' : fresh.join(', ')}), deliberately NOT scanning the ${baseline.length} entries this theme already carried, two of which hold a literal border width that predates this rung`;
  if (fresh.length === 0 || leaves.length === 0) {
    return { ok: false, message: `CONTRACT: this rung adds styling for the core blocks the new pages render, and every value under it resolves through a preset. WORLD: ${denominator}. FAILURE: there is nothing to scan, so this contract is vacuously true, and a fragment that was never merged is not a fragment that is clean.` };
  }
  if (offenders.length > 0) {
    return { ok: false, message: `CONTRACT: no value anywhere under a newly added styles.blocks entry is a literal hex, a literal font family or a literal pixel measure. Everything resolves through var(--wp--preset--*), var(--wp--custom--*) or a var:preset reference, which is what makes the one hex re skin work and is otherwise untestable. WORLD: ${denominator}. FAILURE: ${offenders.length} of ${leaves.length} leaf value(s) resolve through nothing: ${offenders.slice(0, 12).join('; ')}${offenders.length > 12 ? `; and ${offenders.length - 12} more` : ''}.` };
  }
  return { ok: true, message: `${denominator}: every one resolves through a preset, a custom property or a keyword the theme does not tokenise` };
}
const judgeNewEntryLiterals = sealed('judgeNewEntryLiterals', judgeNewEntryLiteralsRaw);

const SEALED_JUDGEMENTS = [
  ['judgePresetSet', judgePresetSet],
  ['judgeBlockRatchet', judgeBlockRatchet],
  ['judgeExistingBlockValues', judgeExistingBlockValues],
  ['judgeNewEntryLiterals', judgeNewEntryLiterals],
];

// ===========================================================================
// The contracts.
// ===========================================================================

test('theme.json blocks: styles.blocks keeps all five block styles this theme already carries and grows to cover the core blocks the new pages render', () => {
  const json = themeJsonOrFail();
  const styles = json.styles && typeof json.styles === 'object' ? json.styles : {};
  const verdict = judgeBlockRatchet(styles.blocks, EXISTING_BLOCK_KEYS);
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json blocks: the five block styles this theme already carries keep the exact values they carry today, because this rung styles blocks that were never styled and restyles nothing', () => {
  const json = themeJsonOrFail();
  const styles = json.styles && typeof json.styles === 'object' ? json.styles : {};
  const verdict = judgeExistingBlockValues(styles.blocks, EXISTING_BLOCK_ENTRIES);
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json presets: the colour palette is identical to the compiled brand, slug and hex, compared in both directions over all thirteen roles', () => {
  const json = themeJsonOrFail();
  const palette = json.settings && json.settings.color ? json.settings.color.palette : null;
  const verdict = judgePresetSet('settings.color.palette', palette, EXPECTED_PALETTE, 'color');
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json presets: the font sizes, the font families and the spacing sizes are identical to the compiled brand, compared in both directions with a denominator for each', () => {
  const json = themeJsonOrFail();
  const typography = json.settings && json.settings.typography ? json.settings.typography : {};
  const spacing = json.settings && json.settings.spacing ? json.settings.spacing : {};
  const verdicts = [
    ['settings.typography.fontSizes', judgePresetSet('settings.typography.fontSizes', typography.fontSizes, EXPECTED_FONT_SIZES, 'size')],
    ['settings.typography.fontFamilies', judgePresetSet('settings.typography.fontFamilies', typography.fontFamilies, EXPECTED_FONT_FAMILIES, 'fontFamily')],
    ['settings.spacing.spacingSizes', judgePresetSet('settings.spacing.spacingSizes', spacing.spacingSizes, EXPECTED_SPACING_SIZES, 'size')],
  ];
  const bad = verdicts.filter(([, v]) => !v.ok);
  assert.equal(
    bad.length,
    0,
    `CONTRACT: all three of the remaining preset vocabularies are unchanged by this rung: ${EXPECTED_FONT_SIZES.length} font size(s), ${EXPECTED_FONT_FAMILIES.length} font famil(ies) and ${EXPECTED_SPACING_SIZES.length} spacing step(s). WORLD: ${verdicts.length - bad.length} of ${verdicts.length} vocabulary comparison(s) hold. FAILURE: ${bad.map(([name, v]) => `[${name}] ${v.message}`).join(' || ')}`,
  );
});

test('theme.json blocks: no value under a newly styled block is a literal hex, a literal font family or a literal pixel measure, and everything resolves through a preset', () => {
  const json = themeJsonOrFail();
  const styles = json.styles && typeof json.styles === 'object' ? json.styles : {};
  const verdict = judgeNewEntryLiterals(styles.blocks, EXISTING_BLOCK_KEYS);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// Control rods. Every judgement above is driven over fixtures in both
// directions: it must catch the defect shape and pass the sound shape. A guard
// that has never been seen to fire is not a guard, and a guard that has never
// been seen to pass is a guard that can only ever print red.
// ===========================================================================

test('control rod: the preset comparison catches one added colour, one changed hex, one dropped slug and a duplicated slug, passes the vocabulary the brand compiled, and refuses an empty or unreadable one', () => {
  const sound = judgePresetSet('a fixture palette', EXPECTED_PALETTE.map((e) => ({ ...e })), EXPECTED_PALETTE, 'color');
  assert.equal(sound.ok, true, `the vocabulary the compiled brand carries must pass, or this rod can only ever print red: ${sound.message}`);
  assert.match(sound.message, /compared 13 declared a fixture palette entr\(ies\) against the 13/, 'the passing message must report its own denominator');

  const added = judgePresetSet('a fixture palette', [...EXPECTED_PALETTE, { slug: 'sawdust', color: '#d8c9a8' }], EXPECTED_PALETTE, 'color');
  assert.equal(added.ok, false, `THE DEFECT THIS ROD EXISTS FOR: a fragment that quietly introduces one colour. The page looks right and the re skin is silently broken: ${added.message}`);
  assert.match(added.message, /1 slug\(s\) exist that the compiled brand never declared: sawdust/, 'the failure must name the token that appeared, or a reader cannot find it');

  const changed = judgePresetSet('a fixture palette', EXPECTED_PALETTE.map((e) => (e.slug === 'accent' ? { ...e, color: '#7e2027' } : e)), EXPECTED_PALETTE, 'color');
  assert.equal(changed.ok, false, `a single hex changed by one digit must be caught, or the comparison is decorative: ${changed.message}`);
  assert.match(changed.message, /accent declares "#7e2027" where the compiled brand declares "#7e2026"/, 'the failure must print both sides of the comparison');

  const dropped = judgePresetSet('a fixture palette', EXPECTED_PALETTE.filter((e) => e.slug !== 'border'), EXPECTED_PALETTE, 'color');
  assert.equal(dropped.ok, false, `a slug that vanished must be caught in the same breath as one that appeared: ${dropped.message}`);
  assert.match(dropped.message, /1 of 13 expected slug\(s\) are gone: border/, 'the failure must report how many of how many went missing');

  const duplicated = judgePresetSet('a fixture palette', [...EXPECTED_PALETTE, { slug: 'ink', color: '#f4efe6' }], EXPECTED_PALETTE, 'color');
  assert.equal(duplicated.ok, false, `a slug declared twice resolves to whichever entry the compiler reads last, which is not a decision anybody made: ${duplicated.message}`);

  assert.equal(judgePresetSet('a fixture palette', [], EXPECTED_PALETTE, 'color').ok, false, 'an empty vocabulary must fail rather than pass on a comparison with nothing in it');
  assert.equal(judgePresetSet('a fixture palette', null, EXPECTED_PALETTE, 'color').ok, false, 'a vocabulary that is absent altogether must fail rather than pass quietly');
});

test('control rod: the block ratchet catches a styles.blocks that dropped an existing key, catches one that grew nothing, catches an entry declaring no style, and passes an object that kept all five and gained one', () => {
  const grown = { ...EXISTING_BLOCK_STYLES, 'core/search': { color: { text: 'var(--wp--preset--color--ink)' } } };
  const rGrown = judgeBlockRatchet(grown, EXISTING_BLOCK_KEYS);
  assert.equal(rGrown.ok, true, `an object that kept all five and gained one must pass: ${rGrown.message}`);
  assert.match(rGrown.message, /examined 6 styles\.blocks key\(s\): 5 of the 5 this theme already styled are kept/, 'the passing message must report its own denominator on both axes');

  const overwritten = { 'core/search': { color: { text: 'var(--wp--preset--color--ink)' } } };
  const rOver = judgeBlockRatchet(overwritten, EXISTING_BLOCK_KEYS);
  assert.equal(rOver.ok, false, `THE MERGE DEFECT: a fragment applied by overwriting styles.blocks rather than merging into it styles the new block perfectly and silently deletes five: ${rOver.message}`);
  assert.match(rOver.message, /5 block\(s\) the theme already styled are no longer styled at all/, 'the failure must say what was lost, not only what was gained');

  const unchanged = judgeBlockRatchet({ ...EXISTING_BLOCK_STYLES }, EXISTING_BLOCK_KEYS);
  assert.equal(unchanged.ok, false, "today's shape, five keys and nothing new, must be caught: the core blocks the new pages render would sit at user agent defaults on a near black ground");
  assert.match(unchanged.message, /styles\.blocks gained nothing/, 'the failure must say that nothing was added rather than reporting a merge problem');

  const hollow = { ...EXISTING_BLOCK_STYLES, 'core/search': {} };
  assert.equal(judgeBlockRatchet(hollow, EXISTING_BLOCK_KEYS).ok, false, 'a key that declares no style at all is a key that styles nothing, and it must not read as coverage');
  assert.equal(judgeBlockRatchet(null, EXISTING_BLOCK_KEYS).ok, false, 'an absent styles.blocks must fail rather than pass quietly');
});

test('control rod: the existing value comparison catches a restyled block that kept its key, passes the values the theme carries today, and refuses a comparison it made against nothing', () => {
  const same = judgeExistingBlockValues({ ...EXISTING_BLOCK_STYLES }, EXISTING_BLOCK_ENTRIES);
  assert.equal(same.ok, true, `the values the theme carries today must pass: ${same.message}`);
  assert.match(same.message, /compared 5 of 5 already styled block\(s\)/, 'the passing message must report its own denominator');

  const restyled = {
    ...EXISTING_BLOCK_STYLES,
    'core/separator': { color: { text: 'var(--wp--preset--color--accent)' } },
  };
  const rRestyled = judgeExistingBlockValues(restyled, EXISTING_BLOCK_ENTRIES);
  assert.equal(rRestyled.ok, false, `a block this rung was not asked to touch, quietly restyled while keeping its key, must be caught: ${rRestyled.message}`);
  assert.match(rRestyled.message, /core\/separator no longer declares what it declared before this rung/, 'the failure must name the block that moved');

  assert.equal(judgeExistingBlockValues({}, EXISTING_BLOCK_ENTRIES).ok, false, 'an empty object must fail rather than pass on five comparisons it never made');
  assert.equal(judgeExistingBlockValues({ ...EXISTING_BLOCK_STYLES }, []).ok, false, 'a comparison handed no baseline examined nothing, and an empty comparison is not a passed one');
});

test('control rod: the literal scan catches a hex, a font stack, a pixel measure and a bare number nested at any depth, passes an entry that resolves entirely through presets, and refuses a scan with no new entry to read', () => {
  const clean = {
    ...EXISTING_BLOCK_STYLES,
    'core/search': {
      border: {
        color: 'var(--wp--preset--color--border)',
        radius: 'var(--wp--custom--radius--md)',
        style: 'solid',
        width: 'var(--wp--custom--stroke--hair)',
      },
      color: { background: 'var(--wp--preset--color--surface)', text: 'var(--wp--preset--color--ink)' },
      typography: { fontFamily: 'var(--wp--preset--font-family--body)', lineHeight: '1.15' },
    },
  };
  const rClean = judgeNewEntryLiterals(clean, EXISTING_BLOCK_KEYS);
  assert.equal(rClean.ok, true, `an entry whose every value resolves through a preset must pass: ${rClean.message}`);
  assert.match(rClean.message, /scanned 8 leaf value\(s\) under the 1 newly styled block\(s\)/, 'the passing message must report its own denominator');

  const hexed = { ...EXISTING_BLOCK_STYLES, 'core/search': { color: { background: '#1b1817' } } };
  const rHex = judgeNewEntryLiterals(hexed, EXISTING_BLOCK_KEYS);
  assert.equal(rHex.ok, false, `a literal hex renders IDENTICALLY to the preset that resolves to it, so no visual test can tell them apart and this is the only place it can be caught: ${rHex.message}`);
  assert.match(rHex.message, /a literal colour, which no re skin will ever update/, 'the failure must classify what kind of literal it found');

  const stacked = { ...EXISTING_BLOCK_STYLES, 'core/search': { typography: { fontFamily: '"Source Sans 3", Helvetica, sans-serif' } } };
  const rStack = judgeNewEntryLiterals(stacked, EXISTING_BLOCK_KEYS);
  assert.equal(rStack.ok, false, `a literal font stack survives a change of typeface untouched and must be caught: ${rStack.message}`);
  assert.match(rStack.message, /a literal font family/, 'the failure must classify the literal as a family rather than reporting it as an unknown value');

  const pixelled = { ...EXISTING_BLOCK_STYLES, 'core/search': { spacing: { padding: { top: '12px' } } } };
  const rPixel = judgeNewEntryLiterals(pixelled, EXISTING_BLOCK_KEYS);
  assert.equal(rPixel.ok, false, `a literal pixel measure stands outside the spacing scale the rest of the theme is built on: ${rPixel.message}`);
  assert.match(rPixel.message, /a literal pixel measure/, 'the failure must classify the literal as a measure');
  assert.match(rPixel.message, /core\/search\.spacing\.padding\.top/, 'the failure must name the path, however deep, or a reader has to search the file by hand');

  const rem = { ...EXISTING_BLOCK_STYLES, 'core/search': { spacing: { padding: { top: '1.5rem' } } } };
  assert.equal(judgeNewEntryLiterals(rem, EXISTING_BLOCK_KEYS).ok, false, 'a literal rem dodges a pixel scan and resolves through no scale either, so it is caught by the positive rule rather than by a list of forbidden units');

  const inherited = judgeNewEntryLiterals({ ...EXISTING_BLOCK_STYLES, 'core/search': { color: { text: 'var(--wp--preset--color--ink)' } } }, EXISTING_BLOCK_KEYS);
  assert.equal(inherited.ok, true, 'the two literal border widths that predate this rung sit in entries this scan deliberately does not read, and they must not fail this rung');
  assert.match(inherited.message, /deliberately NOT scanning the 5 entries this theme already carried/, 'the scoped exemption must be visible in the denominator, because an exemption nobody can see is a hole');

  const nothingNew = judgeNewEntryLiterals({ ...EXISTING_BLOCK_STYLES }, EXISTING_BLOCK_KEYS);
  assert.equal(nothingNew.ok, false, "today's shape, no new entry at all, must fail rather than pass on a scan that read nothing");
  assert.match(nothingNew.message, /there is nothing to scan/, 'the empty failure must say the scan was empty rather than reporting the fragment as clean');
});

test('control rod: every theme.json judgement in this file is published through the seal that refuses a diagnostic carrying an unresolved quantity', () => {
  const poisoned = sealed('a deliberately poisoned judgement', () => ({ ok: true, message: 'compared 13 slugs against undefined' }));
  assert.throws(() => poisoned(), /diagnostic hygiene FAILED/, 'a verdict whose own message proves it compared against a non value must be refused rather than printed, whichever way it points');
  const shapeless = sealed('a shapeless judgement', () => 'not a verdict at all');
  assert.throws(() => shapeless(), /is not a verdict/, 'a judgement returning something with no ok and no message must be refused rather than read as a pass');
  assert.equal(SEALED_JUDGEMENTS.length, 4, `CONTRACT: all four judgements in this file are published through the seal. WORLD: ${SEALED_JUDGEMENTS.length} are listed. FAILURE: a guard applied to three of four judgements is not a guard.`);
  for (const [name, judge] of SEALED_JUDGEMENTS) {
    assert.equal(typeof judge, 'function', `CONTRACT: ${name} is a sealed judgement this control rod can exercise. WORLD: it is a ${typeof judge}. FAILURE: an unsealed judgement can print a diagnostic proving it decided nothing.`);
  }
});

test('honesty: this file grades a declaration and says so, and names the live rod that grades what a reader actually sees', () => {
  const ownSource = readTextOrNull(fileURLToPath(import.meta.url));
  assert.ok(ownSource !== null, 'this file must be able to read its own source to make this disclosure');
  assert.ok(
    ownSource.includes('This file grades a DECLARATION'),
    `checked this file's own source (${ownSource === null ? 0 : ownSource.length} bytes): a structural rod DESCRIBES the system and is not evidence of one, and the description must say so where a reader of the failures will see it`,
  );
  assert.ok(
    ownSource.includes('tests-live/pages-and-blocks.test.mjs'),
    `checked this file's own source (${ownSource === null ? 0 : ownSource.length} bytes): a theme.json declaring a colour for a block proves nothing about a block rendering that colour, so this file must name the rod that measures the rendered page`,
  );
  const styled = Object.keys(EXISTING_BLOCK_STYLES);
  assert.deepEqual(
    styled.slice().sort(),
    EXISTING_BLOCK_KEYS.slice().sort(),
    `CONTRACT: the baseline shape this file compares against covers exactly the ${EXISTING_BLOCK_KEYS.length} blocks it names. WORLD: it holds ${styled.length} shape(s). FAILURE: a baseline missing one block silently exempts that block from the comparison.`,
  );
});
