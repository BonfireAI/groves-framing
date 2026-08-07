// Rod for RUNG 3 · LAYOUT (RED): the theme's measure system is inert.
//
// The site was stood up and opened in a real browser. Body text ran edge to
// edge, starting at x=0 in a 1568px viewport, giving a line length of
// roughly 200 characters. Measured in the rendered page:
//
//   --wp--style--root--padding-left:  var(--wp--preset--spacing--40)   <- IS emitted
//   padding-right: var(--wp--style--root--padding-right)               <- IS emitted
//   class="wp-site-blocks"                                             <- present
//   has-global-padding                                                 <- on 6 elements
//
// So the compiled theme.json is doing its job. The templates are not using
// it. Root cause: every group in every template is written as
// <!-- wp:group {"tagName":"main"} --> with no `layout` attribute. A group
// with no layout renders as a flow layout group, which receives neither the
// global padding nor the contentSize measure. theme.json declares
// layout.contentSize: 46rem and layout.wideSize: 72rem, and nothing in the
// theme ever opts into them, so the entire measure system is inert.
//
// WHY THE EXISTING ROD MISSED IT: rung 2's rod (tests/theme-structure.test.mjs)
// parses every template, checks that each <!-- wp:x --> is balanced and
// closed, that attribute JSON parses, and reports a block denominator. A
// group with no `layout` attribute is perfectly valid block grammar. That
// rod checked that the markup is well formed. It never checked that the
// markup opts in to the design system the compiled artifact provides. This
// is the third defect in this repository of exactly that shape: valid,
// parseable, green, and wrong.
//
// PINNED MEASURES, kept current: theme.json now declares
// layout.contentSize: 38rem and layout.wideSize: 76rem. The 46rem/72rem
// pair named above is the state this rod was authored against; the design
// rung that followed brought the reading column down to a 60 to 75
// character measure and widened the band the full bleed sections use. The
// assertions below only require both measures to be non-empty strings, so
// they are unaffected by the values themselves.
//
// Do NOT fix the templates here. A later cell does. If the templates are
// fixed in this file there is no red left to observe.
//
// No dependencies. node:test + node:assert/strict + node:fs/node:path only.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const THIS_FILE = fileURLToPath(import.meta.url);
const HERE = path.dirname(THIS_FILE);
const REPO_ROOT = path.resolve(HERE, '..');
const THEME_DIR = path.join(REPO_ROOT, 'themes/groves');
const TEMPLATES_DIR = path.join(THEME_DIR, 'templates');
const PARTS_DIR = path.join(THEME_DIR, 'parts');
const THEME_JSON_PATH = path.join(THEME_DIR, 'theme.json');

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

// ===========================================================================
// Shared block-grammar tokenizer, duplicated deliberately (each test file in
// this repo stands alone with no imports outside node:*, per
// tests/theme-structure.test.mjs's own convention).
// ===========================================================================

const BLOCK_TOKEN_RE = /<!--\s*(\/?)wp:([a-zA-Z0-9\/_-]+)((?:\s+\{[\s\S]*?\})?)\s*(\/?)-->/g;

// A block with no `layout` attribute renders as WordPress's default flow
// layout: no contentSize/wideSize constraint, no global padding class. Only
// layout.type === "constrained" pulls in theme.json's measures. This is the
// exact mechanism the browser measurement above observed failing.
function isConstrainedLayout(attrs) {
  return !!(attrs && attrs.layout && attrs.layout.type === 'constrained');
}

// The "primary content container" of a template or template part is
// identified the way WordPress itself identifies it: it is the block that
// renders the page's semantic landmark element (<main>, <header>, <footer>),
// carried by the group block's own `tagName` attribute. This is a rule
// derived from what a group block IS, not from a list of filenames, and it
// generalises across templates and parts without a per-file lookup table.
// A full-width band sibling with no landmark tagName is never a candidate,
// so legitimate full-width design is never flagged.
const LANDMARK_TAGNAMES = ['main', 'header', 'footer'];

// Returns only the DIRECT children of the document root (depth 0), not the
// full block tree. A nested group (a hero band inside <main>, a full-width
// band inside <main>) is deliberately invisible to this scan: only the
// template's own top-level containers are candidates for the primary
// content group.
function findTopLevelBlocks(text) {
  const blocks = [];
  const stack = [];
  BLOCK_TOKEN_RE.lastIndex = 0;
  let m;
  while ((m = BLOCK_TOKEN_RE.exec(text)) !== null) {
    const [, closingSlash, name, jsonRaw, selfClosingSlash] = m;
    if (closingSlash === '/') {
      stack.pop();
      continue;
    }
    if (stack.length === 0) {
      let attrs = null;
      const jsonText = jsonRaw.trim();
      if (jsonText.length > 0) {
        try {
          attrs = JSON.parse(jsonText);
        } catch {
          attrs = null;
        }
      }
      blocks.push({ name, attrs });
    }
    if (selfClosingSlash !== '/') stack.push(name);
  }
  return blocks;
}

function findPrimaryContentGroup(topLevelBlocks) {
  return (
    topLevelBlocks.find((b) => b.name === 'group' && b.attrs && LANDMARK_TAGNAMES.includes(b.attrs.tagName)) || null
  );
}

// Checks every file in filesMap for a primary content group and whether it
// declares a constrained layout. Reports its own denominator on both axes:
// filesExamined (how many files were actually readable) and groupsChecked
// (how many of those files actually had an identifiable primary group, so a
// file this rule cannot even locate a landmark in is visible in the count,
// not silently skipped).
function checkPrimaryGroupsConstrained(filesMap) {
  const issues = [];
  let filesExamined = 0;
  let groupsChecked = 0;
  for (const [name, text] of filesMap) {
    if (text === null || text === undefined) continue;
    filesExamined += 1;
    const topLevel = findTopLevelBlocks(text);
    const primary = findPrimaryContentGroup(topLevel);
    if (!primary) {
      issues.push(
        `${name}: no top-level group carrying a landmark tagName (main/header/footer) was found - cannot identify the primary content container`,
      );
      continue;
    }
    groupsChecked += 1;
    if (!isConstrainedLayout(primary.attrs)) {
      issues.push(
        `${name}: primary content group (tagName="${primary.attrs.tagName}") has no layout.type === "constrained" - it renders as a flow layout group, edge to edge, ignoring theme.json's contentSize/wideSize`,
      );
    }
  }
  return { filesExamined, groupsChecked, issues };
}

// Counts how many files across the set actually opt into a constrained
// layout at all, so a future edit that adds ONE constrained group and
// leaves the rest broken cannot quietly reset the measure system to inert.
function countConstrainedOptIns(filesMap) {
  let count = 0;
  for (const [, text] of filesMap) {
    if (!text) continue;
    const primary = findPrimaryContentGroup(findTopLevelBlocks(text));
    if (primary && isConstrainedLayout(primary.attrs)) count += 1;
  }
  return count;
}

function scanDirHtml(dir) {
  const map = new Map();
  if (!fs.existsSync(dir)) return map;
  for (const name of fs.readdirSync(dir).filter((n) => n.endsWith('.html'))) {
    map.set(name, readTextOrNull(path.join(dir, name)));
  }
  return map;
}

const REAL_TEMPLATES = scanDirHtml(TEMPLATES_DIR);
const REAL_PARTS = scanDirHtml(PARTS_DIR);

// ===========================================================================
// 1. drives-new-behavior - every template's primary content group must be
//    constrained, or theme.json's measures never apply to it
// ===========================================================================

test('layout: the top-level content group of every template declares a constrained layout (theme.json contentSize/wideSize only apply to layout.type "constrained")', () => {
  const { filesExamined, groupsChecked, issues } = checkPrimaryGroupsConstrained(REAL_TEMPLATES);
  assert.ok(filesExamined > 0, 'examined zero template files under themes/groves/templates - vacuous pass forbidden');
  assert.ok(
    groupsChecked > 0,
    `identified zero primary content groups across ${filesExamined} templates (a primary group is a top-level wp:group carrying tagName "main") - vacuous pass forbidden`,
  );
  assert.deepEqual(
    issues,
    [],
    `constrained-layout gaps (examined ${filesExamined} templates, ${groupsChecked} primary content groups checked, each identified as the top-level wp:group carrying tagName "main", the block that renders the semantic <main> landmark): ${issues.join('; ')}`,
  );
});

// ===========================================================================
// 2. drives-new-behavior - the header and footer parts have the same shape
//    and the same defect
// ===========================================================================

test('layout: the top-level content group of both template parts (header, footer) declares a constrained layout', () => {
  const { filesExamined, groupsChecked, issues } = checkPrimaryGroupsConstrained(REAL_PARTS);
  assert.ok(filesExamined > 0, 'examined zero template part files under themes/groves/parts - vacuous pass forbidden');
  assert.ok(
    groupsChecked > 0,
    `identified zero primary content groups across ${filesExamined} parts (identified by tagName "header" or "footer") - vacuous pass forbidden`,
  );
  assert.deepEqual(
    issues,
    [],
    `constrained-layout gaps (examined ${filesExamined} template parts, ${groupsChecked} primary content groups checked): ${issues.join('; ')}`,
  );
});

// ===========================================================================
// 3. pins-existing-behavior - the measures theme.json declares, already
//    present and correct; this rung never touches theme.json
// ===========================================================================

test('theme.json: declares settings.layout.contentSize and settings.layout.wideSize, non-empty (the measure system the templates are supposed to opt into)', () => {
  const raw = readTextOrNull(THEME_JSON_PATH);
  assert.ok(raw !== null, 'themes/groves/theme.json does not exist');
  let doc;
  try {
    doc = JSON.parse(raw);
  } catch (err) {
    assert.fail(`themes/groves/theme.json is not valid JSON: ${err.message}`);
  }
  const layout = doc && doc.settings && doc.settings.layout;
  assert.ok(layout, 'theme.json settings.layout is missing');
  assert.equal(typeof layout.contentSize, 'string', 'settings.layout.contentSize must be a string');
  assert.ok(layout.contentSize.length > 0, 'settings.layout.contentSize must be non-empty');
  assert.equal(typeof layout.wideSize, 'string', 'settings.layout.wideSize must be a string');
  assert.ok(layout.wideSize.length > 0, 'settings.layout.wideSize must be non-empty');
});

// ===========================================================================
// LOOK PASS · drives-new-behavior. THE FRAME MEASURE.
//
// CONTRACT: settings.layout.wideSize declares the frame the look pass sets,
// and that frame is 89rem. WordPress compiles that declaration into the
// custom property --wp--style--global--wide-size, which is the ONLY thing a
// wide-aligned band, a full-bleed plate or an edge-to-edge photo band has to
// sit in. A design that draws its bands at one width while the theme declares
// another does not render as designed: the band silently falls back to the
// narrower frame and every plate in it is cropped by a measure nobody chose.
//
// WORLD at authoring time: the theme declares 76rem, the measure the earlier
// design rung set for a reading-column layout. 76rem is not a defect; it is a
// different design. This rung replaces it.
//
// WHY IT IS PINNED BY VALUE AND NOT BY A RANGE: a range ("wider than before")
// is satisfied by any number at all above the old one, and the whole point of
// a frame measure is that ONE number is chosen and everything is built to it.
// A band drawn to 89 and a frame declared at 84 disagree by an amount no
// assertion phrased as an inequality can see.
//
// WHAT THIS CANNOT PROVE, said plainly: this file reads a declaration. That
// the browser really lays a band out to that frame is a rendering fact, and
// tests-live/design-look.test.mjs is where rendering facts are measured. The
// value is quoted out of the artifact at failure time, never re-typed into
// the message from the constant, so a reader of a failure sees what the file
// actually says.
// ===========================================================================

const REQUIRED_FRAME_MEASURE = '89rem';

// Takes the declaration it is handed, so a control rod can drive it over
// fixtures whose measures this rod chooses and nothing it asserts can come
// from the production file it is about to judge.
function judgeFrameMeasure(layout, required) {
  if (layout === null || layout === undefined || typeof layout !== 'object') {
    return {
      ok: false,
      message: `CONTRACT: themes/groves/theme.json declares settings.layout, carrying the frame measure every wide band is drawn to. WORLD: settings.layout is ${layout === null || layout === undefined ? 'absent altogether' : `a ${typeof layout}`}. FAILURE: a frame nobody declared is a frame nothing can be built to, and an unread declaration is not a satisfied one.`,
    };
  }
  const declared = typeof layout.wideSize === 'string' ? layout.wideSize : null;
  const keys = Object.keys(layout);
  const denominator = `read settings.layout out of themes/groves/theme.json; it declares ${keys.length} key(s) (${keys.join(', ')}) and the wide measure it carries is ${declared === null ? 'not a string at all' : JSON.stringify(declared)}`;
  if (declared === null) {
    return { ok: false, message: `CONTRACT: settings.layout declares a wide measure of ${required}. WORLD: ${denominator}. FAILURE: a measure that is not a string compiles to no custom property, so every wide band falls back to the content measure and the design is drawn at a width nobody chose.` };
  }
  if (declared !== required) {
    return { ok: false, message: `CONTRACT: settings.layout declares a wide measure of exactly ${required}, because that is the frame this pass draws every full-bleed plate and wide band to, and WordPress compiles it into the global wide-size custom property that those bands are laid out in. WORLD: ${denominator}. FAILURE: the theme declares ${JSON.stringify(declared)} where ${required} is owed, so a band drawn to ${required} in the stylesheet is laid out in a frame ${JSON.stringify(declared)} wide and is cropped by a measure nobody chose. A near miss is the worst case here: it renders, it looks deliberate, and it is not.` };
  }
  return { ok: true, message: `${denominator}, which is the ${required} frame this pass draws its wide bands to` };
}

test(`layout: settings.layout declares a wide measure of ${REQUIRED_FRAME_MEASURE}, the frame every full-bleed plate and wide band in this pass is drawn to`, () => {
  const raw = readTextOrNull(THEME_JSON_PATH);
  assert.ok(raw !== null, 'CONTRACT: themes/groves/theme.json is readable, because the frame measure is a statement about what it declares. WORLD: it could not be read at all. FAILURE: a rod that cannot read the artifact it grades reports nothing about it, and nothing is not a pass.');
  let doc = null;
  try {
    doc = JSON.parse(raw);
  } catch (err) {
    assert.fail(`CONTRACT: themes/groves/theme.json parses. WORLD: it is ${raw.length} byte(s) and is not valid JSON: ${err.message}. FAILURE: an unparseable declaration declares nothing.`);
  }
  const verdict = judgeFrameMeasure(doc && doc.settings ? doc.settings.layout : null, REQUIRED_FRAME_MEASURE);
  assert.ok(verdict.ok, verdict.message);
});

test('control rod: the frame-measure judgement fires on a near miss, on a missing measure and on an absent layout, and passes only the exact measure this pass owes', () => {
  const required = REQUIRED_FRAME_MEASURE;
  const mustFail = [
    ['the measure the theme carried before this pass', { contentSize: '38rem', wideSize: '76rem' }],
    ['a NEAR MISS, which renders and looks deliberate', { contentSize: '38rem', wideSize: '88rem' }],
    ['the same number in another unit, which is not the same declaration', { contentSize: '38rem', wideSize: '1424px' }],
    ['a layout declaring only a content measure', { contentSize: '38rem' }],
    ['a wide measure that is not a string', { contentSize: '38rem', wideSize: 89 }],
    ['no layout object at all', null],
  ];
  for (const [why, layout] of mustFail) {
    const v = judgeFrameMeasure(layout, required);
    assert.equal(v.ok, false, `${why}: this must be caught, or the frame measure is decorative. Got: ${v.message}`);
    assert.match(v.message, /CONTRACT: /, `${why}: the failure must state the contract, not print a bare label`);
  }

  const sound = judgeFrameMeasure({ contentSize: '38rem', wideSize: required }, required);
  assert.equal(sound.ok, true, `the exact measure this pass owes must PASS, or this rod can only ever print red: ${sound.message}`);
  assert.match(sound.message, /it declares 2 key\(s\)/, 'the passing message must report the denominator it read out of the declaration');

  // Driven over a requirement this rod invents, so nothing here can be
  // satisfied by a helper carrying a baked-in literal.
  const invented = judgeFrameMeasure({ wideSize: '123rem' }, '123rem');
  assert.equal(invented.ok, true, `the judgement must compare against the requirement it is handed rather than one it knows: ${invented.message}`);
  assert.equal(judgeFrameMeasure({ wideSize: '123rem' }, '124rem').ok, false, 'and it must still fire when the same declaration is judged against a different requirement');

  assert.equal(mustFail.length, 6, `this control rod must drive the judgement over a stated denominator: ${mustFail.length} defect shape(s) that must be caught, plus the sound shape and two invented requirements that must pass`);
});

// ===========================================================================
// 4. drives-new-behavior - the measures must not be inert: at least one
//    file must actually opt into them, today none do
// ===========================================================================

// The measures are quoted out of theme.json at failure time rather than typed
// into the message as literals. A hardcoded pair goes stale the moment a
// design rung retunes contentSize or wideSize, and a failure message naming
// values the theme no longer declares sends the next reader to the wrong file.
//
// The quoting itself is a PURE function of the theme.json source text it is
// handed. That separation is what lets the control rods below drive it over
// fixtures whose measures the TEST chooses: an assertion that the quote names
// values supplied from outside the function is a contract, where an assertion
// that it names the values it just interpolated would only restate its own
// body. A helper that returned a fixed string, ignored its argument, or read
// some other file fails those rods.
function describeMeasuresFrom(raw) {
  if (raw === null || raw === undefined) {
    return 'contentSize and wideSize (themes/groves/theme.json could not be read)';
  }
  let layout = null;
  try {
    const doc = JSON.parse(raw);
    layout = doc && doc.settings && doc.settings.layout;
  } catch (err) {
    return `contentSize and wideSize (themes/groves/theme.json is not valid JSON: ${err.message})`;
  }
  if (!layout) return 'contentSize and wideSize (themes/groves/theme.json declares no settings.layout)';
  return `contentSize (${layout.contentSize}) and wideSize (${layout.wideSize})`;
}

// The production path: the same quoting applied to the bytes on disk.
function describeDeclaredMeasures() {
  return describeMeasuresFrom(readTextOrNull(THEME_JSON_PATH));
}

// A measure named in the parenthesised form a quote emits, for example the
// shape describeMeasuresFrom produces. The set of literals a scan checks is
// DERIVED from the scanned text by this pattern, never authored by hand: a
// hand-listed pair of the values history happened to use only ever guards
// those two, so the next retune walks straight past it. Any key/value pair in
// this shape, for any unit, is picked up.
const QUOTED_MEASURE_RE = /\b(contentSize|wideSize)\s*\((\d[\d.]*[a-z%]+)\)/g;

function findQuotedMeasures(text) {
  const found = [];
  QUOTED_MEASURE_RE.lastIndex = 0;
  let m;
  while ((m = QUOTED_MEASURE_RE.exec(text)) !== null) {
    found.push({ key: m[1], value: m[2] });
  }
  return found;
}

// Reports its own denominator: how many quoted measures were scanned, and
// which of them name a value the given layout no longer declares.
function findStaleQuotedMeasures(text, layout) {
  const scanned = findQuotedMeasures(text);
  const stale = scanned.filter((q) => layout[q.key] !== q.value);
  return { scanned: scanned.length, stale };
}

function formatQuoted(list) {
  return list.map((q) => `${q.key}=${q.value}`).join(', ');
}

// Fixture builders. Both take the measures from the caller, so nothing a rod
// asserts about their output can come from the code under test.
function themeJsonFixture(contentSize, wideSize) {
  return JSON.stringify({ settings: { layout: { contentSize, wideSize } } });
}

function quotedMeasureProse(contentSize, wideSize) {
  return `theme.json declares contentSize (${contentSize}) and wideSize (${wideSize}) for the reading column`;
}

test('layout: at least one template or template part actually opts into a constrained layout, so theme.json\'s measures are not inert', () => {
  const combined = new Map([...REAL_TEMPLATES, ...REAL_PARTS]);
  const filesChecked = combined.size;
  assert.ok(filesChecked > 0, 'examined zero templates or parts - vacuous pass forbidden');
  const optIns = countConstrainedOptIns(combined);
  assert.ok(
    optIns > 0,
    `zero of ${filesChecked} templates/parts declare layout.type "constrained" - theme.json's ${describeDeclaredMeasures()} are declared but nothing in the theme opts into them, so the compiled measure system is inert`,
  );
});

test('control rod: the measure quote is derived from the theme.json source it is handed, so it tracks whatever the theme declares', () => {
  // Measures chosen by this rod, deliberately unlike anything the theme has
  // ever declared, so a helper carrying baked-in literals cannot satisfy them.
  const cases = [
    { contentSize: '11rem', wideSize: '99rem' },
    { contentSize: '12.5rem', wideSize: '80rem' },
    { contentSize: '640px', wideSize: '1200px' },
  ];
  const quotes = cases.map((c) => describeMeasuresFrom(themeJsonFixture(c.contentSize, c.wideSize)));
  cases.forEach((c, i) => {
    // Parsed back out of the produced text with the shared quote pattern
    // rather than compared against a re-typed copy of the helper's own
    // template, so this checks what the message SAYS, not how it is built.
    assert.deepEqual(
      findQuotedMeasures(quotes[i]),
      [
        { key: 'contentSize', value: c.contentSize },
        { key: 'wideSize', value: c.wideSize },
      ],
      `fixture ${i + 1} of ${cases.length} declares contentSize ${c.contentSize} and wideSize ${c.wideSize}; the quote must name exactly those two, got: ${quotes[i]}`,
    );
  });
  assert.equal(
    new Set(quotes).size,
    cases.length,
    `${cases.length} fixtures declaring distinct measures must yield ${cases.length} distinct quotes; got ${new Set(quotes).size}: ${quotes.join(' | ')}`,
  );
});

test('control rod: the measure quote degrades honestly - an unreadable, unparseable or layout-less theme.json makes it name no measure at all rather than a stale one', () => {
  const cases = [
    { label: 'unreadable file', raw: null },
    { label: 'not valid JSON', raw: '{ this is not json' },
    { label: 'no settings.layout', raw: JSON.stringify({ settings: {} }) },
  ];
  for (const c of cases) {
    const quote = describeMeasuresFrom(c.raw);
    assert.equal(
      findQuotedMeasures(quote).length,
      0,
      `degraded source "${c.label}" must produce a quote naming zero measures, got: ${quote}`,
    );
    assert.match(
      quote,
      /themes\/groves\/theme\.json/,
      `degraded source "${c.label}" must still send the reader to the file that failed, got: ${quote}`,
    );
  }
  assert.equal(cases.length, 3, `sanity: examined ${cases.length} degraded sources, expected 3`);
});

test('control rod: the production quote is the quote of the bytes at themes/groves/theme.json, not a constant', () => {
  const raw = readTextOrNull(THEME_JSON_PATH);
  assert.ok(raw !== null, 'sanity: themes/groves/theme.json must be readable for this rod to mean anything');
  const layout = JSON.parse(raw).settings.layout;
  assert.equal(
    describeDeclaredMeasures(),
    describeMeasuresFrom(raw),
    'the production quote must equal the pure quote of the theme.json this rod read itself; a mismatch means it is reading some other file or a cached copy',
  );
  const decoy = describeMeasuresFrom(themeJsonFixture(`decoy-${layout.contentSize}`, `decoy-${layout.wideSize}`));
  assert.notEqual(
    describeDeclaredMeasures(),
    decoy,
    `the production quote must not equal the quote of a decoy source (examined 1 theme.json against 1 decoy); got: ${decoy}`,
  );
});

test('control rod: the stale-measure scan catches a superseded literal after ANY retune, not one hand-listed historical pair', () => {
  // A layout that matches no state this theme has ever been in. The scan has
  // no list of "the old values" to consult: it compares what the text names
  // against what the layout declares, so any future retune is covered.
  const layout = { contentSize: '40rem', wideSize: '80rem' };
  const cases = [
    { label: 'both measures current', text: quotedMeasureProse('40rem', '80rem'), expectedStale: 0 },
    { label: 'contentSize superseded by a later retune', text: quotedMeasureProse('38rem', '80rem'), expectedStale: 1 },
    { label: 'wideSize superseded by a later retune', text: quotedMeasureProse('40rem', '76rem'), expectedStale: 1 },
    { label: 'both superseded', text: quotedMeasureProse('46rem', '72rem'), expectedStale: 2 },
    { label: 'a unit the theme has never used', text: quotedMeasureProse('640px', '1200px'), expectedStale: 2 },
  ];
  for (const c of cases) {
    const { scanned, stale } = findStaleQuotedMeasures(c.text, layout);
    assert.equal(scanned, 2, `sanity: fixture "${c.label}" must present 2 quoted measures to scan, scanned ${scanned}`);
    assert.equal(
      stale.length,
      c.expectedStale,
      `fixture "${c.label}": expected ${c.expectedStale} stale of 2 scanned, got ${stale.length} (${formatQuoted(stale)})`,
    );
  }
  assert.equal(cases.length, 5, `sanity: drove ${cases.length} fixtures through the scan, expected 5`);
});

test('control rod: this file quotes no measure theme.json has stopped declaring', () => {
  const selfText = readTextOrNull(THIS_FILE);
  assert.ok(selfText !== null, 'sanity: could not read this test file back off disk');
  const raw = readTextOrNull(THEME_JSON_PATH);
  assert.ok(raw !== null, 'sanity: themes/groves/theme.json must be readable for this rod to mean anything');
  const layout = JSON.parse(raw).settings.layout;
  const { scanned, stale } = findStaleQuotedMeasures(selfText, layout);
  // Denominator and boundary, stated plainly. This scans the quoted form a
  // message emits. A scan of zero is the intended state here and is not a
  // vacuous pass being hidden: it means every measure this file names in that
  // form is interpolated from theme.json at runtime rather than typed in, and
  // the rod above proves on fixtures that a typed-in stale value would be
  // caught. The header note names the superseded pair this rod was authored
  // against as labelled history, in prose rather than in the quoted form, and
  // is deliberately out of scope: it records a past state, it does not claim a
  // present one.
  assert.equal(
    formatQuoted(stale),
    '',
    `scanned ${scanned} hardcoded measure quote(s) in this file against the 2 measures the theme declares today and found ${stale.length} naming a value it no longer declares: ${formatQuoted(stale)}`,
  );
});

// ===========================================================================
// 5. pins-existing-behavior - the honesty limit. These are static checks
//    over block markup; only a real render can prove the page looks right.
// ===========================================================================

const STATIC_CHECK_LIMIT =
  'These are static, in-process checks over committed block markup. They can prove ' +
  'that a template\'s primary content group declares layout.type "constrained" in its ' +
  'JSON attributes. They CANNOT prove the page actually looks right in a browser - ' +
  'line length, edge-to-edge text, and the padding a reader sees are rendering facts, ' +
  'not parsing facts. The defect this file exists to catch was found by a human looking ' +
  'at a rendered screenshot, not by any assertion here. The only real proof is ' +
  '`docker compose up` and opening the site.';

test('honesty: this file discloses that its checks are static block-markup parsing and cannot prove the page renders correctly', () => {
  assert.match(STATIC_CHECK_LIMIT, /CANNOT prove the page actually looks right/, 'the limit statement must explicitly say what it cannot prove');
  assert.match(STATIC_CHECK_LIMIT, /docker compose up/, 'the limit statement must name the actual proof: docker compose up');
  const selfText = readTextOrNull(THIS_FILE);
  assert.ok(selfText !== null, 'sanity: could not read this test file back off disk');
  assert.match(selfText, /CANNOT prove the page actually looks right/, 'this file\'s own source must carry the disclosure verbatim, not just in a variable a future edit could delete unnoticed');
  assert.match(selfText, /docker compose up/, 'this file\'s own source must name the real proof command, docker compose up, so a future edit cannot quietly drop it');
});

// ===========================================================================
// 6. Control rods, mandatory - drive every check above over in-memory
//    fixtures, never over disk state
// ===========================================================================

test('control rod: a template whose primary group has no layout attribute is CAUGHT (today\'s real shape)', () => {
  const fixture = new Map([
    [
      'fixture-no-layout.html',
      '<!-- wp:template-part {"slug":"header","tagName":"header"} /-->' +
        '<!-- wp:group {"tagName":"main"} --><main class="wp-block-group">' +
        '<!-- wp:paragraph -->hi<!-- /wp:paragraph --></main><!-- /wp:group -->' +
        '<!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->',
    ],
  ]);
  const { filesExamined, groupsChecked, issues } = checkPrimaryGroupsConstrained(fixture);
  assert.equal(filesExamined, 1, 'sanity: fixture must supply exactly one file');
  assert.equal(groupsChecked, 1, 'sanity: fixture must identify exactly one primary group');
  assert.equal(issues.length, 1, `expected exactly one caught issue, got: ${issues.join('; ')}`);
  assert.match(issues[0], /no layout\.type === "constrained"/, `expected the caught issue to name the missing constrained layout, got: ${issues[0]}`);
});

test('control rod: a template whose primary group declares layout.type "constrained" PASSES', () => {
  const fixture = new Map([
    [
      'fixture-constrained.html',
      '<!-- wp:group {"tagName":"main","layout":{"type":"constrained"}} --><main class="wp-block-group">' +
        '<!-- wp:paragraph -->hi<!-- /wp:paragraph --></main><!-- /wp:group -->',
    ],
  ]);
  const { filesExamined, groupsChecked, issues } = checkPrimaryGroupsConstrained(fixture);
  assert.equal(filesExamined, 1, 'sanity: fixture must supply exactly one file');
  assert.equal(groupsChecked, 1, 'sanity: fixture must identify exactly one primary group');
  assert.deepEqual(issues, [], `a genuinely constrained primary group must pass clean, got: ${issues.join('; ')}`);
});

test('control rod: a full-width band sibling alongside a constrained primary content group PASSES (the rod does not forbid legitimate full-width design)', () => {
  const fixture = new Map([
    [
      'fixture-full-width-band.html',
      '<!-- wp:group {"tagName":"main","layout":{"type":"constrained"}} --><main class="wp-block-group">' +
        '<!-- wp:paragraph -->hi<!-- /wp:paragraph --></main><!-- /wp:group -->' +
        '<!-- wp:group {"align":"full","className":"cta-band"} --><div class="wp-block-group alignfull cta-band">' +
        '<!-- wp:paragraph -->wide band<!-- /wp:paragraph --></div><!-- /wp:group -->',
    ],
  ]);
  const { filesExamined, groupsChecked, issues } = checkPrimaryGroupsConstrained(fixture);
  assert.equal(filesExamined, 1, 'sanity: fixture must supply exactly one file');
  assert.equal(
    groupsChecked,
    1,
    'the full-width band must not itself be counted as a second primary group - it carries no landmark tagName',
  );
  assert.deepEqual(
    issues,
    [],
    `a deliberate full-width sibling band must not be flagged; only the tagName="main" primary group is checked, got: ${issues.join('; ')}`,
  );
});

test('control rod: a check that examined zero files, and one that identified zero primary groups, both must FAIL rather than pass quietly', () => {
  const emptyResult = checkPrimaryGroupsConstrained(new Map());
  assert.equal(emptyResult.filesExamined, 0, 'sanity: fixture must supply zero files');
  assert.deepEqual(
    emptyResult.issues,
    [],
    'sanity: zero files also means zero issues - precisely why a bare deepEqual(issues, []) would pass quietly on an empty scan',
  );
  assert.throws(
    () => assert.ok(emptyResult.filesExamined > 0, 'examined zero templates - vacuous pass forbidden'),
    /vacuous pass forbidden/,
    'the non-vacuous guard on filesExamined must itself throw when the denominator is zero',
  );

  const noLandmarkResult = checkPrimaryGroupsConstrained(
    new Map([['fixture-no-main.html', '<!-- wp:paragraph -->hi<!-- /wp:paragraph -->']]),
  );
  assert.equal(noLandmarkResult.filesExamined, 1, 'sanity: fixture must supply exactly one file');
  assert.equal(noLandmarkResult.groupsChecked, 0, 'sanity: a file with no landmark group must identify zero primary groups');
  assert.throws(
    () => assert.ok(noLandmarkResult.groupsChecked > 0, 'identified zero primary content groups - vacuous pass forbidden'),
    /vacuous pass forbidden/,
    'the non-vacuous guard on groupsChecked must itself throw when zero primary groups were identified',
  );
});
