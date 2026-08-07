// Rod (RED) for the IMAGERY rung: the theme references no photograph at all.
//
// Measured on this worktree, not inferred from this file:
//   - themes/groves/assets/images holds 14 vendored JPEG files covering 8
//     photographic subjects. Six subjects carry a 720w and a large variant;
//     home-finished-mark-west and pergola-occidental have no 720w variant,
//     because their sources are only 667 and 717 pixels wide and generating
//     one would mean upscaling.
//   - the theme references NONE of them. There are exactly two <img> in the
//     whole theme, templates/front-page.html and patterns/project-highlight.php,
//     and both point at the same placeholder SVG.
//
// So the assertions that demand real vendored photography, honest declared
// dimensions and a no-upscale srcset are RED today, by construction. The
// assertions that guard resolution, external hosts, alt text and placeholder
// labelling already hold and are pinned here so the imagery work cannot
// quietly break them.
//
// THE TRAP THIS ROD EXISTS TO ESCAPE. "The front page contains an <img>" is
// true today of a page whose only image is a grey placeholder rectangle.
// "An image reference exists" is true of a reference that 404s. Both are
// descriptions of the system rather than evidence of one. So every assertion
// below reaches for the thing itself: the file exists on disk, and its own
// bytes carry the dimensions the markup declares. The dimensions are read
// from the JPEG SOF marker segment in this file, with no image library,
// because a number copied from a filename is a claim and a number read from
// the pixel header is a fact.
//
// WHAT CHANGED, and why it is a correction rather than a loosening. The
// coverage assertion below rested on a premise it states in its own message:
// "a photograph that ships inside the theme package and is named by no
// template is not on the page". That premise held while every photograph
// reached a page through literal markup. It no longer does, for one reason
// that matters: "vendored for the record and published on NO page" is now a
// legitimate, correct state. Two frames carry identifiable crew members, the
// client's own workers in the client's own branded apparel, this repository is
// public, and the client has not approved them. They stay vendored because the
// project record accounts for all eight photographs, and they are held out of
// publication by the provisioner. Until that holding-out reached the templates
// too, they were withheld from the record and served on the site at the same
// time, which is not withholding at all.
//
// So the coverage assertion gained a WITHHELD SET carve-out, and three things
// keep it from becoming a hole:
//   1. The set is DERIVED FROM THE ARTIFACT, never listed here. Every project
//      row in the provisioner declares its own post status as that row's own
//      first column, "post_status=draft" or "post_status=publish", in the same
//      statement that names the image file. This file reads those rows. A list
//      typed into a test stops covering a frame withheld later, and lets a
//      future author silence a real orphan by adding a name to a test.
//   2. The exemption is COUNTED OUT LOUD. Every message states how many
//      subjects were examined, how many were exempt as withheld, and how many
//      were required to be referenced. A pass that says only "all referenced"
//      over a set that quietly shrank is a vacuous gate.
//   3. It still catches what it was built to catch, and the control rod at the
//      bottom of this file proves it: a vendored subject that is neither
//      referenced nor withheld STILL FAILS; a withheld frame that a template
//      still names FAILS, because the carve-out is not a licence to serve it;
//      and a withheld set that cannot be parsed FAILS rather than exempting
//      everything.
//
// HONESTY, up front and repeated in every message this file produces: every
// check here is a STATIC read of repository source text and of file bytes on
// disk. It CANNOT prove the served page renders an image. Only
// tests-live/served-imagery.test.mjs, run against a running stack, can do
// that, and it is deliberately outside the tests/*.test.mjs glob so
// "npm test" keeps running cold with no docker and no network.
//
// WHAT WAS REPAIRED HERE, and why it is a correction of the INSTRUMENT rather
// than a softening of what the instrument measures. This census used to read
// the raw bytes of every template, so an <img> written inside an HTML COMMENT
// counted as an image on the page. It is not on the page: a browser never
// parses it, and nothing is ever rendered from it. Two of the failures this
// file produced were exactly that, both against prose in
// templates/front-page.html explaining WHY the cover is a query over the
// project record instead of a pasted photograph, and one of them reported a
// phantom image with a null source that exists nowhere at all. A rod that
// penalises an author for documenting its own reasoning is measuring the wrong
// thing. No threshold was moved, no assertion deleted and nothing exempted to
// fix it: the census now reads MARKUP, and every demand it then makes of that
// markup is unchanged, missing alt and unlabelled placeholder included.
//
// This is the second time this repository has met this class of error - the
// statistic rod in tests/content-truth.test.mjs carries stripCssLengths for
// the same reason, and its own comment records the mistake being made twice
// before that - so this repair is deliberately shaped like the one this
// repository already agreed on: a NAMED stripper, applied at the single point
// the census is taken, proved in BOTH directions by a control rod that pins
// what must stop being counted AND what must still be caught.
//
// TWO THINGS THE NAIVE VERSION GETS WRONG, and what this one does about them:
//   1. A GUTENBERG BLOCK DELIMITER IS AN HTML COMMENT TOO, "<!-- wp:image -->".
//      Blanking it is correct for an <img> census, and it costs this file
//      nothing, because NO assertion here reads block markup: every check
//      below is fed by imageElementsIn, which has only ever matched elements
//      whose tag name starts with a letter, and "<!--" never did. The control
//      rod pins both halves - a delimiter naming a .jpg url yields zero
//      references before AND after this change, so the change is a no-op for
//      that shape, and the real <figure><img> Gutenberg writes BETWEEN a
//      delimiter pair is still counted, at its own line number. It is worth
//      saying plainly that a url named only inside a delimiter is a reference
//      this rod does not count: that was true before this repair and is true
//      after it, and it is recorded here rather than left for a reader to
//      discover.
//   2. LINE NUMBERS MUST SURVIVE. Every failure message here names file:line,
//      and a stripper that deletes text shifts every number after the first
//      comment, turning a true finding into a wrong address. So comment bytes
//      are replaced with SPACES, one for one, and their newlines are kept.
//
// An unterminated "<!--" blanks to the end of the file, which is exactly what
// a browser does with it: everything after it is invisible on the page, so
// counting it would be the same lie in the other direction. That is a defect
// in its own right, and the zero-denominator refusals below are what keep a
// stray one from reading as clean - a census that drops to zero REFUSES
// rather than passing on an empty comparison.
//
// WHAT WAS REPAIRED ON 2026-08-06, and it is the same shape of repair as the
// one above: an INSTRUMENT that refused on the wrong denominator. The
// no-upscale rod has two limbs, srcset candidates and <img> width attributes,
// and it returned on the FIRST going empty without ever running the second. It
// then printed its own diagnosis - "found 0 srcset candidate(s) ... a
// no-upscale check over zero candidates measures nothing" - over a tree where
// the second limb was measuring a real photograph against its real pixels.
//
// The srcset limb is empty because THEME LAW 3 is being honoured: a photograph
// reaches a page as a project post's featured image, never as a literal figure
// naming a job, and WordPress generates the srcset AT RENDER. A static read of
// theme source can never see one again. So the refusal moved to the terminal
// guard, which fires when BOTH limbs are empty and nothing at all was
// compared; the contract, both limbs and every assertion are unchanged; the
// control rod proves the repaired rod still catches a genuine upscale with no
// srcset in the markup at all, still passes an honest width, and still refuses
// a set with neither. The whole argument, including what this rod can no
// longer prove and when it must move to the live rod, is written out above
// checkNoUpscale.
//
// No dependencies. node:test + node:assert/strict + node:fs + node:path +
// node:url only.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const THEME_DIR = path.join(REPO_ROOT, 'themes/groves');
const IMAGES_DIR = path.join(THEME_DIR, 'assets/images');
// The provisioner. It is read, never quoted: the withheld set below is derived
// from it rather than typed into this file. See the withheld-set section.
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');

// The live rod that can settle what this tier cannot, and the printed title
// of the assertion in it that does the settling. Both are checked to exist
// by the honesty assertion at the bottom: a pointer to an assertion that is
// not there is worse than no pointer at all.
const LIVE_ROD = 'tests-live/served-imagery.test.mjs';
const LIVE_TITLE = 'served imagery: every image reference on every served page is fetched and returns HTTP 200 with non-empty bytes, because a template can reference a path that 404s while the page around it still returns 200';

// --- honesty wrapper: this tier's own limit, in every message, pass or fail -
const STATIC_CAVEAT = 'this is a static read of theme source text and of file bytes on disk only - it CANNOT prove the served page renders an image; only tests-live/served-imagery.test.mjs against a running stack can, because a template may reference a path the server answers with a 404 or with an HTML error page while the page around it still returns 200';
const withCaveat = (msg) => `${msg} (${STATIC_CAVEAT})`;

const MARKUP_EXTENSIONS = ['.html', '.php'];
const PHOTOGRAPH_EXTENSION_RE = /\.jpe?g$/i;
const EXTERNAL_SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
const PLACEHOLDER_LABEL_RE = /placeholder|photo needed|photograph needed/i;
const STOCK_HOSTS = ['unsplash.com', 'pexels.com', 'shutterstock.com', 'istockphoto.com', 'gettyimages.com', 'pixabay.com', 'stock.adobe.com'];

// Elements whose src/srcset name an image. Restricted on purpose: a <script
// src> is not imagery, and pooling it in would inflate every denominator
// below with references this rung does not own.
const IMAGE_ELEMENTS = new Set(['img', 'source']);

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
// The JPEG pixel header. Fifteen lines, no dependency, no image library.
//
// A JPEG is SOI (FF D8) followed by marker segments. Every segment except
// the standalone ones carries a two-byte big-endian length that includes
// itself. The frame header (SOF0 baseline, SOF2 progressive, and the other
// SOFn variants) carries, after the length: one byte of sample precision,
// two bytes of height, two bytes of width. Skipping by the declared length
// is what makes this safe: APP1/XMP payloads routinely contain bytes that
// look like FF C0, and a naive scan reads a thumbnail's size or nonsense.
// ===========================================================================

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
    // Standalone markers: no length, no payload.
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
    if (marker === 0xda || marker === 0xd9) {
      return { ok: false, reason: `walked ${segments} marker segment(s) over ${length} byte(s) and reached the scan/end marker ff${marker.toString(16)} without meeting any SOF frame header` };
    }
    const segLength = (buf[i + 2] << 8) | buf[i + 3];
    if (segLength < 2) return { ok: false, reason: `marker ff${marker.toString(16)} declares a segment length of ${segLength}, which is impossible (the length includes its own two bytes)` };
    segments += 1;
    if (SOF_MARKERS.has(marker)) {
      if (i + 9 > length) return { ok: false, reason: `SOF marker ff${marker.toString(16)} found at byte ${i} but the file is only ${length} byte(s) long, so its dimension fields are truncated` };
      const height = (buf[i + 5] << 8) | buf[i + 6];
      const width = (buf[i + 7] << 8) | buf[i + 8];
      if (width === 0 || height === 0) return { ok: false, reason: `SOF marker ff${marker.toString(16)} declares ${width}x${height}, and a zero dimension is not a picture` };
      return { ok: true, width, height, marker: `ff${marker.toString(16)}`, segmentsWalked: segments };
    }
    i += 2 + segLength;
  }
  return { ok: false, reason: `walked ${segments} marker segment(s) over ${length} byte(s) and ran off the end without meeting any SOF frame header` };
}

const dimensionCache = new Map();
function dimensionsOfFile(absPath) {
  if (dimensionCache.has(absPath)) return dimensionCache.get(absPath);
  let result;
  try {
    result = jpegDimensions(fs.readFileSync(absPath));
  } catch (err) {
    result = { ok: false, reason: `could not read the file at all: ${err.message}` };
  }
  dimensionCache.set(absPath, result);
  return result;
}

// ===========================================================================
// The vendored photographs on disk. Nothing here selects the files by any
// property this rod later guards: every JPEG in the images directory is
// listed, referenced or not.
// ===========================================================================

function subjectOf(basename) {
  return basename.replace(/-\d+w\.(jpe?g)$/i, '').replace(PHOTOGRAPH_EXTENSION_RE, '');
}

function vendoredPhotographs() {
  if (!fs.existsSync(IMAGES_DIR)) return [];
  return fs
    .readdirSync(IMAGES_DIR, { withFileTypes: true })
    .filter((e) => e.isFile() && PHOTOGRAPH_EXTENSION_RE.test(e.name))
    .map((e) => ({ name: e.name, absPath: path.join(IMAGES_DIR, e.name), subject: subjectOf(e.name) }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

function vendoredSubjects(files) {
  return [...new Set(files.map((f) => f.subject))].sort();
}

function isVendoredPhotograph(absPath) {
  return typeof absPath === 'string' && path.dirname(absPath) === IMAGES_DIR && PHOTOGRAPH_EXTENSION_RE.test(absPath);
}

// ===========================================================================
// THE WITHHELD SET, read out of the provisioner and never typed here.
//
// The provisioner is one long shell command inside compose.yaml. Splitting it
// on ";" gives the statements a shell would run, which is the only unit at
// which "this row declares that status for that frame" can be read at all.
//
// A ROW is recognised by the POSITION of its status column, not by searching
// the statement for the text: the status is the row's own FIRST column, so it
// is the second whitespace token of the statement. That anchor is what keeps
// three look-alikes out of the row set, every one of which carries the same
// text somewhere in this same file: the runner's own "case" arms that map the
// column onto a shell variable, the "--post_status=" flags that WP-CLI itself
// takes, and the prose in compose.yaml's own comments describing the
// convention. Measured on this worktree: 140 statements, 8 rows, 6 publish and
// 2 draft, covering exactly the 8 vendored subjects and nothing else.
//
// IT FAILS CLOSED. If compose.yaml cannot be read, if no row parses, or if a
// row declares a status but names no image file, this returns ok:false and
// every caller fails outright rather than exempting anything. A carve-out that
// swallows its whole denominator the moment its source stops parsing is a gate
// that fails open, and the direction that fails costs a real person their
// photograph on the open internet.
// ===========================================================================

const STATUS_COLUMN_RE = /^post_status=(draft|publish)$/;
// Global, and used only with String.match, which resets lastIndex. A global
// regex driven by .test() carries lastIndex between calls and answers the same
// question two different ways depending on call order.
const ROW_IMAGE_FILE_RE = /[A-Za-z0-9][A-Za-z0-9_.-]*\.(?:jpe?g)/gi;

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

// ===========================================================================
// Extracting every image reference from theme markup.
//
// PHP blocks are folded to a single token first, for two reasons: "?>" is a
// ">" and would truncate an attribute list mid-parse, and a src built by a
// PHP expression still has to name a statically readable path or this rod
// cannot say whether the file it points at exists. Newlines inside the block
// are preserved so reported line numbers stay true.
//
// HTML COMMENTS ARE BLANKED SECOND, and the order is the point. Folding first
// means the contents of a PHP block can never open or close a comment: a
// "<!--" inside a PHP string literal would otherwise swallow the markup after
// it, and a "-->" inside PHP would otherwise end a comment early. Folding
// first also means a PHP block written INSIDE a comment is harmless - it
// becomes a token, and the token is then blanked with the comment around it.
// ===========================================================================

// Replace every HTML comment with equivalent blank space: one space per byte,
// newlines kept. Deleting the bytes instead would shift every line number
// after the first comment, and every failure message in this file names
// file:line. An unterminated "<!--" blanks to the end of the text, because
// that is what the page does with it.
function stripHtmlComments(text) {
  const src = String(text === null || text === undefined ? '' : text);
  let out = '';
  let cursor = 0;
  for (;;) {
    const open = src.indexOf('<!--', cursor);
    if (open === -1) {
      out += src.slice(cursor);
      break;
    }
    out += src.slice(cursor, open);
    const close = src.indexOf('-->', open + '<!--'.length);
    const end = close === -1 ? src.length : close + '-->'.length;
    out += src.slice(open, end).replace(/[^\n]/g, ' ');
    if (close === -1) break;
    cursor = end;
  }
  return out;
}

function foldPhpBlocks(text) {
  return String(text || '').replace(/<\?(?:php|=)?[\s\S]*?\?>/g, (block) => {
    const m = /["']([^"']*\.(?:jpe?g|png|svg|webp|avif|gif))["']/i.exec(block);
    const token = m ? `php-expression:${m[1]}` : 'php-expression:unresolvable';
    return token + '\n'.repeat(block.split('\n').length - 1);
  });
}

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

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

// THE ONE PLACE THE <img> CENSUS IS TAKEN. Both extractors below are fed from
// here, so the markup-only reading is applied once and cannot be applied to one
// census and forgotten on the other.
function imageElementsIn(text) {
  const folded = stripHtmlComments(foldPhpBlocks(text));
  const out = [];
  for (const m of folded.matchAll(/<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*?)\/?>/g)) {
    const name = m[1].toLowerCase();
    if (!IMAGE_ELEMENTS.has(name)) continue;
    out.push({ name, attrs: parseAttributes(m[2]), line: lineOf(folded, m.index), raw: m[0] });
  }
  return out;
}

function parseSrcset(value) {
  return String(value || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '')
    .map((candidate) => {
      const parts = candidate.split(/\s+/);
      const descriptor = parts.slice(1).join(' ');
      const w = /^(\d+)w$/.exec(descriptor);
      const x = /^([0-9.]+)x$/.exec(descriptor);
      return {
        url: parts[0],
        descriptor,
        declaredWidth: w ? Number(w[1]) : null,
        density: x ? Number(x[1]) : null,
      };
    });
}

function resolveReference(raw) {
  const t = String(raw === null || raw === undefined ? '' : raw).trim();
  if (t === '') return { kind: 'unresolvable', raw: t, reason: 'the reference is empty' };
  if (t.startsWith('php-expression:')) {
    const inner = t.slice('php-expression:'.length);
    if (inner === 'unresolvable') {
      return { kind: 'unresolvable', raw: t, reason: 'a PHP expression carrying no statically readable image path, so no reader of this repository can tell which file it names' };
    }
    return resolveReference(inner);
  }
  if (t.startsWith('//')) return { kind: 'external', raw: t, reason: 'a protocol relative reference, which loads from whatever host the page was served over' };
  if (EXTERNAL_SCHEME_RE.test(t)) {
    const scheme = t.slice(0, t.indexOf(':'));
    const lower = t.toLowerCase();
    const stock = STOCK_HOSTS.filter((h) => lower.includes(h));
    return { kind: 'external', raw: t, reason: `carries the scheme "${scheme}:"${stock.length > 0 ? `, on the stock photography host ${stock.join(', ')}` : ''}` };
  }
  const cleaned = t.split('?')[0].split('#')[0];
  const assetsAt = cleaned.indexOf('assets/');
  const themeAt = cleaned.indexOf('wp-content/themes/groves/');
  let themeRel = null;
  if (assetsAt >= 0) themeRel = cleaned.slice(assetsAt);
  else if (themeAt >= 0) themeRel = cleaned.slice(themeAt + 'wp-content/themes/groves/'.length);
  if (themeRel === null || themeRel === '') {
    return { kind: 'unresolvable', raw: t, reason: 'does not point anywhere under themes/groves/assets/, so it names no file this repository ships' };
  }
  const absPath = path.resolve(THEME_DIR, themeRel);
  if (!absPath.startsWith(THEME_DIR + path.sep)) {
    return { kind: 'unresolvable', raw: t, reason: `resolves to ${absPath}, which escapes the theme directory` };
  }
  return { kind: 'file', raw: t, themeRel, absPath, exists: fs.existsSync(absPath), isPhotograph: isVendoredPhotograph(absPath) && fs.existsSync(absPath) };
}

// One entry per src value and per srcset candidate. Every reference in every
// examined file is emitted, defective or not: the list below is the
// denominator, and no check may re-select it by the property it guards.
function extractReferences(text, fileLabel) {
  const refs = [];
  for (const el of imageElementsIn(text)) {
    const where = `${fileLabel}:${el.line}`;
    if (el.attrs.has('src')) {
      refs.push({ where, file: fileLabel, line: el.line, element: el.name, attr: 'src', raw: el.attrs.get('src'), descriptor: null, declaredWidth: null, resolution: resolveReference(el.attrs.get('src')) });
    }
    if (el.attrs.has('srcset')) {
      for (const c of parseSrcset(el.attrs.get('srcset'))) {
        refs.push({ where, file: fileLabel, line: el.line, element: el.name, attr: 'srcset', raw: c.url, descriptor: c.descriptor, declaredWidth: c.declaredWidth, resolution: resolveReference(c.url) });
      }
    }
  }
  return refs;
}

function extractImages(text, fileLabel) {
  const out = [];
  for (const el of imageElementsIn(text)) {
    if (el.name !== 'img') continue;
    out.push({
      where: `${fileLabel}:${el.line}`,
      hasAlt: el.attrs.has('alt'),
      alt: el.attrs.has('alt') ? el.attrs.get('alt') : null,
      role: el.attrs.get('role') || null,
      ariaHidden: el.attrs.get('aria-hidden') || null,
      widthAttr: el.attrs.has('width') ? el.attrs.get('width') : null,
      heightAttr: el.attrs.has('height') ? el.attrs.get('height') : null,
      srcRaw: el.attrs.has('src') ? el.attrs.get('src') : null,
      resolution: el.attrs.has('src') ? resolveReference(el.attrs.get('src')) : { kind: 'unresolvable', raw: '', reason: 'the <img> carries no src attribute at all' },
    });
  }
  return out;
}

function collectMarkupFiles() {
  return walkFiles(THEME_DIR)
    .filter((p) => MARKUP_EXTENSIONS.includes(path.extname(p).toLowerCase()))
    .map((p) => ({ rel: path.relative(REPO_ROOT, p), text: readTextOrNull(p) }))
    .filter((f) => f.text !== null)
    .sort((a, b) => (a.rel < b.rel ? -1 : 1));
}

function collectAll() {
  const files = collectMarkupFiles();
  const refs = [];
  const images = [];
  for (const f of files) {
    refs.push(...extractReferences(f.text, f.rel));
    images.push(...extractImages(f.text, f.rel));
  }
  return { files, refs, images };
}

// ===========================================================================
// The checks. Every one returns { ok, message }, every message names its own
// denominator, and a zero denominator fails loudly rather than passing on an
// empty comparison.
// ===========================================================================

function checkReferencesResolve(refs, fileCount) {
  if (fileCount === 0) return { ok: false, message: 'examined 0 theme markup file(s) under themes/groves - there is nothing to read, and examining nothing is not a pass' };
  if (refs.length === 0) return { ok: false, message: `examined ${fileCount} theme markup file(s) carrying 0 image reference(s) - a theme for a builder that shows no image at all is not a passing state, and a resolution check over zero references measures nothing` };
  const problems = [];
  for (const r of refs) {
    if (r.resolution.kind === 'external') problems.push(`${r.where} ${r.attr}="${r.raw}" is external (${r.resolution.reason})`);
    else if (r.resolution.kind === 'unresolvable') problems.push(`${r.where} ${r.attr}="${r.raw}" cannot be resolved to a repository file: ${r.resolution.reason}`);
    else if (!r.resolution.exists) problems.push(`${r.where} ${r.attr}="${r.raw}" resolves to themes/groves/${r.resolution.themeRel}, which does not exist on disk`);
  }
  const denominator = `examined ${refs.length} image reference(s) across ${fileCount} theme markup file(s)`;
  if (problems.length > 0) return { ok: false, message: `${denominator}, ${refs.length - problems.length} of ${refs.length} resolve to a file that exists; failures: ${problems.join('; ')}` };
  return { ok: true, message: `${denominator}, all ${refs.length} resolve to a file that exists in the repository` };
}

function checkNoExternalReferences(refs, fileCount) {
  if (refs.length === 0) return { ok: false, message: `examined ${fileCount} theme markup file(s) carrying 0 image reference(s) - an external-host check over zero references measures nothing` };
  const offenders = refs.filter((r) => r.resolution.kind === 'external');
  const denominator = `examined ${refs.length} image reference(s) across ${fileCount} theme markup file(s) against ${STOCK_HOSTS.length} named stock photography host(s)`;
  if (offenders.length > 0) {
    return { ok: false, message: `${denominator}, ${offenders.length} point off this repository: ${offenders.map((r) => `${r.where} ${r.attr}="${r.raw}" (${r.resolution.reason})`).join('; ')} - the photographs were vendored into themes/groves/assets/images precisely so no slot on this site depends on someone elses server or licence` };
  }
  return { ok: true, message: `${denominator}, all ${refs.length} are repository-local` };
}

function checkAltText(images) {
  if (images.length === 0) return { ok: false, message: 'examined 0 <img> element(s) in themes/groves - an alt-text check over zero images measures nothing' };
  const named = [];
  const decorative = [];
  const problems = [];
  for (const img of images) {
    if (!img.hasAlt) { problems.push(`${img.where} carries no alt attribute at all`); continue; }
    const alt = String(img.alt);
    if (alt.trim() !== '') { named.push(img.where); continue; }
    const markedDecorative = /^(presentation|none)$/i.test(String(img.role || '')) || /^true$/i.test(String(img.ariaHidden || ''));
    if (markedDecorative) decorative.push(img.where);
    else problems.push(`${img.where} carries alt="" but is not marked decorative (no role="presentation" and no aria-hidden="true"), so a screen reader meets an unnamed image and a reader cannot tell whether the empty alt was deliberate`);
  }
  const denominator = `examined ${images.length} <img> element(s) in themes/groves: ${named.length} carry a non-empty alt, ${decorative.length} are deliberately decorative (alt="" plus an explicit decorative marker), ${problems.length} are neither`;
  if (problems.length > 0) return { ok: false, message: `${denominator}; failures: ${problems.join('; ')}` };
  return { ok: true, message: denominator };
}

// The withheld set is a REQUIRED argument and carries NO default. A default
// that reached for the live provisioner would couple every caller that omits
// it to whatever compose.yaml declares that day: a fixture measuring alt text
// or pixel dimensions would silently inherit the carve-out and could flip red
// the moment an unrelated row changed status, which misreports a data-shape
// change as a code defect. A caller that hands no carve-out therefore gets a
// refusal, never an inherited one, and never an invented empty one either.
function checkEveryPhotographReferenced(refs, files, photographs, subjects, withheld) {
  if (withheld === undefined || withheld === null) {
    return {
      ok: false,
      message: `CONTRACT: the withheld set is HANDED to this check by its caller, derived from a provisioner that caller names, so every verdict states which carve-out it was measured under. WORLD: this call passed no withheld set at all (${withheld === undefined ? 'the argument was omitted' : 'the argument was null'}) over ${subjects.length} vendored photographic subject(s) and ${refs.length} image reference(s) across ${files.length} theme markup file(s). FAILURE: a check that reached for the live provisioner on its own behalf would tie this caller to whatever compose.yaml declares today, so a row changing status elsewhere would turn an unrelated fixture red and no reader of the verdict could tell which carve-out produced it. Nothing is exempted and no coverage is reported.`,
    };
  }
  if (photographs.length === 0) return { ok: false, message: `found 0 vendored photograph(s) in themes/groves/assets/images - there is nothing to demand the theme reference, and a coverage check over zero files measures nothing` };
  if (!withheld.ok) {
    return {
      ok: false,
      message: `CONTRACT: the set of frames this site withholds is READ OUT OF the provisioner, so a photograph vendored for the record and deliberately published nowhere can be told apart from one the theme simply forgot. WORLD: ${withheld.reason}, so 0 of the ${subjects.length} vendored photographic subject(s) could be classified as withheld or required. FAILURE: with no readable withheld set this rod can justify no exemption at all, so it exempts NOTHING and refuses to report coverage - a carve-out that swallows its own denominator the moment its source stops parsing is a gate that fails open, and this one fails closed instead.`,
    };
  }
  const referencedNames = new Set(
    refs
      .filter((r) => r.resolution.kind === 'file' && r.resolution.isPhotograph)
      .map((r) => path.basename(r.resolution.absPath)),
  );
  const referencedSubjects = new Set([...referencedNames].map((n) => subjectOf(n)));
  const withheldExamined = subjects.filter((s) => withheld.subjects.has(s));
  const required = subjects.filter((s) => !withheld.subjects.has(s));
  const covered = required.filter((s) => referencedSubjects.has(s));
  const missing = required.filter((s) => !referencedSubjects.has(s));
  const exempt = withheldExamined.filter((s) => !referencedSubjects.has(s));
  const servedWithheld = withheldExamined.filter((s) => referencedSubjects.has(s));
  const denominator = `examined ${refs.length} image reference(s) across ${files.length} theme markup file(s) against ${subjects.length} vendored photographic subject(s) held as ${photographs.length} file(s) in themes/groves/assets/images, of which ${withheldExamined.length} are withheld by the provisioner (declared post_status=draft on their own row in compose.yaml, out of ${withheld.rows.length} row(s) read there, and counted out loud here so no exemption can shrink this denominator unseen) and ${required.length} are required to be referenced: ${covered.length} of ${required.length} required subject(s) are referenced, ${exempt.length} of ${withheldExamined.length} withheld subject(s) are correctly named by no template, and ${referencedNames.size} of ${photographs.length} vendored file(s) are referenced at all`;
  const problems = [];
  if (missing.length > 0) {
    problems.push(`never referenced and withheld by nobody: ${missing.join(', ')} - a photograph that ships inside the theme package and is named by no template is not on the page, and the slot it was vendored for is still showing a grey rectangle`);
  }
  if (servedWithheld.length > 0) {
    problems.push(`withheld by the provisioner and STILL named by a template: ${servedWithheld.join(', ')} - the carve-out is not a licence to serve a withheld frame, and a template naming one puts an unapproved likeness of a real person on a public page while the provisioner is claiming to hold that frame back`);
  }
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: every vendored photographic subject is either referenced by a template or withheld by the provisioner, never neither and never both. WORLD: ${denominator}. FAILURE: ${problems.join('; ')}.` };
  }
  return { ok: true, message: denominator };
}

function checkDeclaredDimensions(images) {
  const photoImages = images.filter((img) => img.resolution.kind === 'file' && img.resolution.isPhotograph);
  if (images.length === 0) return { ok: false, message: 'examined 0 <img> element(s) in themes/groves - a dimension check over zero images measures nothing' };
  if (photoImages.length === 0) {
    return { ok: false, message: `examined ${images.length} <img> element(s) in themes/groves, 0 of them reference a vendored photograph from themes/groves/assets/images - there is no declared dimension to compare against real pixels, and a dimension check over zero photographs is exactly the vacuous pass this rod exists to refuse` };
  }
  const problems = [];
  const good = [];
  for (const img of photoImages) {
    const real = dimensionsOfFile(img.resolution.absPath);
    const name = path.basename(img.resolution.absPath);
    if (!real.ok) { problems.push(`${img.where} references ${name}, whose own pixel header could not be read: ${real.reason}`); continue; }
    if (img.widthAttr === null || img.heightAttr === null) {
      problems.push(`${img.where} references ${name} (really ${real.width}x${real.height}) but declares ${img.widthAttr === null ? 'no width' : `width="${img.widthAttr}"`} and ${img.heightAttr === null ? 'no height' : `height="${img.heightAttr}"`} - an image with no intrinsic size reserves no space and the page reflows under the reader`);
      continue;
    }
    const w = Number(img.widthAttr);
    const h = Number(img.heightAttr);
    if (!Number.isInteger(w) || !Number.isInteger(h)) {
      problems.push(`${img.where} references ${name} but declares width="${img.widthAttr}" height="${img.heightAttr}", which are not plain integer pixel counts`);
      continue;
    }
    if (w !== real.width || h !== real.height) {
      problems.push(`${img.where} references ${name} and declares ${w}x${h}, but the file's own SOF marker ${real.marker} says ${real.width}x${real.height} - a declared size that disagrees with the pixels is what makes a page reflow and what lets an upscale hide`);
      continue;
    }
    good.push(`${img.where} ${name} ${real.width}x${real.height}`);
  }
  const denominator = `examined ${images.length} <img> element(s) in themes/groves, ${photoImages.length} of which reference a vendored photograph, and read every one of those ${photoImages.length} file(s) own SOF marker segment for its real pixel size: ${good.length} of ${photoImages.length} declare width and height matching the bytes`;
  if (problems.length > 0) return { ok: false, message: `${denominator}; failures: ${problems.join('; ')}` };
  return { ok: true, message: `${denominator} (${good.join('; ')})` };
}

// RE-CUT. THE GUARD THIS REPLACES, QUOTED VERBATIM:
//
//   if (candidates.length === 0) {
//     return { ok: false, message: `examined ${refs.length} image reference(s)
//     in themes/groves and found 0 srcset candidate(s) resolving to a file on
//     disk - six of the eight photographs were vendored as a 720w and a large
//     variant for exactly one purpose, to be offered as a srcset, and a
//     no-upscale check over zero candidates measures nothing` };
//   }
//
// IT WAS RIGHT TO REFUSE AND IT REFUSED ON THE WRONG DENOMINATOR. This rod has
// TWO limbs, srcset candidates and <img> width attributes, and the guard above
// killed BOTH of them the moment the FIRST one went empty. It never reached
// the second, which on this tree is not empty at all.
//
// WHY THE FIRST LIMB IS EMPTY, AND WHY THAT IS A RUNG DOING THE RIGHT THING
// RATHER THAN A REGRESSION: THEME LAW 3 says a photograph reaches a page as a
// project post's featured image and never as a literal figure block naming a
// job. As the theme has moved onto that law, the literal srcset attributes it
// used to type have gone, and WORDPRESS GENERATES THE SRCSET AT RENDER out of
// the media library. A STATIC READ OF THEME SOURCE CANNOT SEE ONE AGAIN, ever,
// and no wording of this file can change that: the srcset a browser is offered
// exists only on the served page. This file already says so in STATIC_CAVEAT
// and already names the rod that can settle it, LIVE_ROD above.
//
// SO THE PURPOSE IS PRESERVED BY MOVING THE REFUSAL, NOT BY DROPPING IT. The
// contract is unchanged: NOTHING declares a pixel width larger than the file it
// points at really has. Both limbs still run, both still catch, and the rod
// still REFUSES rather than passing when it compared nothing at all - that
// terminal guard is at the bottom of this function, it is the one that now
// carries the empty case, and its message still reports the zero.
//
// WHAT THIS RE-CUT DOES NOT DO, said out loud: it does not prove the SERVED
// page offers no upscaled srcset. Nothing in tests/ can, and this file must
// keep running cold on a box with no docker and no network, so importing a
// fetch here would trade a rod that measures something real for one that is
// red on every developer's machine. That measurement belongs to LIVE_ROD.
//
// AND THIS ROD IS MORTAL, WHICH IS ALSO SAID OUT LOUD: its remaining
// denominator is the literal <img> elements in theme source that name a
// vendored photograph. THEME LAW 3 is steadily removing those too. When the
// last one goes, the terminal guard fires, this rod goes red again, and the
// honest close at that point is to move the whole contract to LIVE_ROD rather
// than to soften the guard a second time.
function checkNoUpscale(refs, images) {
  const candidates = refs.filter((r) => r.attr === 'srcset' && r.resolution.kind === 'file' && r.resolution.exists);
  const widthDeclaringImages = images.filter((img) => img.resolution.kind === 'file' && img.resolution.exists && img.widthAttr !== null);
  const problems = [];
  let checked = 0;
  for (const c of candidates) {
    const name = path.basename(c.resolution.absPath);
    const real = dimensionsOfFile(c.resolution.absPath);
    if (!PHOTOGRAPH_EXTENSION_RE.test(name)) continue;
    if (!real.ok) { problems.push(`${c.where} srcset candidate ${name}: its own pixel header could not be read: ${real.reason}`); continue; }
    checked += 1;
    if (c.declaredWidth === null) {
      problems.push(`${c.where} srcset candidate ${name} carries the descriptor "${c.descriptor}" rather than a width descriptor, so the browser cannot tell what it is being offered and this rod cannot tell whether it is an upscale`);
      continue;
    }
    if (c.declaredWidth > real.width) {
      problems.push(`${c.where} srcset candidate ${name} declares ${c.declaredWidth}w but the file is really ${real.width}px wide - the browser would be told it can serve a bigger picture than exists and would stretch ${real.width} pixels across ${c.declaredWidth}`);
    }
  }
  let imgChecked = 0;
  for (const img of widthDeclaringImages) {
    const name = path.basename(img.resolution.absPath);
    if (!PHOTOGRAPH_EXTENSION_RE.test(name)) continue;
    const real = dimensionsOfFile(img.resolution.absPath);
    if (!real.ok) { problems.push(`${img.where} <img> ${name}: its own pixel header could not be read: ${real.reason}`); continue; }
    imgChecked += 1;
    const w = Number(img.widthAttr);
    if (Number.isInteger(w) && w > real.width) {
      problems.push(`${img.where} <img> ${name} declares width="${w}" but the file is really ${real.width}px wide, which is an upscale declared in the markup`);
    }
  }
  const denominator = `examined ${candidates.length} srcset candidate(s) resolving to a file on disk (${checked} of them photographs whose real width was read from their own SOF marker) and ${widthDeclaringImages.length} <img> element(s) declaring a width (${imgChecked} of them photographs), out of ${refs.length} image reference(s) in themes/groves`;
  if (problems.length > 0) return { ok: false, message: `${denominator}; failures: ${problems.join('; ')}` };
  // THE TERMINAL GUARD, AND IT NOW CARRIES THE EMPTY CASE FOR BOTH LIMBS. A
  // no-upscale check that compared nothing is not a passed one, whichever of
  // the two limbs is the one that emptied. It fires when the srcset limb and
  // the <img> limb are BOTH empty, which is the only state in which this
  // function compared no declared width against any real one.
  if (checked + imgChecked === 0) {
    return { ok: false, message: `${denominator} - not one of them is a vendored photograph whose real width could be read, so nothing was compared and this must not read as a pass. NOTE ON THE ZERO: a zero on the SRCSET limb alone is now an expected state of this theme rather than a defect, because a photograph reaches a page as a project post's featured image under THEME LAW 3 and WordPress builds the srcset at render, where only ${LIVE_ROD} can see it. A zero on BOTH limbs is this rod having nothing left to measure at all, and the close for it is to move this contract to ${LIVE_ROD} rather than to soften this guard` };
  }
  return { ok: true, message: `${denominator}: every declared width is less than or equal to the real pixel width of the file it points at. The srcset limb is measured over whatever literal candidates theme source still types; WordPress builds the served srcset at render out of the media library and only ${LIVE_ROD} can grade that one` };
}

function checkPlaceholdersLabelled(images) {
  if (images.length === 0) return { ok: false, message: 'examined 0 <img> element(s) in themes/groves - a placeholder-labelling check over zero images measures nothing' };
  const placeholders = images.filter((img) => !(img.resolution.kind === 'file' && img.resolution.isPhotograph));
  const problems = [];
  for (const img of placeholders) {
    const alt = img.hasAlt ? String(img.alt) : '';
    const markedDecorative = /^(presentation|none)$/i.test(String(img.role || '')) || /^true$/i.test(String(img.ariaHidden || ''));
    if (markedDecorative && alt.trim() === '') continue;
    if (!PLACEHOLDER_LABEL_RE.test(alt)) {
      problems.push(`${img.where} src="${img.srcRaw}" is not a vendored photograph, and its alt "${alt}" never says so - an unfilled slot that reads as finished work is the one imagery defect a client cannot see and a rod must`);
    }
  }
  const denominator = `examined ${images.length} <img> element(s) in themes/groves, ${images.length - placeholders.length} of which reference a vendored photograph and ${placeholders.length} of which do not and must therefore be labelled a placeholder in their alt text`;
  if (problems.length > 0) return { ok: false, message: `${denominator}; failures: ${problems.join('; ')}` };
  return { ok: true, message: `${denominator}: all ${placeholders.length} say so` };
}

// ===========================================================================
// The assertions
// ===========================================================================

test('imagery: every image reference in the theme resolves to a file that exists in this repository', () => {
  const { files, refs } = collectAll();
  const verdict = checkReferencesResolve(refs, files.length);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('imagery: no image reference points at an external host, a protocol relative url, or a stock photography domain', () => {
  const { files, refs } = collectAll();
  const verdict = checkNoExternalReferences(refs, files.length);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('imagery: every <img> carries a non-empty alt, and any deliberately empty alt is marked decorative and counted apart from the pass', () => {
  const { images } = collectAll();
  const verdict = checkAltText(images);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('imagery: the theme references every vendored photographic subject the provisioner does NOT withhold as post_status=draft, names no withheld one, and states the exemption count out loud, because a photograph shipped inside the theme, withheld by nobody and named by no template is not on the page', () => {
  const { files, refs } = collectAll();
  const photographs = vendoredPhotographs();
  const verdict = checkEveryPhotographReferenced(refs, files, photographs, vendoredSubjects(photographs), withheldFromProvisioner());
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('imagery: every <img> referencing a vendored photograph declares width and height, and those numbers match the pixel dimensions read from the file own SOF marker segment', () => {
  const { images } = collectAll();
  const verdict = checkDeclaredDimensions(images);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

// THE CONTRACT IS UNCHANGED and the title it has always carried still states
// it exactly. What was re-cut is WHERE THIS ROD REFUSES: it used to refuse the
// whole contract the moment its srcset limb went empty, and that limb is
// permanently empty on a theme whose photographs reach pages as featured
// images under THEME LAW 3, because WordPress builds the srcset at render. It
// now refuses only when it compared nothing at all. The reasoning, the cost
// and this rod's own mortality are written out above checkNoUpscale.
test('imagery: nothing is upscaled - no srcset candidate and no <img> width declares a pixel width larger than the file it points at really has', () => {
  const { refs, images } = collectAll();
  const verdict = checkNoUpscale(refs, images);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('imagery: every remaining placeholder is labelled as one in its alt text, so an unfilled slot can never read as finished work', () => {
  const { images } = collectAll();
  const verdict = checkPlaceholdersLabelled(images);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('imagery: the vendored photographs on disk are readable JPEGs whose real pixel dimensions this rod can actually read, because every dimension assertion above is worthless if the reader is broken', () => {
  const photographs = vendoredPhotographs();
  assert.ok(photographs.length > 0, `found 0 JPEG file(s) in themes/groves/assets/images - every photograph assertion in this file would be measuring against an empty set`);
  const unreadable = [];
  const read = [];
  for (const p of photographs) {
    const d = dimensionsOfFile(p.absPath);
    if (!d.ok) unreadable.push(`${p.name}: ${d.reason}`);
    else read.push(`${p.name} ${d.width}x${d.height}`);
  }
  assert.deepEqual(unreadable, [], `read the pixel header of ${read.length} of ${photographs.length} vendored photograph(s); unreadable: ${unreadable.join('; ')}`);
  assert.equal(read.length, photographs.length, `every one of the ${photographs.length} vendored photograph(s) must yield a real pixel size, ${read.length} did: ${read.join('; ')}`);
});

// ===========================================================================
// Control rods. Each proves the helper catches the defect it claims to
// catch, and that a correct fixture passes.
// ===========================================================================

// A synthetic JPEG: SOI, an APP0 segment whose payload deliberately contains
// the byte pair ff c0 (this is the trap a naive scanner falls into), then the
// real frame header, then a scan marker.
function fakeJpeg(width, height, { sofMarker = 0xc0, poisonApp0 = true } = {}) {
  const app0Payload = poisonApp0 ? [0xff, 0xc0, 0x00, 0x11, 0x08, 0x0f, 0xa0, 0x0f, 0xa0] : [0x00, 0x01, 0x02];
  const app0 = [0xff, 0xe0, 0x00, app0Payload.length + 2, ...app0Payload];
  const sof = [0xff, sofMarker, 0x00, 0x11, 0x08, (height >> 8) & 0xff, height & 0xff, (width >> 8) & 0xff, width & 0xff, 0x03];
  return Uint8Array.from([0xff, 0xd8, ...app0, ...sof, 0xff, 0xda, 0x00, 0x02]);
}

test('control rod: jpegDimensions reads a baseline and a progressive frame header, skips an APP0 payload that contains the bytes ff c0, and refuses a non-JPEG, an empty buffer and a JPEG with no frame header at all', () => {
  const baseline = jpegDimensions(fakeJpeg(1440, 1439));
  assert.equal(baseline.ok, true, `sanity: the synthetic baseline JPEG must parse, got: ${baseline.reason}`);
  assert.equal(baseline.width, 1440, 'the width must come from the SOF segment, not from the poisoned APP0 payload');
  assert.equal(baseline.height, 1439, 'the height must come from the SOF segment, and height precedes width in the frame header');

  const progressive = jpegDimensions(fakeJpeg(717, 703, { sofMarker: 0xc2 }));
  assert.equal(progressive.ok, true, `sanity: a progressive (SOF2) frame header must parse too, got: ${progressive.reason}`);
  assert.deepEqual([progressive.width, progressive.height], [717, 703], 'SOF2 carries its dimensions in the same place as SOF0');

  const poisonRead = jpegDimensions(fakeJpeg(720, 720));
  assert.notEqual(poisonRead.width, 4000, 'the ff c0 bytes buried in the APP0 payload must never be read as a frame header - skipping by the declared segment length is the whole reason this parser is trustworthy');
  assert.equal(poisonRead.width, 720, 'the real frame header must still be found after the poisoned segment');

  const notJpeg = jpegDimensions(Uint8Array.from([0x3c, 0x73, 0x76, 0x67, 0x20]));
  assert.equal(notJpeg.ok, false, 'an SVG must not be read as a JPEG');
  assert.match(notJpeg.reason, /not the JPEG signature/, 'the refusal must say what it actually saw');

  const empty = jpegDimensions(Uint8Array.from([]));
  assert.equal(empty.ok, false, 'zero bytes must fail rather than yield a dimension');
  assert.match(empty.reason, /read 0 byte\(s\)/, 'the zero-byte refusal must report its own denominator');

  const headerless = jpegDimensions(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x01, 0x02, 0xff, 0xda, 0x00, 0x02]));
  assert.equal(headerless.ok, false, 'a JPEG that reaches the scan marker without a frame header must fail, not report a guess');
  assert.match(headerless.reason, /without meeting any SOF frame header/, 'the refusal must name what was missing');
});

test('control rod: the extractor and the checkers catch a missing file, an external host, an upscaled srcset candidate, a mismatched declared dimension and an empty alt, and a correct fixture built from the real vendored files passes every one of them', () => {
  const photographs = vendoredPhotographs();
  assert.ok(photographs.length >= 2, `this control rod builds its positive fixture from the real vendored files and found only ${photographs.length} - it cannot prove a correct fixture passes without them`);
  const large = photographs.find((p) => /-1440w\.jpg$/i.test(p.name));
  const small = photographs.find((p) => large && p.subject === large.subject && /-720w\.jpg$/i.test(p.name));
  assert.ok(large && small, `the positive fixture needs one subject vendored at both 720w and a larger width; found large=${large ? large.name : 'none'} small=${small ? small.name : 'none'}`);
  const largeDim = dimensionsOfFile(large.absPath);
  const smallDim = dimensionsOfFile(small.absPath);
  assert.ok(largeDim.ok && smallDim.ok, `the positive fixture must be built from dimensions actually read off the files, got large=${largeDim.reason || 'ok'} small=${smallDim.reason || 'ok'}`);

  const uri = (name) => `/wp-content/themes/groves/assets/images/${name}`;
  const goodImg = `<img src="${uri(large.name)}" srcset="${uri(small.name)} ${smallDim.width}w, ${uri(large.name)} ${largeDim.width}w" sizes="100vw" width="${largeDim.width}" height="${largeDim.height}" alt="A framing job on the record, photographed on site"/>`;

  // --- the correct fixture passes ---------------------------------------
  const goodRefs = extractReferences(goodImg, 'fixture-good.html');
  assert.equal(goodRefs.length, 3, `the extractor must pull the src and both srcset candidates out of one <img>, got ${goodRefs.length}`);
  const goodImgs = extractImages(goodImg, 'fixture-good.html');
  assert.equal(goodImgs.length, 1, `the extractor must find exactly 1 <img> in the fixture, got ${goodImgs.length}`);
  assert.equal(checkReferencesResolve(goodRefs, 1).ok, true, `sanity: a correct fixture must resolve, got: ${checkReferencesResolve(goodRefs, 1).message}`);
  assert.equal(checkNoExternalReferences(goodRefs, 1).ok, true, `sanity: a correct fixture has no external host, got: ${checkNoExternalReferences(goodRefs, 1).message}`);
  assert.equal(checkAltText(goodImgs).ok, true, `sanity: a correct fixture carries a real alt, got: ${checkAltText(goodImgs).message}`);
  assert.equal(checkDeclaredDimensions(goodImgs).ok, true, `sanity: declared dimensions taken from the file bytes must pass, got: ${checkDeclaredDimensions(goodImgs).message}`);
  assert.equal(checkNoUpscale(goodRefs, goodImgs).ok, true, `sanity: srcset widths taken from the file bytes must pass, got: ${checkNoUpscale(goodRefs, goodImgs).message}`);
  assert.equal(checkPlaceholdersLabelled(goodImgs).ok, true, `sanity: an <img> that IS a vendored photograph needs no placeholder label, got: ${checkPlaceholdersLabelled(goodImgs).message}`);
  // The carve-out this fixture is measured under is DERIVED right here, out of
  // a fixture provisioner that names only the one subject this fixture holds,
  // and it withholds nothing on purpose. This control rod is about extraction,
  // dimensions, upscale and alt text: it must not move when compose.yaml
  // changes which frames it withholds, and it must not be greenable by an
  // inherited exemption. The carve-out itself has its own control rod below.
  const fixtureProvisioner = `groves_project post_status=publish ${large.name} ${large.subject} 'A job title the client wrote' framing 'A town' 'A description this repository already records'`;
  const noneWithheldHere = withheldFrom(fixtureProvisioner, 'fixture-nothing-withheld.yaml');
  assert.equal(
    noneWithheldHere.ok,
    true,
    `CONTRACT: the carve-out this fixture is measured under is derived from a fixture provisioner, never inherited from compose.yaml and never typed here as a set. WORLD: ${noneWithheldHere.reason || `it parsed into ${noneWithheldHere.rows.length} row(s)`}. FAILURE: if the fixture provisioner cannot be read, the coverage sanity below is measured against a carve-out this test cannot describe.`,
  );
  assert.equal(
    noneWithheldHere.subjects.size,
    0,
    `CONTRACT: this fixture withholds NOTHING, so coverage here is the original rod with no exemption at all. WORLD: the derivation returned ${noneWithheldHere.subjects.size} withheld subject(s) out of ${noneWithheldHere.rows.length} row(s). FAILURE: an exemption reaching this call would let a genuinely orphaned photograph pass the very check that claims a correct fixture passes.`,
  );
  const goodCoverage = checkEveryPhotographReferenced(goodRefs, [{ rel: 'fixture-good.html' }], [large, small], [large.subject], noneWithheldHere);
  assert.equal(goodCoverage.ok, true, `sanity: a fixture referencing the only subject it is measured against must pass coverage, got: ${goodCoverage.message}`);
  assert.match(goodCoverage.message, /0 are withheld by the provisioner/, 'and it must pass with the exemption count stated at ZERO, which is what proves this sanity check was not greened by a carve-out it inherited from somewhere else');
  // The same isolated call must still go red on a genuine orphan, or handing it
  // an explicit carve-out would have cost this rod the thing it was built for.
  const goodCoverageOrphan = checkEveryPhotographReferenced([], [{ rel: 'fixture-good.html' }], [large, small], [large.subject], noneWithheldHere);
  assert.equal(
    goodCoverageOrphan.ok,
    false,
    `CONTRACT: under the same fixture carve-out, a vendored subject no reference names is still an orphan and still fails. WORLD: ${goodCoverageOrphan.message}. FAILURE: an isolated call that can no longer go red is a rod that passes on anything, and passing an explicit carve-out must cost this call site nothing.`,
  );
  assert.match(goodCoverageOrphan.message, new RegExp(`never referenced and withheld by nobody: ${large.subject}`), 'and it must NAME the orphan it caught, because a count nobody can check against the vendored files is not actionable');

  // --- defect 1: a reference to a file that does not exist ---------------
  const missing = extractReferences(`<img src="${uri('no-such-photograph-4471-1440w.jpg')}" width="10" height="10" alt="x"/>`, 'fixture-missing.html');
  const rMissing = checkReferencesResolve(missing, 1);
  assert.equal(rMissing.ok, false, 'a reference to a file that is not in the repository must be caught');
  assert.match(rMissing.message, /does not exist on disk/, 'the failure must say the file is absent, not merely that something was wrong');
  assert.match(rMissing.message, /examined 1 image reference\(s\)/, 'the failure must report its own denominator');

  // --- defect 2: an external host ----------------------------------------
  const external = extractReferences('<img src="https://images.unsplash.com/photo-1.jpg" alt="x"/><img srcset="//cdn.example.com/hero.jpg 800w" alt="y"/>', 'fixture-external.html');
  const rExternal = checkNoExternalReferences(external, 1);
  assert.equal(rExternal.ok, false, 'an external host must be caught');
  assert.match(rExternal.message, /unsplash\.com/, 'the failure must name the stock host it found');
  assert.match(rExternal.message, /protocol relative/, 'a protocol relative reference must be caught too, because it is an external load with the scheme left off');
  assert.equal(checkReferencesResolve(external, 1).ok, false, 'the resolution check must also refuse an external reference rather than treat it as resolved');

  // --- defect 3: an upscaled srcset candidate -----------------------------
  const upscaled = extractReferences(`<img src="${uri(large.name)}" srcset="${uri(small.name)} ${smallDim.width + 400}w" width="${largeDim.width}" height="${largeDim.height}" alt="x"/>`, 'fixture-upscale.html');
  const upscaledImgs = extractImages(`<img src="${uri(large.name)}" srcset="${uri(small.name)} ${smallDim.width + 400}w" width="${largeDim.width}" height="${largeDim.height}" alt="x"/>`, 'fixture-upscale.html');
  const rUpscale = checkNoUpscale(upscaled, upscaledImgs);
  assert.equal(rUpscale.ok, false, `a srcset candidate declaring ${smallDim.width + 400}w for a ${smallDim.width}px file must be caught`);
  assert.match(rUpscale.message, new RegExp(`declares ${smallDim.width + 400}w but the file is really ${smallDim.width}px wide`), 'the failure must print both the declared width and the real one');
  const overWideImg = extractImages(`<img src="${uri(small.name)}" width="${smallDim.width + 1}" height="${smallDim.height}" alt="x"/>`, 'fixture-wide.html');
  const overWideRefs = extractReferences(`<img src="${uri(large.name)}" srcset="${uri(small.name)} ${smallDim.width}w" alt="x"/>`, 'fixture-wide.html');
  const rOverWide = checkNoUpscale(overWideRefs, overWideImg);
  assert.equal(rOverWide.ok, false, 'an <img> declaring a width larger than its file must be caught even when every srcset candidate is honest');
  assert.match(rOverWide.message, /which is an upscale declared in the markup/, 'the failure must name the upscale');

  // --- defect 3b: THE RE-CUT GUARD, PROVED IN BOTH DIRECTIONS -------------
  // The guard this replaced returned on zero srcset candidates before the
  // <img> limb ever ran, so on a theme whose photographs reach pages as
  // featured images it reported "a no-upscale check over zero candidates
  // measures nothing" and NEVER LOOKED at the width attributes it could still
  // read. These four assertions are the whole argument for the re-cut: with no
  // srcset anywhere in the markup, a genuine upscale is still CAUGHT, an
  // honest width still PASSES, and a set with neither limb still REFUSES.
  const srcsetlessUpscale = `<img src="${uri(small.name)}" width="${smallDim.width + 1}" height="${smallDim.height}" alt="A framing job on the record, photographed on site"/>`;
  const rSrcsetlessUpscale = checkNoUpscale(extractReferences(srcsetlessUpscale, 'fixture-no-srcset-upscale.html'), extractImages(srcsetlessUpscale, 'fixture-no-srcset-upscale.html'));
  assert.equal(rSrcsetlessUpscale.ok, false, `THIS IS THE ARGUMENT FOR THE RE-CUT: with not one srcset candidate in the markup, a declared width larger than the real pixels is a genuine upscale and the old guard returned before it could ever be seen: ${rSrcsetlessUpscale.message}`);
  assert.match(rSrcsetlessUpscale.message, /which is an upscale declared in the markup/, 'the repaired rod must still name the upscale it caught, and not merely refuse the set');
  assert.match(rSrcsetlessUpscale.message, /examined 0 srcset candidate\(s\)/, 'and it must still report the empty srcset limb out loud, because a limb that measured nothing must never hide inside a verdict about the other one');

  const srcsetlessHonest = `<img src="${uri(small.name)}" width="${smallDim.width}" height="${smallDim.height}" alt="A framing job on the record, photographed on site"/>`;
  const rSrcsetlessHonest = checkNoUpscale(extractReferences(srcsetlessHonest, 'fixture-no-srcset-honest.html'), extractImages(srcsetlessHonest, 'fixture-no-srcset-honest.html'));
  assert.equal(rSrcsetlessHonest.ok, true, `and the same set with an honest width must PASS rather than be refused for want of a srcset the theme no longer types: ${rSrcsetlessHonest.message}`);
  assert.match(rSrcsetlessHonest.message, /1 <img> element\(s\) declaring a width \(1 of them photographs\)/, 'the pass must report the limb it really measured, so nobody reads it as a statement about srcset');
  assert.match(rSrcsetlessHonest.message, new RegExp(LIVE_ROD.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), 'and it must name the rod that CAN grade the served srcset, because a pass that quietly drops half a contract is how a rung loses one');

  // Both limbs empty is still a refusal, and it is the only state that is.
  const svgOnly = '<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Placeholder: photo needed"/>';
  const rSvgOnly = checkNoUpscale(extractReferences(svgOnly, 'fixture-svg-only.html'), extractImages(svgOnly, 'fixture-svg-only.html'));
  assert.equal(rSvgOnly.ok, false, `a theme whose only image reference is a placeholder compares no declared width against any real one, and that must refuse rather than pass: ${rSvgOnly.message}`);
  assert.match(rSvgOnly.message, /nothing was compared and this must not read as a pass/, 'the refusal must say it compared nothing');

  // --- defect 4: a mismatched declared dimension --------------------------
  const mismatched = extractImages(`<img src="${uri(large.name)}" width="${largeDim.width}" height="${largeDim.height + 7}" alt="x"/>`, 'fixture-mismatch.html');
  const rMismatch = checkDeclaredDimensions(mismatched);
  assert.equal(rMismatch.ok, false, 'a declared height that disagrees with the pixels must be caught');
  assert.match(rMismatch.message, new RegExp(`declares ${largeDim.width}x${largeDim.height + 7}`), 'the failure must print what the markup claimed');
  assert.match(rMismatch.message, new RegExp(`says ${largeDim.width}x${largeDim.height}`), 'the failure must print what the bytes actually say');
  const undeclared = extractImages(`<img src="${uri(large.name)}" alt="x"/>`, 'fixture-undeclared.html');
  const rUndeclared = checkDeclaredDimensions(undeclared);
  assert.equal(rUndeclared.ok, false, 'a photograph declaring no dimensions at all must be caught, not skipped for want of an attribute to compare');
  assert.match(rUndeclared.message, /declares no width/, 'the failure must say the declaration was missing entirely');

  // --- defect 5: an empty alt --------------------------------------------
  const emptyAlt = extractImages('<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt=""/>', 'fixture-empty-alt.html');
  const rEmptyAlt = checkAltText(emptyAlt);
  assert.equal(rEmptyAlt.ok, false, 'an <img> with alt="" and no decorative marker must be caught');
  assert.match(rEmptyAlt.message, /not marked decorative/, 'the failure must say why an empty alt was refused');
  const noAlt = checkAltText(extractImages('<img src="/wp-content/themes/groves/assets/placeholder-hero.svg"/>', 'fixture-no-alt.html'));
  assert.equal(noAlt.ok, false, 'an <img> with no alt attribute at all must be caught');
  assert.match(noAlt.message, /carries no alt attribute at all/, 'the failure must distinguish a missing alt from an empty one');
  const decorative = checkAltText(extractImages('<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="" role="presentation"/>', 'fixture-decorative.html'));
  assert.equal(decorative.ok, true, `a deliberately decorative image must be allowed, got: ${decorative.message}`);
  assert.match(decorative.message, /1 are deliberately decorative/, 'a decorative image must be counted apart from the named ones rather than folded into the pass');

  // --- defect 6: an unlabelled placeholder --------------------------------
  const unlabelled = extractImages('<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Framed walls standing at sunset in Mark West"/>', 'fixture-unlabelled.html');
  const rUnlabelled = checkPlaceholdersLabelled(unlabelled);
  assert.equal(rUnlabelled.ok, false, 'a placeholder whose alt describes it as finished work must be caught - this is the defect that reaches the client looking like a photograph');
  assert.match(rUnlabelled.message, /never says so/, 'the failure must say the label was missing');
  const labelled = checkPlaceholdersLabelled(extractImages('<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Placeholder: photo of this finished job, client photo needed"/>', 'fixture-labelled.html'));
  assert.equal(labelled.ok, true, `sanity: todays labelled placeholder must keep passing, got: ${labelled.message}`);

  // --- defect 7: nothing to measure --------------------------------------
  assert.equal(checkReferencesResolve([], 4).ok, false, 'zero references across four files must fail rather than pass quietly');
  assert.match(checkReferencesResolve([], 4).message, /carrying 0 image reference\(s\)/, 'the zero-reference failure must report its own denominator');
  assert.equal(checkAltText([]).ok, false, 'zero images must fail rather than pass quietly');
  assert.equal(checkDeclaredDimensions([]).ok, false, 'zero images must fail the dimension check rather than pass quietly');
  assert.equal(checkPlaceholdersLabelled([]).ok, false, 'zero images must fail the placeholder check rather than pass quietly');
  assert.equal(checkNoUpscale([], []).ok, false, 'zero srcset candidates must fail the no-upscale check rather than pass quietly');
  assert.match(checkNoUpscale([], []).message, /0 srcset candidate\(s\)/, 'the zero-candidate failure must report its own denominator');
  assert.equal(checkEveryPhotographReferenced([], [], [], [], noneWithheldHere).ok, false, 'a coverage check against zero vendored photographs must fail rather than report full coverage of nothing, and it is handed a readable carve-out here so that the zero-photograph refusal is the ONLY thing that can be producing the red');
});

test('control rod: the reference extractor survives a PHP-built src, refuses one it cannot read statically, and reads a <source srcset> inside a <picture>', () => {
  const phpBuilt = extractReferences(
    '<figure><img src="<?php echo esc_url( get_theme_file_uri( \'assets/images/frame-walls-mark-west-1440w.jpg\' ) ); ?>" alt="Framed walls in Mark West"/></figure>',
    'fixture-php.php',
  );
  assert.equal(phpBuilt.length, 1, `the extractor must not be truncated by the ">" inside "?>": expected 1 reference, got ${phpBuilt.length}`);
  assert.equal(phpBuilt[0].resolution.kind, 'file', `a PHP expression naming a literal asset path must still resolve to a file, got ${phpBuilt[0].resolution.kind}: ${phpBuilt[0].resolution.reason || ''}`);
  assert.equal(phpBuilt[0].resolution.exists, true, 'and that file must be the real vendored photograph on disk');

  const opaque = extractReferences('<img src="<?php echo $hero_url; ?>" alt="x"/>', 'fixture-opaque.php');
  assert.equal(opaque.length, 1, `the extractor must still emit the reference it cannot read, got ${opaque.length} - a reference dropped from the denominator is a reference that can never fail`);
  assert.equal(opaque[0].resolution.kind, 'unresolvable', 'a src no reader of this repository can resolve to a file must be reported unresolvable, not silently passed');
  assert.equal(checkReferencesResolve(opaque, 1).ok, false, 'and the resolution check must fail on it');

  const picture = extractReferences('<picture><source srcset="/wp-content/themes/groves/assets/images/adu-occidental-720w.jpg 720w, /wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg 1440w" type="image/jpeg"><img src="/wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg" alt="An accessory dwelling unit framed in Occidental"></picture>', 'fixture-picture.html');
  assert.equal(picture.length, 3, `a <picture> offering two candidates plus a fallback <img> is 3 references, got ${picture.length}`);
  assert.deepEqual(picture.map((r) => r.declaredWidth), [720, 1440, null], 'the srcset width descriptors must be parsed as numbers, and a plain src has no descriptor');
  assert.equal(picture.filter((r) => r.resolution.exists).length, 3, 'all three must resolve to files that exist');

  const nonImage = extractReferences('<script src="/wp-content/themes/groves/assets/nothing.js"></script><link href="/style.css">', 'fixture-nonimage.html');
  assert.deepEqual(nonImage, [], 'a script src is not imagery and must never inflate the denominator of an imagery check');
});

test('control rod: the <img> census reads MARKUP ONLY - an <img> written inside an HTML comment is not counted, the same census still catches a missing alt and an unlabelled placeholder, a file whose only <img> is inside a comment reports ZERO images examined and REFUSES, and a real image after a multi-line comment keeps its own line number', () => {
  // The census EXACTLY as it stood before this repair, written out here rather
  // than described: the same regex over the same folded text, with no comment
  // handling at all. Every "must not be counted" direction below is driven
  // against this too, and every one of those pairs disagrees. That is what
  // proves the repair is load-bearing rather than decorative: each of these
  // assertions FAILS against the unrepaired helper and passes against this one.
  const censusWithoutStripping = (text) =>
    [...foldPhpBlocks(text).matchAll(/<([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*?)\/?>/g)].filter((m) => m[1].toLowerCase() === 'img');

  const driven = [];

  // --- direction 1: prose inside a comment is prose ------------------------
  // Shaped after the real defect: a template comment explaining why the cover
  // is a query over the project record instead of a pasted photograph, which
  // has to be able to say the words "<img src>" to explain anything at all.
  const proseAboutImages = [
    '<main class="wp-block-group">',                                                   // 1
    '<!-- BAND 1, THE COVER. The photograph is the record\'s, not this file\'s.',       // 2
    '     The cover used to name a file: an <img src> pointing at one job\'s',          // 3
    '     photograph inside the theme package. A job with no featured image',           // 4
    '     renders no <img>, no background-image, and a masthead standing on',           // 5
    '     nothing. -->',                                                               // 6
    '<p>The first job published to the record becomes the picture on this page.</p>',   // 7
    '<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Placeholder: photo of a framing job on site, client photo needed"/>', // 8
    '</main>',                                                                          // 9
  ].join('\n');
  driven.push('prose inside a comment');
  assert.equal(
    censusWithoutStripping(proseAboutImages).length,
    3,
    'sanity, and the whole premise of this rod: read without comment handling, this fixture yields THREE images - the one real element and two phrases out of an English sentence. If this ever stops being 3 the fixture no longer carries the defect and every direction below is proved against nothing.',
  );
  const proseImgs = extractImages(proseAboutImages, 'fixture-prose.html');
  assert.equal(
    proseImgs.length,
    1,
    `CONTRACT: an <img> written inside an HTML comment is not on the page and is not counted. WORLD: the repaired census found ${proseImgs.length} <img> element(s) where the unrepaired one found ${censusWithoutStripping(proseAboutImages).length}. FAILURE: a rod that counts the words in a template's own explanation penalises an author for documenting the reasoning, and reports a phantom image whose source does not exist.`,
  );
  assert.equal(proseImgs[0].where, 'fixture-prose.html:8', 'and the one real image must be reported at its own line, which is line 8, AFTER a five line comment: comment bytes are blanked in place rather than removed precisely so no address shifts');
  const proseRefs = extractReferences(proseAboutImages, 'fixture-prose.html');
  assert.equal(proseRefs.length, 1, `the reference census must agree with the image census: 1 src on the one real element, got ${proseRefs.length}`);
  assert.equal(proseRefs[0].line, 8, 'and the reference must carry the same true line number');
  assert.equal(checkAltText(proseImgs).ok, true, `sanity: with the phantoms gone the one real image carries a real alt and must pass, got: ${checkAltText(proseImgs).message}`);
  assert.equal(checkPlaceholdersLabelled(proseImgs).ok, true, `sanity: the one real image is a labelled placeholder and must pass, got: ${checkPlaceholdersLabelled(proseImgs).message}`);

  // --- direction 2: a REAL missing alt is still caught, after a comment ----
  // This is the rod's whole job. If it stops firing here the repair has broken
  // the instrument and must be reverted rather than accepted.
  const commentThenNoAlt = [
    '<!-- a note that mentions an <img src> in prose, and nothing else -->',           // 1
    '<img src="/wp-content/themes/groves/assets/placeholder-hero.svg"/>',              // 2
  ].join('\n');
  driven.push('a real missing alt after a comment');
  assert.equal(censusWithoutStripping(commentThenNoAlt).length, 2, 'sanity: unrepaired, this fixture reads as two images');
  const noAltImgs = extractImages(commentThenNoAlt, 'fixture-comment-then-no-alt.html');
  assert.equal(noAltImgs.length, 1, `only the real element may be examined, got ${noAltImgs.length}`);
  const rNoAlt = checkAltText(noAltImgs);
  assert.equal(
    rNoAlt.ok,
    false,
    `CONTRACT: a real <img> carrying no alt attribute is STILL caught, comment stripping or not. WORLD: ${rNoAlt.message}. FAILURE: this is the assertion the repair exists to keep honest, and a stripper that reached past the comment into the markup would silence it.`,
  );
  assert.match(rNoAlt.message, /carries no alt attribute at all/, 'the failure must still distinguish a missing alt from an empty one');
  assert.match(rNoAlt.message, /fixture-comment-then-no-alt\.html:2/, 'and it must name the real element at its TRUE line, line 2, not line 1 where the comment sits');

  // --- direction 3: a real unlabelled non-photograph is still caught -------
  const commentThenUnlabelled = [
    '<!-- the cover used to name a file: an <img src> pointing at one job -->',        // 1
    '<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Framed walls standing at sunset in Mark West"/>', // 2
  ].join('\n');
  driven.push('a real unlabelled placeholder after a comment');
  const unlabelledImgs = extractImages(commentThenUnlabelled, 'fixture-comment-then-unlabelled.html');
  assert.equal(unlabelledImgs.length, 1, `only the real element may be examined, got ${unlabelledImgs.length}`);
  const rUnlabelledAfterComment = checkPlaceholdersLabelled(unlabelledImgs);
  assert.equal(
    rUnlabelledAfterComment.ok,
    false,
    `CONTRACT: a real <img> that is not a vendored photograph and whose alt never says it is a placeholder is STILL caught. WORLD: ${rUnlabelledAfterComment.message}. FAILURE: this is the defect that reaches the client looking like finished work, and the repair may not cost the rod one element of it.`,
  );
  assert.match(rUnlabelledAfterComment.message, /never says so/, 'the failure must still say the label was missing');
  assert.match(rUnlabelledAfterComment.message, /fixture-comment-then-unlabelled\.html:2/, 'and must address the real element at line 2');

  // --- direction 4: a census that drops to ZERO refuses, never passes ------
  // A denominator that quietly collapses reads exactly like a clean tree. If
  // the only <img> in a file is inside a comment then the file shows no image,
  // which is a finding, and every check here must say so out loud rather than
  // report full compliance over an empty set.
  const onlyInsideAComment = [
    '<article class="record">',                                                        // 1
    '<!-- owed: <img src="/wp-content/themes/groves/assets/images/frame-walls-mark-west-1440w.jpg" width="1440" height="960" alt="Framed walls"/> -->', // 2
    '</article>',                                                                       // 3
  ].join('\n');
  driven.push('a file whose only <img> is inside a comment');
  assert.equal(censusWithoutStripping(onlyInsideAComment).length, 1, 'sanity: unrepaired, this fixture reads as one image, which is what makes the collapse to zero below a real change rather than an empty fixture');
  const zeroImgs = extractImages(onlyInsideAComment, 'fixture-comment-only.html');
  const zeroRefs = extractReferences(onlyInsideAComment, 'fixture-comment-only.html');
  assert.deepEqual(zeroImgs, [], 'a commented-out image is not an image, even when it is a complete and correct element');
  assert.deepEqual(zeroRefs, [], 'and it contributes no reference either, in either direction: it can neither be credited nor blamed');
  const zeroAlt = checkAltText(zeroImgs);
  assert.equal(
    zeroAlt.ok,
    false,
    `CONTRACT: zero images examined is a REFUSAL, not a pass. WORLD: ${zeroAlt.message}. FAILURE: this burn has already shipped one rod whose denominator quietly dropped to zero and rendered as clean; a file that shows no image at all must never be the greenest thing in the run.`,
  );
  assert.match(zeroAlt.message, /examined 0 <img> element\(s\)/, 'and the refusal must report the zero denominator that produced it');
  assert.equal(checkPlaceholdersLabelled(zeroImgs).ok, false, 'the placeholder check must refuse an empty census on the same terms');
  assert.equal(checkDeclaredDimensions(zeroImgs).ok, false, 'so must the dimension check');
  assert.equal(checkReferencesResolve(zeroRefs, 1).ok, false, 'and the resolution check, over one file carrying no reference the page can load');
  assert.match(checkReferencesResolve(zeroRefs, 1).message, /carrying 0 image reference\(s\)/, 'reporting its own denominator');
  assert.equal(checkNoExternalReferences(zeroRefs, 1).ok, false, 'and the external-host check, which measures nothing over zero references');

  // --- direction 5: Gutenberg block delimiters ----------------------------
  // A block delimiter IS an HTML comment, so this repair blanks it. Both halves
  // are pinned: the real <figure><img> Gutenberg writes BETWEEN a delimiter
  // pair must still be counted at its own line, and a url named only inside a
  // delimiter yields no reference - before this change or after it, which is
  // what makes the delimiter stripping a no-op for every denominator here
  // rather than a hole this repair opened.
  const blockPair = [
    '<!-- wp:image {"sizeSlug":"large","className":"photo-plate photo-plate-wide"} -->', // 1
    '<figure class="wp-block-image"><img src="/wp-content/themes/groves/assets/images/home-finished-mark-west-667w.jpg" width="667" height="667" alt="A finished two storey home in Mark West"/></figure>', // 2
    '<!-- /wp:image -->',                                                                 // 3
  ].join('\n');
  driven.push('a Gutenberg block delimiter pair around a real image');
  const blockImgs = extractImages(blockPair, 'fixture-block-pair.html');
  assert.equal(
    blockImgs.length,
    1,
    `CONTRACT: blanking block delimiters must not blind this file to the markup BETWEEN them, which is where every image in a block theme actually lives. WORLD: found ${blockImgs.length} <img> in a wp:image block pair. FAILURE: a stripper that swallowed the block body would empty the census of the entire theme and every check above would refuse for the wrong reason.`,
  );
  assert.equal(blockImgs[0].where, 'fixture-block-pair.html:2', 'and it must be addressed at line 2, between the delimiters');
  assert.equal(blockImgs[0].resolution.exists, true, 'and it must still resolve to the real vendored file on disk');
  assert.equal(extractReferences(blockPair, 'fixture-block-pair.html').length, 1, 'the src between the delimiters is still a reference in the denominator');

  const delimiterOnly = [
    '<!-- wp:cover {"url":"/wp-content/themes/groves/assets/images/frame-walls-mark-west-1440w.jpg","dimRatio":40} -->', // 1
    '<div class="wp-block-cover"></div>',                                                  // 2
    '<!-- /wp:cover -->',                                                                  // 3
  ].join('\n');
  driven.push('a block delimiter naming an image url');
  assert.equal(
    censusWithoutStripping(delimiterOnly).length,
    0,
    'stated rather than assumed: a url named ONLY inside a block delimiter was never counted by this file, because the element matcher has only ever matched tag names starting with a letter and "<!--" does not. This is the BEFORE half.',
  );
  assert.deepEqual(
    extractReferences(delimiterOnly, 'fixture-delimiter.html'),
    [],
    'and it is not counted now either. AFTER equals BEFORE, so blanking delimiters changed nothing about what this file measures - the limitation is recorded in the header rather than introduced here.',
  );

  // --- direction 6: a comment that closes mid-line -------------------------
  const closesMidLine = [
    '<p>A line of real markup.</p>',                                                       // 1
    '<!-- an open comment that runs',                                                      // 2
    '     over two lines --><img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Placeholder: photo needed"/>', // 3
  ].join('\n');
  driven.push('a comment closing mid-line');
  const midLineImgs = extractImages(closesMidLine, 'fixture-midline.html');
  assert.equal(midLineImgs.length, 1, `an element on the same line as a comment's terminator is markup, got ${midLineImgs.length}`);
  assert.equal(midLineImgs[0].where, 'fixture-midline.html:3', 'and its line number must be 3: blanking replaces bytes one for one and keeps every newline, so a two line comment still costs exactly two lines');

  // --- direction 7: an unterminated comment reads as the page reads it -----
  // An opening "<!--" nobody closed hides everything after it in a browser, so
  // counting what follows would be the same lie in the other direction. It is
  // a defect in its own right, and direction 4 above is what keeps a stray one
  // from reading as clean: the census refuses at zero rather than passing.
  const unterminated = [
    '<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Placeholder: photo needed"/>', // 1
    '<!-- an opening comment nobody ever closed',                                           // 2
    '<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Placeholder: photo needed"/>', // 3
  ].join('\n');
  driven.push('an unterminated comment');
  const unterminatedImgs = extractImages(unterminated, 'fixture-unterminated.html');
  assert.deepEqual(unterminatedImgs.map((i) => i.where), ['fixture-unterminated.html:1'], 'only the element BEFORE the unclosed comment is on the page, and it keeps its own line number');

  // --- direction 8: the order of the two folds ----------------------------
  // PHP is folded FIRST, so comment bytes inside a PHP string can neither open
  // nor close a comment. Stripping first would let this fixture's own output
  // string swallow the markup under it.
  const phpCarryingCommentBytes = [
    '<?php echo \'<!--\'; ?>',                                                              // 1
    '<img src="/wp-content/themes/groves/assets/placeholder-hero.svg" alt="Placeholder: photo needed"/>', // 2
  ].join('\n');
  driven.push('comment bytes inside a PHP block');
  const phpImgs = extractImages(phpCarryingCommentBytes, 'fixture-php-comment-bytes.php');
  assert.deepEqual(
    phpImgs.map((i) => i.where),
    ['fixture-php-comment-bytes.php:2'],
    'CONTRACT: a "<!--" inside a PHP expression is a byte that template prints, not a comment opening in this file. FAILURE: stripping before folding would blank from that string to the end of the file and lose every element under it, which is the naive order failing silently.',
  );

  // --- the real tree: no reported address may sit inside a comment ---------
  // Judged by a DIFFERENT method than the stripper uses, so this is a check and
  // not an echo of the thing being checked: take the text before the reported
  // line and compare the position of the last comment opening against the last
  // comment closing. If the opening is the later of the two, that line is
  // inside a comment. The stripper reaches its answer by walking forward and
  // blanking; this one reaches it by looking backward from the address.
  //
  // It is measured over the PHP-folded text, which is the text the census
  // itself reads: a "<!--" written inside a PHP string is a byte that template
  // prints, not a comment opening in this file, and judging the raw bytes
  // would make those two disagree for a reason that is not a defect.
  const { files, images } = collectAll();
  assert.ok(images.length > 0, `the theme must carry at least one <img> for this direction to measure anything, and collectAll found ${images.length} across ${files.length} markup file(s)`);
  const textByFile = new Map(files.map((f) => [f.rel, f.text]));
  const insideAComment = (src, line) => {
    const before = foldPhpBlocks(String(src || '')).split('\n').slice(0, line - 1).join('\n');
    return before.lastIndexOf('<!--') > before.lastIndexOf('-->');
  };
  const insideComments = images.filter((img) => insideAComment(textByFile.get(img.file), img.line));
  assert.deepEqual(
    insideComments.map((img) => img.where),
    [],
    `CONTRACT: on this tree, every <img> this file reports is at an address where markup actually is. WORLD: ${images.length} <img> element(s) examined across ${files.length} theme markup file(s), ${insideComments.length} of them at a line that an independent backward read - last comment opening against last comment closing - puts INSIDE a comment. FAILURE: an address inside a comment is a finding against text no browser parses, and it is what made this instrument report a phantom image with a null source.`,
  );

  // CONDUCTOR REPAIR (Catrina, 2026-08-06). This read 8 while the rod drives NINE directions, so it
  // failed 9 !== 8 on a tree where all nine fixtures passed. The author's own summary merged the two
  // block-delimiter directions ("a Gutenberg block delimiter pair around a real image" and "a block
  // delimiter naming an image url") into one line of prose and then wrote that prose count here.
  // Corrected to the number of directions actually driven, which is what this guard is for: it is
  // the rod catching its own author, and raising the constant to match the fixtures NARROWS nothing
  // -- all nine were already being executed and asserted, only the tally was wrong.
  assert.equal(
    driven.length,
    9,
    `this rod drives the repaired census over a stated denominator of fixtures, in both directions: ${driven.join('; ')}. A count stated here is what stops a future author deleting one direction and leaving the title claiming all of them.`,
  );
});

test('control rod: the withheld carve-out is derived from the provisioner and never typed here, still fails on a genuinely orphaned photograph, fails on a withheld frame a template still names, fails rather than exempting anything when its source cannot be parsed, and counts every exemption out loud', () => {
  const photographs = vendoredPhotographs();
  const subjects = vendoredSubjects(photographs);
  assert.ok(
    subjects.length >= 4,
    `CONTRACT: this control rod builds every fixture out of the real vendored files, so the carve-out is proved against the same file names the rod meets in production. WORLD: themes/groves/assets/images yielded ${photographs.length} file(s) covering ${subjects.length} subject(s). FAILURE: with fewer than 4 subjects there is no fixture holding one referenced, one orphaned and two withheld at once, and not one of the four directions below could be proved.`,
  );
  const fileFor = (subject) => photographs.find((p) => p.subject === subject).name;
  const [sReferenced, sOrphan, sWithheldA, sWithheldB] = subjects;
  const uri = (name) => `/wp-content/themes/groves/assets/images/${name}`;
  const row = (status, subject) => `groves_project post_status=${status} ${fileFor(subject)} ${subject} 'A job title the client wrote' framing 'A town' 'A description this repository already records'`;

  // A fixture provisioner shaped like the real one, including the two
  // look-alikes the row anchor has to reject: the runner's own case arms,
  // which carry the same labelled text, and a WP-CLI "--post_status=" flag.
  const fixtureCompose = [
    'wp core install --path=/var/www/html --url=http://localhost:8080',
    'have framing || wp post create --post_type=page --post_name=framing --post_status=publish --path=/var/www/html',
    'groves_project() { case $1 in post_status=draft) status=draft ;; post_status=publish) status=publish ;; esac',
    row('publish', sReferenced),
    row('publish', sOrphan),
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
    `CONTRACT: the withheld set is exactly the frames the provisioner declares post_status=draft, derived from it and written down nowhere in this file. WORLD: derived ${derived.subjects.size} withheld subject(s) from ${derived.rows.length} row(s). FAILURE: a hardcoded list stops covering a frame withheld later, and lets a future author silence a real orphan by adding a name to a test.`,
  );

  const markupFor = (list) => list.map((s) => `<img src="${uri(fileFor(s))}" alt="A framing job on the record, photographed on site"/>`).join('\n');
  const refsFor = (list) => extractReferences(markupFor(list), 'fixture-carveout.html');
  const fixtureFiles = [{ rel: 'fixture-carveout.html' }];
  const examined = [sReferenced, sOrphan, sWithheldA, sWithheldB];
  const fixturePhotographs = examined.map((s) => photographs.find((p) => p.subject === s));

  // --- direction 1: a genuine orphan STILL FAILS. This is the whole point of
  // the original rod and the one thing the correction may not cost it. ------
  const orphaned = checkEveryPhotographReferenced(refsFor([sReferenced]), fixtureFiles, fixturePhotographs, examined, derived);
  assert.equal(
    orphaned.ok,
    false,
    `CONTRACT: a vendored subject that is neither referenced by a template nor withheld by the provisioner is still an orphan and still fails. WORLD: ${orphaned.message}. FAILURE: a carve-out that also swallows the unwithheld orphan has made this rod catch less than it was built to catch, which is the defect this whole exercise exists to prevent.`,
  );
  assert.match(orphaned.message, new RegExp(`never referenced and withheld by nobody: ${sOrphan}`), 'the failure must name the orphan, and must say it is unreferenced AND unwithheld, so a reader can tell it apart from an exemption');
  assert.equal(orphaned.message.includes(sWithheldA), false, 'a withheld frame must never be listed among the orphans: an exemption is reported as a COUNT in the denominator, an orphan is reported by NAME in the failure, and that is how a reader tells the two apart');

  // --- direction 2: withheld and named by no template is exempt, and passes -
  const carved = checkEveryPhotographReferenced(refsFor([sReferenced, sOrphan]), fixtureFiles, fixturePhotographs, examined, derived);
  assert.equal(carved.ok, true, `CONTRACT: a frame the provisioner declares post_status=draft and no template names is in a correct state and must pass. WORLD: ${carved.message}. FAILURE: without this, the only way to green the rod is to publish an unapproved likeness or to delete a photograph the project record still accounts for.`);
  assert.match(carved.message, /2 are withheld by the provisioner/, 'the exemption count must be NON ZERO here and stated out loud: a message that says only "all referenced" over a set that quietly shrank is a vacuous gate');
  assert.match(carved.message, /2 are required to be referenced/, 'the denominator must state how many subjects were actually required, not only how many passed');
  assert.match(carved.message, /2 of 2 required subject\(s\) are referenced/, 'the pass must report the required denominator and the count that met it');
  assert.match(carved.message, /2 of 2 withheld subject\(s\) are correctly named by no template/, 'and it must report that the exempt ones really are unreferenced, rather than merely excusing them');
  assert.match(carved.message, /4 vendored photographic subject\(s\)/, 'the whole examined denominator must survive the carve-out: 2 exempt plus 2 required must be seen to add up to the 4 examined');

  // --- direction 3: withheld and STILL referenced FAILS. The carve-out is
  // not a licence to serve the frame, which is the defect R5 remediated. ----
  const stillServed = checkEveryPhotographReferenced(refsFor([sReferenced, sOrphan, sWithheldA]), fixtureFiles, fixturePhotographs, examined, derived);
  assert.equal(
    stillServed.ok,
    false,
    `CONTRACT: a frame declared post_status=draft that a template still names is being served, and fails. WORLD: ${stillServed.message}. FAILURE: withheld from the record and served on the site at the same time is not withholding at all, and an exemption that excused it would make the carve-out the very hole it was written to close.`,
  );
  assert.match(stillServed.message, new RegExp(`withheld by the provisioner and STILL named by a template: ${sWithheldA}`), 'the failure must name the frame that is both withheld and served');
  assert.match(stillServed.message, /unapproved likeness of a real person on a public page/, 'and must say WHY it is refused, because a reader who does not know the reason will read the carve-out as permission');

  // --- direction 4: an unreadable carve-out FAILS rather than exempting ----
  // Every one of the four subjects is referenced in this fixture, so the only
  // thing that can possibly fail is the unreadable withheld set itself.
  const everySubjectReferenced = refsFor(examined);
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
    const verdict = checkEveryPhotographReferenced(everySubjectReferenced, fixtureFiles, fixturePhotographs, examined, w);
    assert.equal(
      verdict.ok,
      false,
      `CONTRACT: with ${broken.label}, the coverage check FAILS rather than exempting anything. WORLD: all ${examined.length} examined subject(s) are referenced in this fixture, so the carve-out is the only thing that can fail, and the verdict was ok=${verdict.ok}: ${verdict.message}. FAILURE: a carve-out that swallows its whole denominator when its source stops parsing fails OPEN, and this direction is the only proof that it does not.`,
    );
    assert.match(verdict.message, /exempts NOTHING/, 'the failure must say plainly that nothing was exempted, so nobody reads an unreadable provisioner as a blanket excuse');
  }

  // --- direction 5: NO carve-out handed in at all is a REFUSAL, never an
  // inheritance. This is the direction that keeps the carve-out from leaking
  // into callers that never asked for it: a defaulted withheld set would tie
  // every fixture in this file to whatever compose.yaml declares that day, and
  // an unrelated row changing status would turn an unrelated fixture red. ----
  const noCarveOut = checkEveryPhotographReferenced(everySubjectReferenced, fixtureFiles, fixturePhotographs, examined);
  assert.equal(
    noCarveOut.ok,
    false,
    `CONTRACT: a caller that hands this check no withheld set gets a refusal, not the live provisioner's carve-out quietly substituted for the one it did not name. WORLD: all ${examined.length} examined subject(s) are referenced in this fixture, so nothing else here can fail, and the verdict was ok=${noCarveOut.ok}: ${noCarveOut.message}. FAILURE: a defaulted carve-out makes every verdict depend on an argument nobody at the call site can see, which is how a fixture proving extraction and dimensions comes to fail for a reason that has nothing to do with either.`,
  );
  assert.match(noCarveOut.message, /passed no withheld set at all/, 'the refusal must say plainly that no carve-out was handed in, so a reader can tell it apart from an unreadable one');
  assert.match(noCarveOut.message, /Nothing is exempted and no coverage is reported/, 'and it must state that it exempted nothing, because the one thing a missing carve-out must never do is act as a blanket excuse');
  assert.equal(
    checkEveryPhotographReferenced(everySubjectReferenced, fixtureFiles, fixturePhotographs, examined, null).ok,
    false,
    'a null carve-out is refused on the same terms as a missing one: an explicitly absent set is still an absent set, and neither may be filled in for the caller',
  );

  // --- an EMPTY carve-out that parses is the original rod, exactly ---------
  const nothingWithheld = withheldFrom([row('publish', sReferenced), row('publish', sOrphan), row('publish', sWithheldA), row('publish', sWithheldB)].join('; '), 'fixture-all-published.yaml');
  assert.equal(nothingWithheld.ok, true, `CONTRACT: a provisioner that withholds nothing still parses. WORLD: ${nothingWithheld.reason || 'it parsed'} into ${nothingWithheld.rows.length} row(s). FAILURE: a legitimate future state, both frames approved and published, must not read as a broken provisioner.`);
  assert.equal(nothingWithheld.subjects.size, 0, 'a provisioner declaring every row post_status=publish must derive an EMPTY withheld set, which is a carve-out of nothing and not a missing one');
  const nothingExempt = checkEveryPhotographReferenced(refsFor([sReferenced]), fixtureFiles, fixturePhotographs, examined, nothingWithheld);
  assert.equal(nothingExempt.ok, false, `CONTRACT: with nothing withheld, every vendored subject is required again and this is the original rod unchanged. WORLD: ${nothingExempt.message}. FAILURE: the carve-out must shrink the required set only by what the provisioner actually withholds, never by anything else.`);
  assert.match(nothingExempt.message, /0 are withheld by the provisioner/, 'an empty carve-out must be reported as zero exemptions rather than left unmentioned');
  assert.match(
    nothingExempt.message,
    new RegExp(`never referenced and withheld by nobody: ${sOrphan}, ${sWithheldA}, ${sWithheldB}`),
    'once nobody withholds them, all three unreferenced subjects are orphans again and every one must be named',
  );

  // --- direction 6: the same derivation against the real artifact ----------
  const real = withheldFromProvisioner();
  assert.equal(real.ok, true, `CONTRACT: this repository's own provisioner parses into rows, since that is where the carve-out comes from in production. WORLD: ${real.reason || `it parsed into ${real.rows.length} row(s) declaring ${real.subjects.size} withheld subject(s)`}. FAILURE: a derivation that works only on fixtures proves nothing about the tree the rod actually runs against.`);
  assert.deepEqual(
    [...new Set(real.rows.map((r) => r.subject))].sort(),
    subjects,
    `CONTRACT: the real provisioner declares a status for every vendored subject and names no subject this repository does not ship. WORLD: read ${real.rows.length} row(s) out of ${path.relative(REPO_ROOT, COMPOSE_PATH)} covering ${new Set(real.rows.map((r) => r.subject)).size} subject(s), measured against the ${subjects.length} vendored subject(s) on disk. FAILURE: a subject no row declares is a frame whose publication status nobody stated, and the carve-out would silently treat it as required or as exempt by accident of parsing.`,
  );
  const realReferenced = new Set(
    collectAll().refs
      .filter((r) => r.resolution.kind === 'file' && r.resolution.isPhotograph)
      .map((r) => subjectOf(path.basename(r.resolution.absPath))),
  );
  assert.deepEqual(
    subjects.filter((s) => !realReferenced.has(s)),
    [...real.subjects].sort(),
    `CONTRACT: on this tree the vendored subjects no template names are EXACTLY the subjects the provisioner withholds. WORLD: ${subjects.length} vendored subject(s), ${subjects.filter((s) => !realReferenced.has(s)).length} named by no template, ${real.subjects.size} declared post_status=draft. FAILURE: a subject in the first set and not the second is an orphan the carve-out is being asked to hide; a subject in the second and not the first is a withheld frame a template is still serving. Both are failures, and this is the assertion that makes the exemption count on this tree legible rather than merely asserted.`,
  );
  // What the rod still REQUIRES on the real tree is not proved by reading a
  // number back off the message the rod itself just printed. It is proved
  // against a quantity this test computes for itself out of the artifact: the
  // publish column of the provisioner, which the derivation never reads. The
  // rod reaches its required set one way, as the vendored subjects on disk
  // minus the draft rows; this assertion reaches it the other way.
  const publishedByProvisioner = [...new Set(real.rows.filter((r) => r.status === 'publish').map((r) => r.subject))].sort();
  assert.ok(
    publishedByProvisioner.length > 0 && real.subjects.size < subjects.length,
    `CONTRACT: the carve-out may never cover the whole vendored inventory, or this rod would be requiring nothing of the theme at all. WORLD: ${subjects.length} vendored subject(s) on disk, ${real.subjects.size} declared post_status=draft, ${publishedByProvisioner.length} declared post_status=publish. FAILURE: a carve-out the size of the inventory is a gate with an empty denominator, and it would read green over a theme that references no photograph whatsoever.`,
  );

  // Drive the rod RED against the real inventory and the real carve-out: with
  // not one reference in the tree, every subject the provisioner publishes must
  // come back named as an orphan, and no withheld one may appear among them.
  const realStripped = checkEveryPhotographReferenced([], collectAll().files, photographs, subjects, real);
  assert.equal(
    realStripped.ok,
    false,
    `CONTRACT: against the real inventory and the real carve-out, a theme referencing NO photograph still fails. WORLD: ${realStripped.message}. FAILURE: if the carve-out had grown to cover the whole inventory, this would read green over a theme showing the builder no photograph at all.`,
  );
  const namedOrphans = /never referenced and withheld by nobody: (.+?) - a photograph that ships inside the theme package/.exec(realStripped.message);
  assert.notEqual(
    namedOrphans,
    null,
    `CONTRACT: the failure NAMES the subjects it still requires, it does not merely count them. WORLD: ${realStripped.message}. FAILURE: a bare count cannot be checked against the provisioner by anybody, and a reader cannot act on it.`,
  );
  assert.deepEqual(
    namedOrphans[1].split(', ').sort(),
    publishedByProvisioner,
    `CONTRACT: the set this rod still requires is EXACTLY the set the provisioner declares post_status=publish, reached here down a different path than the rod takes. WORLD: with nothing referenced the rod named ${namedOrphans[1].split(', ').length} required subject(s), and the provisioner publishes ${publishedByProvisioner.length}: [${namedOrphans[1]}] against [${publishedByProvisioner.join(', ')}]. FAILURE: the two part company the moment the carve-out exempts a frame the provisioner never withheld, which is the exact way this rod would come to catch less than it was built to catch.`,
  );

  const realVerdict = checkEveryPhotographReferenced(collectAll().refs, collectAll().files, photographs, subjects, real);
  assert.equal(
    realVerdict.ok,
    true,
    `CONTRACT: on this tree, with the real carve-out, the same call driven red above passes when the real references are handed to it. WORLD: ${realVerdict.message}. FAILURE: a control rod that can only ever prove the red direction cannot tell a healthy tree from one it has stopped being able to measure.`,
  );
  assert.match(
    realVerdict.message,
    new RegExp(`(?<![0-9])${subjects.length - publishedByProvisioner.length} are withheld by the provisioner`),
    `the exemption must be counted OUT LOUD on the real tree, and the count checked against a number this test derived without the rod: ${subjects.length} vendored subject(s) on disk less the ${publishedByProvisioner.length} the provisioner publishes leaves ${subjects.length - publishedByProvisioner.length} exempt, and a reader must never meet a coverage claim over a denominator that quietly shrank`,
  );
  assert.match(
    realVerdict.message,
    new RegExp(`(?<![0-9])${publishedByProvisioner.length} of ${publishedByProvisioner.length} required subject\\(s\\) are referenced`),
    `the arithmetic must be legible on the real tree: ${subjects.length} vendored subject(s) less the ${real.subjects.size} the provisioner withholds leaves the ${publishedByProvisioner.length} it publishes, and every one of those must be REFERENCED rather than counted`,
  );
});

// ===========================================================================
// Honesty: the caveat travels on every message this file produces, pass or
// fail, and it names the thing that can actually settle the question.
// ===========================================================================

test('honesty: withCaveat keeps the static-read-only limit visible and names the live rod as the real proof, in both a pass and a fail message, and that live assertion exists under exactly that title', () => {
  const pass = withCaveat('check passed');
  const fail = withCaveat('check failed');
  assert.ok(pass.includes('CANNOT prove the served page renders an image'), 'a passing message must still say what this tier cannot prove: a file on disk with the right pixels is not a page that shows it');
  assert.ok(pass.includes(LIVE_ROD), 'a passing message must name the live rod that can settle it');
  assert.ok(fail.includes(STATIC_CAVEAT), 'the same caveat text must appear verbatim in a failing message too');
  assert.ok(fail.includes('404'), 'the caveat must name the concrete way a green static check coexists with a broken image: a referenced path the server does not have');

  const liveSource = readTextOrNull(path.join(REPO_ROOT, LIVE_ROD));
  assert.ok(liveSource !== null, `the caveat names ${LIVE_ROD} as the thing that can settle this, and that file must exist for the reference to mean anything - read 0 bytes`);
  assert.ok(
    liveSource.includes(LIVE_TITLE),
    `the caveat points a reader at the live assertion titled "${LIVE_TITLE}", and no test in ${LIVE_ROD} (${liveSource.length} bytes) carries that title - a pointer to an assertion that is not there is worse than no pointer at all`,
  );
});
