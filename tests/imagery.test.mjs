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
// HONESTY, up front and repeated in every message this file produces: every
// check here is a STATIC read of repository source text and of file bytes on
// disk. It CANNOT prove the served page renders an image. Only
// tests-live/served-imagery.test.mjs, run against a running stack, can do
// that, and it is deliberately outside the tests/*.test.mjs glob so
// "npm test" keeps running cold with no docker and no network.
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
// Extracting every image reference from theme markup.
//
// PHP blocks are folded to a single token first, for two reasons: "?>" is a
// ">" and would truncate an attribute list mid-parse, and a src built by a
// PHP expression still has to name a statically readable path or this rod
// cannot say whether the file it points at exists. Newlines inside the block
// are preserved so reported line numbers stay true.
// ===========================================================================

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

function imageElementsIn(text) {
  const folded = foldPhpBlocks(text);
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

function checkEveryPhotographReferenced(refs, files, photographs, subjects) {
  if (photographs.length === 0) return { ok: false, message: `found 0 vendored photograph(s) in themes/groves/assets/images - there is nothing to demand the theme reference, and a coverage check over zero files measures nothing` };
  const referencedNames = new Set(
    refs
      .filter((r) => r.resolution.kind === 'file' && r.resolution.isPhotograph)
      .map((r) => path.basename(r.resolution.absPath)),
  );
  const referencedSubjects = new Set([...referencedNames].map((n) => subjectOf(n)));
  const missing = subjects.filter((s) => !referencedSubjects.has(s));
  const denominator = `examined ${refs.length} image reference(s) across ${files.length} theme markup file(s) against ${subjects.length} vendored photographic subject(s) held as ${photographs.length} file(s) in themes/groves/assets/images: ${referencedSubjects.size} of ${subjects.length} subject(s) and ${referencedNames.size} of ${photographs.length} file(s) are referenced`;
  if (missing.length > 0) {
    return { ok: false, message: `${denominator}; never referenced: ${missing.join(', ')} - a photograph that ships inside the theme package and is named by no template is not on the page, and the slot it was vendored for is still showing a grey rectangle` };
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

function checkNoUpscale(refs, images) {
  const candidates = refs.filter((r) => r.attr === 'srcset' && r.resolution.kind === 'file' && r.resolution.exists);
  const widthDeclaringImages = images.filter((img) => img.resolution.kind === 'file' && img.resolution.exists && img.widthAttr !== null);
  if (candidates.length === 0) {
    return { ok: false, message: `examined ${refs.length} image reference(s) in themes/groves and found 0 srcset candidate(s) resolving to a file on disk - six of the eight photographs were vendored as a 720w and a large variant for exactly one purpose, to be offered as a srcset, and a no-upscale check over zero candidates measures nothing` };
  }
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
  if (checked + imgChecked === 0) {
    return { ok: false, message: `${denominator} - not one of them is a vendored photograph whose real width could be read, so nothing was compared and this must not read as a pass` };
  }
  return { ok: true, message: `${denominator}: every declared width is less than or equal to the real pixel width of the file it points at` };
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

test('imagery: the theme references every vendored photographic subject, because a photograph shipped inside the theme and named by no template is not on the page', () => {
  const { files, refs } = collectAll();
  const photographs = vendoredPhotographs();
  const verdict = checkEveryPhotographReferenced(refs, files, photographs, vendoredSubjects(photographs));
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('imagery: every <img> referencing a vendored photograph declares width and height, and those numbers match the pixel dimensions read from the file own SOF marker segment', () => {
  const { images } = collectAll();
  const verdict = checkDeclaredDimensions(images);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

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
  const goodCoverage = checkEveryPhotographReferenced(goodRefs, [{ rel: 'fixture-good.html' }], [large, small], [large.subject]);
  assert.equal(goodCoverage.ok, true, `sanity: a fixture referencing the only subject it is measured against must pass coverage, got: ${goodCoverage.message}`);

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
  assert.equal(checkEveryPhotographReferenced([], [], [], []).ok, false, 'a coverage check against zero vendored photographs must fail rather than report full coverage of nothing');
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
