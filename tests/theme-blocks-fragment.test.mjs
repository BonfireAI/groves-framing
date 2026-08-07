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
// WHAT THE LOOK PASS ADDED TO THIS FILE'S REACH, said here so the disclosure
// above stays honest. Four contracts arrive with that pass, and one of them
// reads more than theme.json: the coverage contract parses the block markup
// under themes/groves/{templates,parts,patterns} to discover which blocks this
// theme really renders, and counts the styled set against THAT rather than
// against a list typed into this file. It still proves nothing about a
// rendered page: it proves that a block the theme emits carries a declared
// style. The rod that grades what a reader sees remains the live one.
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
const THEME_DIR = path.join(REPO_ROOT, 'themes/groves');
const THEME_JSON_PATH = path.join(THEME_DIR, 'theme.json');
const BLOCK_MARKUP_DIRS = ['templates', 'parts', 'patterns'].map((d) => path.join(THEME_DIR, d));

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

// ---------------------------------------------------------------------------
// RE-CUT, look pass. THE OLD CONTRACT, quoted so the exchange is on the
// record rather than inferred from a diff:
//
//   "styles.blocks keeps all FIVE block styles this theme already carries and
//    grows"  -- where the five were:
//        candypress/sweet-hours, core/code, core/pullquote, core/quote,
//        core/separator
//
// THE NEW CONTRACT: styles.blocks keeps the FOUR that survive, with their
// exact values, and grows.
//
// WHAT WAS TRADED AND WHY. `candypress/sweet-hours` is styled by a theme that
// RENDERS IT NOWHERE. It is a block from another project's vocabulary; no
// template, part or pattern in themes/groves emits it, and the live rod in
// tests-live/pages-and-blocks.test.mjs had to carry it as a named exemption
// from the "every styled block must be exercised somewhere" limb precisely
// because it cannot be. A style for a block that cannot render is dead weight
// in the one file a re-skin rewrites. This pass DELIBERATELY DELETES it, and
// the deletion is named here so it reads as a recorded exchange and not as a
// silent drop.
//
// NOTHING WAS SOFTENED. The ratchet still refuses to lose a key it is owed,
// still refuses a set that grew nothing, and still refuses an entry declaring
// no style. What changed is which keys it is owed, and a separate
// drives-new-behavior assertion below requires the retired key to be GONE, so
// the trade cannot be taken and then quietly untaken.
// ---------------------------------------------------------------------------

// The block style this pass retires. Kept as a named constant, not deleted
// from the file, so the rod that requires its absence has something to name.
const RETIRED_BLOCK_KEY = 'candypress/sweet-hours';

// The four blocks the theme styles today AND keeps. The fragment must keep
// all four, with their exact values.
const EXISTING_BLOCK_KEYS = [
  'core/code',
  'core/pullquote',
  'core/quote',
  'core/separator',
];

// The set the literal scan does NOT read, which is a DIFFERENT set and stays
// at five. That scan exempts entries that predate this rung because two of
// them hold a literal border width this rung was told not to touch, and the
// retired key is one of the five that predate it. Shrinking this list would
// widen the literal scan onto legacy debt and hand the implementer a red it
// can only close by editing work outside its scope. Kept separate, and named,
// so the two ideas ("which keys must survive" and "which keys this rung is
// answerable for") can never be confused for one another again.
const LEGACY_UNSCANNED_KEYS = [RETIRED_BLOCK_KEY, ...EXISTING_BLOCK_KEYS];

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

// ---------------------------------------------------------------------------
// RE-CUT, look pass. THE OLD CONTRACT, quoted:
//
//   "the font sizes, the font families and the spacing sizes are IDENTICAL to
//    the compiled brand, compared in both directions with a denominator for
//    each"
//
// THE NEW CONTRACT, for fontSizes ONLY: the five compiled steps keep their
// exact slugs and their exact values, pinned in both directions, and the ramp
// MAY GROW. Font families and spacing sizes are untouched by this exchange
// and stay pinned exactly as they were, identical in both directions.
//
// WHY THE TYPE RAMP IS THE ONE THAT MOVES. This pass exists because the
// rendered scale sits at a ratio of 3.3 between the headline and the body,
// which reads as a document rather than as a designed page. Fixing that needs
// a display step above the compiled ceiling and a caption step below its
// floor: a ramp of five cannot express a scale that has both a whisper and a
// shout. So the ramp is the deliberate subject of this rung and it is allowed
// to gain steps.
//
// WHAT WAS NOT TRADED, and this is the whole guard: not one of the five keeps
// its slug and changes its value, and not one disappears. A step quietly
// retuned from 1.0625rem to 1.125rem would be invisible to every visual test
// ever written and would silently break the re-skin, which is exactly the
// defect this comparison was built to catch. It still catches it. The
// families and the spacing steps are NOT allowed to grow, and the assertion
// below says so in its own text rather than leaving it to be inferred.
// ---------------------------------------------------------------------------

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

// The seven core blocks this pass is answerable for styling. Every one of
// them is rendered by the theme's own templates, parts or patterns today, and
// none of them is styled. Unstyled, each renders at USER AGENT DEFAULTS on a
// near black ground. This list is the REQUIREMENT; the DENOMINATOR the
// contract counts over is read out of the block markup at run time, so the
// rung cannot buy green by styling more blocks or by removing a block from a
// template.
const REQUIRED_STYLED_CORE_BLOCKS = [
  'core/navigation',
  'core/site-title',
  'core/image',
  'core/post-title',
  'core/post-featured-image',
  'core/query-pagination',
  'core/post-excerpt',
];

// A fixture error here is a rod error, and it is louder than any red below.
assert.equal(EXISTING_BLOCK_KEYS.length, 4, 'fixture error: four of the five blocks this theme styled before the look pass survive it; the fifth is named by RETIRED_BLOCK_KEY');
assert.equal(LEGACY_UNSCANNED_KEYS.length, 5, 'fixture error: the literal scan exempts all five entries that predate this rung, retired or not');
assert.equal(EXPECTED_PALETTE.length, 13, 'fixture error: the compiled palette carries exactly thirteen colour roles');
assert.equal(EXPECTED_FONT_SIZES.length, 5, 'fixture error: the compiled type scale carries exactly five tiers');
assert.equal(EXPECTED_FONT_FAMILIES.length, 3, 'fixture error: the compiled theme carries exactly three families');
assert.equal(EXPECTED_SPACING_SIZES.length, 8, 'fixture error: the compiled spacing scale carries exactly eight steps');
assert.equal(REQUIRED_STYLED_CORE_BLOCKS.length, 7, 'fixture error: this pass is answerable for seven core blocks the theme renders and has never styled');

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
// Judgement one-b: a preset vocabulary that MAY GROW, pinned by value.
//
// The re-cut the type ramp needs, and nothing more. Every compiled slug must
// still be there and must still carry its compiled value, compared in both
// directions over the compiled set; slugs beyond it are allowed and are
// COUNTED, named and reported, so a ramp that grew by nine steps is as
// visible as one that grew by two. A retuned compiled step, a dropped
// compiled step and a duplicated slug all still fail, which is every failure
// mode the strict comparison had except "something was added".
// ===========================================================================

function judgeGrowablePresetSetRaw(label, actualList, expectedList, valueKey) {
  const actual = Array.isArray(actualList) ? actualList : null;
  if (actual === null) {
    return { ok: false, message: `CONTRACT: theme.json declares ${label} as a list this rod can compare. WORLD: it is ${actualList === null || actualList === undefined ? 'absent altogether' : `a ${typeof actualList} rather than a list`}. FAILURE: a vocabulary that cannot be read cannot be proven to have kept its compiled steps, and an unread vocabulary is not an intact one.` };
  }
  const entries = actual.map((e, i) => ({
    slug: e && typeof e.slug === 'string' ? e.slug : `(entry ${i} declares no slug)`,
    value: e && typeof e[valueKey] === 'string' ? e[valueKey] : `(entry ${i} declares no ${valueKey})`,
  }));
  const seen = new Map(entries.map((e) => [e.slug, e.value]));
  const want = new Map(expectedList.map((e) => [e.slug, e[valueKey]]));

  const missing = [...want.keys()].filter((s) => !seen.has(s));
  const changed = [...want.entries()]
    .filter(([s, v]) => seen.has(s) && seen.get(s) !== v)
    .map(([s, v]) => `${s} declares ${JSON.stringify(seen.get(s))} where the compiled brand declares ${JSON.stringify(v)}`);
  const grown = [...seen.keys()].filter((s) => !want.has(s));
  const duplicated = entries.map((e) => e.slug).filter((s, i, all) => all.indexOf(s) !== i);

  const denominator = `compared ${entries.length} declared ${label} entr(ies) against the ${expectedList.length} the compiled brand carries; ${expectedList.length - missing.length} of ${expectedList.length} compiled step(s) are present, and the ramp has grown by ${grown.length} step(s) (${grown.length === 0 ? 'none' : grown.join(', ')}), which this contract allows`;
  const failures = [];
  if (missing.length > 0) failures.push(`${missing.length} of ${expectedList.length} compiled slug(s) are gone: ${missing.join(', ')}`);
  if (changed.length > 0) failures.push(`${changed.length} compiled slug(s) kept their name and changed their value: ${changed.join('; ')}`);
  if (duplicated.length > 0) failures.push(`${duplicated.length} slug(s) are declared more than once: ${[...new Set(duplicated)].join(', ')}`);

  if (entries.length === 0) {
    return { ok: false, message: `CONTRACT: ${label} is a non empty vocabulary. WORLD: ${denominator} and the file declares none at all. FAILURE: a comparison against an empty vocabulary is vacuously true, and this rung must not be able to empty the ramp and pass.` };
  }
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: this pass may ADD steps to ${label} and may change NOTHING that was already in it: every compiled slug keeps its name and its exact value. A step quietly retuned by a sixteenth of a rem renders as a slightly different page and silently breaks the re-skin, which no visual test can see. WORLD: ${denominator}. FAILURE: ${failures.join('; ')}.` };
  }
  return { ok: true, message: `${denominator}: every compiled slug is present with its compiled value, none retuned, none dropped, none duplicated` };
}
const judgeGrowablePresetSet = sealed('judgeGrowablePresetSet', judgeGrowablePresetSetRaw);

// ===========================================================================
// Judgement one-c: NO PALETTE ENTRY NAMES A HUE ITS OWN COLOUR DOES NOT HAVE.
//
// THE DEFECT. The compiled palette carries roles whose human-readable `name`
// was inherited from a different brand and never re-written when the colours
// were replaced. `accent` is #7e2026, a dark oxblood, and it is called
// "Accent Pink". `accent-2` is #a92e33, a red, and it is called "Accent Sky".
// `accent-3` is #6c8eb4, a blue, and it is called "Accent Grape". Those names
// are what a human sees in the WordPress colour picker, and they are the only
// label anybody editing this site will ever have for these roles. A client
// told to "use Accent Sky for the callout" gets a red one.
//
// WHY THIS IS DECIDED BY COLOUR AND NOT BY A LIST OF THREE STRINGS. Listing
// the three known-bad names produces a gate that goes green the moment
// somebody renames "Accent Pink" to "Accent Rose" over the same oxblood: it
// would be guarding the strings it happened to see rather than the property
// it claims to guard. So the name is parsed for HUE WORDS out of a stated
// vocabulary, each vocabulary word carries a reference colour, and the
// entry's OWN hex is compared against that reference in hue and in lightness.
//
// THE DENOMINATOR IS EVERY ENTRY CARRYING A HUE WORD, and it is read from the
// palette at run time. It is NOT derived from the colours: the set is chosen
// by what the names say, and judged by what the colours are, so the gate
// never selects by the value it guards.
//
// HUE ALONE IS NOT ENOUGH, and this is the interesting half. Oxblood #7e2026
// sits at hue 356, and pink sits at hue 350: by hue they are neighbours. What
// separates them is LIGHTNESS - pink is a pale tint at 88 percent, oxblood is
// a dark shade at 31. A rod comparing hue only would clear "Accent Pink" over
// an oxblood and the worst of the three would walk. Both axes are compared,
// and a failure says which one missed and by how much.
//
// THE TOLERANCES are wide on purpose: 40 degrees of hue and 30 points of
// lightness. This rod is not a colour-matching exam. It is a check that a
// name is not actively LYING, and a wide tolerance is what keeps it from
// bikeshedding the difference between sage and olive while still catching a
// blue called Grape.
// ===========================================================================

const HUE_ARC_TOLERANCE_DEG = 40;
const LIGHTNESS_TOLERANCE_POINTS = 30;

// Hue words and the colour each one names. Deliberately broad: it covers the
// words this palette uses today, the words the look pass proposes, and a
// spread of ordinary colour words besides, so the vocabulary is not a mirror
// of the answer. A name carrying none of these words is not a hue claim and
// is not in the denominator.
const HUE_WORDS = [
  ['pink', '#ffc0cb'], ['rose', '#ff007f'], ['blush', '#de5d83'],
  ['red', '#ff0000'], ['crimson', '#dc143c'], ['cherry', '#de3163'],
  ['scarlet', '#ff2400'], ['oxblood', '#4a0000'], ['maroon', '#800000'],
  ['rust', '#b7410e'], ['terracotta', '#e2725b'], ['orange', '#ff7f00'],
  ['amber', '#ffbf00'], ['butter', '#ffdb58'], ['gold', '#ffd700'],
  ['yellow', '#ffff00'], ['mustard', '#ffdb58'], ['olive', '#808000'],
  ['lime', '#bfff00'], ['green', '#008000'], ['sage', '#9caf88'],
  ['moss', '#8a9a5b'], ['mint', '#98ff98'], ['emerald', '#50c878'],
  ['teal', '#008080'], ['cyan', '#00ffff'], ['aqua', '#00ffff'],
  ['sky', '#87ceeb'], ['azure', '#007fff'], ['blue', '#0000ff'],
  ['navy', '#000080'], ['cobalt', '#0047ab'], ['indigo', '#4b0082'],
  ['violet', '#8f00ff'], ['purple', '#800080'], ['grape', '#6f2da8'],
  ['plum', '#8e4585'], ['lavender', '#e6e6fa'], ['magenta', '#ff00ff'],
  ['brown', '#8b4513'], ['tan', '#d2b48c'], ['beige', '#f5f5dc'],
];

function hexChannels(hex) {
  let h = String(hex).trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]+$/.test(h)) return null;
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6 && h.length !== 8) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

// Hue in degrees and lightness in points, straight out of the HSL definition.
// Returns hue: null for a neutral, which carries no hue to compare at all.
function hueAndLightness(hex) {
  const rgb = hexChannels(hex);
  if (rgb === null) return null;
  const [r, g, b] = rgb.map((c) => c / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = ((max + min) / 2) * 100;
  if (delta === 0) return { hue: null, lightness, chroma: 0 };
  let hue;
  if (max === r) hue = 60 * (((g - b) / delta) % 6);
  else if (max === g) hue = 60 * (((b - r) / delta) + 2);
  else hue = 60 * (((r - g) / delta) + 4);
  if (hue < 0) hue += 360;
  return { hue, lightness, chroma: delta * 100 };
}

function hueDistance(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function hueWordsIn(name) {
  const lower = String(name === null || name === undefined ? '' : name).toLowerCase();
  return HUE_WORDS.filter(([word]) => new RegExp(`(^|[^a-z])${word}([^a-z]|$)`).test(lower)).map(([word]) => word);
}

// Does this colour carry the hue the word names? Returns a verdict object so
// a failure can say WHICH axis missed and by how much.
function hueWordMatches(word, hex) {
  const reference = HUE_WORDS.find(([w]) => w === word);
  if (reference === undefined) return { ok: false, why: `"${word}" is not in this rod's hue vocabulary, so it cannot be judged` };
  const ref = hueAndLightness(reference[1]);
  const got = hueAndLightness(hex);
  if (got === null) return { ok: false, why: `the entry declares ${JSON.stringify(String(hex))}, which is not a colour this rod can read as a hex` };
  const lightnessGap = Math.abs(got.lightness - ref.lightness);
  if (got.hue === null || ref.hue === null) {
    const ok = got.hue === null && ref.hue === null && lightnessGap <= LIGHTNESS_TOLERANCE_POINTS;
    return { ok, why: ok ? '' : `the name says "${word}" (reference ${reference[1]}) and the colour ${hex} carries no hue at all: it is a neutral at ${got.lightness.toFixed(0)} percent lightness` };
  }
  const hueGap = hueDistance(got.hue, ref.hue);
  const misses = [];
  if (hueGap > HUE_ARC_TOLERANCE_DEG) misses.push(`hue is ${got.hue.toFixed(0)} degrees against ${ref.hue.toFixed(0)} for ${word}, ${hueGap.toFixed(0)} degrees apart where ${HUE_ARC_TOLERANCE_DEG} is the widest arc this rod calls the same hue`);
  if (lightnessGap > LIGHTNESS_TOLERANCE_POINTS) misses.push(`lightness is ${got.lightness.toFixed(0)} percent against ${ref.lightness.toFixed(0)} for ${word}, ${lightnessGap.toFixed(0)} points apart where ${LIGHTNESS_TOLERANCE_POINTS} is the limit; a pale tint and a dark shade of one hue are different colours to every reader`);
  if (misses.length === 0) return { ok: true, why: '' };
  return { ok: false, why: `the name says "${word}" (reference ${reference[1]}) and the colour is ${hex}: ${misses.join('; ')}` };
}

function judgePaletteHueNamesRaw(palette) {
  if (!Array.isArray(palette)) {
    return { ok: false, message: `CONTRACT: theme.json declares settings.color.palette as a list of roles carrying a name and a colour. WORLD: it is ${palette === null || palette === undefined ? 'absent altogether' : `a ${typeof palette} rather than a list`}. FAILURE: names that cannot be read cannot be proven honest, and unread is not clean.` };
  }
  const named = palette.map((e, i) => ({
    slug: e && typeof e.slug === 'string' ? e.slug : `(entry ${i} declares no slug)`,
    name: e && typeof e.name === 'string' ? e.name : '',
    color: e && typeof e.color === 'string' ? e.color : '',
    words: hueWordsIn(e && typeof e.name === 'string' ? e.name : ''),
  }));
  const claims = named.filter((e) => e.words.length > 0);
  const liars = [];
  for (const entry of claims) {
    const misses = entry.words.map((w) => hueWordMatches(w, entry.color)).filter((v) => !v.ok);
    if (misses.length > 0) {
      liars.push(`${entry.slug} is named "${entry.name}" and ${misses.map((m) => m.why).join('; ')}`);
    }
  }
  const denominator = `read ${palette.length} palette role(s) out of themes/groves/theme.json; ${claims.length} of them carry a hue word in their human readable name (${claims.length === 0 ? 'none' : claims.map((e) => `${e.slug}="${e.name}"`).join(', ')}) and are the set this contract counts over; the other ${palette.length - claims.length} name a role rather than a hue and make no claim to judge`;
  if (palette.length === 0) {
    return { ok: false, message: `CONTRACT: the palette carries roles whose names can be judged. WORLD: ${denominator}. FAILURE: a check over an empty palette is vacuously true.` };
  }
  if (claims.length === 0) {
    return { ok: false, message: `CONTRACT: at least one role in this palette is named by its colour, so this contract has something to judge. WORLD: ${denominator}. FAILURE: a denominator of zero satisfies this contract whatever the palette says, and a collapsed denominator must not read as a clean one.` };
  }
  if (liars.length > 0) {
    return { ok: false, message: `CONTRACT: no palette role is named for a hue its own colour does not carry. The name is what a human sees in the colour picker and it is the ONLY label the client will ever have for a role; a red called Sky and a blue called Grape are worse than no name at all, because they are confidently wrong. WORLD: ${denominator}. FAILURE: ${liars.length} of ${claims.length} name a hue their colour does not carry: ${liars.join(' || ')}.` };
  }
  return { ok: true, message: `${denominator}: all ${claims.length} carry the hue their name claims, within ${HUE_ARC_TOLERANCE_DEG} degrees of arc and ${LIGHTNESS_TOLERANCE_POINTS} points of lightness` };
}
const judgePaletteHueNames = sealed('judgePaletteHueNames', judgePaletteHueNamesRaw);

// ===========================================================================
// Judgement one-d: `border-ink` is a CUSTOM token, not a brand colour role.
//
// The look pass needs a hairline colour for the plate hatching and the rules
// between bands. The design return puts it in settings.color.palette as a
// fourteenth entry with the slug `border-ink`.
//
// WHY THAT IS THE WRONG DRAWER, and why this is a rod rather than a taste
// note. settings.color.palette is the BRAND, and it is traceable: another rod
// in this file compares all thirteen roles, slug and hex, in both directions
// against what the brand compiler emitted from brand/ss-tokens.css. A
// fourteenth role widens that contract permanently, and every future compile
// has to carry a colour the brand source does not declare. settings.custom is
// where a theme's own working tokens live; a hairline is a working token, not
// a brand role. Putting it there keeps a thirteen-role brand contract intact
// AND gives the stylesheet something to resolve through.
//
// Both directions are asserted in one breath, because either half alone is a
// hole: absent from the palette but absent from custom too is a stylesheet
// referring to nothing, and present in both is the widening this rod refuses.
// ===========================================================================

const HAIRLINE_TOKEN_SLUG = 'border-ink';
// WordPress flattens settings.custom into --wp--custom--<path>, camelCase
// split on case and nested keys joined by a double dash. Either spelling of
// the hairline is accepted, because both compile to a token the stylesheet
// can resolve and this rod is about WHICH DRAWER it lives in, not about how
// its owner chose to nest it.
const HAIRLINE_TOKEN_NAMES = new Set(['border-ink', 'border--ink', 'hairline', 'rule--ink', 'ink--hairline']);

function flattenCustomTokens(node, prefix, out) {
  if (node === null || typeof node !== 'object' || Array.isArray(node)) {
    out.push({ name: prefix, value: String(node) });
    return;
  }
  for (const key of Object.keys(node)) {
    const kebab = key.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    flattenCustomTokens(node[key], prefix === '' ? kebab : `${prefix}--${kebab}`, out);
  }
}

function judgeHairlineDrawerRaw(palette, custom) {
  const roles = Array.isArray(palette) ? palette : [];
  const inPalette = roles.filter((e) => e && e.slug === HAIRLINE_TOKEN_SLUG);
  const tokens = [];
  if (custom !== null && typeof custom === 'object' && !Array.isArray(custom)) flattenCustomTokens(custom, '', tokens);
  const hairlines = tokens.filter((t) => HAIRLINE_TOKEN_NAMES.has(t.name));
  const denominator = `read ${roles.length} palette role(s) and ${tokens.length} flattened settings.custom token(s) out of themes/groves/theme.json; the palette carries ${inPalette.length} role(s) slugged "${HAIRLINE_TOKEN_SLUG}" and settings.custom carries ${hairlines.length} hairline token(s) (${hairlines.length === 0 ? 'none' : hairlines.map((t) => `--wp--custom--${t.name} = ${t.value}`).join(', ')}); the accepted custom spellings are ${[...HAIRLINE_TOKEN_NAMES].join(', ')}`;
  const failures = [];
  if (inPalette.length > 0) {
    failures.push(`the hairline is declared as a BRAND COLOUR ROLE in settings.color.palette (${inPalette.map((e) => `${e.slug} = ${typeof e.color === 'string' ? e.color : 'no colour declared'}`).join(', ')}), which permanently widens the thirteen role brand traceability contract to a colour brand/ss-tokens.css never compiled`);
  }
  if (hairlines.length === 0) {
    failures.push('settings.custom declares no hairline token at all, so a stylesheet drawing a rule or a hatch has nothing to resolve through and can only reach for a literal, which is the one thing theme law 1 forbids in style.css');
  }
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: the hairline colour this pass introduces lives under settings.custom as a working token and NOT in settings.color.palette as a brand role. WORLD: ${denominator}. FAILURE: ${failures.join('; ')}.` };
  }
  return { ok: true, message: `${denominator}: the hairline is a custom token and the brand palette is untouched` };
}
const judgeHairlineDrawer = sealed('judgeHairlineDrawer', judgeHairlineDrawerRaw);

// ===========================================================================
// Judgement one-e: the retired block style is GONE.
//
// The other half of the styles.blocks re-cut. Without this, the trade could
// be recorded and never taken: the ratchet no longer requires the retired key
// to survive, so a fragment that simply left it in place would pass. It also
// keeps the live rod honest, because the exemption naming that block was
// removed from tests-live/pages-and-blocks.test.mjs in the same breath, and
// an exemption naming a block nobody styles excuses nothing.
// ===========================================================================

const RETIRED_BLOCK_NAMESPACE_RE = /^candypress\//;

function judgeRetiredBlockGoneRaw(blocks, namespaceRe) {
  if (blocks === null || typeof blocks !== 'object' || Array.isArray(blocks)) {
    return { ok: false, message: 'CONTRACT: theme.json declares styles.blocks as an object this rod can read. WORLD: it is not an object at all. FAILURE: a set that could not be read cannot be proven to have lost anything.' };
  }
  const keys = Object.keys(blocks);
  const strays = keys.filter((k) => namespaceRe.test(k));
  const denominator = `examined all ${keys.length} styles.blocks key(s) (${keys.length === 0 ? 'none' : keys.join(', ')}) against the pattern ${String(namespaceRe)}`;
  if (keys.length === 0) {
    return { ok: false, message: `CONTRACT: styles.blocks carries the block styles this theme ships and none from another project's vocabulary. WORLD: ${denominator} and it is empty. FAILURE: an empty object satisfies "no candypress key" for the wrong reason, and this pass must not be able to empty styles.blocks and pass.` };
  }
  if (strays.length > 0) {
    return { ok: false, message: `CONTRACT: styles.blocks carries NO key in the candypress namespace. Those blocks belong to another project; this theme renders none of them, no template, part or pattern emits one, and a style for a block that cannot render is dead weight in the single file a re-skin rewrites. WORLD: ${denominator}. FAILURE: ${strays.length} of ${keys.length} key(s) still declare a style for a block this theme cannot render: ${strays.join(', ')}.` };
  }
  return { ok: true, message: `${denominator}: none of the ${keys.length} keys names a block from another project's vocabulary` };
}
const judgeRetiredBlockGone = sealed('judgeRetiredBlockGone', judgeRetiredBlockGoneRaw);

// ===========================================================================
// Judgement one-f: every core block this theme RENDERS and this pass is
// answerable for carries a styles.blocks entry.
//
// THE DENOMINATOR IS READ OUT OF THE BLOCK MARKUP, not typed. Every
// <!-- wp:name --> in themes/groves/templates, parts and patterns is parsed,
// normalised (WordPress omits the `core/` prefix in serialised markup), and
// that rendered set is what this contract counts against. Two things follow,
// and both matter:
//
//   1. The rung CANNOT buy green by styling more blocks. The ratio is
//      "how many of the blocks I am answerable for and actually render are
//      styled", and styling core/table changes neither side of it.
//   2. The rung CANNOT buy green by REMOVING a block from a template. If
//      core/post-excerpt stops being rendered, the first limb fails and says
//      so, rather than the denominator quietly shrinking by one and the
//      remainder reading clean. That is the denominator collapse this repo
//      has shipped before, and it is the reason this limb exists.
// ===========================================================================

const WP_BLOCK_TOKEN_RE = /<!--\s*\/?wp:([a-zA-Z0-9/_-]+)/g;

function normaliseBlockName(name) {
  return name.includes('/') ? name : `core/${name}`;
}

function collectRenderedBlockNames(dirs) {
  const files = [];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    const stack = [dir];
    while (stack.length > 0) {
      const at = stack.pop();
      for (const entry of fs.readdirSync(at, { withFileTypes: true })) {
        const full = path.join(at, entry.name);
        if (entry.isDirectory()) stack.push(full);
        else files.push(full);
      }
    }
  }
  const names = new Map();
  let read = 0;
  for (const f of files) {
    const text = readTextOrNull(f);
    if (text === null) continue;
    read += 1;
    WP_BLOCK_TOKEN_RE.lastIndex = 0;
    let m;
    while ((m = WP_BLOCK_TOKEN_RE.exec(text)) !== null) {
      const name = normaliseBlockName(m[1]);
      if (!names.has(name)) names.set(name, []);
      const where = path.relative(REPO_ROOT, f);
      if (!names.get(name).includes(where)) names.get(name).push(where);
    }
  }
  return { names, filesFound: files.length, filesRead: read };
}

function judgeRenderedBlocksStyledRaw(rendered, blocks, required) {
  const styled = blocks !== null && typeof blocks === 'object' && !Array.isArray(blocks) ? Object.keys(blocks) : null;
  if (rendered.filesRead === 0) {
    return { ok: false, message: `CONTRACT: this theme's templates, parts and patterns are readable, because the set of blocks it renders is read out of them. WORLD: walked ${rendered.filesFound} file(s) and read ${rendered.filesRead}. FAILURE: a denominator taken from files nobody could open is not a denominator.` };
  }
  if (styled === null) {
    return { ok: false, message: `CONTRACT: theme.json declares styles.blocks. WORLD: read ${rendered.names.size} distinct block type(s) out of ${rendered.filesRead} markup file(s) and styles.blocks is not an object at all. FAILURE: with no styles.blocks every core block on every page renders at user agent defaults on a near black ground.` };
  }
  const notRendered = required.filter((b) => !rendered.names.has(b));
  const inScope = required.filter((b) => rendered.names.has(b));
  const unstyled = inScope.filter((b) => !styled.includes(b));
  const denominator = `read ${rendered.names.size} distinct block type(s) out of ${rendered.filesRead} of ${rendered.filesFound} markup file(s) under themes/groves/{templates,parts,patterns}; of the ${required.length} core block(s) this pass is answerable for, ${inScope.length} are really rendered by this theme and are the set counted over; styles.blocks declares ${styled.length} styled type(s)`;
  const failures = [];
  if (notRendered.length > 0) {
    failures.push(`${notRendered.length} of the ${required.length} block(s) this pass is answerable for are rendered NOWHERE in this theme (${notRendered.join(', ')}), which shrinks the set this contract counts over; a denominator that collapses is not a contract that was satisfied`);
  }
  if (unstyled.length > 0) {
    failures.push(`${unstyled.length} of the ${inScope.length} rendered block(s) carry no styles.blocks entry at all (${unstyled.map((b) => `${b}, rendered in ${rendered.names.get(b).join(', ')}`).join('; ')}); unstyled, each renders at USER AGENT DEFAULTS, which on this near black ground means dark text on a dark field: present in the DOM and invisible to a reader`);
  }
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every core block this theme actually renders and this pass is answerable for carries a styles.blocks entry. WORLD: ${denominator}. FAILURE: ${failures.join('; ')}.` };
  }
  return { ok: true, message: `${denominator}: all ${inScope.length} are styled` };
}
const judgeRenderedBlocksStyled = sealed('judgeRenderedBlocksStyled', judgeRenderedBlocksStyledRaw);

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

// The exact shape the four SURVIVING already styled blocks carry before this
// rung, read out of themes/groves/theme.json at authoring time and pinned
// here.
//
// The fifth, `candypress/sweet-hours`, is retired by this pass. The shape
// it carried is quoted here rather than deleted, so a reader can see exactly
// what left the file and satisfy themselves that nothing else did:
//
//   "candypress/sweet-hours": {
//     "border": { "color": "var(--wp--preset--color--border)",
//                 "radius": "8px", "style": "solid", "width": "2px" },
//     "color":  { "background": "var(--wp--preset--color--surface)",
//                 "text": "var(--wp--preset--color--ink)" },
//     "shadow": "var(--wp--preset--shadow--sm)",
//     "spacing": { "padding": { "top": "var(--wp--preset--spacing--50)",
//                               "right": "var(--wp--preset--spacing--50)",
//                               "bottom": "var(--wp--preset--spacing--50)",
//                               "left": "var(--wp--preset--spacing--50)" } },
//     "typography": { "fontFamily": "var(--wp--preset--font-family--body)" }
//   }
const EXISTING_BLOCK_STYLES = {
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
  ['judgeGrowablePresetSet', judgeGrowablePresetSet],
  ['judgePaletteHueNames', judgePaletteHueNames],
  ['judgeHairlineDrawer', judgeHairlineDrawer],
  ['judgeRetiredBlockGone', judgeRetiredBlockGone],
  ['judgeRenderedBlocksStyled', judgeRenderedBlocksStyled],
  ['judgeBlockRatchet', judgeBlockRatchet],
  ['judgeExistingBlockValues', judgeExistingBlockValues],
  ['judgeNewEntryLiterals', judgeNewEntryLiterals],
];

// ===========================================================================
// The contracts.
// ===========================================================================

test('theme.json blocks: styles.blocks keeps the four block styles that survive this pass, having deliberately retired candypress/sweet-hours, and grows to cover the core blocks the theme renders', () => {
  const json = themeJsonOrFail();
  const styles = json.styles && typeof json.styles === 'object' ? json.styles : {};
  const verdict = judgeBlockRatchet(styles.blocks, EXISTING_BLOCK_KEYS);
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json blocks: the four surviving block styles keep the exact values they carry today, because this pass styles blocks that were never styled, retires one it can never render, and restyles nothing', () => {
  const json = themeJsonOrFail();
  const styles = json.styles && typeof json.styles === 'object' ? json.styles : {};
  const verdict = judgeExistingBlockValues(styles.blocks, EXISTING_BLOCK_ENTRIES);
  assert.ok(verdict.ok, verdict.message);
});

test(`theme.json blocks: styles.blocks carries no key in the ${RETIRED_BLOCK_KEY.split('/')[0]} namespace, because this pass retires a style for a block this theme renders nowhere`, () => {
  const json = themeJsonOrFail();
  const styles = json.styles && typeof json.styles === 'object' ? json.styles : {};
  const verdict = judgeRetiredBlockGone(styles.blocks, RETIRED_BLOCK_NAMESPACE_RE);
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json blocks: every core block this theme really renders and this pass is answerable for carries a styles.blocks entry, counted over the block list parsed out of the templates, parts and patterns', () => {
  const json = themeJsonOrFail();
  const styles = json.styles && typeof json.styles === 'object' ? json.styles : {};
  const rendered = collectRenderedBlockNames(BLOCK_MARKUP_DIRS);
  const verdict = judgeRenderedBlocksStyled(rendered, styles.blocks, REQUIRED_STYLED_CORE_BLOCKS);
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json presets: no palette role is named for a hue its own colour does not carry, judged by colour rather than by a list of known bad names', () => {
  const json = themeJsonOrFail();
  const palette = json.settings && json.settings.color ? json.settings.color.palette : null;
  const verdict = judgePaletteHueNames(palette);
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json presets: the hairline colour this pass introduces lives under settings.custom as a working token and not in settings.color.palette as a fourteenth brand role', () => {
  const json = themeJsonOrFail();
  const settings = json.settings && typeof json.settings === 'object' ? json.settings : {};
  const palette = settings.color ? settings.color.palette : null;
  const verdict = judgeHairlineDrawer(palette, settings.custom);
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json presets: the colour palette is identical to the compiled brand, slug and hex, compared in both directions over all thirteen roles', () => {
  const json = themeJsonOrFail();
  const palette = json.settings && json.settings.color ? json.settings.color.palette : null;
  const verdict = judgePresetSet('settings.color.palette', palette, EXPECTED_PALETTE, 'color');
  assert.ok(verdict.ok, verdict.message);
});

test('theme.json presets: the five compiled font size steps keep their exact slugs and values and the type ramp may grow, while the font families and the spacing sizes stay identical to the compiled brand in both directions and may not', () => {
  const json = themeJsonOrFail();
  const typography = json.settings && json.settings.typography ? json.settings.typography : {};
  const spacing = json.settings && json.settings.spacing ? json.settings.spacing : {};
  const verdicts = [
    // RE-CUT: fontSizes alone moves from "identical" to "keeps its compiled
    // steps by value and MAY GROW". The type ramp is the subject of this pass.
    ['settings.typography.fontSizes', judgeGrowablePresetSet('settings.typography.fontSizes', typography.fontSizes, EXPECTED_FONT_SIZES, 'size')],
    // UNCHANGED, deliberately. A pass about type has no business adding a
    // typeface or a spacing step, and these two stay pinned in both
    // directions so an addition to either is as loud as a deletion.
    ['settings.typography.fontFamilies', judgePresetSet('settings.typography.fontFamilies', typography.fontFamilies, EXPECTED_FONT_FAMILIES, 'fontFamily')],
    ['settings.spacing.spacingSizes', judgePresetSet('settings.spacing.spacingSizes', spacing.spacingSizes, EXPECTED_SPACING_SIZES, 'size')],
  ];
  const bad = verdicts.filter(([, v]) => !v.ok);
  assert.equal(
    bad.length,
    0,
    `CONTRACT: the ${EXPECTED_FONT_SIZES.length} compiled font size step(s) keep their exact slugs and values and the ramp may gain steps; the ${EXPECTED_FONT_FAMILIES.length} font famil(ies) and the ${EXPECTED_SPACING_SIZES.length} spacing step(s) are unchanged in BOTH directions and may gain nothing. WORLD: ${verdicts.length - bad.length} of ${verdicts.length} vocabulary comparison(s) hold. FAILURE: ${bad.map(([name, v]) => `[${name}] ${v.message}`).join(' || ')}`,
  );
});

// LEFT ALONE ON PURPOSE. The look pass's own fragment violates this rod in
// four places: core/navigation.letterSpacing "0.18em",
// core/site-title.letterSpacing "0.3em", core/image.border.radius "0" and
// core/post-featured-image.border.radius "0". The rod is CORRECT and the
// fragment is wrong; routing those four through presets is the
// implementation's job. It is NOT widened to admit an em or a bare zero, and
// the exemption set it scans against stays at the five entries that predate
// this rung rather than shrinking to the four that survive it.
test('theme.json blocks: no value under a newly styled block is a literal hex, a literal font family or a literal pixel measure, and everything resolves through a preset', () => {
  const json = themeJsonOrFail();
  const styles = json.styles && typeof json.styles === 'object' ? json.styles : {};
  const verdict = judgeNewEntryLiterals(styles.blocks, LEGACY_UNSCANNED_KEYS);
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

test('control rod: the block ratchet catches a styles.blocks that dropped a surviving key, catches one that grew nothing, catches an entry declaring no style, and passes an object that kept all four and gained one', () => {
  const grown = { ...EXISTING_BLOCK_STYLES, 'core/search': { color: { text: 'var(--wp--preset--color--ink)' } } };
  const rGrown = judgeBlockRatchet(grown, EXISTING_BLOCK_KEYS);
  assert.equal(rGrown.ok, true, `an object that kept all four survivors and gained one must pass: ${rGrown.message}`);
  assert.match(rGrown.message, /examined 5 styles\.blocks key\(s\): 4 of the 4 this theme already styled are kept/, 'the passing message must report its own denominator on both axes');

  const overwritten = { 'core/search': { color: { text: 'var(--wp--preset--color--ink)' } } };
  const rOver = judgeBlockRatchet(overwritten, EXISTING_BLOCK_KEYS);
  assert.equal(rOver.ok, false, `THE MERGE DEFECT: a fragment applied by overwriting styles.blocks rather than merging into it styles the new block perfectly and silently deletes four: ${rOver.message}`);
  assert.match(rOver.message, /4 block\(s\) the theme already styled are no longer styled at all/, 'the failure must say what was lost, not only what was gained');

  // The re-cut, proven rather than asserted in prose: the retired key is
  // no longer OWED, so an object without it passes the ratchet, and the rod
  // that requires it to be GONE is a separate contract driven below. If these
  // two were one judgement the trade could be recorded and never taken.
  const withoutRetired = judgeBlockRatchet({ ...EXISTING_BLOCK_STYLES, 'core/search': { color: { text: 'var(--wp--preset--color--ink)' } } }, EXISTING_BLOCK_KEYS);
  assert.equal(withoutRetired.ok, true, `the ratchet must no longer demand ${RETIRED_BLOCK_KEY}, which this pass deliberately retires: ${withoutRetired.message}`);
  const stillDemandingRetired = judgeBlockRatchet({ ...EXISTING_BLOCK_STYLES, 'core/search': { color: { text: 'var(--wp--preset--color--ink)' } } }, [RETIRED_BLOCK_KEY, ...EXISTING_BLOCK_KEYS]);
  assert.equal(stillDemandingRetired.ok, false, 'and the ratchet must still be able to demand a key: handed the pre-pass baseline it fires on exactly the same object, which proves the change above is a change of contract and not a check that stopped working');

  const unchanged = judgeBlockRatchet({ ...EXISTING_BLOCK_STYLES }, EXISTING_BLOCK_KEYS);
  assert.equal(unchanged.ok, false, 'the survivors and nothing new must be caught: the core blocks the templates render would sit at user agent defaults on a near black ground');
  assert.match(unchanged.message, /styles\.blocks gained nothing/, 'the failure must say that nothing was added rather than reporting a merge problem');

  const hollow = { ...EXISTING_BLOCK_STYLES, 'core/search': {} };
  assert.equal(judgeBlockRatchet(hollow, EXISTING_BLOCK_KEYS).ok, false, 'a key that declares no style at all is a key that styles nothing, and it must not read as coverage');
  assert.equal(judgeBlockRatchet(null, EXISTING_BLOCK_KEYS).ok, false, 'an absent styles.blocks must fail rather than pass quietly');
});

test('control rod: the existing value comparison catches a restyled block that kept its key, passes the values the theme carries today, and refuses a comparison it made against nothing', () => {
  const same = judgeExistingBlockValues({ ...EXISTING_BLOCK_STYLES }, EXISTING_BLOCK_ENTRIES);
  assert.equal(same.ok, true, `the values the theme carries today must pass: ${same.message}`);
  assert.match(same.message, /compared 4 of 4 already styled block\(s\)/, 'the passing message must report its own denominator');

  const restyled = {
    ...EXISTING_BLOCK_STYLES,
    'core/separator': { color: { text: 'var(--wp--preset--color--accent)' } },
  };
  const rRestyled = judgeExistingBlockValues(restyled, EXISTING_BLOCK_ENTRIES);
  assert.equal(rRestyled.ok, false, `a block this rung was not asked to touch, quietly restyled while keeping its key, must be caught: ${rRestyled.message}`);
  assert.match(rRestyled.message, /core\/separator no longer declares what it declared before this rung/, 'the failure must name the block that moved');

  assert.equal(judgeExistingBlockValues({}, EXISTING_BLOCK_ENTRIES).ok, false, 'an empty object must fail rather than pass on four comparisons it never made');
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
  const rClean = judgeNewEntryLiterals(clean, LEGACY_UNSCANNED_KEYS);
  assert.equal(rClean.ok, true, `an entry whose every value resolves through a preset must pass: ${rClean.message}`);
  assert.match(rClean.message, /scanned 8 leaf value\(s\) under the 1 newly styled block\(s\)/, 'the passing message must report its own denominator');

  const hexed = { ...EXISTING_BLOCK_STYLES, 'core/search': { color: { background: '#1b1817' } } };
  const rHex = judgeNewEntryLiterals(hexed, LEGACY_UNSCANNED_KEYS);
  assert.equal(rHex.ok, false, `a literal hex renders IDENTICALLY to the preset that resolves to it, so no visual test can tell them apart and this is the only place it can be caught: ${rHex.message}`);
  assert.match(rHex.message, /a literal colour, which no re skin will ever update/, 'the failure must classify what kind of literal it found');

  const stacked = { ...EXISTING_BLOCK_STYLES, 'core/search': { typography: { fontFamily: '"Source Sans 3", Helvetica, sans-serif' } } };
  const rStack = judgeNewEntryLiterals(stacked, LEGACY_UNSCANNED_KEYS);
  assert.equal(rStack.ok, false, `a literal font stack survives a change of typeface untouched and must be caught: ${rStack.message}`);
  assert.match(rStack.message, /a literal font family/, 'the failure must classify the literal as a family rather than reporting it as an unknown value');

  const pixelled = { ...EXISTING_BLOCK_STYLES, 'core/search': { spacing: { padding: { top: '12px' } } } };
  const rPixel = judgeNewEntryLiterals(pixelled, LEGACY_UNSCANNED_KEYS);
  assert.equal(rPixel.ok, false, `a literal pixel measure stands outside the spacing scale the rest of the theme is built on: ${rPixel.message}`);
  assert.match(rPixel.message, /a literal pixel measure/, 'the failure must classify the literal as a measure');
  assert.match(rPixel.message, /core\/search\.spacing\.padding\.top/, 'the failure must name the path, however deep, or a reader has to search the file by hand');

  const rem = { ...EXISTING_BLOCK_STYLES, 'core/search': { spacing: { padding: { top: '1.5rem' } } } };
  assert.equal(judgeNewEntryLiterals(rem, LEGACY_UNSCANNED_KEYS).ok, false, 'a literal rem dodges a pixel scan and resolves through no scale either, so it is caught by the positive rule rather than by a list of forbidden units');

  const inherited = judgeNewEntryLiterals({ ...EXISTING_BLOCK_STYLES, 'core/search': { color: { text: 'var(--wp--preset--color--ink)' } } }, LEGACY_UNSCANNED_KEYS);
  assert.equal(inherited.ok, true, 'the two literal border widths that predate this rung sit in entries this scan deliberately does not read, and they must not fail this rung');
  assert.match(inherited.message, /deliberately NOT scanning the 5 entries this theme already carried/, 'the scoped exemption must be visible in the denominator, because an exemption nobody can see is a hole');

  const nothingNew = judgeNewEntryLiterals({ ...EXISTING_BLOCK_STYLES }, LEGACY_UNSCANNED_KEYS);
  assert.equal(nothingNew.ok, false, "today's shape, no new entry at all, must fail rather than pass on a scan that read nothing");
  assert.match(nothingNew.message, /there is nothing to scan/, 'the empty failure must say the scan was empty rather than reporting the fragment as clean');
});

test('control rod: the growable ramp comparison catches a retuned compiled step, a dropped one and a duplicate, passes the compiled ramp untouched, passes a ramp that gained steps, and refuses an empty or unreadable one', () => {
  const untouched = judgeGrowablePresetSet('a fixture ramp', EXPECTED_FONT_SIZES.map((e) => ({ ...e })), EXPECTED_FONT_SIZES, 'size');
  assert.equal(untouched.ok, true, `the compiled ramp untouched must pass: ${untouched.message}`);
  assert.match(untouched.message, /the ramp has grown by 0 step\(s\)/, 'the passing message must report how far the ramp grew, even when it grew not at all');

  // THE EXCHANGE ITSELF: the strict comparison refuses this and the
  // growable one accepts it. Both are exercised on the SAME fixture so the
  // trade is visible rather than asserted.
  const grown = [...EXPECTED_FONT_SIZES, { slug: 'x-small', size: '0.75rem' }, { slug: 'xxx-large', size: 'clamp(3.5rem, 8vw, 8.25rem)' }];
  const rGrown = judgeGrowablePresetSet('a fixture ramp', grown, EXPECTED_FONT_SIZES, 'size');
  assert.equal(rGrown.ok, true, `a ramp that kept all five compiled steps and gained a caption tier and a display tier must pass: ${rGrown.message}`);
  assert.match(rGrown.message, /grown by 2 step\(s\) \(x-small, xxx-large\)/, 'the passing message must NAME what was added, because growth that nobody can see in the denominator is how a vocabulary quietly doubles');
  assert.equal(judgePresetSet('a fixture ramp', grown, EXPECTED_FONT_SIZES, 'size').ok, false, 'and the strict comparison must still refuse that same ramp, which is exactly what was traded and why this re-cut is a re-cut rather than a deletion');

  const retuned = judgeGrowablePresetSet('a fixture ramp', EXPECTED_FONT_SIZES.map((e) => (e.slug === 'medium' ? { ...e, size: '1.125rem' } : e)), EXPECTED_FONT_SIZES, 'size');
  assert.equal(retuned.ok, false, `THE DEFECT THIS RE-CUT MUST NOT LET THROUGH: a compiled step keeping its slug and changing its value renders as a slightly different page and silently breaks the re-skin: ${retuned.message}`);
  assert.match(retuned.message, /medium declares "1\.125rem" where the compiled brand declares "1\.0625rem"/, 'the failure must print both sides of the comparison');

  const droppedStep = judgeGrowablePresetSet('a fixture ramp', EXPECTED_FONT_SIZES.filter((e) => e.slug !== 'small'), EXPECTED_FONT_SIZES, 'size');
  assert.equal(droppedStep.ok, false, `a compiled step that vanished must still be caught, growth or no growth: ${droppedStep.message}`);
  assert.match(droppedStep.message, /1 of 5 compiled slug\(s\) are gone: small/, 'the failure must report how many of how many went missing');

  assert.equal(judgeGrowablePresetSet('a fixture ramp', [...EXPECTED_FONT_SIZES, { slug: 'large', size: '1.75rem' }], EXPECTED_FONT_SIZES, 'size').ok, false, 'a slug declared twice resolves to whichever entry the compiler reads last, which is not a decision anybody made');
  assert.equal(judgeGrowablePresetSet('a fixture ramp', [], EXPECTED_FONT_SIZES, 'size').ok, false, 'an empty ramp must fail rather than pass on a comparison with nothing in it');
  assert.equal(judgeGrowablePresetSet('a fixture ramp', null, EXPECTED_FONT_SIZES, 'size').ok, false, 'a ramp that is absent altogether must fail rather than pass quietly');
});

test('control rod: the hue-name judgement catches a red called Sky, a blue called Grape and an oxblood called Pink, passes a red called Red and an oxblood called Oxblood, and refuses a palette carrying no hue claim at all', () => {
  const role = (name, slug, color) => ({ name, slug, color });

  // The instrument first, over the two axes separately, so a failure below is
  // readable. Hue alone would clear the worst of the three.
  const pinkOnOxblood = hueWordMatches('pink', '#7e2026');
  assert.equal(pinkOnOxblood.ok, false, 'an oxblood called Pink must be caught, and it is the interesting case: by HUE alone the two are six degrees apart and only lightness separates them');
  assert.match(pinkOnOxblood.why, /lightness is 31 percent against 88/, 'the failure must say which axis missed and by how much, or a reader cannot tell a wrong name from a wrong tolerance');
  assert.equal(hueWordMatches('sky', '#a92e33').ok, false, 'a red called Sky must be caught on hue');
  assert.equal(hueWordMatches('grape', '#6c8eb4').ok, false, 'a blue called Grape must be caught on hue');
  assert.equal(hueWordMatches('pink', '#ffc0cb').ok, true, 'a real pink called Pink must PASS, or this judgement can only ever print red');
  assert.equal(hueWordMatches('sky', '#87ceeb').ok, true, 'a real sky blue called Sky must PASS');
  assert.equal(hueWordMatches('red', '#a92e33').ok, true, 'the same red, renamed honestly, must PASS: the rod judges the claim and not the colour');
  assert.equal(hueWordMatches('oxblood', '#7e2026').ok, true, 'and the same oxblood, renamed honestly, must PASS');
  assert.equal(hueWordMatches('blue', '#6c8eb4').ok, true, 'and the same blue, renamed honestly, must PASS');
  assert.equal(hueWordMatches('green', '#808080').ok, false, 'a neutral grey called Green carries no hue at all and must be caught rather than compared against a hue it does not have');

  // The denominator is chosen by the NAME and judged by the COLOUR, never the
  // other way round, so a role named for its job is out of scope.
  assert.deepEqual(hueWordsIn('Raised Surface'), [], 'a role named for its job makes no hue claim and must not be dragged into the denominator');
  assert.deepEqual(hueWordsIn('Ink Soft'), [], 'nor must a role named for its material');
  assert.deepEqual(hueWordsIn('Accent Sky'), ['sky'], 'a name carrying a hue word must be picked up');
  assert.deepEqual(hueWordsIn('Print Blue'), ['blue'], 'and so must a hue word sitting second in a two word name');

  const liarPalette = [
    role('Canvas', 'bg', '#131110'),
    role('Accent Pink', 'accent', '#7e2026'),
    role('Accent Sky', 'accent-2', '#a92e33'),
    role('Accent Grape', 'accent-3', '#6c8eb4'),
  ];
  const rLiar = judgePaletteHueNames(liarPalette);
  assert.equal(rLiar.ok, false, `THE DEFECT: three roles whose only human readable label names a hue they do not carry. The client is told to use Accent Sky and gets a red one: ${rLiar.message}`);
  assert.match(rLiar.message, /3 of 3 name a hue their colour does not carry/, 'the failure must report how many of how many, taken from the names rather than from the colours');
  assert.match(rLiar.message, /read 4 palette role\(s\)/, 'the failure must report the whole palette it read, so the reader can see the roles that made no claim');

  const honestPalette = [
    role('Canvas', 'bg', '#131110'),
    role('Oxblood', 'accent', '#7e2026'),
    role('Stamp Red', 'accent-2', '#a92e33'),
    role('Print Blue', 'accent-3', '#6c8eb4'),
    role('Sage', 'positive', '#94a87b'),
    role('Amber', 'warning', '#c79a5e'),
    role('Rust', 'danger', '#c6512c'),
  ];
  const rHonest = judgePaletteHueNames(honestPalette);
  assert.equal(rHonest.ok, true, `a palette whose every hue word matches its own colour must PASS, or this rod can only ever print red and no rename could ever close it: ${rHonest.message}`);
  assert.match(rHonest.message, /6 of them carry a hue word/, 'the passing message must report the denominator it counted over');

  const noClaims = judgePaletteHueNames([role('Canvas', 'bg', '#131110'), role('Ink', 'ink', '#f4efe6')]);
  assert.equal(noClaims.ok, false, 'a palette naming no hue at all collapses this contract\'s denominator to zero, and a denominator of zero satisfies it whatever the colours are');
  assert.match(noClaims.message, /a denominator of zero satisfies this contract/, 'the collapsed denominator must be reported as a collapsed denominator rather than as a clean palette');

  assert.equal(judgePaletteHueNames([]).ok, false, 'an empty palette must fail rather than pass on a check with nothing in it');
  assert.equal(judgePaletteHueNames(null).ok, false, 'a palette that is absent altogether must fail rather than pass quietly');
});

test('control rod: the hairline drawer judgement catches the token declared as a fourteenth brand role, catches it missing from settings.custom altogether, and passes it declared as a custom token', () => {
  const brandPalette = EXPECTED_PALETTE.map((e) => ({ ...e }));
  const custom = { radius: { md: '4px' }, border: { ink: '#ddd5c7' } };

  const sound = judgeHairlineDrawer(brandPalette, custom);
  assert.equal(sound.ok, true, `a hairline declared under settings.custom, with the brand palette untouched, must PASS: ${sound.message}`);
  assert.match(sound.message, /read 13 palette role\(s\)/, 'the passing message must report the palette it read');
  assert.match(sound.message, /--wp--custom--border--ink = #ddd5c7/, 'the passing message must name the token it found, so a reader can see it is the right one');

  const asRole = judgeHairlineDrawer([...brandPalette, { slug: 'border-ink', color: '#ddd5c7', name: 'Hairline on Paper' }], custom);
  assert.equal(asRole.ok, false, `THE DEFECT THE DESIGN RETURN SHIPS: a working token declared as a fourteenth BRAND ROLE, which permanently widens a thirteen role traceability contract: ${asRole.message}`);
  assert.match(asRole.message, /widens the thirteen role brand traceability contract/, 'the failure must say what it costs, not merely that it is in the wrong place');

  const nowhere = judgeHairlineDrawer(brandPalette, { radius: { md: '4px' } });
  assert.equal(nowhere.ok, false, `both directions: absent from the palette AND absent from custom means the stylesheet has nothing to resolve through and can only reach for a literal: ${nowhere.message}`);
  assert.match(nowhere.message, /settings\.custom declares no hairline token at all/, 'the failure must say the token is missing rather than reporting the palette as clean');

  const both = judgeHairlineDrawer([...brandPalette, { slug: 'border-ink', color: '#ddd5c7', name: 'Hairline on Paper' }], custom);
  assert.equal(both.ok, false, 'declaring it in both drawers is the widening this rod refuses, not a belt and braces');

  const camel = judgeHairlineDrawer(brandPalette, { borderInk: '#ddd5c7' });
  assert.equal(camel.ok, true, `the flattening must follow WordPress: camelCase compiles to a kebab token and is the same declaration: ${camel.message}`);
  assert.equal(judgeHairlineDrawer(brandPalette, null).ok, false, 'settings.custom absent altogether must fail rather than pass quietly');
});

test('control rod: the rendered-block coverage judgement takes its denominator from block markup, catches an unstyled rendered block, catches a block that stopped being rendered, and passes a theme that styles every one it renders', () => {
  const markup = (names) => names.map((n) => `<!-- wp:${n.replace(/^core\//, '')} --><!-- /wp:${n.replace(/^core\//, '')} -->`).join('\n');
  const renderedFrom = (names) => ({
    names: new Map(names.map((n) => [n, ['a fixture template']])),
    filesFound: 1,
    filesRead: 1,
  });
  const required = ['core/navigation', 'core/site-title', 'core/image'];

  const styledAll = { 'core/navigation': { color: {} }, 'core/site-title': { color: {} }, 'core/image': { border: {} } };
  const rGood = judgeRenderedBlocksStyled(renderedFrom([...required, 'core/group']), styledAll, required);
  assert.equal(rGood.ok, true, `a theme styling every block it renders must PASS, or this rod can only ever print red: ${rGood.message}`);
  assert.match(rGood.message, /read 4 distinct block type\(s\)/, 'the passing message must report the denominator it read out of the markup');
  assert.match(rGood.message, /3 are really rendered by this theme and are the set counted over/, 'the passing message must say how many of the required blocks the theme actually renders');

  const rUnstyled = judgeRenderedBlocksStyled(renderedFrom(required), { 'core/navigation': { color: {} } }, required);
  assert.equal(rUnstyled.ok, false, `THE LEAK: a block the theme renders and does not style falls back to user agent defaults, which on a near black ground is dark text on a dark field: ${rUnstyled.message}`);
  assert.match(rUnstyled.message, /2 of the 3 rendered block\(s\) carry no styles\.blocks entry/, 'the failure must report how many of how many');
  assert.match(rUnstyled.message, /core\/site-title, rendered in a fixture template/, 'the failure must name the block AND where it renders, or an implementer cannot find it');

  // The denominator collapse this limb exists for: dropping a block from a
  // template would otherwise shrink the set and let the remainder read clean.
  const rCollapsed = judgeRenderedBlocksStyled(renderedFrom(['core/navigation', 'core/site-title']), styledAll, required);
  assert.equal(rCollapsed.ok, false, 'removing a block from every template must FAIL rather than silently shrink the denominator by one and leave the remainder reading green');
  assert.match(rCollapsed.message, /rendered NOWHERE in this theme \(core\/image\)/, 'the collapse must be reported as a collapse and must name what went missing');

  // Styling MORE blocks must not move either side of the ratio.
  const rPadded = judgeRenderedBlocksStyled(renderedFrom(required), { ...styledAll, 'core/table': {}, 'core/gallery': {} }, required);
  assert.equal(rPadded.ok, true, 'styling blocks beyond the required set is allowed and must not be the thing that closes this contract');
  assert.match(rPadded.message, /styles\.blocks declares 5 styled type\(s\)/, 'and the padding must be visible in the denominator rather than invisible in a ratio');
  const rPaddedButMissing = judgeRenderedBlocksStyled(renderedFrom(required), { 'core/table': {}, 'core/gallery': {}, 'core/quote': {}, 'core/code': {}, 'core/list': {} }, required);
  assert.equal(rPaddedButMissing.ok, false, 'THE GREEN THIS RUNG MUST NOT BE ABLE TO BUY: five styled blocks, none of them one of the three owed, must still fail');

  assert.equal(judgeRenderedBlocksStyled({ names: new Map(), filesFound: 12, filesRead: 0 }, styledAll, required).ok, false, 'a walk that could read no markup file at all must fail: a denominator taken from files nobody opened is not a denominator');
  assert.equal(judgeRenderedBlocksStyled(renderedFrom(required), null, required).ok, false, 'a theme declaring no styles.blocks at all must fail rather than pass quietly');

  // And the parser itself, driven over real markup text in both spellings,
  // because WordPress omits the core/ prefix when it serialises a block.
  const parsed = markup(['core/navigation', 'core/post-excerpt']);
  assert.match(parsed, /<!-- wp:navigation -->/, 'sanity: the fixture must really use the prefixless spelling WordPress emits');
  assert.equal(normaliseBlockName('navigation'), 'core/navigation', 'a prefixless block name must normalise to its core name, or every core block in every template reads as unrendered');
  assert.equal(normaliseBlockName('groves-details/licence-details'), 'groves-details/licence-details', 'and a namespaced block name must be left exactly as it is');
});

test('control rod: the rendered-block denominator really is read off this theme, so the contract above is measured against the artifact and not against a list typed into this file', () => {
  const rendered = collectRenderedBlockNames(BLOCK_MARKUP_DIRS);
  assert.ok(
    rendered.filesRead > 0,
    `CONTRACT: themes/groves/{templates,parts,patterns} carry the block markup this theme renders. WORLD: walked ${rendered.filesFound} file(s) and read ${rendered.filesRead}. FAILURE: a denominator read from nothing is not a denominator, and the contract above would be measured against an empty set.`,
  );
  assert.ok(
    rendered.names.size > 0,
    `CONTRACT: that markup really parses into block names. WORLD: read ${rendered.filesRead} file(s) and parsed ${rendered.names.size} distinct block type(s). FAILURE: a parser that finds no block in a block theme is a broken instrument, and every coverage verdict taken through it would be vacuous.`,
  );
  assert.ok(
    rendered.names.has('core/group'),
    `CONTRACT: the parser reads the prefixless spelling WordPress serialises, so a core block is found under its core name. WORLD: parsed ${rendered.names.size} distinct block type(s) and core/group is not among them: ${[...rendered.names.keys()].slice(0, 20).join(', ')}. FAILURE: if the normalisation were wrong every core block would read as unrendered and the coverage contract's denominator would collapse to zero while printing green.`,
  );
});

test('control rod: every theme.json judgement in this file is published through the seal that refuses a diagnostic carrying an unresolved quantity', () => {
  const poisoned = sealed('a deliberately poisoned judgement', () => ({ ok: true, message: 'compared 13 slugs against undefined' }));
  assert.throws(() => poisoned(), /diagnostic hygiene FAILED/, 'a verdict whose own message proves it compared against a non value must be refused rather than printed, whichever way it points');
  const shapeless = sealed('a shapeless judgement', () => 'not a verdict at all');
  assert.throws(() => shapeless(), /is not a verdict/, 'a judgement returning something with no ok and no message must be refused rather than read as a pass');
  // The denominator is READ OFF THIS FILE rather than typed, because a typed
  // count is a number somebody has to remember to bump and a guard applied to
  // eight of nine judgements is not a guard. Every production judgement here
  // is declared as `function judgeXRaw(` at the top level and published as
  // `const judgeX = sealed('judgeX', judgeXRaw)`, so the set can be recovered
  // from the source and compared against the list.
  const source = readTextOrNull(fileURLToPath(import.meta.url));
  assert.ok(source !== null, 'this control rod must be able to read its own file to recover the set of judgements it is guarding');
  const declared = [...source.matchAll(/\nfunction (judge[A-Za-z]+)Raw\s*\(/g)].map((m) => m[1]);
  assert.ok(declared.length > 0, `CONTRACT: this file declares its judgements as top level judge...Raw functions. WORLD: read ${source.length} byte(s) and recovered ${declared.length}. FAILURE: a control rod that recovered no judgement examined nothing, and nothing is not a pass.`);
  const unsealed = declared.filter((name) => !source.includes(`const ${name} = sealed('${name}', ${name}Raw);`));
  assert.deepEqual(unsealed, [], `CONTRACT: every judgement declared in this file is published through the seal. WORLD: recovered ${declared.length} judgement(s) (${declared.join(', ')}) from ${source.length} byte(s) of source; ${declared.length - unsealed.length} of ${declared.length} are sealed. FAILURE: not sealed: ${unsealed.join(', ')}.`);
  assert.deepEqual(
    SEALED_JUDGEMENTS.map(([name]) => name).sort(),
    [...declared].sort(),
    `CONTRACT: the published list and the set this file declares are the same set. WORLD: the list carries ${SEALED_JUDGEMENTS.length} judgement(s) and the file declares ${declared.length}. FAILURE: a judgement could otherwise be added to the file and never exercised by this control rod at all.`,
  );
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
