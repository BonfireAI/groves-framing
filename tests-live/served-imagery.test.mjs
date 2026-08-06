// LIVE rod (RED) for the IMAGERY rung: measured against a RUNNING stack,
// over real HTTP, by fetching the image bytes themselves.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker and no network. This file is deliberately
// outside that glob and runs under "npm run test:live". Base url comes from
// GROVES_BASE_URL, defaulting to http://localhost:8080. node:http, node:fs,
// node:path, node:url only, no dependencies.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, every assertion here
// FAILS LOUDLY. A skip records no measurement and prints next to a pass; an
// unmeasured site is a failed measurement, not an excused one. There is one
// assertion at the bottom that reads this file's own source and proves no
// skip construct was smuggled in.
//
// WHAT ONLY THIS TIER CAN SETTLE. tests/imagery.test.mjs reads template text
// and file bytes on disk. It cannot tell you what the server hands a
// browser. Two defects live entirely in that gap:
//   - a template references a path the server does not have. The page still
//     returns HTTP 200. The reader sees a broken-image icon and every static
//     assertion is green.
//   - a request for a .jpg returns HTTP 200 carrying an HTML error page, or
//     zero bytes. Status alone cannot tell the difference, so this rod reads
//     the magic bytes of every body it receives.
// So nothing here trusts a status code on its own, and nothing here trusts a
// reference: every referenced asset is actually fetched, and every body is
// actually inspected.
//
// THE TRAP THIS ROD EXISTS TO ESCAPE, measured on this build today: the theme
// references no photograph at all. Its two <img> both point at one grey
// placeholder SVG. An assertion that "every served image returns 200" is
// therefore TRUE today, of a site that shows a builder no photograph of his
// own work. That assertion is kept below because it must keep being true,
// but it is not the rod. The rod is the assertion that every vendored
// photograph is actually delivered, as JPEG bytes, at the pixel size the
// file on disk really has.
//
// WHAT CHANGED, and why it is a correction rather than a loosening. The
// delivery assertion demanded that EVERY vendored subject arrive over HTTP.
// That premise has stopped being true, and not because the site got worse:
// "vendored for the record and served on NO page" is now a legitimate,
// correct state. Two frames carry identifiable crew members, the client's own
// workers in the client's own branded apparel, this repository is public, and
// the client has not approved them. The provisioner holds them out of
// publication, and a correctly withheld post answers nothing to an anonymous
// reader by construction. Demanding their bytes over HTTP is demanding that
// they be published.
//
// So the delivery assertion gained a WITHHELD SET carve-out, with three
// properties that keep it from becoming a hole:
//   1. The set is DERIVED FROM THE ARTIFACT, never listed here. Every project
//      row in the provisioner declares its own post status as that row's own
//      first column, "post_status=draft" or "post_status=publish", in the
//      same statement that names the image file. This file reads those rows.
//   2. The exemption is COUNTED OUT LOUD: how many subjects were examined,
//      how many were exempt as withheld, how many were required to arrive.
//   3. It still catches what it was built to catch, and the control rod below
//      proves it: a vendored subject that is neither delivered nor withheld
//      STILL FAILS; a withheld frame the server DOES deliver FAILS, because
//      the carve-out is not a licence to serve it; and a withheld set that
//      cannot be parsed FAILS rather than exempting everything.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const IMAGES_DIR = path.join(REPO_ROOT, 'themes/groves/assets/images');
// The provisioner. It is read, never quoted: the withheld set below is derived
// from it rather than typed into this file. See the withheld-set section.
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';

// The same thirteen routes the sibling live rod measures: the front page plus
// the twelve real pages. Kept here rather than imported, because importing a
// test file executes its tests. If the map changes, correct it here and in
// tests-live/served-site.test.mjs.
const MAPPED_ROUTES = [
  { label: 'home', path: '/' },
  { label: 'framing', path: '/framing/' },
  { label: 'rough-carpentry', path: '/rough-carpentry/' },
  { label: 'remodelling', path: '/remodelling/' },
  { label: 'foundations', path: '/foundations/' },
  { label: 'grading', path: '/grading/' },
  { label: 'siding', path: '/siding/' },
  { label: 'projects', path: '/projects/' },
  { label: 'merch', path: '/merch/' },
  { label: 'the-crew', path: '/the-crew/' },
  { label: 'work-with-us', path: '/work-with-us/' },
  { label: 'contact', path: '/contact/' },
  { label: 'licence-and-terms', path: '/licence-and-terms/' },
];

const REQUEST_TIMEOUT_MS = 15000;
const MAX_REDIRECTS = 3;

// --- honesty wrapper: this tier's own limit, in every message, pass or fail -
const LIVE_CAVEAT = 'this is a measurement of what the server actually returns over HTTP - it proves bytes arrive and what kind of bytes they are, and it CANNOT prove the photograph is the right one for the slot, that a human judged it, or that the markup around it declares an honest intrinsic size; tests/imagery.test.mjs pins the declared dimensions against the pixels, and only the client looking at the served page can settle whether the picture belongs in that slot';
const withCaveat = (msg) => `${msg} (measured over HTTP against ${BASE_URL}; ${LIVE_CAVEAT})`;

// --- transport --------------------------------------------------------------

function requestOnce(target) {
  return new Promise((resolve, reject) => {
    const url = new URL(target, BASE_URL);
    const req = http.get(
      {
        hostname: url.hostname,
        port: url.port || 80,
        path: `${url.pathname}${url.search}`,
        headers: { 'user-agent': 'groves-live-imagery-rod' },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buffer = Buffer.concat(chunks);
          resolve({
            status: res.statusCode,
            location: res.headers.location || null,
            contentType: res.headers['content-type'] || null,
            buffer,
            bytes: buffer.length,
          });
        });
        res.on('error', reject);
      },
    );
    req.setTimeout(REQUEST_TIMEOUT_MS, () => { req.destroy(new Error(`no response from ${BASE_URL} within ${REQUEST_TIMEOUT_MS}ms`)); });
    req.on('error', reject);
  });
}

async function fetchFollowing(target) {
  const chain = [];
  let current = target;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const res = await requestOnce(current);
    chain.push(`${current} -> ${res.status}`);
    if (res.status >= 300 && res.status < 400 && res.location) {
      current = res.location;
      continue;
    }
    return { ...res, path: target, finalPath: current, chain };
  }
  return { status: 508, location: null, contentType: null, buffer: Buffer.alloc(0), bytes: 0, path: target, finalPath: current, chain };
}

// Loud on failure, never silent, never a skip.
async function fetchOrFail(target) {
  let result = null;
  let failure = null;
  try {
    result = await fetchFollowing(target);
  } catch (err) {
    failure = err;
  }
  if (failure !== null) {
    assert.fail(`the stack at ${BASE_URL} did not answer ${target}: ${failure.message}. This rod does not skip: an unmeasured site is a failed measurement, not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
  }
  return result;
}

// --- served markup: pulling every image reference out of the HTML -----------

const IMAGE_ELEMENTS = new Set(['img', 'source']);

function parseAttributes(attrText) {
  const attrs = new Map();
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m;
  while ((m = re.exec(attrText)) !== null) {
    const value = m[3] !== undefined ? m[3] : m[4] !== undefined ? m[4] : m[5];
    attrs.set(m[1].toLowerCase(), value);
  }
  return attrs;
}

function parseSrcset(value) {
  return String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '')
    .map((candidate) => {
      const parts = candidate.split(/\s+/);
      return { url: parts[0], descriptor: parts.slice(1).join(' ') };
    });
}

// One entry per src value and per srcset candidate on the served page. Every
// reference is emitted, fetchable or not: a reference dropped here is a
// reference that can never fail, and this list is the denominator.
function extractServedReferences(html, pageLabel) {
  const out = [];
  for (const m of String(html || '').matchAll(/<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*?)\/?>/g)) {
    const name = m[1].toLowerCase();
    if (!IMAGE_ELEMENTS.has(name)) continue;
    const attrs = parseAttributes(m[2]);
    if (attrs.has('src')) out.push({ page: pageLabel, element: name, attr: 'src', url: String(attrs.get('src')).trim(), descriptor: null });
    if (attrs.has('srcset')) {
      for (const c of parseSrcset(attrs.get('srcset'))) out.push({ page: pageLabel, element: name, attr: 'srcset', url: c.url, descriptor: c.descriptor });
    }
  }
  return out;
}

// A served reference may be an absolute url on this origin, an absolute url on
// another origin, or a root-relative path. Only the first and the third can be
// fetched from this stack, and the second is a defect in its own right.
function toRequestPath(rawUrl) {
  const t = String(rawUrl || '').trim();
  if (t === '') return { ok: false, reason: 'the reference is empty' };
  if (t.startsWith('data:')) return { ok: false, reason: 'the reference is an inline data uri, which the server never serves and which no vendored photograph should ever become' };
  let parsed;
  try {
    parsed = new URL(t, BASE_URL);
  } catch (err) {
    return { ok: false, reason: `is not a url this rod can parse: ${err.message}` };
  }
  const base = new URL(BASE_URL);
  if (parsed.origin !== base.origin) {
    return { ok: false, reason: `points at ${parsed.origin}, another origin, so the page depends on someone elses server for a picture of this builders own work` };
  }
  return { ok: true, requestPath: `${parsed.pathname}${parsed.search}`, basename: decodeURIComponent(parsed.pathname.split('/').pop() || '') };
}

// --- what kind of bytes came back -------------------------------------------

function sniffBytes(buffer) {
  const length = buffer && typeof buffer.length === 'number' ? buffer.length : 0;
  if (length === 0) return { kind: 'empty', detail: 'the response carried 0 bytes' };
  if (length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return { kind: 'jpeg', detail: 'ff d8 ff' };
  // 65279 is the byte order mark. Written as a code point rather than as a
  // literal character so every byte of this file stays plain ASCII.
  const raw = buffer.slice(0, 512).toString('utf8');
  const head = (raw.charCodeAt(0) === 65279 ? raw.slice(1) : raw).trimStart().toLowerCase();
  if (head.startsWith('<?xml') || head.startsWith('<svg') || head.startsWith('<!doctype svg')) return { kind: 'svg', detail: `${JSON.stringify(head.slice(0, 24))}` };
  if (head.startsWith('<!doctype html') || head.startsWith('<html')) return { kind: 'html', detail: 'an HTML document, which is what a themed 404 page looks like when it is served with a 200 under an image url' };
  if (length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50) return { kind: 'png', detail: '89 50 4e 47' };
  return { kind: 'unknown', detail: `first bytes ${[...buffer.slice(0, 4)].map((b) => b.toString(16).padStart(2, '0')).join(' ')}` };
}

// The same pixel-header reader the static tier uses, because a served body has
// to be measured by the same instrument as the file on disk or the comparison
// between them means nothing.
const SOF_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

function jpegDimensions(buf) {
  const length = buf && typeof buf.length === 'number' ? buf.length : 0;
  if (length < 4) return { ok: false, reason: `read ${length} byte(s), too short to carry a JPEG frame header` };
  if (!(buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)) {
    return { ok: false, reason: `read ${length} byte(s) whose first three are ${[0, 1, 2].map((i) => buf[i].toString(16).padStart(2, '0')).join(' ')}, not the JPEG signature ff d8 ff` };
  }
  let i = 2;
  let segments = 0;
  while (i + 3 < length) {
    if (buf[i] !== 0xff) { i += 1; continue; }
    let marker = buf[i + 1];
    while (marker === 0xff && i + 2 < length) { i += 1; marker = buf[i + 1]; }
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    if (marker === 0xda || marker === 0xd9) {
      return { ok: false, reason: `walked ${segments} marker segment(s) over ${length} byte(s) and reached the scan/end marker ff${marker.toString(16)} without meeting any SOF frame header` };
    }
    const segLength = (buf[i + 2] << 8) | buf[i + 3];
    if (segLength < 2) return { ok: false, reason: `marker ff${marker.toString(16)} declares a segment length of ${segLength}, which is impossible` };
    segments += 1;
    if (SOF_MARKERS.has(marker)) {
      if (i + 9 > length) return { ok: false, reason: `SOF marker ff${marker.toString(16)} found at byte ${i} but only ${length} byte(s) arrived, so its dimension fields are truncated` };
      const height = (buf[i + 5] << 8) | buf[i + 6];
      const width = (buf[i + 7] << 8) | buf[i + 8];
      if (width === 0 || height === 0) return { ok: false, reason: `SOF marker ff${marker.toString(16)} declares ${width}x${height}, and a zero dimension is not a picture` };
      return { ok: true, width, height, marker: `ff${marker.toString(16)}` };
    }
    i += 2 + segLength;
  }
  return { ok: false, reason: `walked ${segments} marker segment(s) over ${length} byte(s) and ran off the end without meeting any SOF frame header` };
}

// --- the vendored photographs this site is supposed to be showing -----------

function subjectOf(basename) {
  return basename.replace(/-\d+w\.(jpe?g)$/i, '').replace(/\.jpe?g$/i, '');
}

function vendoredPhotographs() {
  if (!fs.existsSync(IMAGES_DIR)) return [];
  return fs
    .readdirSync(IMAGES_DIR, { withFileTypes: true })
    .filter((e) => e.isFile() && /\.jpe?g$/i.test(e.name))
    .map((e) => ({ name: e.name, absPath: path.join(IMAGES_DIR, e.name), subject: subjectOf(e.name) }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

// --- the withheld set, read out of the provisioner and never typed here -----
//
// The provisioner is one long shell command inside compose.yaml. Splitting it
// on ";" gives the statements a shell would run, which is the only unit at
// which "this row declares that status for that frame" can be read at all.
//
// A ROW is recognised by the POSITION of its status column, not by searching
// the statement for the text: the status is the row's own FIRST column, so it
// is the second whitespace token of the statement. That anchor is what keeps
// three look-alikes out of the row set, every one of which carries the same
// text somewhere in that same file: the runner's own "case" arms that map the
// column onto a shell variable, the "--post_status=" flags WP-CLI itself
// takes, and the prose in compose.yaml's own comments describing the
// convention. Measured on this worktree: 140 statements, 8 rows, 6 publish
// and 2 draft, covering exactly the 8 vendored subjects and nothing else.
//
// IT FAILS CLOSED. If compose.yaml cannot be read, if no row parses, or if a
// row declares a status but names no image file, this returns ok:false and
// the delivery check fails outright rather than exempting anything.
//
// Duplicated from tests/imagery.test.mjs on purpose, per the convention every
// test file in this repository follows: each stands alone and imports nothing
// outside node:*, because importing a sibling test file executes its tests.

const STATUS_COLUMN_RE = /^post_status=(draft|publish)$/;
// Global, and used only with String.match, which resets lastIndex. A global
// regex driven by .test() carries lastIndex between calls and answers the same
// question two different ways depending on call order.
const ROW_IMAGE_FILE_RE = /[A-Za-z0-9][A-Za-z0-9_.-]*\.(?:jpe?g)/gi;

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

function provisionerStatements(text) {
  return String(text === null || text === undefined ? '' : text)
    .split(';')
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s !== '');
}

function provisionerRows(text) {
  const rows = [];
  for (const statement of provisionerStatements(text)) {
    const tokens = statement.split(' ');
    if (tokens.length < 2) continue;
    const declared = STATUS_COLUMN_RE.exec(tokens[1]);
    if (declared === null) continue;
    const files = statement.match(ROW_IMAGE_FILE_RE) || [];
    rows.push({
      status: declared[1],
      file: files.length > 0 ? files[0] : null,
      subject: files.length > 0 ? subjectOf(files[0]) : null,
      statement,
    });
  }
  return rows;
}

function withheldFrom(composeText, sourceLabel) {
  const label = sourceLabel || 'the provisioner';
  const text = composeText === null || composeText === undefined ? null : String(composeText);
  if (text === null || text.trim() === '') {
    return {
      ok: false,
      subjects: new Set(),
      rows: [],
      reason: `${label} read as ${text === null ? 'unreadable' : `${text.length} byte(s) carrying nothing but whitespace`}, so not one project row could be read out of it`,
    };
  }
  const rows = provisionerRows(text);
  if (rows.length === 0) {
    return {
      ok: false,
      subjects: new Set(),
      rows,
      reason: `read ${text.length} byte(s) of ${label} and split it into ${provisionerStatements(text).length} statement(s), 0 of which declare post_status=draft or post_status=publish as their own first column, so the withheld set reads as EMPTY and cannot be told apart from a provisioner this rod can no longer parse`,
    };
  }
  const nameless = rows.filter((r) => r.subject === null);
  if (nameless.length > 0) {
    return {
      ok: false,
      subjects: new Set(),
      rows,
      reason: `read ${rows.length} provisioner row(s) out of ${text.length} byte(s) of ${label}, and ${nameless.length} of them declare a post status but name no image file at all: ${nameless.map((r) => JSON.stringify(r.statement.slice(0, 120))).join(', ')}`,
    };
  }
  return {
    ok: true,
    subjects: new Set(rows.filter((r) => r.status === 'draft').map((r) => r.subject)),
    rows,
    reason: null,
  };
}

function withheldFromProvisioner() {
  return withheldFrom(readTextOrNull(COMPOSE_PATH), path.relative(REPO_ROOT, COMPOSE_PATH));
}

// --- pure verdict helpers, each control-rodded below ------------------------

function checkAllReferencesFetched(fetched, referenceCount, pageCount) {
  if (pageCount === 0) return { ok: false, message: 'fetched 0 page(s) - there is nothing to read image references out of, and examining nothing is not a pass' };
  if (referenceCount === 0) {
    return { ok: false, message: `fetched ${pageCount} served page(s) carrying 0 image reference(s) in total - a site for a builder that serves no image at all is not a passing state, and a fetch check over zero references measures nothing` };
  }
  const problems = [];
  for (const f of fetched) {
    if (!f.fetchable) { problems.push(`${f.url} (referenced on ${f.pages.join(', ')}) could not be fetched: ${f.reason}`); continue; }
    if (f.status !== 200) { problems.push(`${f.url} (referenced on ${f.pages.join(', ')}) answered HTTP ${f.status} over chain ${f.chain.join(' | ')}`); continue; }
    if (f.bytes === 0) problems.push(`${f.url} (referenced on ${f.pages.join(', ')}) answered HTTP 200 with 0 bytes, which renders as a broken image just as loudly as a 404`);
  }
  const denominator = `fetched ${pageCount} served page(s) carrying ${referenceCount} image reference(s), resolving to ${fetched.length} distinct asset url(s), and requested every one of those ${fetched.length}`;
  if (problems.length > 0) return { ok: false, message: `${denominator}: ${fetched.length - problems.length} of ${fetched.length} returned HTTP 200 with a non-empty body; failures: ${problems.join('; ')}` };
  return { ok: true, message: `${denominator}: all ${fetched.length} returned HTTP 200 with a non-empty body` };
}

function checkServedBytesAreImages(fetched) {
  const answered = fetched.filter((f) => f.fetchable && f.status === 200);
  if (fetched.length === 0) return { ok: false, message: 'inspected 0 asset response(s) - a magic-byte check over nothing is not a pass' };
  if (answered.length === 0) return { ok: false, message: `inspected ${fetched.length} asset url(s), 0 of which answered HTTP 200, so there are no bytes to sniff and this must not read as a pass` };
  const problems = [];
  const kinds = new Map();
  for (const f of answered) {
    const sniff = sniffBytes(f.buffer);
    kinds.set(sniff.kind, (kinds.get(sniff.kind) || 0) + 1);
    if (sniff.kind !== 'jpeg' && sniff.kind !== 'svg') {
      problems.push(`${f.url} answered HTTP 200 with content-type ${f.contentType} and ${f.bytes} byte(s) that are ${sniff.kind}: ${sniff.detail}`);
    }
  }
  const tally = [...kinds.entries()].map(([k, n]) => `${n} ${k}`).join(', ');
  const denominator = `inspected the first bytes of all ${answered.length} of ${fetched.length} asset response(s) that answered HTTP 200 (${tally})`;
  if (problems.length > 0) return { ok: false, message: `${denominator}: ${answered.length - problems.length} of ${answered.length} are really a JPEG or an SVG; failures: ${problems.join('; ')} - a status code cannot tell an image from an error page, and only the magic bytes can` };
  return { ok: true, message: `${denominator}: every one is really a JPEG or an SVG` };
}

// The withheld set is a REQUIRED argument and carries NO default. A default
// that reached for the live provisioner would couple every caller that omits
// it to whatever compose.yaml declares that day: a fixture measuring a 404, an
// HTML body wearing a 200, or a wrong-size delivery would silently inherit the
// carve-out and could flip red the moment an unrelated row changed status,
// which misreports a data-shape change as a code defect. A caller that hands
// no carve-out therefore gets a refusal, never an inherited one, and never an
// invented empty one either.
function checkPhotographsDelivered(delivered, photographs, subjects, referenceCount, pageCount, withheld) {
  if (withheld === undefined || withheld === null) {
    return {
      ok: false,
      message: `CONTRACT: the withheld set is HANDED to this check by its caller, derived from a provisioner that caller names, so every verdict states which carve-out it was measured under. WORLD: this call passed no withheld set at all (${withheld === undefined ? 'the argument was omitted' : 'the argument was null'}) over ${subjects.length} vendored photographic subject(s), ${delivered.length} delivered asset record(s), and ${referenceCount} image reference(s) read off ${pageCount} served page(s). FAILURE: a check that reached for the live provisioner on its own behalf would tie this caller to whatever compose.yaml declares today, so a row changing status elsewhere would turn an unrelated fixture red and no reader of the verdict could tell which carve-out produced it. Nothing is exempted and no delivery is reported.`,
    };
  }
  if (photographs.length === 0) return { ok: false, message: 'found 0 vendored photograph(s) on disk in themes/groves/assets/images - there is nothing to demand the server deliver, and a delivery check over zero files measures nothing' };
  if (!withheld.ok) {
    return {
      ok: false,
      message: `CONTRACT: the set of frames this site withholds is READ OUT OF the provisioner, so a photograph the client has not approved and the server correctly serves nowhere can be told apart from one the site simply fails to deliver. WORLD: ${withheld.reason}, so 0 of the ${subjects.length} vendored photographic subject(s) could be classified as withheld or required. FAILURE: with no readable withheld set this rod can justify no exemption at all, so it exempts NOTHING and refuses to report delivery - a carve-out that swallows its own denominator the moment its source stops parsing is a gate that fails open, and this one fails closed instead.`,
    };
  }
  const bySubject = new Map();
  const problems = [];
  const servedWithheld = [];
  for (const d of delivered) {
    // A frame the provisioner withholds must reach no anonymous reader. If the
    // server handed it over anyway, that is the exact defect the withholding
    // was for, and the carve-out must never be the thing that excuses it.
    if (withheld.subjects.has(d.subject)) {
      servedWithheld.push(`${d.url} DELIVERED the withheld frame ${d.name} with HTTP ${d.status} and ${d.bytes} byte(s)`);
      continue;
    }
    if (d.status !== 200) { problems.push(`${d.url} matches the vendored file ${d.name} but answered HTTP ${d.status}`); continue; }
    const sniff = sniffBytes(d.buffer);
    if (sniff.kind !== 'jpeg') { problems.push(`${d.url} matches the vendored file ${d.name} but the server returned ${sniff.kind} (${sniff.detail}), not JPEG bytes`); continue; }
    const servedDim = jpegDimensions(d.buffer);
    if (!servedDim.ok) { problems.push(`${d.url}: the served bytes carry no readable pixel header: ${servedDim.reason}`); continue; }
    const diskDim = jpegDimensions(fs.readFileSync(d.absPath));
    if (!diskDim.ok) { problems.push(`${d.name}: the file on disk carries no readable pixel header: ${diskDim.reason}`); continue; }
    if (servedDim.width !== diskDim.width || servedDim.height !== diskDim.height) {
      problems.push(`${d.url} served a ${servedDim.width}x${servedDim.height} JPEG under the name ${d.name}, but that file on disk is ${diskDim.width}x${diskDim.height} - the server is not handing over the photograph that was vendored`);
      continue;
    }
    bySubject.set(d.subject, `${d.name} ${servedDim.width}x${servedDim.height}`);
  }
  const withheldExamined = subjects.filter((s) => withheld.subjects.has(s));
  const required = subjects.filter((s) => !withheld.subjects.has(s));
  const missing = required.filter((s) => !bySubject.has(s));
  const denominator = `read ${referenceCount} image reference(s) off ${pageCount} served page(s) and fetched every reference whose filename matches one of the ${photographs.length} vendored file(s) covering ${subjects.length} photographic subject(s), of which ${withheldExamined.length} are withheld by the provisioner (declared post_status=draft on their own row in compose.yaml, out of ${withheld.rows.length} row(s) read there, and counted out loud here so no exemption can shrink this denominator unseen) and ${required.length} are required to be delivered: ${bySubject.size} of ${required.length} subject(s) arrived as JPEG bytes at the pixel size the file on disk really has`;
  if (missing.length > 0 || problems.length > 0 || servedWithheld.length > 0) {
    return {
      ok: false,
      message: `CONTRACT: every vendored photographic subject is either delivered by the server at the pixel size the file on disk really has, or withheld by the provisioner and delivered nowhere, never neither and never both. WORLD: ${denominator}. FAILURE: never delivered: ${missing.length > 0 ? missing.join(', ') : 'none'}${problems.length > 0 ? `; delivery failures: ${problems.join('; ')}` : ''}${servedWithheld.length > 0 ? `; withheld frames the server DELIVERED anyway: ${servedWithheld.join('; ')} - the carve-out is not a licence to serve a withheld frame, and a server handing one to an anonymous reader puts an unapproved likeness of a real person on a public page while the provisioner is claiming to hold that frame back` : ''} - a photograph vendored into the theme, not withheld, and never served is a grey rectangle on the page, and no static assertion about a file on disk can see that.`,
    };
  }
  return { ok: true, message: `${denominator} (${[...bySubject.values()].join('; ')})` };
}

// --- gathering the world once, then measuring it ----------------------------

async function gather() {
  const pages = [];
  for (const route of MAPPED_ROUTES) {
    const res = await fetchOrFail(route.path);
    pages.push({ label: route.label, path: route.path, status: res.status, html: res.buffer.toString('utf8'), bytes: res.bytes });
  }
  const references = [];
  for (const p of pages) references.push(...extractServedReferences(p.html, `${p.label} (${p.path})`));

  // Distinct asset urls, so a reference repeated across thirteen pages is one
  // request. Both counts are reported: the reference count is what the pages
  // ask for, the distinct count is what was actually fetched.
  const byUrl = new Map();
  for (const r of references) {
    if (!byUrl.has(r.url)) byUrl.set(r.url, { url: r.url, pages: [] });
    const entry = byUrl.get(r.url);
    if (!entry.pages.includes(r.page)) entry.pages.push(r.page);
  }

  const photographs = vendoredPhotographs();
  const byName = new Map(photographs.map((p) => [p.name, p]));

  const fetched = [];
  const delivered = [];
  for (const entry of byUrl.values()) {
    const target = toRequestPath(entry.url);
    if (!target.ok) {
      fetched.push({ ...entry, fetchable: false, reason: target.reason, status: null, bytes: 0, buffer: Buffer.alloc(0), contentType: null, chain: [] });
      continue;
    }
    const res = await fetchOrFail(target.requestPath);
    const record = { ...entry, fetchable: true, reason: null, status: res.status, bytes: res.bytes, buffer: res.buffer, contentType: res.contentType, chain: res.chain };
    fetched.push(record);
    const vendored = byName.get(target.basename);
    if (vendored) delivered.push({ ...record, name: vendored.name, absPath: vendored.absPath, subject: vendored.subject });
  }

  return { pages, references, fetched, delivered, photographs, subjects: [...new Set(photographs.map((p) => p.subject))].sort() };
}

// --- the live assertions -----------------------------------------------------

test('served imagery: every image reference on every served page is fetched and returns HTTP 200 with non-empty bytes, because a template can reference a path that 404s while the page around it still returns 200', async () => {
  const { pages, references, fetched } = await gather();
  const verdict = checkAllReferencesFetched(fetched, references.length, pages.length);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('served imagery: every image body the server returns is really a JPEG or an SVG by its magic bytes, never an HTML error page wearing a 200', async () => {
  const { fetched } = await gather();
  const verdict = checkServedBytesAreImages(fetched);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('served imagery: the served pages actually deliver every vendored photographic subject the provisioner does NOT withhold as post_status=draft, deliver every withheld one nowhere, and state the exemption count out loud, each delivered as JPEG bytes at the pixel size the file on disk really has', async () => {
  const { pages, references, delivered, photographs, subjects } = await gather();
  const verdict = checkPhotographsDelivered(delivered, photographs, subjects, references.length, pages.length, withheldFromProvisioner());
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

// --- control rods ------------------------------------------------------------

function fakeJpeg(width, height, { sofMarker = 0xc0 } = {}) {
  const app0Payload = [0xff, 0xc0, 0x00, 0x11, 0x08, 0x0f, 0xa0, 0x0f, 0xa0];
  const app0 = [0xff, 0xe0, 0x00, app0Payload.length + 2, ...app0Payload];
  const sof = [0xff, sofMarker, 0x00, 0x11, 0x08, (height >> 8) & 0xff, height & 0xff, (width >> 8) & 0xff, width & 0xff, 0x03];
  return Buffer.from([0xff, 0xd8, ...app0, ...sof, 0xff, 0xda, 0x00, 0x02]);
}

test('control rod: the served-markup extractor pulls src and every srcset candidate out of real block markup, refuses an off-origin reference and an empty one, and never counts a script src as imagery', () => {
  const html = [
    '<figure class="wp-block-image size-large">',
    '<img decoding="async" width="1440" height="1440" src="http://localhost:8080/wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg"',
    ' srcset="/wp-content/themes/groves/assets/images/adu-occidental-720w.jpg 720w, /wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg 1440w"',
    ' sizes="(max-width: 1440px) 100vw, 1440px" alt="An accessory dwelling unit framed in Occidental"/>',
    '</figure>',
    '<script src="/wp-includes/js/nothing.js"></script>',
  ].join('\n');
  const refs = extractServedReferences(html, 'fixture page');
  assert.equal(refs.length, 3, `one src plus two srcset candidates is 3 references, got ${refs.length} - a reference the extractor never saw can never fail`);
  assert.deepEqual(refs.map((r) => r.attr), ['src', 'srcset', 'srcset'], 'the src must be counted alongside both srcset candidates');
  assert.equal(refs.filter((r) => r.url.includes('nothing.js')).length, 0, 'a script src is not imagery and must never inflate the denominator');

  const sameOrigin = toRequestPath('http://localhost:8080/wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg');
  assert.equal(sameOrigin.ok, true, `an absolute url on this origin must be fetchable, got: ${sameOrigin.reason}`);
  assert.equal(sameOrigin.basename, 'adu-occidental-1440w.jpg', 'the basename is what identifies a vendored file, and it must survive the url parse');
  const rootRelative = toRequestPath('/wp-content/themes/groves/assets/images/adu-occidental-720w.jpg');
  assert.equal(rootRelative.ok, true, `a root-relative path must be fetchable, got: ${rootRelative.reason}`);

  const offOrigin = toRequestPath('https://images.unsplash.com/photo-1.jpg');
  assert.equal(offOrigin.ok, false, 'an off-origin reference must be refused, not quietly fetched from someone elses server');
  assert.match(offOrigin.reason, /another origin/, 'the refusal must say why');
  const emptyRef = toRequestPath('');
  assert.equal(emptyRef.ok, false, 'an empty src must be refused rather than resolved to the site root');
  const dataUri = toRequestPath('data:image/gif;base64,R0lGODlhAQABAAAAACw=');
  assert.equal(dataUri.ok, false, 'an inline data uri is not a served asset and must be refused rather than counted as a delivered photograph');
});

test('control rod: sniffBytes tells a JPEG and an SVG from an HTML error page, from zero bytes and from junk, and jpegDimensions reads a served frame header past a poisoned APP0 segment', () => {
  assert.equal(sniffBytes(fakeJpeg(720, 720)).kind, 'jpeg', 'JPEG bytes must be recognised by the ff d8 ff signature');
  assert.equal(sniffBytes(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="800"></svg>')).kind, 'svg', 'an SVG document must be recognised');
  assert.equal(sniffBytes(Buffer.from('<?xml version="1.0"?><svg></svg>')).kind, 'svg', 'an SVG with an XML declaration must be recognised too');
  const errorPage = sniffBytes(Buffer.from('<!DOCTYPE html>\n<html><head><title>Page not found</title></head><body>404</body></html>'));
  assert.equal(errorPage.kind, 'html', 'the trap this closes: a themed error page served with a 200 under an image url must be recognised as HTML, not as an image');
  assert.equal(sniffBytes(Buffer.alloc(0)).kind, 'empty', 'zero bytes must be named, not sniffed as some image type');
  assert.equal(sniffBytes(Buffer.from([0x00, 0x01, 0x02, 0x03])).kind, 'unknown', 'junk must be reported as unknown rather than assumed to be an image');

  const served = jpegDimensions(fakeJpeg(1440, 1439));
  assert.equal(served.ok, true, `sanity: the synthetic JPEG must parse, got: ${served.reason}`);
  assert.deepEqual([served.width, served.height], [1440, 1439], 'the dimensions must come from the SOF segment, not from the ff c0 bytes buried in the APP0 payload');
  const progressive = jpegDimensions(fakeJpeg(667, 667, { sofMarker: 0xc2 }));
  assert.deepEqual([progressive.width, progressive.height], [667, 667], 'a progressive JPEG must be read the same way');
  const notJpeg = jpegDimensions(Buffer.from('<!DOCTYPE html><html></html>'));
  assert.equal(notJpeg.ok, false, 'an HTML body must never yield a pixel size');
});

test('control rod: the three verdict helpers catch a 404 asset, a 200 that returns an HTML error page, a photograph the server never delivers and one it delivers at the wrong size, pass a correct fixture, and fail rather than pass quietly on an empty world', () => {
  const jpegBody = fakeJpeg(1440, 1440);
  const okAsset = (url) => ({ url, pages: ['home (/)'], fetchable: true, reason: null, status: 200, bytes: jpegBody.length, buffer: jpegBody, contentType: 'image/jpeg', chain: [`${url} -> 200`] });

  // --- a correct fixture passes -----------------------------------------
  const good = [okAsset('/wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg')];
  const rGood = checkAllReferencesFetched(good, 3, 13);
  assert.equal(rGood.ok, true, `sanity: an asset answering 200 with real bytes must pass, got: ${rGood.message}`);
  assert.match(rGood.message, /fetched 13 served page\(s\) carrying 3 image reference\(s\)/, 'the passing message must report its own denominators, both the references asked for and the distinct urls fetched');
  assert.equal(checkServedBytesAreImages(good).ok, true, `sanity: JPEG bytes must pass the magic-byte check, got: ${checkServedBytesAreImages(good).message}`);

  // --- defect 1: a reference that 404s -----------------------------------
  const notFound = [{ ...okAsset('/wp-content/themes/groves/assets/images/gone.jpg'), status: 404, bytes: 0, buffer: Buffer.alloc(0) }];
  const r404 = checkAllReferencesFetched(notFound, 1, 13);
  assert.equal(r404.ok, false, 'this is the whole reason this tier exists: the page returns 200 and the image it references does not');
  assert.match(r404.message, /answered HTTP 404/, 'the failure must report the status it actually saw');

  // --- defect 2: a 200 carrying zero bytes --------------------------------
  const emptyBody = [{ ...okAsset('/wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg'), bytes: 0, buffer: Buffer.alloc(0) }];
  const rEmpty = checkAllReferencesFetched(emptyBody, 1, 13);
  assert.equal(rEmpty.ok, false, 'a 200 with an empty body renders as a broken image and must be caught');
  assert.match(rEmpty.message, /0 bytes/, 'the failure must say the body was empty');

  // --- defect 3: a 200 carrying an HTML error page ------------------------
  const htmlBody = Buffer.from('<!DOCTYPE html><html><head><title>Not found</title></head><body>nothing here</body></html>');
  const wrongKind = [{ ...okAsset('/wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg'), bytes: htmlBody.length, buffer: htmlBody, contentType: 'text/html; charset=UTF-8' }];
  const rKind = checkServedBytesAreImages(wrongKind);
  assert.equal(rKind.ok, false, 'a 200 that hands back an HTML error page under an image url must be caught, and only the bytes can catch it');
  assert.match(rKind.message, /are html/, 'the failure must name what actually arrived');
  assert.equal(checkAllReferencesFetched(wrongKind, 1, 13).ok, true, 'and the status-and-size check must NOT catch it, which is exactly why the magic-byte check is a separate assertion');

  // --- defect 4: a photograph the server never delivers -------------------
  const photographs = [
    { name: 'adu-occidental-1440w.jpg', absPath: path.join(IMAGES_DIR, 'adu-occidental-1440w.jpg'), subject: 'adu-occidental' },
    { name: 'pergola-occidental-717w.jpg', absPath: path.join(IMAGES_DIR, 'pergola-occidental-717w.jpg'), subject: 'pergola-occidental' },
  ];
  const subjects = ['adu-occidental', 'pergola-occidental'];

  // The carve-out these delivery calls are measured under is DERIVED right
  // here, out of a fixture provisioner that names only the two subjects this
  // fixture holds, and it withholds nothing on purpose. This control rod is
  // about a 404, an HTML body wearing a 200 and a wrong-size delivery: it must
  // not move when compose.yaml changes which frames it withholds, and neither
  // of these two subject names may become exempt behind this rod's back. The
  // carve-out itself has its own control rod below.
  const fixtureProvisioner = photographs
    .map((p) => `groves_project post_status=publish ${p.name} ${p.subject} 'A job title the client wrote' framing 'A town' 'A description this repository already records'`)
    .join('; ');
  const noneWithheldHere = withheldFrom(fixtureProvisioner, 'fixture-nothing-withheld.yaml');
  assert.equal(
    noneWithheldHere.ok,
    true,
    `CONTRACT: the carve-out these fixtures are measured under is derived from a fixture provisioner, never inherited from compose.yaml and never typed here as a set. WORLD: ${noneWithheldHere.reason || `it parsed into ${noneWithheldHere.rows.length} row(s)`}. FAILURE: if the fixture provisioner cannot be read, every delivery verdict below is measured against a carve-out this test cannot describe.`,
  );
  assert.deepEqual(
    [...new Set(noneWithheldHere.rows.map((r) => r.subject))].sort(),
    [...subjects].sort(),
    `CONTRACT: the fixture provisioner declares a status for exactly the ${subjects.length} subject(s) this fixture measures and for nothing else. WORLD: it parsed ${noneWithheldHere.rows.length} row(s) covering ${new Set(noneWithheldHere.rows.map((r) => r.subject)).size} subject(s). FAILURE: a fixture subject no row declares is a subject whose exemption nobody stated, and the verdicts below would be measured under a carve-out that does not match the world they describe.`,
  );
  assert.equal(
    noneWithheldHere.subjects.size,
    0,
    `CONTRACT: this fixture withholds NOTHING, so both subjects are required to be delivered and these verdicts are the original rod with no exemption at all. WORLD: the derivation returned ${noneWithheldHere.subjects.size} withheld subject(s) out of ${noneWithheldHere.rows.length} row(s). FAILURE: an exemption reaching these calls would excuse the very undelivered photograph this control rod exists to catch.`,
  );

  const rNone = checkPhotographsDelivered([], photographs, subjects, 2, 13, noneWithheldHere);
  assert.equal(rNone.ok, false, 'todays real shape - a site serving no vendored photograph at all - must be caught');
  assert.match(rNone.message, /0 of 2 subject\(s\) arrived/, 'the failure must report its own denominator');
  assert.match(rNone.message, /never delivered: adu-occidental, pergola-occidental/, 'the failure must name the subjects that never arrived');
  assert.match(rNone.message, /0 are withheld by the provisioner/, 'and it must state the exemption count at ZERO, which is what proves both names are REQUIRED here rather than exempt by accident of what compose.yaml happens to declare');

  // --- defect 5: delivered, but not the photograph that was vendored ------
  const realName = 'adu-occidental-1440w.jpg';
  const realPath = path.join(IMAGES_DIR, realName);
  assert.equal(fs.existsSync(realPath), true, `this control rod compares served bytes against the real vendored file and ${realName} is not on disk, so it would prove nothing`);
  const realDisk = jpegDimensions(fs.readFileSync(realPath));
  assert.equal(realDisk.ok, true, `sanity: the real vendored file must carry a readable pixel header, got: ${realDisk.reason}`);
  const shrunk = fakeJpeg(realDisk.width - 100, realDisk.height - 100);
  const wrongSize = [{
    url: `/wp-content/themes/groves/assets/images/${realName}`,
    pages: ['home (/)'],
    status: 200,
    bytes: shrunk.length,
    buffer: shrunk,
    name: realName,
    absPath: realPath,
    subject: 'adu-occidental',
  }];
  const rWrongSize = checkPhotographsDelivered(wrongSize, [photographs[0]], ['adu-occidental'], 1, 13, noneWithheldHere);
  assert.equal(rWrongSize.ok, false, 'a server handing back a different, smaller picture under the vendored filename must be caught');
  assert.match(rWrongSize.message, new RegExp(`served a ${realDisk.width - 100}x${realDisk.height - 100} JPEG`), 'the failure must print the size that actually arrived');
  assert.match(rWrongSize.message, new RegExp(`on disk is ${realDisk.width}x${realDisk.height}`), 'and the size the vendored file really is');

  const rightSize = [{ ...wrongSize[0], buffer: fs.readFileSync(realPath), bytes: fs.statSync(realPath).size }];
  const rRight = checkPhotographsDelivered(rightSize, [photographs[0]], ['adu-occidental'], 1, 13, noneWithheldHere);
  assert.equal(rRight.ok, true, `sanity: the real vendored bytes served under their own name must pass, got: ${rRight.message}`);
  assert.match(rRight.message, /1 of 1 subject\(s\) arrived/, 'the passing message must report its denominator too');
  assert.match(rRight.message, /0 are withheld by the provisioner/, 'and it must pass with the exemption count stated at ZERO: this sanity assertion is about bytes matching the disk, and it must never be reachable through the withheld branch');

  // --- defect 6: nothing to measure --------------------------------------
  assert.equal(checkAllReferencesFetched([], 0, 13).ok, false, 'thirteen pages carrying zero image references must fail, not pass quietly');
  assert.match(checkAllReferencesFetched([], 0, 13).message, /carrying 0 image reference\(s\)/, 'the zero-reference failure must report its own denominator');
  assert.equal(checkAllReferencesFetched([], 4, 0).ok, false, 'zero pages fetched must fail rather than pass on an empty world');
  assert.equal(checkServedBytesAreImages([]).ok, false, 'zero asset responses must fail the magic-byte check rather than pass quietly');
  assert.equal(checkPhotographsDelivered([], [], [], 5, 13, noneWithheldHere).ok, false, 'a delivery check against zero vendored photographs must fail rather than report full coverage of nothing, and it is handed a readable carve-out here so that the zero-photograph refusal is the ONLY thing that can be producing the red');
});

test('control rod: the withheld carve-out is derived from the provisioner and never typed here, still fails on a photograph the server never delivers, fails on a withheld frame the server delivers anyway, fails rather than exempting anything when its source cannot be parsed, and counts every exemption out loud', () => {
  const photographs = vendoredPhotographs();
  const subjects = [...new Set(photographs.map((p) => p.subject))].sort();
  assert.ok(
    subjects.length >= 4,
    `CONTRACT: this control rod builds every fixture out of the real vendored files, so the carve-out is proved against the same bytes and the same file names the rod meets against a running stack. WORLD: themes/groves/assets/images yielded ${photographs.length} file(s) covering ${subjects.length} subject(s). FAILURE: with fewer than 4 subjects there is no fixture holding two delivered and two withheld at once, and not one of the directions below could be proved.`,
  );
  const fileFor = (subject) => photographs.find((p) => p.subject === subject);
  const [sDeliveredA, sDeliveredB, sWithheldA, sWithheldB] = subjects;
  const examined = [sDeliveredA, sDeliveredB, sWithheldA, sWithheldB];
  const fixturePhotographs = examined.map((s) => fileFor(s));

  // Delivered records built from the real bytes on disk, so a passing fixture
  // passes because the served pixels really match the vendored ones.
  const deliveredRecord = (subject) => {
    const p = fileFor(subject);
    const buffer = fs.readFileSync(p.absPath);
    return { url: `/wp-content/themes/groves/assets/images/${p.name}`, pages: ['home (/)'], status: 200, bytes: buffer.length, buffer, contentType: 'image/jpeg', name: p.name, absPath: p.absPath, subject };
  };
  const deliver = (list) => list.map((s) => deliveredRecord(s));

  const row = (status, subject) => `groves_project post_status=${status} ${fileFor(subject).name} ${subject} 'A job title the client wrote' framing 'A town' 'A description this repository already records'`;
  // A fixture provisioner shaped like the real one, including the two
  // look-alikes the row anchor has to reject: the runner's own case arms,
  // which carry the same labelled text, and a WP-CLI "--post_status=" flag.
  const fixtureCompose = [
    'wp core install --path=/var/www/html --url=http://localhost:8080',
    'have framing || wp post create --post_type=page --post_name=framing --post_status=publish --path=/var/www/html',
    'groves_project() { case $1 in post_status=draft) status=draft ;; post_status=publish) status=publish ;; esac',
    row('publish', sDeliveredA),
    row('publish', sDeliveredB),
    row('draft', sWithheldA),
    row('draft', sWithheldB),
    'echo groves stack ready',
  ].join('; ');

  const derived = withheldFrom(fixtureCompose, 'fixture-compose.yaml');
  assert.equal(derived.ok, true, `CONTRACT: a provisioner shaped like the real one parses into rows. WORLD: ${derived.reason || 'it parsed'}. FAILURE: if the fixture provisioner cannot be read, every direction proved below is proved against nothing.`);
  assert.equal(
    derived.rows.length,
    4,
    `CONTRACT: a ROW is a statement whose own FIRST column is the labelled status, which is what keeps the runner's case arms and every "--post_status=" flag out of the row set. WORLD: ${provisionerStatements(fixtureCompose).length} statement(s) reduced to ${derived.rows.length} row(s). FAILURE: an anchor that matches the case arms would count the runner's own plumbing as a declaration about a frame, and an anchor that matches nothing would report an empty withheld set from a healthy provisioner.`,
  );
  assert.deepEqual(
    [...derived.subjects].sort(),
    [sWithheldA, sWithheldB].sort(),
    `CONTRACT: the withheld set is exactly the frames the provisioner declares post_status=draft, derived from it and written down nowhere in this file. WORLD: derived ${derived.subjects.size} withheld subject(s) from ${derived.rows.length} row(s). FAILURE: a hardcoded list stops covering a frame withheld later, and lets a future author silence a real undelivered photograph by adding a name to a test.`,
  );

  // --- direction 1: a subject the server never delivers STILL FAILS. This is
  // the whole point of the original rod and the correction may not cost it. --
  const undelivered = checkPhotographsDelivered(deliver([sDeliveredA]), fixturePhotographs, examined, 4, 13, derived);
  assert.equal(
    undelivered.ok,
    false,
    `CONTRACT: a vendored subject that is neither delivered by the server nor withheld by the provisioner still fails. WORLD: ${undelivered.message}. FAILURE: a carve-out that also swallows the unwithheld subject has made this rod catch less than it was built to catch, which is the defect this whole exercise exists to prevent.`,
  );
  assert.match(undelivered.message, new RegExp(`never delivered: ${sDeliveredB}`), 'the failure must name the subject that never arrived, so a reader can tell it apart from an exemption');
  assert.equal(undelivered.message.includes(sWithheldA), false, 'a withheld frame must never appear among the undelivered: an exemption is reported as a COUNT in the denominator, an undelivered subject is reported by NAME in the failure, and that is how a reader tells the two apart');

  // --- direction 2: withheld and served nowhere is exempt, and passes -------
  const carved = checkPhotographsDelivered(deliver([sDeliveredA, sDeliveredB]), fixturePhotographs, examined, 4, 13, derived);
  assert.equal(carved.ok, true, `CONTRACT: a frame the provisioner declares post_status=draft and the server serves nowhere is in a correct state and must pass. WORLD: ${carved.message}. FAILURE: without this, the only way to green the rod is to publish an unapproved likeness or to delete a photograph the project record still accounts for.`);
  assert.match(carved.message, /2 are withheld by the provisioner/, 'the exemption count must be NON ZERO here and stated out loud: a message that says only "all delivered" over a set that quietly shrank is a vacuous gate');
  assert.match(carved.message, /2 are required to be delivered/, 'the denominator must state how many subjects were actually required, not only how many arrived');
  assert.match(carved.message, /2 of 2 subject\(s\) arrived/, 'the pass must report the required denominator and the count that met it');
  assert.match(carved.message, /4 photographic subject\(s\)/, 'the whole examined denominator must survive the carve-out: 2 exempt plus 2 required must be seen to add up to the 4 examined');

  // --- direction 3: a withheld frame the server DELIVERS anyway FAILS. The
  // carve-out is not a licence to serve it, which is the defect remediated. --
  const stillServed = checkPhotographsDelivered(deliver([sDeliveredA, sDeliveredB, sWithheldA]), fixturePhotographs, examined, 4, 13, derived);
  assert.equal(
    stillServed.ok,
    false,
    `CONTRACT: a frame declared post_status=draft that the server hands to an anonymous reader fails. WORLD: ${stillServed.message}. FAILURE: withheld from the record and served over HTTP at the same time is not withholding at all, and an exemption that excused it would make the carve-out the very hole it was written to close.`,
  );
  assert.match(stillServed.message, new RegExp(`withheld frames the server DELIVERED anyway: [^;]*${fileFor(sWithheldA).name.replace(/\./g, '\\.')}`), 'the failure must name the withheld file the server handed over');
  assert.match(stillServed.message, /unapproved likeness of a real person on a public page/, 'and must say WHY it is refused, because a reader who does not know the reason will read the carve-out as permission');

  // --- direction 4: an unreadable carve-out FAILS rather than exempting ----
  // Every one of the four subjects is delivered in this fixture, so the only
  // thing that can possibly fail is the unreadable withheld set itself.
  const brokenSources = [
    { label: 'a provisioner that cannot be read at all', source: null },
    { label: 'a provisioner carrying nothing but whitespace', source: '   \n   \n' },
    { label: 'a provisioner no row of which parses', source: 'wp core install --path=/var/www/html; wp theme activate groves; echo done' },
    { label: 'a row that declares a status but names no image file', source: "groves_project post_status=draft a-frame-with-no-file 'A title' framing 'A town' 'A description'" },
  ];
  for (const broken of brokenSources) {
    const w = withheldFrom(broken.source, 'fixture-broken.yaml');
    assert.equal(w.ok, false, `CONTRACT: ${broken.label} yields NO withheld set. WORLD: the derivation returned ok=${w.ok} with ${w.subjects.size} withheld subject(s) and ${w.rows.length} row(s). FAILURE: a source this rod cannot read must never be reported as a carve-out it can trust.`);
    assert.equal(w.subjects.size, 0, `CONTRACT: ${broken.label} exempts nothing. WORLD: it derived ${w.subjects.size} withheld subject(s). FAILURE: a set derived from an unparseable source is an invented set.`);
    const verdict = checkPhotographsDelivered(deliver(examined), fixturePhotographs, examined, 4, 13, w);
    assert.equal(
      verdict.ok,
      false,
      `CONTRACT: with ${broken.label}, the delivery check FAILS rather than exempting anything. WORLD: all ${examined.length} examined subject(s) are delivered in this fixture, so the carve-out is the only thing that can fail, and the verdict was ok=${verdict.ok}: ${verdict.message}. FAILURE: a carve-out that swallows its whole denominator when its source stops parsing fails OPEN, and this direction is the only proof that it does not.`,
    );
    assert.match(verdict.message, /exempts NOTHING/, 'the failure must say plainly that nothing was exempted, so nobody reads an unreadable provisioner as a blanket excuse');
  }

  // --- direction 5: NO carve-out handed in at all is a REFUSAL, never an
  // inheritance. This is the direction that keeps the carve-out from leaking
  // into callers that never asked for it: a defaulted withheld set would tie
  // every fixture in this file to whatever compose.yaml declares that day, and
  // an unrelated row changing status would turn an unrelated fixture red. ----
  const noCarveOut = checkPhotographsDelivered(deliver(examined), fixturePhotographs, examined, 4, 13);
  assert.equal(
    noCarveOut.ok,
    false,
    `CONTRACT: a caller that hands this check no withheld set gets a refusal, not the live provisioner's carve-out quietly substituted for the one it did not name. WORLD: all ${examined.length} examined subject(s) are delivered in this fixture, so nothing else here can fail, and the verdict was ok=${noCarveOut.ok}: ${noCarveOut.message}. FAILURE: a defaulted carve-out makes every verdict depend on an argument nobody at the call site can see, which is how a fixture proving a 404 or a wrong-size delivery comes to fail for a reason that has nothing to do with either.`,
  );
  assert.match(noCarveOut.message, /passed no withheld set at all/, 'the refusal must say plainly that no carve-out was handed in, so a reader can tell it apart from an unreadable one');
  assert.match(noCarveOut.message, /Nothing is exempted and no delivery is reported/, 'and it must state that it exempted nothing, because the one thing a missing carve-out must never do is act as a blanket excuse');
  assert.equal(
    checkPhotographsDelivered(deliver(examined), fixturePhotographs, examined, 4, 13, null).ok,
    false,
    'a null carve-out is refused on the same terms as a missing one: an explicitly absent set is still an absent set, and neither may be filled in for the caller',
  );

  // --- an EMPTY carve-out that parses is the original rod, exactly ---------
  const nothingWithheld = withheldFrom([row('publish', sDeliveredA), row('publish', sDeliveredB), row('publish', sWithheldA), row('publish', sWithheldB)].join('; '), 'fixture-all-published.yaml');
  assert.equal(nothingWithheld.ok, true, `CONTRACT: a provisioner that withholds nothing still parses. WORLD: ${nothingWithheld.reason || 'it parsed'} into ${nothingWithheld.rows.length} row(s). FAILURE: a legitimate future state, both frames approved and published, must not read as a broken provisioner.`);
  assert.equal(nothingWithheld.subjects.size, 0, 'a provisioner declaring every row post_status=publish must derive an EMPTY withheld set, which is a carve-out of nothing and not a missing one');
  const nothingExempt = checkPhotographsDelivered(deliver([sDeliveredA]), fixturePhotographs, examined, 4, 13, nothingWithheld);
  assert.equal(nothingExempt.ok, false, `CONTRACT: with nothing withheld, every vendored subject must be delivered again and this is the original rod unchanged. WORLD: ${nothingExempt.message}. FAILURE: the carve-out must shrink the required set only by what the provisioner actually withholds, never by anything else.`);
  assert.match(nothingExempt.message, /0 are withheld by the provisioner/, 'an empty carve-out must be reported as zero exemptions rather than left unmentioned');
  assert.match(
    nothingExempt.message,
    new RegExp(`never delivered: ${sDeliveredB}, ${sWithheldA}, ${sWithheldB}`),
    'once nobody withholds them, all three undelivered subjects are failures again and every one must be named',
  );

  // --- direction 6: the same derivation against the real artifact ----------
  const real = withheldFromProvisioner();
  assert.equal(real.ok, true, `CONTRACT: this repository's own provisioner parses into rows, since that is where the carve-out comes from in production. WORLD: ${real.reason || `it parsed into ${real.rows.length} row(s) declaring ${real.subjects.size} withheld subject(s)`}. FAILURE: a derivation that works only on fixtures proves nothing about the tree this rod actually runs against.`);
  assert.deepEqual(
    [...new Set(real.rows.map((r) => r.subject))].sort(),
    subjects,
    `CONTRACT: the real provisioner declares a status for every vendored subject and names no subject this repository does not ship. WORLD: read ${real.rows.length} row(s) out of ${path.relative(REPO_ROOT, COMPOSE_PATH)} covering ${new Set(real.rows.map((r) => r.subject)).size} subject(s), measured against the ${subjects.length} vendored subject(s) on disk. FAILURE: a subject no row declares is a frame whose publication status nobody stated, and the carve-out would silently treat it as required or as exempt by accident of parsing.`,
  );
  // What the rod still REQUIRES of the server is not proved by reading a number
  // back off the message the rod itself just printed. It is proved against a
  // quantity this test computes for itself out of the artifact: the publish
  // column of the provisioner, which the derivation never reads. The rod
  // reaches its required set one way, as the vendored subjects on disk minus
  // the draft rows; this assertion reaches it the other way.
  const publishedByProvisioner = [...new Set(real.rows.filter((r) => r.status === 'publish').map((r) => r.subject))].sort();
  assert.ok(
    publishedByProvisioner.length > 0 && real.subjects.size < subjects.length,
    `CONTRACT: the carve-out may never cover the whole vendored inventory, or this rod would be requiring nothing of the server at all. WORLD: ${subjects.length} vendored subject(s) on disk, ${real.subjects.size} declared post_status=draft, ${publishedByProvisioner.length} declared post_status=publish. FAILURE: a carve-out the size of the inventory is a gate with an empty denominator, and it would read green over a site serving the builder no photograph whatsoever.`,
  );

  const realShape = checkPhotographsDelivered([], photographs, subjects, 0, MAPPED_ROUTES.length, real);
  assert.equal(realShape.ok, false, `CONTRACT: against the real inventory, a stack delivering NONE of its required subjects still fails. WORLD: ${realShape.message}. FAILURE: if the carve-out had grown to cover the whole inventory, this would read green over a site showing the builder no photograph at all.`);
  const namedMissing = /never delivered: (.+?) - a photograph vendored into the theme/.exec(realShape.message);
  assert.notEqual(
    namedMissing,
    null,
    `CONTRACT: the failure NAMES the subjects the server is still on the hook for, it does not merely count them. WORLD: ${realShape.message}. FAILURE: a bare count cannot be checked against the provisioner by anybody, and a reader cannot act on it.`,
  );
  assert.deepEqual(
    namedMissing[1].split(', ').sort(),
    publishedByProvisioner,
    `CONTRACT: the set this rod still requires the server to deliver is EXACTLY the set the provisioner declares post_status=publish, reached here down a different path than the rod takes. WORLD: with nothing delivered the rod named ${namedMissing[1].split(', ').length} required subject(s), and the provisioner publishes ${publishedByProvisioner.length}: [${namedMissing[1]}] against [${publishedByProvisioner.join(', ')}]. FAILURE: the two part company the moment the carve-out exempts a frame the provisioner never withheld, which is the exact way this rod would come to catch less than it was built to catch.`,
  );
  assert.match(
    realShape.message,
    new RegExp(`(?<![0-9])${subjects.length - publishedByProvisioner.length} are withheld by the provisioner`),
    `the exemption must be counted OUT LOUD on the real tree, and the count checked against a number this test derived without the rod: ${subjects.length} vendored subject(s) on disk less the ${publishedByProvisioner.length} the provisioner publishes leaves ${subjects.length - publishedByProvisioner.length} exempt, and a reader must never meet a delivery claim over a denominator that quietly shrank`,
  );
  assert.match(
    realShape.message,
    new RegExp(`(?<![0-9])${publishedByProvisioner.length} are required to be delivered`),
    `the arithmetic must be legible on the real tree: ${subjects.length} vendored subject(s) less the ${real.subjects.size} the provisioner withholds leaves the ${publishedByProvisioner.length} it publishes, and a reader must be able to see that sum rather than take a delivery claim on trust`,
  );
});

test('honesty: withCaveat keeps this tier own limit visible in both a pass and a fail message, and names the static rod that pins what HTTP cannot see', () => {
  const pass = withCaveat('check passed');
  const fail = withCaveat('check failed');
  assert.ok(pass.includes('CANNOT prove the photograph is the right one for the slot'), 'a passing message must still say what fetching bytes cannot settle: that the picture belongs in that slot at all');
  assert.ok(pass.includes('tests/imagery.test.mjs'), 'a passing message must name the static rod that pins the declared intrinsic size against the pixels');
  assert.ok(fail.includes(LIVE_CAVEAT), 'the same caveat text must appear verbatim in a failing message too');
  assert.ok(pass.includes(BASE_URL) && fail.includes(BASE_URL), 'every message must name the base url it measured, because a green run against the wrong stack is worse than no run');
});

test('control rod: the unreachable-stack path is a loud failure and this file contains no skip construct anywhere in its own source', () => {
  const ownSource = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  // The labels below deliberately spell no construct out, because this check
  // reads its own source and would otherwise catch itself.
  const SKIP_CONSTRUCTS = [
    { label: 'skip invoked on the test function', re: /\btest\s*\.\s*skip\s*\(/ },
    { label: 'skip invoked on it or describe', re: /\b(it|describe)\s*\.\s*skip\s*\(/ },
    { label: 'a skip property in a test options object', re: /\{[^\n}]*\bskip\s*:/ },
    { label: 'a todo property in a test options object', re: /\{[^\n}]*\btodo\s*:/ },
    { label: 'skip invoked on the test context', re: /\b(t|ctx|context)\s*\.\s*skip\s*\(/ },
  ];
  const found = SKIP_CONSTRUCTS.filter((c) => c.re.test(ownSource));
  assert.deepEqual(found.map((c) => c.label), [], `checked ${SKIP_CONSTRUCTS.length} skip construct(s) against ${ownSource.length} bytes of this file's own source: a live rod that skips when the stack is down records no measurement and prints beside a pass; found: ${found.map((c) => c.label).join(', ')}`);
  assert.ok(ownSource.includes('This rod does not skip'), `checked this file's own source (${ownSource.length} bytes) for the loud unreachable-stack message: it must state, in the failure the reader actually sees, that an unmeasured site is a failed measurement`);
});
