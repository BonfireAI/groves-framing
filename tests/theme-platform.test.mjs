// Rod for RUNG 3 (RED): the merged theme cannot be activated by WordPress.
//
// `wp theme activate groves --path=/var/www/html` was run against the site
// and failed:
//
//   Error: Template is missing. Standalone themes need to have a
//   templates/index.html or index.php template file.
//
// Rung 2's rod (tests/theme-structure.test.mjs) asserted conformance to a
// BRIEF: it checked the five templates that brief named, verified their
// block grammar, checked the theme header keys, and reported a denominator.
// All of that was correct and all of it was green. It never asked what
// WORDPRESS itself requires, only what the brief listed - so it could not
// see this defect, because the brief never named templates/index.html.
//
// This file asks what WORDPRESS requires, not what a brief listed. Do NOT
// add templates/index.html to make this pass: a later cell does that. This
// file only measures.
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
const STYLE_CSS_PATH = path.join(THEME_DIR, 'style.css');

// The exact string WordPress core prints when a standalone block theme has
// no fallback template. Named here so a reader who hits it in the wild can
// search for it and land on this file.
const WORDPRESS_INDEX_ERROR =
  'Template is missing. Standalone themes need to have a templates/index.html or index.php template file.';

// This requirement is derived from WordPress's own template hierarchy
// fallback rule (every request that no more specific template claims falls
// back to templates/index.html), NOT from any project brief. Rung 2's brief
// named five page-specific templates and never named this one - that gap
// is exactly why rung 2's green rod missed a theme that cannot activate.
const WORDPRESS_REQUIRED_TEMPLATES = ['index.html'];

const STATIC_CHECK_LIMIT =
  'These are static, in-process checks over committed files. They can prove ' +
  'templates/index.html exists and parses as valid, non-empty block grammar. ' +
  'They CANNOT prove WordPress will actually activate the theme - only ' +
  '`wp theme activate --path=...` running inside a real WordPress install can ' +
  'decide that. Treat a PASS in this file as a cheap early warning, never as a ' +
  'replacement for that command.';

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

// ===========================================================================
// Shared block-grammar parser, duplicated deliberately (each test file in
// this repo stands alone with no imports outside node:*, per
// tests/theme-structure.test.mjs's own convention).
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

// ===========================================================================
// Platform-shaped helper functions under test. Each is a pure function over
// in-memory data so the same logic can run against real disk state AND
// against synthetic control-rod fixtures without touching themes/.
// ===========================================================================

function hasThemeNameHeader(cssText) {
  if (!cssText) return false;
  const commentMatch = /\/\*([\s\S]*?)\*\//.exec(cssText);
  if (!commentMatch) return false;
  return /^\s*Theme Name\s*:\s*\S+/m.test(commentMatch[1]);
}

// Checks the one template WordPress itself demands: index.html must exist
// AND must be a real, parseable, non-empty template - not a stub that only
// satisfies a file-existence check.
function checkIndexTemplate(templates) {
  if (!templates.has('index.html') || templates.get('index.html') === null) {
    return { exists: false, count: 0, errors: [`templates/index.html is missing - ${WORDPRESS_INDEX_ERROR}`] };
  }
  const text = templates.get('index.html');
  const { count, errors } = parseBlocks(text);
  if (count === 0) errors.push('templates/index.html parsed zero blocks: a zero-block stub satisfies a file-existence check but WordPress would activate the theme and render nothing');
  return { exists: true, count, errors };
}

const TEMPLATE_PART_RE = /<!--\s*wp:template-part\s+(\{[\s\S]*?\})\s*\/?-->/g;

function findTemplatePartSlugs(text) {
  const slugs = [];
  TEMPLATE_PART_RE.lastIndex = 0;
  let m;
  while ((m = TEMPLATE_PART_RE.exec(text)) !== null) {
    try {
      const attrs = JSON.parse(m[1]);
      if (attrs && typeof attrs.slug === 'string') slugs.push(attrs.slug);
    } catch {
      // malformed wp:template-part JSON is a block-grammar defect, already
      // caught elsewhere by parseBlocks; this scan only resolves slugs.
    }
  }
  return slugs;
}

// Every wp:template-part reference in every template must resolve to a
// file that exists in parts/. A reference to an absent part renders as
// nothing, silently - same class of defect as the missing index.html: valid
// markup, missing platform artifact.
function checkTemplatePartsResolve(templates, parts) {
  const issues = [];
  let referencesChecked = 0;
  for (const [name, text] of templates) {
    if (text === null) continue;
    for (const slug of findTemplatePartSlugs(text)) {
      referencesChecked += 1;
      const expectedFile = `${slug}.html`;
      if (!parts.has(expectedFile)) {
        issues.push(`${name} references wp:template-part slug "${slug}" but parts/${expectedFile} does not exist`);
      }
    }
  }
  return { issues, referencesChecked };
}

function scanThemeFromDisk(themeDir) {
  const templatesDir = path.join(themeDir, 'templates');
  const partsDir = path.join(themeDir, 'parts');
  const templateNames = fs.existsSync(templatesDir)
    ? fs.readdirSync(templatesDir).filter((n) => n.endsWith('.html'))
    : [];
  const templates = new Map();
  for (const name of templateNames) templates.set(name, readTextOrNull(path.join(templatesDir, name)));
  const partNames = fs.existsSync(partsDir) ? fs.readdirSync(partsDir).filter((n) => n.endsWith('.html')) : [];
  const parts = new Set(partNames);
  return { templates, parts, styleCss: readTextOrNull(path.join(themeDir, 'style.css')) };
}

const REAL = scanThemeFromDisk(THEME_DIR);

// ===========================================================================
// 1. drives-new-behavior - the platform requirement itself
// ===========================================================================

test('WordPress platform requirement: templates/index.html exists (this comes from WordPress\'s own template-hierarchy fallback rule, not from any brief)', () => {
  const present = REAL.templates.has('index.html') && REAL.templates.get('index.html') !== null;
  assert.ok(
    present,
    `themes/groves/templates/index.html is missing. This is a WordPress platform requirement (the universal fallback the template hierarchy resolves to for any request no other template claims), independent of the brief that shipped rung 2. Its absence is exactly what "wp theme activate" reports: "${WORDPRESS_INDEX_ERROR}"`,
  );
});

// ===========================================================================
// 2. drives-new-behavior - index.html must be a REAL template
// ===========================================================================

test('templates/index.html carries real, balanced block grammar with at least one content block (zero blocks parsed must FAIL)', () => {
  const result = checkIndexTemplate(REAL.templates);
  assert.ok(result.exists, `cannot check block grammar: ${result.errors.join('; ')}`);
  assert.deepEqual(
    result.errors,
    [],
    `templates/index.html block-grammar errors (parsed ${result.count} blocks): ${result.errors.join('; ')}`,
  );
  assert.ok(result.count > 0, `templates/index.html parsed ${result.count} blocks - a zero-byte or blockless stub would satisfy a file-existence check while WordPress renders nothing; vacuous pass forbidden`);
});

// ===========================================================================
// 3. pins-existing-behavior - other platform obligations, checked against
// WordPress's actual rules, not the brief
// ===========================================================================

test('platform requirement: style.css carries a Theme Name header (this is what makes a directory a theme, at all)', () => {
  assert.ok(
    hasThemeNameHeader(REAL.styleCss),
    'themes/groves/style.css has no parseable "Theme Name" key in its leading comment - WordPress will not recognise this directory as a theme without one',
  );
});

test('platform requirement: templates/ and parts/ sit at the paths WordPress looks in for a block theme, and both are non-empty', () => {
  assert.ok(fs.existsSync(TEMPLATES_DIR) && fs.statSync(TEMPLATES_DIR).isDirectory(), 'themes/groves/templates/ does not exist as a directory');
  assert.ok(fs.existsSync(PARTS_DIR) && fs.statSync(PARTS_DIR).isDirectory(), 'themes/groves/parts/ does not exist as a directory');
  assert.ok(REAL.templates.size > 0, 'templates/ exists but contains zero .html files - vacuous pass forbidden');
  assert.ok(REAL.parts.size > 0, 'parts/ exists but contains zero .html files - vacuous pass forbidden');
});

test('platform requirement: every wp:template-part reference in every template resolves to a file that exists in parts/', () => {
  const { issues, referencesChecked } = checkTemplatePartsResolve(REAL.templates, REAL.parts);
  assert.ok(referencesChecked > 0, `scanned ${REAL.templates.size} template file(s) and found zero wp:template-part references - vacuous pass forbidden`);
  assert.deepEqual(
    issues,
    [],
    `unresolved template-part reference(s) (checked ${referencesChecked} references across ${REAL.templates.size} templates): ${issues.join('; ')} - an absent part renders as nothing, silently`,
  );
});

test('platform requirement: WORDPRESS_REQUIRED_TEMPLATES (derived from the platform, not the brief) names exactly index.html', () => {
  assert.deepEqual(
    WORDPRESS_REQUIRED_TEMPLATES,
    ['index.html'],
    'this list must stay derived from what WordPress requires as a fallback, not expanded to mirror the brief\'s five page-specific templates (that list already lives in tests/theme-structure.test.mjs)',
  );
});

// ===========================================================================
// 4. drives-new-behavior via a static self-check - the honesty limit
// ===========================================================================

test('honesty: this file discloses that its checks are static and cannot prove WordPress will activate the theme', () => {
  assert.match(STATIC_CHECK_LIMIT, /CANNOT prove WordPress will actually activate the theme/, 'the limit statement must explicitly say what it cannot prove');
  assert.match(STATIC_CHECK_LIMIT, /wp theme activate/, 'the limit statement must name the actual proof: wp theme activate');
  const selfText = readTextOrNull(THIS_FILE);
  assert.ok(selfText !== null, 'sanity: could not read this test file back off disk');
  assert.match(selfText, /CANNOT prove WordPress will actually activate the theme/, 'this file\'s own source must carry the disclosure verbatim, not just in a variable a future edit could delete unnoticed');
  assert.match(selfText, /wp theme activate/, 'this file\'s own source must name the real proof command, wp theme activate, so a future edit cannot quietly drop it');
});

// ===========================================================================
// 5. Control rods - drive every check above over in-memory fixtures
// ===========================================================================

test('control rod: a theme set missing index.html is CAUGHT (this is today\'s real shape)', () => {
  const templates = new Map([
    ['front-page.html', '<!-- wp:paragraph -->hi<!-- /wp:paragraph -->'],
    ['page.html', '<!-- wp:paragraph -->hi<!-- /wp:paragraph -->'],
  ]);
  const result = checkIndexTemplate(templates);
  assert.equal(result.exists, false, 'sanity: fixture must actually omit index.html');
  assert.ok(result.errors.length > 0, 'a theme set missing index.html must be caught, not pass quietly');
  assert.ok(result.errors.some((e) => e.includes(WORDPRESS_INDEX_ERROR)), `expected the caught error to carry WordPress's own message, got: ${result.errors.join('; ')}`);
});

test('control rod: a complete theme set (index.html + resolvable parts + Theme Name header) PASSES every check', () => {
  const templates = new Map([
    ['index.html', '<!-- wp:template-part {"slug":"header","tagName":"header"} /--><!-- wp:group --><!-- wp:paragraph -->Fallback<!-- /wp:paragraph --><!-- /wp:group --><!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->'],
    ['front-page.html', '<!-- wp:template-part {"slug":"header","tagName":"header"} /--><!-- wp:paragraph -->Home<!-- /wp:paragraph --><!-- wp:template-part {"slug":"footer","tagName":"footer"} /-->'],
  ]);
  const parts = new Set(['header.html', 'footer.html']);
  const cssText = '/*\nTheme Name: Fixture Theme\n*/';

  const indexResult = checkIndexTemplate(templates);
  assert.equal(indexResult.exists, true, 'sanity: fixture index.html must be found');
  assert.deepEqual(indexResult.errors, [], `complete fixture must parse index.html clean, got: ${indexResult.errors.join('; ')}`);
  assert.ok(indexResult.count > 0, 'sanity: complete fixture index.html must parse at least one block');

  const partsResult = checkTemplatePartsResolve(templates, parts);
  assert.ok(partsResult.referencesChecked > 0, 'sanity: complete fixture must reference at least one template part');
  assert.deepEqual(partsResult.issues, [], `complete fixture must resolve every template-part reference, got: ${partsResult.issues.join('; ')}`);

  assert.ok(hasThemeNameHeader(cssText), 'sanity: complete fixture style.css must carry a Theme Name header');
});

test('control rod: an index.html that exists but is empty or blockless is CAUGHT', () => {
  const emptyTemplates = new Map([['index.html', '']]);
  const emptyResult = checkIndexTemplate(emptyTemplates);
  assert.equal(emptyResult.exists, true, 'sanity: an empty string is a present file, not a missing one');
  assert.equal(emptyResult.count, 0, 'sanity: empty content must parse to zero blocks');
  assert.ok(emptyResult.errors.some((e) => e.includes('zero blocks')), `an empty index.html must be caught as zero-block, got: ${emptyResult.errors.join('; ')}`);

  const blocklessTemplates = new Map([['index.html', '<div>plain HTML, no wp: comments at all</div>']]);
  const blocklessResult = checkIndexTemplate(blocklessTemplates);
  assert.equal(blocklessResult.count, 0, 'sanity: blockless markup must parse to zero blocks');
  assert.ok(blocklessResult.errors.some((e) => e.includes('zero blocks')), `a blockless index.html must be caught as zero-block, got: ${blocklessResult.errors.join('; ')}`);
});

test('control rod: a template referencing a template part that does not exist is CAUGHT', () => {
  const templates = new Map([
    ['index.html', '<!-- wp:template-part {"slug":"header","tagName":"header"} /--><!-- wp:template-part {"slug":"sidebar","tagName":"aside"} /-->'],
  ]);
  const parts = new Set(['header.html']); // sidebar.html deliberately absent
  const { issues, referencesChecked } = checkTemplatePartsResolve(templates, parts);
  assert.equal(referencesChecked, 2, 'sanity: fixture must reference exactly 2 template parts');
  assert.equal(issues.length, 1, `expected exactly one unresolved reference, got: ${issues.join('; ')}`);
  assert.ok(issues[0].includes('sidebar'), `expected the missing part to be named "sidebar" in the issue, got: ${issues[0]}`);
});

test('control rod: a template-part resolution check that examined zero references must fail, never pass quietly', () => {
  const emptyTemplates = new Map();
  const { issues, referencesChecked } = checkTemplatePartsResolve(emptyTemplates, new Set(['header.html', 'footer.html']));
  assert.equal(referencesChecked, 0, 'sanity: an empty template set must yield zero references checked');
  assert.deepEqual(issues, [], 'sanity: zero references also means zero issues - which is precisely why a bare deepEqual(issues, []) would pass quietly on an empty scan');
  assert.throws(
    () => assert.ok(referencesChecked > 0, 'template-part resolution examined zero references - vacuous pass forbidden'),
    /vacuous pass forbidden/,
    'the non-vacuous guard that test 5 above relies on must itself throw when the denominator is zero, proving the real check cannot pass quietly on an empty scan',
  );
});
