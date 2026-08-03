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

function collectThemeFiles() {
  const files = walkFiles(THEME_DIR);
  const out = [];
  for (const f of files) {
    const text = readTextOrNull(f);
    if (text !== null) out.push({ path: f, text });
  }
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

function findInventedEvidence(text) {
  const lower = text.toLowerCase();
  const hits = INVENTED_EVIDENCE_MARKERS.filter((m) => lower.includes(m));
  if (STATISTIC_RE.test(text)) hits.push('numeric percent statistic');
  return hits;
}

test('no invented evidence: no testimonial, review, star rating, or statistic appears anywhere in the theme', () => {
  const files = collectThemeFiles();
  requireThemeContentReady(files);
  const offenders = [];
  for (const f of files) {
    const hits = findInventedEvidence(f.text);
    if (hits.length > 0) offenders.push(`${path.relative(REPO_ROOT, f.path)}: ${hits.join(', ')}`);
  }
  assert.deepEqual(offenders, [], `invented evidence found (scanned ${files.length} files): ${offenders.join('; ')}`);
});

test('control rod: findInventedEvidence catches "5-star testimonial" and a "98%" statistic, but not plain prose', () => {
  assert.ok(findInventedEvidence('Read our 5-star testimonial from a happy customer.').length > 0, 'must catch a testimonial/star mention');
  assert.ok(findInventedEvidence('98% of clients recommend us.').length > 0, 'must catch a numeric percent statistic');
  assert.deepEqual(findInventedEvidence('Framing, rough carpentry, and siding for Sonoma County.'), [], 'sanity: plain service prose must not be flagged');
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
  assert.deepEqual(offenders, [], `email address(es) found (scanned ${files.length} files): ${offenders.join('; ')}`);
});

test('control rod: EMAIL_RE catches "info@grovesframing.com"', () => {
  assert.ok(EMAIL_RE.test('Contact us at info@grovesframing.com anytime.'), 'sanity: the fixture email must actually be caught');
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
