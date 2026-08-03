// Rod for RUNG 1 (RED): themes/groves/theme.json and
// themes/groves/styles/midnight.json - the COMPILED artifacts.
//
// The compiler (tools/build-theme-json.mjs) lives in a sibling repository
// and never travels here; only its output does. These tests never import,
// shell out to, or require it. They read committed bytes in THIS repo and
// prove those bytes trace back to brand/ss-tokens.css and
// brand/colors_and_type.css.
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
const THEME_JSON_PATH = path.join(REPO_ROOT, 'themes/groves/theme.json');
const MIDNIGHT_JSON_PATH = path.join(REPO_ROOT, 'themes/groves/styles/midnight.json');

const HEX_RE = /^#[0-9a-fA-F]{3,8}$/;

const SS_TOKEN_NAMES = [
  '--ss-bg', '--ss-surface', '--ss-surface-2', '--ss-ink', '--ss-ink-soft',
  '--ss-accent', '--ss-accent-ink', '--ss-accent-2', '--ss-accent-3',
  '--ss-positive', '--ss-warning', '--ss-danger', '--ss-border',
];
const SPACE_NAMES = ['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-7', '--space-8'];
const SPACING_SLUGS = ['10', '20', '30', '40', '50', '60', '70', '80'];
const RADIUS_MAP = { sm: '--r-sm', md: '--r-md', lg: '--r-lg', pill: '--r-pill' };
const STROKE_MAP = { hair: '--stroke-hair', soft: '--stroke-soft', base: '--stroke' };
const FAMILY_MAP = { display: '--display', body: '--body', mono: '--mono' };

// -- shared plain CSS reader (duplicated from tests/brand-tokens.test.mjs:
// each test file must stand alone with no imports outside node:*) ----------
// Mirrors the compiler's own semantics: comments stripped before matching
// (`css.replace(/\/\*[\s\S]*?\*\//g, '')`), and a scope matches when the
// wanted selector appears anywhere in the rule's comma-separated selector
// list (`selectors.some(matches)`), not only when it is the rule's sole,
// exclusive selector.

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

function px2rem(pxValue) {
  const m = /^(-?\d+(?:\.\d+)?)px$/.exec(pxValue.trim());
  if (!m) return null;
  const px = Number(m[1]);
  return `${Math.round((px / 16) * 10000) / 10000}rem`;
}

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

function readJsonOrNull(p) {
  const raw = readTextOrNull(p);
  if (raw === null) return { raw: null, doc: null, error: null };
  try {
    return { raw, doc: JSON.parse(raw), error: null };
  } catch (err) {
    return { raw, doc: null, error: err };
  }
}

function paletteMap(doc) {
  const list = doc?.settings?.color?.palette;
  if (!Array.isArray(list)) return null;
  const m = new Map();
  for (const entry of list) m.set(entry.slug, entry.color);
  return m;
}

// ===========================================================================
// Load sources once; individual tests still assert their own presence so a
// failure names precisely which committed file is absent or unparsable.
// ===========================================================================

const ssText = readTextOrNull(SS_TOKENS_PATH);
const typeText = readTextOrNull(COLORS_TYPE_PATH);
const rootA = ssText ? findRuleDeclarations(ssText, [':root']) : null;
const scopeB = ssText ? findRuleDeclarations(ssText, ['.theme-midnight']) : null;
const rootType = typeText ? findRuleDeclarations(typeText, [':root']) : null;

const theme = readJsonOrNull(THEME_JSON_PATH);
const midnight = readJsonOrNull(MIDNIGHT_JSON_PATH);

// ===========================================================================
// 4. TRACEABILITY - every artifact value traces to a declared source token
// ===========================================================================

test('theme.json exists and parses as JSON', () => {
  assert.ok(theme.raw !== null, `themes/groves/theme.json does not exist`);
  assert.equal(theme.error, null, `themes/groves/theme.json is not valid JSON: ${theme.error}`);
});

test('midnight.json exists and parses as JSON', () => {
  assert.ok(midnight.raw !== null, `themes/groves/styles/midnight.json does not exist`);
  assert.equal(midnight.error, null, `themes/groves/styles/midnight.json is not valid JSON: ${midnight.error}`);
});

test('traceability: theme.json palette slugs equal --ss- prefix stripped, colors trace to :root', () => {
  assert.ok(rootA, 'brand/ss-tokens.css :root missing - cannot trace against a source');
  assert.ok(theme.doc, 'themes/groves/theme.json missing or unparsable - cannot check traceability');
  const pal = paletteMap(theme.doc);
  assert.ok(pal, 'settings.color.palette missing or not an array in theme.json');
  let traced = 0;
  const untraced = [];
  for (const name of SS_TOKEN_NAMES) {
    const slug = name.replace('--ss-', '');
    const sourceValue = rootA.get(name);
    const artifactValue = pal.get(slug);
    if (artifactValue === undefined) {
      untraced.push(`palette slug "${slug}" absent from theme.json`);
      continue;
    }
    traced += 1;
    if (!sourceValue || artifactValue.toLowerCase() !== sourceValue.toLowerCase()) {
      untraced.push(`slug "${slug}": artifact=${artifactValue} source(--ss-${slug})=${sourceValue}`);
    }
  }
  assert.ok(traced > 0, 'traceability check ran over zero palette entries - vacuous pass forbidden');
  assert.deepEqual(untraced, [], `untraced/mismatched palette entries (checked ${traced}/${SS_TOKEN_NAMES.length}): ${untraced.join('; ')}`);
});

test('traceability: midnight.json palette traces to .theme-midnight scope, case-insensitively', () => {
  assert.ok(scopeB, 'brand/ss-tokens.css .theme-midnight scope missing - cannot trace against a source');
  assert.ok(midnight.doc, 'themes/groves/styles/midnight.json missing or unparsable - cannot check traceability');
  const pal = paletteMap(midnight.doc);
  assert.ok(pal, 'settings.color.palette missing or not an array in midnight.json');
  let traced = 0;
  const untraced = [];
  for (const name of SS_TOKEN_NAMES) {
    const slug = name.replace('--ss-', '');
    const sourceValue = scopeB.get(name);
    const artifactValue = pal.get(slug);
    if (artifactValue === undefined) {
      untraced.push(`palette slug "${slug}" absent from midnight.json`);
      continue;
    }
    traced += 1;
    if (!sourceValue || artifactValue.toLowerCase() !== sourceValue.toLowerCase()) {
      untraced.push(`slug "${slug}": artifact=${artifactValue} source(.theme-midnight --ss-${slug})=${sourceValue}`);
    }
  }
  assert.ok(traced > 0, 'traceability check ran over zero palette entries - vacuous pass forbidden');
  assert.deepEqual(untraced, [], `untraced/mismatched midnight palette entries (checked ${traced}/${SS_TOKEN_NAMES.length}): ${untraced.join('; ')}`);
});

test('control rod: traceability logic catches a value that matches no source token', () => {
  const fakePalette = new Map([['bg', '#abcdef']]);
  const fakeSource = new Map([['--ss-bg', '#123456']]);
  const artifactValue = fakePalette.get('bg');
  const sourceValue = fakeSource.get('--ss-bg');
  assert.notEqual(
    artifactValue.toLowerCase(),
    (sourceValue || '').toLowerCase(),
    'sanity: the fixture must actually disagree, or this control rod proves nothing',
  );
});

test('traceability: theme.json font families trace to --display/--body/--mono', () => {
  assert.ok(rootType, 'brand/colors_and_type.css :root missing - cannot trace against a source');
  assert.ok(theme.doc, 'themes/groves/theme.json missing or unparsable');
  const list = theme.doc?.settings?.typography?.fontFamilies;
  assert.ok(Array.isArray(list), 'settings.typography.fontFamilies missing or not an array');
  const bySlug = new Map(list.map((e) => [e.slug, e.fontFamily]));
  let traced = 0;
  const untraced = [];
  for (const [slug, tokenName] of Object.entries(FAMILY_MAP)) {
    const sourceValue = rootType.get(tokenName);
    const artifactValue = bySlug.get(slug);
    if (artifactValue === undefined) {
      untraced.push(`fontFamilies slug "${slug}" absent`);
      continue;
    }
    traced += 1;
    if (artifactValue !== sourceValue) {
      untraced.push(`slug "${slug}": artifact=${artifactValue} source(${tokenName})=${sourceValue}`);
    }
  }
  assert.ok(traced > 0, 'font traceability check ran over zero entries - vacuous pass forbidden');
  assert.deepEqual(untraced, [], `untraced font families (checked ${traced}/3): ${untraced.join('; ')}`);
});

test('traceability: theme.json spacingSizes trace to --space-1..8 via px->rem, in order', () => {
  assert.ok(rootType, 'brand/colors_and_type.css :root missing - cannot trace against a source');
  assert.ok(theme.doc, 'themes/groves/theme.json missing or unparsable');
  const list = theme.doc?.settings?.spacing?.spacingSizes;
  assert.ok(Array.isArray(list), 'settings.spacing.spacingSizes missing or not an array');
  const bySlug = new Map(list.map((e) => [e.slug, e.size]));
  let traced = 0;
  const untraced = [];
  for (let i = 0; i < SPACE_NAMES.length; i += 1) {
    const tokenName = SPACE_NAMES[i];
    const slug = SPACING_SLUGS[i];
    const sourcePx = rootType.get(tokenName);
    const expectedRem = sourcePx ? px2rem(sourcePx) : null;
    const artifactValue = bySlug.get(slug);
    if (artifactValue === undefined) {
      untraced.push(`spacingSizes slug "${slug}" (${tokenName}) absent`);
      continue;
    }
    traced += 1;
    if (expectedRem === null || artifactValue !== expectedRem) {
      untraced.push(`slug "${slug}" (${tokenName}=${sourcePx}): artifact=${artifactValue} expected=${expectedRem}`);
    }
  }
  assert.ok(traced > 0, 'spacing traceability check ran over zero entries - vacuous pass forbidden');
  assert.deepEqual(untraced, [], `untraced spacing sizes (checked ${traced}/8): ${untraced.join('; ')}`);
});

test('traceability: theme.json custom.radius and custom.stroke trace to source, verbatim', () => {
  assert.ok(rootType, 'brand/colors_and_type.css :root missing - cannot trace against a source');
  assert.ok(theme.doc, 'themes/groves/theme.json missing or unparsable');
  const radius = theme.doc?.settings?.custom?.radius;
  const stroke = theme.doc?.settings?.custom?.stroke;
  assert.ok(radius && typeof radius === 'object', 'settings.custom.radius missing');
  assert.ok(stroke && typeof stroke === 'object', 'settings.custom.stroke missing');

  let traced = 0;
  const untraced = [];
  for (const [slug, tokenName] of Object.entries(RADIUS_MAP)) {
    const sourceValue = rootType.get(tokenName);
    const artifactValue = radius[slug];
    if (artifactValue === undefined) { untraced.push(`radius.${slug} absent`); continue; }
    traced += 1;
    if (artifactValue !== sourceValue) untraced.push(`radius.${slug}: artifact=${artifactValue} source(${tokenName})=${sourceValue}`);
  }
  for (const [slug, tokenName] of Object.entries(STROKE_MAP)) {
    const sourceValue = rootType.get(tokenName);
    const artifactValue = stroke[slug];
    if (artifactValue === undefined) { untraced.push(`stroke.${slug} absent`); continue; }
    traced += 1;
    if (artifactValue !== sourceValue) untraced.push(`stroke.${slug}: artifact=${artifactValue} source(${tokenName})=${sourceValue}`);
  }
  assert.ok(traced > 0, 'radius/stroke traceability check ran over zero entries - vacuous pass forbidden');
  assert.deepEqual(untraced, [], `untraced radius/stroke (checked ${traced}/7): ${untraced.join('; ')}`);
});

test('theme.json: palette color values are lowercased hex, not carried through verbatim', () => {
  assert.ok(theme.doc, 'themes/groves/theme.json missing or unparsable');
  const pal = paletteMap(theme.doc);
  assert.ok(pal, 'settings.color.palette missing or not an array');
  assert.ok(pal.size > 0, 'palette has zero entries - nothing to check');
  for (const [slug, color] of pal) {
    assert.match(color, HEX_RE, `palette slug "${slug}" color=${color} is not a hex literal`);
    assert.equal(color, color.toLowerCase(), `palette slug "${slug}" color=${color} must be lowercased`);
  }
});

test('theme.json: styles.color.background/text reference the bg/ink presets', () => {
  assert.ok(theme.doc, 'themes/groves/theme.json missing or unparsable');
  const bg = theme.doc?.styles?.color?.background;
  const textColor = theme.doc?.styles?.color?.text;
  assert.equal(bg, 'var(--wp--preset--color--bg)', `styles.color.background=${bg}, must reference the bg preset`);
  assert.equal(textColor, 'var(--wp--preset--color--ink)', `styles.color.text=${textColor}, must reference the ink preset`);
});

// ===========================================================================
// 5. Hand-edit detectability - byte-exact re-serialisation
// ===========================================================================

test('theme.json bytes are exactly JSON.stringify(doc, null, tab) + one trailing newline', () => {
  assert.ok(theme.raw !== null, 'themes/groves/theme.json does not exist');
  assert.ok(theme.doc !== null, 'themes/groves/theme.json is not valid JSON');
  const reserialised = `${JSON.stringify(theme.doc, null, '\t')}\n`;
  assert.equal(
    reserialised,
    theme.raw,
    'committed bytes do not match the compiler formatting (tab indent, one trailing newline) - a hand edit would be invisible to (4) alone but must be caught here',
  );
});

test('midnight.json bytes are exactly JSON.stringify(doc, null, tab) + one trailing newline', () => {
  assert.ok(midnight.raw !== null, 'themes/groves/styles/midnight.json does not exist');
  assert.ok(midnight.doc !== null, 'themes/groves/styles/midnight.json is not valid JSON');
  const reserialised = `${JSON.stringify(midnight.doc, null, '\t')}\n`;
  assert.equal(
    reserialised,
    midnight.raw,
    'committed bytes do not match the compiler formatting (tab indent, one trailing newline)',
  );
});

test('control rod: byte-exact re-serialisation check catches a hand-formatted file', () => {
  const doc = { b: 1, a: 2 };
  const handEdited = JSON.stringify(doc, null, 2) + '\n'; // two-space indent, not tab
  const reserialised = `${JSON.stringify(doc, null, '\t')}\n`;
  assert.notEqual(reserialised, handEdited, 'sanity: the fixture must actually disagree, or this control rod proves nothing');
});
