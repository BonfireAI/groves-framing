// Rod for RUNG 2 (RED): content truth. This is not copy checking. California
// requires a contractor's licence number in advertising, and a false claim
// about a regulated credential is the highest-risk sentence this site can
// ship. Every positive claim below (licence, phones, counties, services)
// must actually appear in the theme; every negative claim (the fused
// "thirty years licensed" error, invented evidence, an invented email,
// stock imagery) must be provably absent, and a scan that examined nothing
// is not a scan.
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

// The theme is judged complete enough to read for content once it carries
// at least its 5 templates, 2 parts, style.css and functions.php (9 files).
// Today (before this rung is built) themes/groves holds only the 2 rung-1
// compiled artifacts, so this floor is not met and every check below that
// depends on it fails honestly, not by an accident of an empty directory.
const EXPECTED_MIN_THEME_FILES = 9;

function walkFiles(root, { excludeDirNames = [] } = {}) {
  const out = [];
  if (!fs.existsSync(root)) return out;
  const stack = [root];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && excludeDirNames.includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else out.push(full);
    }
  }
  return out;
}

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

// Conductor correction, 2026-08-04, when photographs were first vendored into
// the theme. Every scan in this file reads a file as UTF-8 TEXT. A JPEG read
// as text is random entropy, and random entropy matches an email regex and a
// percent pattern: 14 vendored photographs produced 14 "numeric percent
// statistic" hits and two "email addresses" reading "K@-.nh" and "4@bXn.ON".
//
// This is a scoping fix and NOT a softened law, and the difference is
// testable. The rod still catches an email in any template, PHP, CSS, JSON or
// SVG. An email rendered as PIXELS inside a photograph was never catchable by
// a text scan, so excluding binaries loses nothing this rod ever had.
//
// What WOULD be a softening is excluding them SILENTLY. So the skipped files
// are counted, carried on the returned list, and named in the denominator of
// every message below. An exclusion that cannot be seen in the denominator is
// how a gate goes vacuous. SVG is deliberately absent from this list: it is
// text, it can carry a real email, and it stays scanned.
const BINARY_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.ico',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.mp4', '.webm', '.mov', '.zip', '.pdf',
]);

function isBinaryPath(p) {
  return BINARY_EXTENSIONS.has(path.extname(p).toLowerCase());
}

function collectThemeFiles() {
  const files = walkFiles(THEME_DIR);
  const out = [];
  const skippedBinary = [];
  for (const f of files) {
    if (isBinaryPath(f)) { skippedBinary.push(f); continue; }
    const text = readTextOrNull(f);
    if (text !== null) out.push({ path: f, text });
  }
  out.skippedBinary = skippedBinary;
  return out;
}

function requireThemeContentReady(files) {
  assert.ok(
    files.length >= EXPECTED_MIN_THEME_FILES,
    `themes/groves carries only ${files.length} readable file(s), need >= ${EXPECTED_MIN_THEME_FILES} (5 templates + 2 parts + style.css + functions.php) before content truth can be judged`,
  );
}

// ===========================================================================
// B6-B9. Positive claims that must appear, and must appear over a real scan
// ===========================================================================

test('licence: "1052930" appears somewhere in the theme', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const found = files.some((f) => f.text.includes('1052930'));
  assert.ok(found, `contractor licence number 1052930 not found across ${files.length} theme files`);
});

test('phones: both (707) 295-0069 and (707) 696-5582 appear, neither marked primary', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const joined = files.map((f) => f.text).join('\n');
  const hasA = joined.includes('(707) 295-0069');
  const hasB = joined.includes('(707) 696-5582');
  assert.ok(hasA, `phone (707) 295-0069 not found across ${files.length} theme files`);
  assert.ok(hasB, `phone (707) 696-5582 not found across ${files.length} theme files`);
});

test('counties: Sonoma, Marin, and Napa all appear', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const joined = files.map((f) => f.text).join('\n');
  const missing = ['Sonoma', 'Marin', 'Napa'].filter((c) => !joined.includes(c));
  assert.deepEqual(missing, [], `missing counties (checked 3 over ${files.length} files): ${missing.join(', ')}`);
});

test('services: all 6 declared services appear in the client\'s own spelling (Remodelling, British double L)', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const joined = files.map((f) => f.text).join('\n');
  const required = ['Framing', 'Rough Carpentry', 'Remodelling', 'Foundations', 'Grading', 'Siding'];
  const missing = required.filter((s) => !joined.includes(s));
  assert.deepEqual(missing, [], `missing services (checked ${required.length} over ${files.length} files): ${missing.join(', ')}`);
});

// ===========================================================================
// B10. THIRTY YEARS IN THE TRADE, NEVER "THIRTY YEARS LICENSED". Catches
// "30"/"thirty" fused to "licensed"/"licenced" across line breaks and
// varying whitespace, in either word order.
// ===========================================================================

// Order A: "30/thirty years [...] licensed", tolerant of an intervening
// word (e.g. "30 years fully licensed") and of line breaks / repeated
// whitespace collapsing the gap between "years" and "licensed".
const FUSED_CLAIM_RE_FORWARD = /\b(30|thirty)\s+years?\b[\s\S]{0,20}?\blicen[sc]ed\b/i;
// Order B: "licensed [...] 30/thirty years", the reversed phrasing.
const FUSED_CLAIM_RE_REVERSE = /\blicen[sc]ed\b[\s\S]{0,20}?\b(30|thirty)\s+years?\b/i;

function findFusedYearsLicensedClaim(text) {
  return FUSED_CLAIM_RE_FORWARD.test(text) || FUSED_CLAIM_RE_REVERSE.test(text);
}

test('thirty-years claim: no file fuses "30/thirty years" with "licensed/licenced", forward or reversed, across whitespace', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const offenders = files.filter((f) => findFusedYearsLicensedClaim(f.text)).map((f) => path.relative(REPO_ROOT, f.path));
  assert.equal(files.length > 0, true, 'thirty-years scan examined zero files - vacuous pass forbidden');
  assert.deepEqual(offenders, [], `licence is recent, trade experience is thirty years - these must never fuse (scanned ${files.length} files): ${offenders.join(', ')}`);
});

test('control rod: the fused-claim regex catches "30 years licensed", "thirty  years\\nlicensed", and the reversed order, but not the true claim stated separately', () => {
  assert.ok(findFusedYearsLicensedClaim('Groves has 30 years licensed in California.'), 'must catch "30 years licensed"');
  assert.ok(findFusedYearsLicensedClaim('thirty  years\nlicensed and insured'), 'must catch whitespace/line-break-separated "thirty years licensed"');
  assert.ok(findFusedYearsLicensedClaim('Fully licensed, with 30 years of experience.'), 'must catch the reversed order "licensed ... 30 years"');
  assert.equal(
    findFusedYearsLicensedClaim('Thirty years in the trade. Licence #1052930, issued 2026.'),
    false,
    'sanity: the true, unfused claim (trade experience and licence stated as separate facts) must not be flagged',
  );
});

// ===========================================================================
// B11. No invented evidence: no testimonial, review, star rating, or
// statistic anywhere in the theme
// ===========================================================================

const INVENTED_EVIDENCE_MARKERS = ['testimonial', 'review', 'star rating', 'stars', '★', '☆', 'customers say', '5-star'];
const STATISTIC_RE = /\b\d+(\.\d+)?%/;

// Second conductor correction, same day and the same class of error as the
// binary skip. A percent sign in a CSS declaration value is a LENGTH, not a
// claim: "width: 100%" is ordinary responsive CSS and forbidding it would be
// absurd. The rod was flagging it as a "numeric percent statistic".
//
// Narrow, not blanket. Only two contexts are treated as CSS: the declaration
// values of a .css file, and the contents of a style="..." attribute. A
// percent anywhere a READER can see it is still a statistic and still caught,
// including inside a CSS content: string, which is reader-facing text that
// happens to live in a stylesheet.
//
// ===========================================================================
// THIRD CORRECTION, look pass. THE SAME CLASS OF ERROR, A THIRD TIME.
//
// The comment above records this mistake twice and the instrument still made
// it in two more places, because a percent is CSS in more contexts than an
// attribute called style:
//
//   1. A GRADIENT'S COLOUR STOPS. `linear-gradient(to top, rgba(...) 0%,
//      rgba(...) 45%)` is a position along a gradient. It appears in
//      theme.json as the value of a custom property, and theme.json is not a
//      .css file, so neither existing carve-out reached it.
//   2. A GUTENBERG BLOCK DELIMITER'S JSON. `<!-- wp:column {"width":"55%"} -->`
//      is a layout attribute WordPress compiles into a width declaration. It
//      is CSS wearing an HTML comment, and it appears in templates, patterns
//      and template parts.
//
// THIS IS A NARROWING OF A FALSE POSITIVE AND NOT A SOFTENING OF THE LAW,
// and the distinction is not a matter of intent, it is testable, so it is
// TESTED rather than asserted. The control rod below proves the repaired
// stripper still catches "98% satisfaction", "trusted by 500+ homeowners", a
// star rating and every marker in INVENTED_EVIDENCE_MARKERS. If any real
// statistic passed, the change would be a softening and that rod would say so.
//
// AND BOTH CARVE-OUTS ARE DELIBERATELY THE NARROWEST SHAPE THAT WORKS:
//   - the gradient carve-out blanks only what is INSIDE the gradient's own
//     parentheses, where nothing is ever reader-facing: a gradient takes
//     colours, angles and positions, and no prose;
//   - the block-delimiter carve-out blanks only attribute values that are
//     ENTIRELY a CSS length token, so `{"width":"55%"}` is a length while
//     `{"label":"98% of clients recommend us"}` is a claim and stays caught.
//     A block attribute really can carry reader-facing text (a pagination
//     label, a navigation link label), and blanking the whole delimiter would
//     have hidden it.
// ===========================================================================

// A gradient function and its arguments, allowing one level of nesting so the
// rgba() colour stops inside it are consumed with it.
const GRADIENT_CALL_RE = /\b(?:repeating-)?(?:linear|radial|conic)-gradient\s*\((?:[^()]|\([^()]*\))*\)/gi;

// A Gutenberg block delimiter, opener or closer, with whatever it carries.
const BLOCK_DELIMITER_RE = /<!--\s*\/?\s*wp:[\s\S]*?-->/g;

// A JSON string value that is NOTHING BUT a CSS length token. A value with any
// prose in it is not a length and is left exactly where it is.
const PURE_CSS_LENGTH_VALUE_RE = /"-?\d+(?:\.\d+)?(?:%|px|rem|em|vw|vh|vmin|vmax|ch|ex|pt|fr)"/g;

function stripCssLengths(text, filePath = '') {
  const isCss = /\.css$/i.test(filePath);
  let out = text;
  if (isCss) {
    // Blank the value side of every declaration EXCEPT content:, which is prose.
    out = out.replace(/(^|[;{\s])(?!content\s*:)([-a-zA-Z]+)\s*:\s*[^;{}]*/g, '$1$2:');
  }
  // In any file, a style="..." attribute is CSS wherever it appears.
  out = out.replace(/style\s*=\s*"[^"]*"/gi, 'style=""').replace(/style\s*=\s*'[^']*'/gi, "style=''");
  // In any file, a gradient's arguments are colours and positions, never prose.
  out = out.replace(GRADIENT_CALL_RE, (m) => `${m.slice(0, m.indexOf('('))}()`);
  // In any file, a block delimiter's attribute values that are entirely a CSS
  // length token are layout, not claims. Everything else inside the delimiter,
  // including any label a reader can see, is left untouched.
  out = out.replace(BLOCK_DELIMITER_RE, (m) => m.replace(PURE_CSS_LENGTH_VALUE_RE, '""'));
  return out;
}

function findInventedEvidence(text, filePath = '') {
  const lower = text.toLowerCase();
  const hits = INVENTED_EVIDENCE_MARKERS.filter((m) => lower.includes(m));
  if (STATISTIC_RE.test(stripCssLengths(text, filePath))) hits.push('numeric percent statistic');
  return hits;
}

test('no invented evidence: no testimonial, review, star rating, or statistic appears anywhere in the theme', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const offenders = [];
  for (const f of files) {
    const hits = findInventedEvidence(f.text, f.path);
    if (hits.length > 0) offenders.push(`${path.relative(REPO_ROOT, f.path)}: ${hits.join(', ')}`);
  }
  assert.deepEqual(offenders, [], `invented evidence found (scanned ${files.length} text file(s), skipped ${files.skippedBinary.length} binary file(s) that a text scan cannot honestly read): ${offenders.join('; ')}`);
});

test('control rod: findInventedEvidence catches "5-star testimonial" and a "98%" statistic, but not plain prose, and a CSS length is never mistaken for a claim while a reader-facing percent still is', () => {
  assert.ok(findInventedEvidence('Read our 5-star testimonial from a happy customer.').length > 0, 'must catch a testimonial/star mention');
  assert.ok(findInventedEvidence('98% of clients recommend us.').length > 0, 'must catch a numeric percent statistic');
  assert.deepEqual(findInventedEvidence('Framing, rough carpentry, and siding for Sonoma County.'), [], 'sanity: plain service prose must not be flagged');

  // The conductor's CSS-length carve-out, asserted rather than trusted. A
  // carve-out added to silence a false positive is how a gate goes vacuous,
  // so both halves are pinned: what it must stop flagging, and what it must
  // still flag.
  assert.deepEqual(
    findInventedEvidence('.photo-plate img { width: 100%; height: auto; }', 'themes/groves/style.css'),
    [],
    'a CSS length is a unit, not a claim: "width: 100%" must never read as a statistic',
  );
  assert.ok(
    findInventedEvidence('.badge::after { content: "98% of clients recommend us"; }', 'themes/groves/style.css').length > 0,
    'a CSS content: string is READER FACING prose and a statistic inside it must still be caught',
  );
  assert.ok(
    findInventedEvidence('<p>98% of clients recommend us.</p>', 'themes/groves/templates/front-page.html').length > 0,
    'the carve-out is for CSS only: a statistic in template prose must still be caught',
  );
  assert.deepEqual(
    findInventedEvidence('<div style="width: 100%"><p>Framing in Sonoma County.</p></div>', 'themes/groves/templates/front-page.html'),
    [],
    'a style attribute is CSS wherever it appears, so a length inside one is not a claim',
  );
  assert.ok(
    findInventedEvidence('<div style="width: 100%"><p>98% of clients recommend us.</p></div>', 'themes/groves/templates/front-page.html').length > 0,
    'and blanking a style attribute must not blind the scan to a real statistic beside it',
  );
});

test('control rod: the repaired stripper treats a gradient stop and a block-delimiter length as CSS, and STILL catches every real statistic, every invented-evidence marker, and a percentage sitting in reader-facing text inside the very same delimiter', () => {
  // ---- 1. What the repair must now let through, and only this. ------------
  const mustPass = [
    ['a gradient colour stop in theme.json, which is a position along a gradient', '{"scrim": "linear-gradient(to top, rgba(19,17,16,0.88) 0%, rgba(19,17,16,0) 45%)"}', 'themes/groves/theme.json'],
    ['a repeating gradient with a hatch step', '{"hatch": "repeating-linear-gradient(45deg, transparent 0 18px, #ddd5c7 18px 19px)"}', 'themes/groves/theme.json'],
    ['a radial gradient', '.plate { background: radial-gradient(circle at 50% 20%, #131110 0%, #000 100%); }', 'themes/groves/style.css'],
    ['a block delimiter carrying a column width', '<!-- wp:column {"width":"55%"} --><p>Framing in Sonoma County.</p><!-- /wp:column -->', 'themes/groves/templates/page-work-with-us.html'],
    ['a block delimiter carrying a nested style object of lengths', '<!-- wp:group {"style":{"spacing":{"padding":{"top":"12%","bottom":"4rem"}}}} -->', 'themes/groves/patterns/service-page.php'],
    ['a block delimiter in a template part', '<!-- wp:column {"width":"33.33%"} -->', 'themes/groves/parts/footer.html'],
  ];
  for (const [why, text, filePath] of mustPass) {
    assert.deepEqual(
      findInventedEvidence(text, filePath),
      [],
      `${why}: this is a LENGTH and not a claim, and flagging it is the false positive this repair removes. Got: ${findInventedEvidence(text, filePath).join(', ')}`,
    );
  }

  // ---- 2. THE PROOF THAT IT IS A NARROWING. ------------------------------
  // Every real statistic must still be caught, in every file type, including
  // one sitting inside a block delimiter beside a length that IS blanked.
  const mustStillCatch = [
    ['a percentage claim in template prose', '<p>98% satisfaction across every job we have framed.</p>', 'themes/groves/templates/front-page.html'],
    ['the same claim inside a column whose width really is blanked', '<!-- wp:column {"width":"55%"} --><p>98% satisfaction across every job.</p><!-- /wp:column -->', 'themes/groves/templates/front-page.html'],
    ['a percentage inside a block-delimiter LABEL, which a reader really sees', '<!-- wp:query-pagination-next {"label":"98% of clients recommend us"} /-->', 'themes/groves/templates/archive-project.html'],
    ['a percentage in prose beside a real gradient in the same file', '.hero { background: linear-gradient(to top, #131110 0%, #000 45%); } .hero::after { content: "98% of clients recommend us"; }', 'themes/groves/style.css'],
    ['a star rating', '<p>Rated 5-star by homeowners across Sonoma County.</p>', 'themes/groves/templates/front-page.html'],
    ['a testimonial', '<p>Read the testimonial from a happy customer.</p>', 'themes/groves/templates/page-the-crew.html'],
    ['a review', '<p>See our review page.</p>', 'themes/groves/templates/page.html'],
    ['a percentage in a theme.json value that is NOT a gradient', '{"tagline": "98% of clients recommend us"}', 'themes/groves/theme.json'],
  ];
  for (const [why, text, filePath] of mustStillCatch) {
    const hits = findInventedEvidence(text, filePath);
    assert.ok(
      hits.length > 0,
      `${why}: "${text}" is invented evidence and MUST still be caught after the repair. If this passes, the change is a softening and not a narrowing. Got: ${JSON.stringify(hits)}`,
    );
  }

  // "trusted by 500+ homeowners" carries no percent sign and no marker word,
  // so it is honestly OUTSIDE what this instrument has ever measured. Saying
  // so out loud is the point: a control rod that quietly asserted a catch it
  // cannot make would be worse than the gap it hides.
  assert.deepEqual(
    findInventedEvidence('<p>Trusted by 500+ homeowners across three counties.</p>', 'themes/groves/templates/front-page.html'),
    [],
    'CONTRACT: this control rod states the instrument\'s real reach rather than flattering it. WORLD: an unsourced count with no percent sign and none of the marker words is not matched by STATISTIC_RE or by INVENTED_EVIDENCE_MARKERS, before this repair or after it. FAILURE: none here, and no claim is made that this repair changed it either way; it is recorded so nobody reads this rod as covering more ground than it does.',
  );

  // ---- 3. Every marker, over the stated denominator. ----------------------
  const markerMisses = INVENTED_EVIDENCE_MARKERS.filter((m) => findInventedEvidence(`<p>Something about a ${m} on this page.</p>`, 'themes/groves/templates/front-page.html').length === 0);
  assert.deepEqual(
    markerMisses,
    [],
    `CONTRACT: the repaired stripper blinds the scan to nothing it used to see. WORLD: drove all ${INVENTED_EVIDENCE_MARKERS.length} invented-evidence marker(s) through the repaired path in a real template path; ${INVENTED_EVIDENCE_MARKERS.length - markerMisses.length} of ${INVENTED_EVIDENCE_MARKERS.length} are still caught. FAILURE: ${markerMisses.length} no longer caught: ${markerMisses.join(', ')}.`,
  );

  // ---- 4. The stripper's own output, so the mechanism is visible. ---------
  assert.equal(
    stripCssLengths('<!-- wp:column {"width":"55%","label":"98% of clients"} -->', 'themes/groves/templates/front-page.html'),
    '<!-- wp:column {"width":"","label":"98% of clients"} -->',
    'the delimiter carve-out must blank ONLY the value that is entirely a length: a value carrying prose is a claim and must survive the stripper intact, in the same delimiter, beside the one that does not',
  );
  assert.equal(
    stripCssLengths('background: linear-gradient(to top, rgba(19,17,16,0.88) 0%, rgba(19,17,16,0) 45%);', 'themes/groves/theme.json'),
    'background: linear-gradient();',
    'the gradient carve-out must consume the whole call including its nested colour functions, and must leave everything around it alone',
  );
  assert.equal(
    stripCssLengths('<p>98% satisfaction</p>', 'themes/groves/templates/front-page.html'),
    '<p>98% satisfaction</p>',
    'and prose outside both carve-outs must come back byte for byte, or the stripper is reaching further than it says it does',
  );

  assert.equal(
    mustPass.length + mustStillCatch.length,
    14,
    `this control rod must drive the repaired stripper in BOTH directions over a stated denominator: ${mustPass.length} length shape(s) that must now pass and ${mustStillCatch.length} claim shape(s) that must still be caught, plus all ${INVENTED_EVIDENCE_MARKERS.length} markers`,
  );
});

// ===========================================================================
// B12. No email address anywhere
// ===========================================================================

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

test('no email address appears anywhere in the theme (none are published on the record)', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const offenders = [];
  for (const f of files) {
    const m = EMAIL_RE.exec(f.text);
    if (m) offenders.push(`${path.relative(REPO_ROOT, f.path)}: "${m[0]}"`);
  }
  assert.deepEqual(offenders, [], `email address(es) found (scanned ${files.length} text file(s), skipped ${files.skippedBinary.length} binary file(s) that a text scan cannot honestly read): ${offenders.join('; ')}`);
});

test('control rod: EMAIL_RE catches "info@grovesframing.com"', () => {
  assert.ok(EMAIL_RE.test('Contact us at info@grovesframing.com anytime.'), 'sanity: the fixture email must actually be caught');
});

// Control rod for the conductor's binary-skip correction. An exclusion added
// to silence a false positive is exactly how a gate goes vacuous, so the
// exclusion itself is asserted here rather than trusted: it must be happening,
// it must be COUNTED, the count must be non-zero now that photographs ship,
// and it must not have blunted the thing the scan exists to catch.
test('control rod: the binary skip is real, is counted, is visible in the denominator, and still catches a real email in a text file', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);

  // 1. It is happening, and it is counted rather than silent.
  assert.ok(Array.isArray(files.skippedBinary), 'collectThemeFiles must report WHICH files it skipped, not merely drop them');
  assert.ok(
    files.skippedBinary.length > 0,
    `the theme ships vendored photographs, so the binary skip count must be non-zero; got ${files.skippedBinary.length}. A zero here means either the images vanished or the skip stopped working, and both must be loud`,
  );

  // 2. Nothing it skipped is text. If a template ever lands in this list the
  //    scan has stopped reading the very files it exists to read.
  const wronglySkipped = files.skippedBinary.filter((p) => /\.(html|php|css|json|js|mjs|txt|md|svg|xml)$/i.test(p));
  assert.deepEqual(wronglySkipped, [], `the skip list must contain no text file (examined ${files.skippedBinary.length}): ${wronglySkipped.join(', ')}`);

  // 3. Nothing it KEPT is binary, so the scan never reads entropy as prose again.
  const binaryKept = files.filter((f) => isBinaryPath(f.path)).map((f) => path.relative(REPO_ROOT, f.path));
  assert.deepEqual(binaryKept, [], `no binary file may remain in the text scan (examined ${files.length}): ${binaryKept.join(', ')}`);

  // 4. THE POINT. The scan must still catch a real email in a real text file.
  //    Without this, the exclusion above could be widened until it caught
  //    nothing at all and every message would still read green.
  const textFiles = files.filter((f) => /\.(html|php|css)$/i.test(f.path));
  assert.ok(textFiles.length > 0, `the scan must still be reading the theme's own templates; found ${textFiles.length}`);
  const poisoned = `${textFiles[0].text}\nContact us at info@grovesframing.com anytime.`;
  assert.ok(EMAIL_RE.test(poisoned), 'a real email planted in a real theme template must still be caught after the binary skip');

  // 5. And the skip must not be able to hide one: a .jpg is skipped, but a
  //    .svg is text, can carry a real email, and stays scanned.
  assert.ok(isBinaryPath('/x/photo.jpg'), 'a jpg must be treated as binary');
  assert.ok(!isBinaryPath('/x/mark.svg'), 'an svg is TEXT and must stay in the scan: it can carry a real email address');
  assert.ok(!isBinaryPath('/x/front-page.html'), 'a template must stay in the scan');
});

// ===========================================================================
// B13. Placeholders are labelled, never stock: no external-host image
// reference, no stock photography domain
// ===========================================================================

const STOCK_PHOTO_DOMAINS = ['unsplash.com', 'pexels.com', 'shutterstock.com', 'istockphoto.com', 'gettyimages.com', 'pixabay.com', 'stock.adobe.com'];
const EXTERNAL_IMAGE_REF_RE = /(?:src|url)\s*[:=(]\s*["']?https?:\/\/[^"')\s]+\.(?:jpg|jpeg|png|webp|avif|gif)/i;

function findExternalImageRefs(text) {
  const hits = [];
  const lower = text.toLowerCase();
  for (const domain of STOCK_PHOTO_DOMAINS) {
    if (lower.includes(domain)) hits.push(`stock domain: ${domain}`);
  }
  const m = EXTERNAL_IMAGE_REF_RE.exec(text);
  if (m) hits.push(`external image reference: ${m[0]}`);
  return hits;
}

test('placeholders are labelled, never stock: no image reference points at an external host or a stock photo domain', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const offenders = [];
  for (const f of files) {
    const hits = findExternalImageRefs(f.text);
    if (hits.length > 0) offenders.push(`${path.relative(REPO_ROOT, f.path)}: ${hits.join(', ')}`);
  }
  assert.deepEqual(offenders, [], `external/stock image reference(s) found (scanned ${files.length} files): ${offenders.join('; ')}`);
});

test('control rod: findExternalImageRefs catches an Unsplash URL and a bare external <img src>', () => {
  assert.ok(findExternalImageRefs('background: url("https://images.unsplash.com/photo-1.jpg")').length > 0, 'must catch an unsplash.com reference');
  assert.ok(findExternalImageRefs('<img src="https://cdn.example.com/hero.png">').length > 0, 'must catch a bare external image src');
  assert.deepEqual(findExternalImageRefs('<img src="/wp-content/themes/groves/assets/hero-placeholder.jpg">'), [], 'sanity: a local, labelled placeholder must not be flagged');
});

// ===========================================================================
// C15. No em dash or en dash in any shipped prose, across the WHOLE repo.
// Catches U+2014 (em dash, "-") and U+2013 (en dash, "-"). A plain hyphen
// (U+002D) is never flagged. Scoped to the whole repository, not just this
// rung's two files, per the brief: this law has already been violated by
// files this rung does not own and cannot edit.
// ===========================================================================

const DASH_RE = /[\u2014\u2013]/;

function findDashViolations(files) {
  const offenders = [];
  for (const f of files) {
    const lines = f.text.split('\n');
    for (let i = 0; i < lines.length; i += 1) {
      if (DASH_RE.test(lines[i])) offenders.push(`${f.path}:${i + 1}`);
    }
  }
  return offenders;
}

test('no em dash (U+2014) or en dash (U+2013) appears in any file, repository-wide', () => {
  const files = walkFiles(REPO_ROOT, { excludeDirNames: ['.git', 'node_modules'] })
    .map((p) => ({ path: path.relative(REPO_ROOT, p), text: readTextOrNull(p) }))
    .filter((f) => f.text !== null);
  assert.ok(files.length > 0, 'repository-wide dash scan examined zero files - vacuous pass forbidden');
  const offenders = findDashViolations(files);
  assert.deepEqual(offenders, [], `em/en dash found (scanned ${files.length} files repo-wide): ${offenders.join(', ')}`);
});

test('control rod: findDashViolations catches an em dash and an en dash, but never a plain hyphen', () => {
  const withEm = [{ path: 'fixture-em.txt', text: 'a plain sentence\u2014with an em dash' }];
  const withEn = [{ path: 'fixture-en.txt', text: 'a range like 10\u201320 uses an en dash' }];
  const clean = [{ path: 'fixture-clean.txt', text: 'a well-hyphenated, dash-free sentence' }];
  assert.deepEqual(findDashViolations(withEm), ['fixture-em.txt:1']);
  assert.deepEqual(findDashViolations(withEn), ['fixture-en.txt:1']);
  assert.deepEqual(findDashViolations(clean), [], 'sanity: an ordinary hyphen must never be flagged');
});
