// ===========================================================================
// STATIC RED ROD: THE SEO SPINE, MEASURED AS A DERIVATION RATHER THAN AS A
// PRESENCE.
//
// This file reads PLUGIN SOURCE BYTES and the PROVISIONER on disk. It runs
// under "npm test", cold, with no docker, no network and no browser, and it
// imports nothing but node: builtins.
//
// ---------------------------------------------------------------------------
// WHAT THIS ROD IS FOR, AND WHY "A TITLE TAG EXISTS" IS NOT IT
// ---------------------------------------------------------------------------
//
// The derivation law of this burn says NO literal domain, NO literal client
// string, NO literal trade name, NO literal count: every title, description,
// url and schema value DERIVES from home_url(), the plugin's options table,
// the project post type or the trade taxonomy. The property that buys is
// LIFTABILITY - the same code serves the next client without an edit - and
// liftability is a property of the SOURCE, which is why it is measured here
// and not against served markup. A served page cannot tell you whether the
// sentence on it was derived or typed. Only the source can.
//
// So every contract below proves BOTH directions:
//
//   THE OUTPUT MOVES WHEN THE SOURCE MOVES. Proved in memory, by extracting
//   the implementation's own title FORMAT and applying it to two different
//   option sets, one slot at a time, with every other slot held still.
//
//   THE OUTPUT IS TRACEABLE TO THE SOURCE. Proved by scanning the plugin for
//   the client strings the provisioner really seeds, and requiring that not
//   one of them is typed anywhere in it.
//
// ---------------------------------------------------------------------------
// WHAT THIS TIER CANNOT SETTLE
// ---------------------------------------------------------------------------
//
// This is a read of PHP source text. It cannot execute a line of PHP, so it
// cannot prove that the head of a served page really carries one canonical,
// one description or one robots meta. That is settled by the live rod named
// in LIVE_ROD below, against a running stack, and every message here carries
// the caveat so no reader mistakes a green here for a served page.
//
// ---------------------------------------------------------------------------
// THE FUNCTION SIGNATURES THIS ROD REQUIRES THE IMPLEMENTATION TO EXPOSE
// ---------------------------------------------------------------------------
//
// None of these exists on the tree this rod was written against. They are the
// specification, and every failure message below prints the ones it wanted:
//
//   groves_seo_sources() : array
//       THE ONLY function in the SEO source permitted to call get_option(),
//       get_bloginfo() or home_url(). Everything else takes what it needs as
//       a parameter, which is precisely what makes the derivation exercisable
//       with two option sets at all.
//
//   groves_seo_title_format() : string
//       A sprintf format carrying exactly three POSITIONAL placeholders, each
//       used exactly once: %1$s the route's own subject, %2$s the service
//       area, %3$s the business name. Its literal connective text carries no
//       client word of any kind.
//
//   groves_seo_compose_title( string $subject, string $area, string $business ) : string
//   groves_seo_service_area( array $counties ) : string
//   groves_seo_truncate( string $text, int $max, string $ellipsis ) : string
//       Pure. No get_option(), no get_bloginfo(), no home_url(), no get_the_ID().
//
//   groves_seo_fallback_image_file() : string
//       The bare filename of the Open Graph fallback frame. It must name a
//       frame the provisioner PUBLISHES; a frame it withholds must never
//       reach an og:image, a schema ImageObject or the sitemap.
//
//   GROVES_SEO_DESCRIPTION_MAX_CHARS : int
//   GROVES_SEO_DESCRIPTION_ELLIPSIS  : string
//   GROVES_SEO_INDEXABLE             : bool
//       Three named declarations. The third is the launch switch, and the one
//       documented line that flips it.
//
//   plus the SEO source is require_once'd by groves-details.php and registers
//   itself on wp_head, and - because WordPress core already hooks its own
//   rel_canonical to wp_head and singular routes carry one TODAY - it calls
//   remove_action( 'wp_head', 'rel_canonical' ) before emitting a canonical
//   of its own. Two conflicting canonicals is a worse defect than one missing
//   tag: a search engine resolves the conflict by ignoring both.
// ===========================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const PLUGIN_DIR = path.join(REPO_ROOT, 'plugins', 'groves-details');
const PLUGIN_ENTRY = path.join(PLUGIN_DIR, 'groves-details.php');
const IMAGES_DIR = path.join(REPO_ROOT, 'themes', 'groves', 'assets', 'images');
// The provisioner. It is READ, never quoted: every client string this rod
// forbids, and the withheld set it measures the fallback against, are derived
// out of it at run time rather than typed into this file.
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');
const SELF_PATH = fileURLToPath(import.meta.url);

// The live rod that settles what this tier cannot, named so nobody reads a
// green here as a statement about a served page.
const LIVE_ROD = 'tests-live/seo-surface.test.mjs';

const STATIC_CAVEAT = `this is a static read of plugin source text on disk - it CANNOT prove a served page carries one canonical, one description or one robots meta; only ${LIVE_ROD} against a running stack can`;

// ---------------------------------------------------------------------------
// THE FOUR THRESHOLDS IN THIS FILE, declared together so none of them can be
// softened quietly somewhere in the middle. Every other number printed below
// is a DENOMINATOR read off the artifact at run time, never a value chosen to
// make a reading come out.
// ---------------------------------------------------------------------------
const DESCRIPTION_MAX_FLOOR = 50;    // below this a meta description carries
                                     // no sentence, so declaring a maximum
                                     // there is declaring there is no budget
const DESCRIPTION_MAX_CEILING = 320; // above this every major engine truncates
                                     // it themselves, so the declared rule
                                     // would never be the rule that fires
const LAUNCH_COMMENT_WINDOW = 12;    // how many lines above the launch switch
                                     // its documented line may stand and still
                                     // be the documentation OF it
const TITLE_FORMAT_SLOTS = 3;        // subject, service area, business name

// The three names of the required title format's slots, in position order.
// Used only to make failures readable; the format itself is the artifact.
const SLOT_NAMES = ['the route subject', 'the service area', 'the business name'];

// ===========================================================================
// DIAGNOSTIC HYGIENE. A message carrying "undefined" or "NaN" is a receipt
// proving a quantity beside a verdict was not a number, so the verdict means
// nothing in either direction. It is refused rather than printed.
// ===========================================================================

const POISONED = /undefined|NaN/;

function msg(contract, world, failure) {
  const text = `CONTRACT: ${contract} WORLD: ${world} FAILURE: ${failure} (${STATIC_CAVEAT})`;
  const hit = POISONED.exec(text);
  if (hit !== null) {
    throw new Error(`diagnostic hygiene FAILED: a message built in ${path.relative(REPO_ROOT, SELF_PATH)} carries the text "${hit[0]}", which means a quantity it compared against was not a number. The verdict beside it is worthless in both directions and is refused rather than printed. The message was: ${text}`);
  }
  return text;
}

const cap = (list, n) => `${list.slice(0, n).join('; ')}${list.length > n ? `; and ${list.length - n} more` : ''}`;
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ===========================================================================
// THE ARTIFACT, READ AT RUN TIME.
// ===========================================================================

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

function pluginPhpFiles() {
  if (!fs.existsSync(PLUGIN_DIR)) return [];
  return fs
    .readdirSync(PLUGIN_DIR, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.php'))
    .map((e) => {
      const abs = path.join(PLUGIN_DIR, e.name);
      return { name: e.name, abs, rel: path.relative(REPO_ROOT, abs), text: readTextOrNull(abs) || '' };
    })
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

// Blank every PHP COMMENT to equivalent spaces, newlines kept so reported line
// numbers stay true. String literals SURVIVE, because a define() names its own
// constant inside a quoted string and a blanker that ate strings would report
// every define()d constant missing from a file that declares them all.
function blankCommentsOnly(src) {
  // split('') and not Array.from(): this array is indexed in lockstep with
  // src[i], which is code UNITS. Array.from iterates code POINTS, so a single
  // astral character in a comment would shift every offset after it and the
  // reported line numbers would be quietly wrong from there on.
  const out = src.split('');
  let i = 0;
  const blank = (from, to) => {
    for (let k = from; k < to && k < out.length; k += 1) if (out[k] !== '\n') out[k] = ' ';
  };
  while (i < src.length) {
    const two = src.slice(i, i + 2);
    if (two === '//' || (src[i] === '#' && src.slice(i, i + 2) !== '#[')) {
      let j = i;
      while (j < src.length && src[j] !== '\n') j += 1;
      blank(i, j);
      i = j;
      continue;
    }
    if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      const j = end === -1 ? src.length : end + 2;
      blank(i, j);
      i = j;
      continue;
    }
    if (src[i] === "'" || src[i] === '"') {
      const q = src[i];
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === q) { j += 1; break; }
        j += 1;
      }
      i = j;
      continue;
    }
    i += 1;
  }
  return out.join('');
}

// Blank every PHP comment AND every quoted string to equivalent spaces,
// newlines kept so reported line numbers stay true. Brace matching and the
// call scans below run over THIS, never over raw source: a brace inside a
// string literal and a "get_option(" inside a comment are both look-alikes
// that would otherwise be read as code.
function blankStringsAndComments(src) {
  // split('') and not Array.from(): this array is indexed in lockstep with
  // src[i], which is code UNITS. Array.from iterates code POINTS, so a single
  // astral character in a comment would shift every offset after it and the
  // reported line numbers would be quietly wrong from there on.
  const out = src.split('');
  let i = 0;
  const blank = (from, to) => {
    for (let k = from; k < to && k < out.length; k += 1) if (out[k] !== '\n') out[k] = ' ';
  };
  while (i < src.length) {
    const two = src.slice(i, i + 2);
    if (two === '//' || src[i] === '#') {
      let j = i;
      while (j < src.length && src[j] !== '\n') j += 1;
      blank(i, j);
      i = j;
      continue;
    }
    if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      const j = end === -1 ? src.length : end + 2;
      blank(i, j);
      i = j;
      continue;
    }
    if (src[i] === "'" || src[i] === '"') {
      const q = src[i];
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === q) { j += 1; break; }
        j += 1;
      }
      blank(i, j);
      i = j;
      continue;
    }
    i += 1;
  }
  return out.join('');
}

// The body of a named PHP function, brace matched over the blanked source so
// that a brace inside a string or a comment cannot end it early. Returns the
// slice of the RAW source under those braces, because the caller wants the
// real bytes, and the blanked slice beside it, because the caller wants to
// scan for calls without tripping on prose.
function functionBody(rawSrc, name) {
  const blanked = blankStringsAndComments(rawSrc);
  const decl = new RegExp(`function\\s+${esc(name)}\\s*\\(`).exec(blanked);
  if (decl === null) return null;
  const open = blanked.indexOf('{', decl.index);
  if (open === -1) return null;
  let depth = 0;
  for (let i = open; i < blanked.length; i += 1) {
    if (blanked[i] === '{') depth += 1;
    else if (blanked[i] === '}') {
      depth -= 1;
      if (depth === 0) return { raw: rawSrc.slice(open + 1, i), blanked: blanked.slice(open + 1, i), start: open + 1, end: i };
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// THE SEEDED CLIENT STRINGS, read out of the provisioner. Not one of them is
// typed here: a list typed into a test stops covering the value the client
// changes tomorrow, and would let a future author green this rod by editing
// the test rather than the plugin.
// ---------------------------------------------------------------------------

function seededFrom(composeText, label) {
  if (typeof composeText !== 'string' || composeText.trim() === '') {
    return { ok: false, reason: `${label} read as ${composeText === null ? 'unreadable' : 'empty'}, so not one seeded client string could be derived from it`, values: [] };
  }
  const one = (re, what) => {
    const m = re.exec(composeText);
    return m === null ? { what, value: null } : { what, value: m[1] };
  };
  const blogname = one(/wp option update blogname '([^']*)'/, 'the business name (blogname)');
  const licence = one(/wp option update groves_details_licence '([^']*)'/, 'the licence number');
  const phone1 = one(/wp option update groves_details_phone_primary '([^']*)'/, 'the primary telephone number');
  const phone2 = one(/wp option update groves_details_phone_secondary '([^']*)'/, 'the secondary telephone number');
  const countiesRaw = one(/wp option update groves_details_counties '(\[[^']*\])'/, 'the service counties');

  const scalars = [blogname, licence, phone1, phone2, countiesRaw];
  const unread = scalars.filter((s) => s.value === null);
  if (unread.length > 0) {
    return { ok: false, reason: `${label} (${composeText.length} bytes) declares no readable value for ${unread.length} of ${scalars.length} seeded option(s): ${unread.map((u) => u.what).join(', ')}`, values: [] };
  }

  let counties = null;
  try {
    counties = JSON.parse(countiesRaw.value.replace(/\\"/g, '"'));
  } catch (err) {
    return { ok: false, reason: `${label} declares the service counties as ${JSON.stringify(countiesRaw.value)}, which is not parseable JSON: ${err.message}`, values: [] };
  }
  if (!Array.isArray(counties) || counties.length === 0) {
    return { ok: false, reason: `${label} declares the service counties as ${JSON.stringify(countiesRaw.value)}, which parsed into ${Array.isArray(counties) ? '0 entries' : 'something that is not a list'}`, values: [] };
  }

  const values = [
    { what: blogname.what, value: blogname.value, word: false },
    { what: licence.what, value: licence.value, word: true },
    { what: phone1.what, value: phone1.value, word: false },
    { what: phone2.what, value: phone2.value, word: false },
    ...counties.map((c) => ({ what: `the service county ${JSON.stringify(c)}`, value: String(c), word: true })),
  ];
  // The two telephone numbers again, stripped to digits: a plugin that typed
  // one without its punctuation would slip past a scan for the seeded spelling
  // alone.
  for (const p of [phone1, phone2]) {
    const digits = p.value.replace(/\D/g, '');
    if (digits.length >= 7) values.push({ what: `${p.what}, digits only`, value: digits, word: true });
  }
  return {
    ok: true,
    reason: `${label} seeds ${values.length} client string(s) across ${scalars.length} option row(s), including ${counties.length} service county name(s)`,
    values,
    counties,
    blogname: blogname.value,
  };
}

// ---------------------------------------------------------------------------
// THE WITHHELD SET, derived from the provisioner's own post_status=draft rows,
// exactly as tests/imagery.test.mjs derives it. The two frame names are never
// typed here. IT FAILS CLOSED: an unparseable provisioner exempts NOTHING and
// takes the law 6 contract red with it, because a carve-out that swallows its
// own denominator the moment its source stops parsing is a gate that fails
// open, and the direction that fails costs a real person their photograph on
// the open internet.
// ---------------------------------------------------------------------------

const STATUS_COLUMN_RE = /^post_status=(draft|publish)$/;
const ROW_IMAGE_FILE_RE = /[A-Za-z0-9][A-Za-z0-9_.-]*\.(?:jpe?g)/gi;

const subjectOf = (basename) => String(basename).replace(/-\d+w\.(jpe?g)$/i, '').replace(/\.jpe?g$/i, '');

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
    rows.push({ status: declared[1], file: files.length > 0 ? files[0] : null, subject: files.length > 0 ? subjectOf(files[0]) : null, statement });
  }
  return rows;
}

function withheldFrom(composeText, label) {
  const text = composeText === null || composeText === undefined ? null : String(composeText);
  if (text === null || text.trim() === '') {
    return { ok: false, subjects: new Set(), published: new Set(), rows: [], reason: `${label} read as ${text === null ? 'unreadable' : `${text.length} byte(s) carrying nothing but whitespace`}, so not one project row could be read out of it` };
  }
  const rows = provisionerRows(text);
  if (rows.length === 0) {
    return { ok: false, subjects: new Set(), published: new Set(), rows, reason: `read ${text.length} byte(s) of ${label} and split it into ${provisionerStatements(text).length} statement(s), 0 of which declare post_status=draft or post_status=publish as their own first column, so the withheld set reads as EMPTY and cannot be told apart from a provisioner this rod can no longer parse` };
  }
  const nameless = rows.filter((r) => r.subject === null);
  if (nameless.length > 0) {
    return { ok: false, subjects: new Set(), published: new Set(), rows, reason: `read ${rows.length} provisioner row(s) out of ${text.length} byte(s) of ${label}, and ${nameless.length} of them declare a post status but name no image file at all` };
  }
  return {
    ok: true,
    subjects: new Set(rows.filter((r) => r.status === 'draft').map((r) => r.subject)),
    published: new Set(rows.filter((r) => r.status === 'publish').map((r) => r.subject)),
    rows,
    reason: `${label} parsed into ${rows.length} project row(s), ${rows.filter((r) => r.status === 'draft').length} declared post_status=draft and ${rows.filter((r) => r.status === 'publish').length} declared post_status=publish`,
  };
}

// ---------------------------------------------------------------------------
// THE JUDGE the fallback contract and its control rod both run through, so the
// control rod exercises the SAME code the real contract does. The withheld set
// is a REQUIRED argument carrying no default: a defaulted carve-out makes every
// verdict depend on an argument nobody at the call site can see.
// ---------------------------------------------------------------------------

function judgeFallbackFrame(fileName, withheld, sourceLabel) {
  if (withheld === undefined || withheld === null) {
    return { ok: false, message: `the withheld set is HANDED to this judge by its caller, and this call passed none at all (${withheld === undefined ? 'the argument was omitted' : 'the argument was null'}), so nothing is exempted and no coverage is reported` };
  }
  if (withheld.ok !== true) {
    return { ok: false, message: `the withheld set could not be derived: ${withheld.reason}. With no readable carve-out this judge can justify no exemption at all, so it refuses rather than passing a fallback it cannot classify` };
  }
  const total = withheld.subjects.size + withheld.published.size;
  if (typeof fileName !== 'string' || fileName.trim() === '') {
    return { ok: false, message: `${sourceLabel} names no Open Graph fallback frame at all, measured against ${withheld.subjects.size} withheld and ${withheld.published.size} published subject(s) out of ${withheld.rows.length} provisioner row(s)` };
  }
  const subject = subjectOf(path.basename(fileName.trim()));
  const denominator = `the fallback names ${JSON.stringify(fileName)} (subject ${JSON.stringify(subject)}), measured against ${withheld.rows.length} provisioner row(s) declaring ${withheld.subjects.size} withheld and ${withheld.published.size} published subject(s), ${total} in total`;
  if (withheld.subjects.has(subject)) {
    return { ok: false, message: `${denominator}: that subject is one the provisioner declares post_status=draft, so the fallback resolves to a WITHHELD frame. THEME LAW 6 is not relaxed by the POC posture: a withheld frame appears on NO surface, og:image included, and an og:image is the one surface that reaches a stranger's timeline without anybody visiting the page` };
  }
  if (!withheld.published.has(subject)) {
    return { ok: false, message: `${denominator}: that subject appears on NO provisioner row at all, so this judge cannot say it is published and cannot say it is withheld. A fallback the provisioner never accounts for is a frame nobody approved` };
  }
  return { ok: true, message: `${denominator}: the fallback subject is one the provisioner declares post_status=publish` };
}

// ---------------------------------------------------------------------------
// THE POSITIONAL FORMAT APPLIER. Fifteen lines, no dependency. It understands
// only "%N$s", because that is the only spelling this contract permits: a bare
// "%s" carries no slot identity, so a format built from bare placeholders
// cannot be traced back to which source filled which segment, and a reordering
// of the arguments would be invisible.
// ---------------------------------------------------------------------------

const POSITIONAL_RE = /%(\d+)\$s/g;
const BARE_RE = /%s/g;

function formatSlots(fmt) {
  const found = [];
  let m = POSITIONAL_RE.exec(fmt);
  while (m !== null) {
    found.push(Number(m[1]));
    m = POSITIONAL_RE.exec(fmt);
  }
  POSITIONAL_RE.lastIndex = 0;
  return found;
}

function applyFormat(fmt, args) {
  return String(fmt).replace(/%(\d+)\$s/g, (_, n) => {
    const v = args[Number(n) - 1];
    return v === undefined ? `<<no argument for slot ${n}>>` : String(v);
  });
}

// The format with every placeholder removed: its own literal connective text,
// which is the only thing in a derived title that this factory wrote.
const formatConnective = (fmt) => String(fmt).replace(/%\d+\$s/g, ' ').split(' ').join(' ').replace(/\s+/g, ' ').trim();

// ===========================================================================
// THE ARTIFACT, READ ONCE.
// ===========================================================================

const PHP_FILES = pluginPhpFiles();
const COMPOSE_TEXT = readTextOrNull(COMPOSE_PATH);
const COMPOSE_LABEL = path.relative(REPO_ROOT, COMPOSE_PATH);
const SEEDED = seededFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const WITHHELD = withheldFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const SELF_TEXT = readTextOrNull(SELF_PATH) || '';

// The SEO source is FOUND, not named: whichever plugin php file defines the
// title format is the one under contract. A path typed here would go red for
// the wrong reason the day the implementer files it under another name, and
// would say nothing about whether the derivation exists.
const SEO_MARKER = 'groves_seo_title_format';
const SEO_FILE = PHP_FILES.find((f) => new RegExp(`function\\s+${SEO_MARKER}\\s*\\(`).test(blankStringsAndComments(f.text))) || null;

const REQUIRED_SIGNATURES = [
  'groves_seo_sources() : array   - the ONLY function permitted to call get_option(), get_bloginfo() or home_url()',
  'groves_seo_title_format() : string   - a sprintf format with exactly %1$s (subject), %2$s (service area), %3$s (business name)',
  'groves_seo_compose_title( string $subject, string $area, string $business ) : string',
  'groves_seo_service_area( array $counties ) : string',
  'groves_seo_truncate( string $text, int $max, string $ellipsis ) : string',
  'groves_seo_fallback_image_file() : string',
  'GROVES_SEO_DESCRIPTION_MAX_CHARS : int, GROVES_SEO_DESCRIPTION_ELLIPSIS : string, GROVES_SEO_INDEXABLE : bool',
];

const PURE_FUNCTIONS = ['groves_seo_title_format', 'groves_seo_compose_title', 'groves_seo_service_area', 'groves_seo_truncate'];
const IMPURE_CALLS = ['get_option', 'get_bloginfo', 'home_url', 'get_the_ID', 'get_post_meta', 'get_permalink'];

// A named PHP constant, in either spelling the language offers. Read over
// COMMENT-blanked source with string literals intact, because define() names
// its own constant inside a quoted string: a blanker that ate strings would
// report every define()d constant missing from a file that declares them all.
// A declaration inside a comment is not a declaration, which is what the
// comment blanking is for.
function constantValue(src, name) {
  const scanned = blankCommentsOnly(src);
  const constRe = new RegExp(`\\bconst\\s+${esc(name)}\\s*=\\s*([^;]*);`, 'g');
  const defineRe = new RegExp(`\\bdefine\\s*\\(\\s*(['"])${esc(name)}\\1\\s*,\\s*([^,)]*?)\\s*\\)\\s*;`, 'g');
  const found = [];
  let m = constRe.exec(scanned);
  while (m !== null) {
    found.push({ index: m.index, raw: m[1].trim() });
    m = constRe.exec(scanned);
  }
  m = defineRe.exec(scanned);
  while (m !== null) {
    found.push({ index: m.index, raw: m[2].trim() });
    m = defineRe.exec(scanned);
  }
  if (found.length === 0) return { found: false, count: 0, raw: null, line: 0 };
  found.sort((a, b) => a.index - b.index);
  return { found: true, count: found.length, raw: found[0].raw, line: src.slice(0, found[0].index).split('\n').length };
}

// ===========================================================================
// THE CONTRACTS.
// ===========================================================================

test('seo derivation: the plugin ships an SEO source of its own, the plugin entry point requires it, and it registers itself on wp_head, because THEME LAW 2 puts SEO on the plugin side of the line and a file nothing loads emits nothing', () => {
  const entry = PHP_FILES.find((f) => f.name === path.basename(PLUGIN_ENTRY));
  const inventory = `${PLUGIN_DIR.replace(REPO_ROOT + path.sep, '')} holds ${PHP_FILES.length} php file(s) (${PHP_FILES.map((f) => `${f.name} at ${f.text.split('\n').length} line(s)`).join(', ')})`;

  assert.ok(
    entry !== undefined,
    msg(
      "the plugin's own entry point is the file that loads every other file in the plugin.",
      `${inventory}, and none of them is ${path.basename(PLUGIN_ENTRY)}.`,
      'with no entry point there is nothing that could require an SEO source, and every contract in this file would be measured against a plugin that cannot load.',
    ),
  );

  assert.ok(
    SEO_FILE !== null,
    msg(
      `the SEO spine - title, meta description, canonical, Open Graph, Twitter and the robots meta - lives in the PLUGIN, and the file that carries it is identified by defining ${SEO_MARKER}(), so the implementer may name the file whatever they like.`,
      `${inventory}, and 0 of them define ${SEO_MARKER}().`,
      `there is no SEO code in this plugin at all. The green author owes a new file under plugins/groves-details/ exposing:\n    ${REQUIRED_SIGNATURES.join('\n    ')}\n  It must be require_once'd by ${path.basename(PLUGIN_ENTRY)} and hooked to wp_head, and because WordPress core already hooks its own rel_canonical to wp_head - singular routes on this site carry a canonical TODAY - it must call remove_action( 'wp_head', 'rel_canonical' ) before emitting a canonical of its own. Two conflicting canonicals is a worse defect than one missing tag.`,
    ),
  );

  const requiredNames = (blankCommentsOnly(entry.text).match(/require(?:_once)?\s*\(?\s*__DIR__\s*\.\s*'\/([A-Za-z0-9._-]+\.php)'/g) || []).map((s) => /'\/([A-Za-z0-9._-]+\.php)'/.exec(s)[1]);
  assert.ok(
    requiredNames.includes(SEO_FILE.name),
    msg(
      `the SEO source is loaded by the plugin entry point, not left sitting in the directory beside it.`,
      `${path.basename(PLUGIN_ENTRY)} requires ${requiredNames.length} sibling file(s) (${requiredNames.length === 0 ? 'none' : requiredNames.join(', ')}), out of ${PHP_FILES.length} php file(s) present, and ${SEO_FILE.name} is not among them.`,
      'a plugin file nothing requires is never parsed, so every hook in it is never added and the whole SEO spine is absent from every served page while its source sits on disk reading as finished.',
    ),
  );

  const seoCode = blankCommentsOnly(SEO_FILE.text);
  const addActions = (seoCode.match(/add_action\s*\(/g) || []).length;
  assert.match(
    seoCode,
    /add_action\s*\(\s*['"]wp_head['"]/,
    msg(
      'the SEO source puts its own output into the document head by hooking wp_head, which is the hook a block theme guarantees runs inside <head> on every route.',
      `${SEO_FILE.rel} is ${SEO_FILE.text.length} byte(s) over ${SEO_FILE.text.split('\n').length} line(s) and carries ${addActions} add_action call(s) outside its comments, none of them naming wp_head.`,
      'markup emitted anywhere else lands in the body, where a <meta> and a <link rel=canonical> are ignored, so the whole spine would be present in the source and absent from the page.',
    ),
  );

  const removals = (seoCode.match(/remove_action\s*\(\s*['"]wp_head['"]\s*,\s*['"]rel_canonical['"]/g) || []).length;
  assert.equal(
    removals,
    1,
    msg(
      "WordPress core hooks its OWN rel_canonical to wp_head (wp-includes/default-filters.php) and singular routes on this site - /framing/, /contact/, /the-crew/ - carry a canonical from it TODAY, while the front page and the project archive carry none. The job is therefore to fill the gap WITHOUT double emitting, so the plugin stands core's canonical down exactly once and then emits exactly one of its own for every route.",
      `${SEO_FILE.rel} calls remove_action( 'wp_head', 'rel_canonical' ) ${removals} time(s) outside its comments.`,
      "with core's canonical still hooked, every singular route serves TWO canonical tags. A search engine resolves two conflicting canonicals by ignoring both, which is strictly worse than the front page's single missing one - and a rod asserting only that 'a canonical exists' would print green over it.",
    ),
  );
});

// ===========================================================================
// THE TYPED-HOST SCAN, AND THE ONE CARVE-OUT IN IT.
//
// ---------------------------------------------------------------------------
// THE CONTRACT THIS RE-CUT REPLACES, QUOTED VERBATIM, so the narrowing can be
// read against exactly what it changed rather than against a memory of it. The
// scan below stood as three classes with no exception of any kind:
//
//     const CLASSES = [
//       { what: 'a scheme-bearing url', re: /https?:\/\/[^\s'"<>)]*/g },
//       { what: 'the development host', re: /\blocalhost\b(?::\d+)?/gi },
//       { what: 'a bare domain literal', re: /\b[a-z0-9][a-z0-9-]*\.(?:com|net|org|io|co|us|dev|local|site|shop)\b/gi },
//     ];
//
//     const hits = [];
//     let bytes = 0;
//     for (const f of PHP_FILES) {
//       bytes += f.text.length;
//       const lines = f.text.split('\n');
//       for (const c of CLASSES) {
//         lines.forEach((line, i) => {
//           const found = line.match(c.re) || [];
//           for (const h of found) hits.push(`${f.rel}:${i + 1} carries ${c.what}, ${JSON.stringify(h)}`);
//         });
//       }
//     }
//
// WHAT SUPERSEDED IT. The schema rung landed plugins/groves-details/schema.php,
// which emits a JSON-LD graph, and JSON-LD requires the document to declare
// "@context": "https://schema.org". That declaration is the only scheme-bearing
// url in that file, and the scan above reported it as a typed host.
//
// WHY THAT IS A FALSE POSITIVE AND NOT A VIOLATION. The contract names its own
// harm: "a typed domain is what breaks on the day this site leaves localhost".
// The vocabulary namespace IRI is not this site's host and not any site's host.
// It is the identifier of the schema.org vocabulary, fixed by the JSON-LD and
// schema.org specifications, byte identical on every site on earth that emits
// structured data, and it does not move on the cutover day at all. It cannot be
// derived from home_url(), it is not an option row, and assembling it out of
// pieces to slip past the scan would be dodging the instrument rather than
// satisfying it, which is the one repair this repository refuses by name.
//
// THIS IS A NARROWING OF A FALSE POSITIVE AND NOT A SOFTENING OF THE LAW, and
// the distinction is not a matter of intent, it is testable, so it is TESTED
// rather than asserted. The control rod below runs the SAME scanner the
// contract runs and proves it still catches a typed http host, a typed https
// host, a bare host literal, this installation's own current url read out of
// the provisioner, a url on a DIFFERENT host that merely carries the exempted
// token as a substring, and the exempted token standing as a FRAGMENT of a
// longer bound expression rather than as the whole of it. If any of those
// regressed, this change would be a softening and that rod says so. The rod
// also proves the narrowing did not overshoot: the three shapes in which a
// legal declaration really terminates - at a separator, at the close of what
// holds it, and at the end of its own line - all still pass.
//
// THE CARVE-OUT IS THE NARROWEST SHAPE THAT WORKS, AND IT IS POSITIONAL.
// It exempts an occurrence only when the occurrence lies INSIDE the value of a
// JSON-LD @context declaration whose value is BYTE IDENTICAL to the vocabulary
// IRI. Three choices are being made there, and all three are deliberate:
//
//   1. SCOPED TO THE DECLARATION, not to the file. The justification for this
//      exemption is precisely "JSON-LD requires the document to declare an
//      @context", so the exemption is made coextensive with its justification.
//      The same IRI typed as a link href, assigned to a variable, or parked in
//      a comment-free string anywhere else is NOT exempt and is still reported:
//      the specification compels the declaration, it does not compel anything
//      else. The brittleness this buys is a fail-CLOSED brittleness - an
//      implementation that bound @context to a constant instead of a literal
//      would go RED and need a conductor's ruling, which is the direction a
//      carve-out is allowed to be wrong in.
//   2. CONTAINMENT, not equality of the matched text. Three classes scan every
//      line, and two of them match inside the IRI (the scheme-bearing url, and
//      "schema.org" as a bare domain). Judging by character span exempts both
//      of those and nothing that merely looks like them: a url such as one
//      hosted at schema.org.<some-other-host> is not inside a context value
//      that equals the IRI, so it is still a violation, and so is every other
//      literal standing on the same line beside a perfectly legal declaration.
//   3. ANCHORED AT BOTH ENDS OF THE BOUND EXPRESSION, so that "the value" means
//      the WHOLE value and not a fragment of it. The exemption's warrant is that
//      the string reaching the document is byte identical to the vocabulary IRI;
//      a literal that merely BEGINS the bound expression carries no such warrant.
//      The leading end was already anchored - only whitespace may stand between
//      the => or : and the opening quote, so `'@context' => $prefix . '...'` never
//      matched. The trailing end was NOT, and that was a real gap in this
//      carve-out rather than a hypothetical one: `'@context' => IRI . $suffix,`
//      would have read its first fragment, found it equal to the IRI and handed
//      out a full exemption span, while the value the document actually carries
//      is IRI concatenated with something this rod never saw. So the match now
//      requires the closing quote to be followed by a token that ENDS a value -
//      a member separator, the close of the array/object/call holding it, a
//      statement terminator, or the end of the line - and by nothing else. A
//      continuation of any kind (a concatenation dot, a plus, a further literal)
//      means the rod read a fragment rather than a value, and a fragment exempts
//      nothing. This too is fail-CLOSED in the one permitted direction: a legal
//      declaration written in a shape this rod cannot read to its end goes RED
//      and needs a conductor's ruling, it is never waved through.
//
// AND THE CARVE-OUT IS COUNTED. Every failure message states how many
// occurrences were matched in total, how many were exempted, and WHERE each
// exemption fired. A carve-out nobody counts is a hole nobody sees, and an
// exemption that can grow without printing its own size is an exemption that
// grows silently.
// ===========================================================================

const HOST_LITERAL_CLASSES = [
  { what: 'a scheme-bearing url', re: /https?:\/\/[^\s'"<>)]*/g },
  { what: 'the development host', re: /\blocalhost\b(?::\d+)?/gi },
  { what: 'a bare domain literal', re: /\b[a-z0-9][a-z0-9-]*\.(?:com|net|org|io|co|us|dev|local|site|shop)\b/gi },
];

// The JSON-LD vocabulary namespace IRI, spelled once. It is a SPECIFICATION
// constant and not a client value: tests-live/schema-surface.test.mjs carries
// the same token for the same reason, and no derivation law is served by
// hiding it, because there is nothing on this box it could be derived FROM.
const JSONLD_VOCABULARY_IRI = 'https://schema.org';

// The tokens that can END a bound value: a member separator, the close of the
// array, object or call that holds it, a statement terminator, or the end of the
// line - which is how a member sitting alone on its own line inside a multi-line
// array terminates, and that is the shape the schema source really carries.
// Spelled once, used inside the binding pattern as a zero-width lookahead so the
// match still ends at the closing quote and the span arithmetic below is
// unaffected by it.
const JSONLD_CONTEXT_VALUE_END = "(?=\\s*(?:[,;)}\\]]|$))";

// A JSON-LD context declaration, in the two spellings a php file can carry it:
// an array binding ('@context' => '...') and a json object member
// ("@context": "..."). The key must be exactly @context, and the value must be a
// quoted literal that is the WHOLE bound expression: nothing but whitespace
// before the opening quote, and nothing but a value terminator after the closing
// one. Both ends matter for the same reason - a value this rod cannot read is a
// value it cannot compare against the IRI, and an unreadable value exempts
// nothing. A literal that only begins the expression (IRI . $suffix) or only
// ends it ($prefix . IRI) is a FRAGMENT, the string the document really carries
// is not the one this rod compared, and the comparison therefore buys no
// exemption at all.
const JSONLD_CONTEXT_BINDING_RE = new RegExp(`(['"])@context\\1\\s*(?:=>|:)\\s*(['"])([^'"]*)\\2${JSONLD_CONTEXT_VALUE_END}`, 'g');

// The character spans, within one line, of every @context value that is byte
// identical to the vocabulary IRI. A binding to anything else yields NO span,
// and so does a binding this rod cannot read to the END of its value - a value
// continued by concatenation is a value this rod never saw whole - so both
// exempt nothing and every literal inside them stays reportable.
function vocabularyContextSpans(line) {
  const spans = [];
  const re = new RegExp(JSONLD_CONTEXT_BINDING_RE.source, JSONLD_CONTEXT_BINDING_RE.flags);
  let m = re.exec(line);
  while (m !== null) {
    if (m[3] === JSONLD_VOCABULARY_IRI) {
      // m[0] ends with the closing quote, so the value sits immediately before
      // it. Computed rather than searched: indexOf would find the wrong copy on
      // a line carrying the token twice.
      const start = m.index + m[0].length - 1 - m[3].length;
      spans.push({ start, end: start + m[3].length });
    }
    if (m[0].length === 0) re.lastIndex += 1;
    m = re.exec(line);
  }
  return spans;
}

// THE SCANNER the contract and its control rod both run through, so the rod
// exercises the same code the contract does rather than a paraphrase of it.
// It reports a partition: every occurrence it matched is either a violation or
// an exemption, and it says how many of each and where.
function scanForTypedHostLiterals(files) {
  const hits = [];
  const exempted = [];
  let bytes = 0;
  let occurrences = 0;
  for (const f of files) {
    const text = typeof f.text === 'string' ? f.text : '';
    bytes += text.length;
    text.split('\n').forEach((line, i) => {
      const spans = vocabularyContextSpans(line);
      for (const c of HOST_LITERAL_CLASSES) {
        const re = new RegExp(c.re.source, c.re.flags);
        let m = re.exec(line);
        while (m !== null) {
          occurrences += 1;
          const start = m.index;
          const end = m.index + m[0].length;
          const where = `${f.rel}:${i + 1}`;
          if (spans.some((s) => start >= s.start && end <= s.end)) {
            exempted.push(`${where} carries ${c.what}, ${JSON.stringify(m[0])}, INSIDE a JSON-LD @context declaration whose WHOLE bound value is the vocabulary namespace IRI`);
          } else {
            hits.push(`${where} carries ${c.what}, ${JSON.stringify(m[0])}`);
          }
          if (m[0].length === 0) re.lastIndex += 1;
          m = re.exec(line);
        }
      }
    });
  }
  return { hits, exempted, bytes, occurrences, files: files.length };
}

// This installation's own current url, read out of the provisioner rather than
// typed here, so the control rod below proves the scan catches THE host this
// box really serves on and keeps proving it after that host changes.
function installedUrlFrom(composeText, label) {
  const text = typeof composeText === 'string' ? composeText : '';
  const m = /wp core install[^;]*--url=(\S+)/.exec(text);
  if (m === null) {
    return { ok: false, url: null, reason: `${label} (${text.length} bytes) declares no wp core install --url=..., so this rod cannot say what url this installation is served at` };
  }
  return { ok: true, url: m[1], reason: `${label} installs this site at ${JSON.stringify(m[1])}` };
}

const INSTALLED = installedUrlFrom(COMPOSE_TEXT, COMPOSE_LABEL);

test('seo derivation: no scheme-bearing url and no bare host literal appears anywhere in the plugin source, and the SEO source builds its canonical from home_url or the permalink instead, because a typed domain is what breaks on the day this site leaves localhost', () => {
  assert.ok(PHP_FILES.length > 0, msg('the plugin ships php to scan.', `${path.relative(REPO_ROOT, PLUGIN_DIR)} lists ${PHP_FILES.length} php file(s).`, 'a scan over an empty directory reports every forbidden pattern absent whether or not it is, so the reading would be the instrument\'s and not the plugin\'s.'));

  const scan = scanForTypedHostLiterals(PHP_FILES);
  const denominator = `scanned ${scan.files} plugin php file(s) totalling ${scan.bytes} byte(s) against ${HOST_LITERAL_CLASSES.length} forbidden literal class(es), matched ${scan.occurrences} occurrence(s) in total, and exempted ${scan.exempted.length} of them under the one carve-out this scan carries, the JSON-LD vocabulary namespace IRI standing as the whole bound value of its own @context declaration (${scan.exempted.length === 0 ? 'the carve-out fired nowhere at all' : cap(scan.exempted, 8)}), leaving ${scan.hits.length} violation(s)`;

  // The partition is stated rather than assumed: every occurrence the classes
  // matched is either reported or exempted, never quietly dropped between the
  // two. An instrument that lost occurrences would show a shrinking violation
  // count that meant nothing.
  assert.equal(
    scan.hits.length + scan.exempted.length,
    scan.occurrences,
    msg(
      'every occurrence this scan matches is accounted for on exactly one side of the carve-out, so the exempted count and the violation count together ARE the denominator rather than two samples of it.',
      `${denominator}.`,
      'an occurrence that is neither reported nor exempted has been dropped on the floor, and a scan that drops occurrences reports a violation count nobody can trust in either direction.',
    ),
  );

  assert.equal(
    scan.hits.length,
    0,
    msg(
      'every url this plugin emits - the canonical, og:url, every schema url - is BUILT from home_url() or a permalink at run time, so the site is correct at localhost today, correct at the client domain the day the casino farm is cleared off it, and correct for the next client without an edit. A typed domain is the single thing that cannot survive that cutover. The ONE exception is the JSON-LD vocabulary namespace IRI standing as the WHOLE value of its own @context declaration: it is fixed by the specification, identical for every site that emits structured data, and unchanged by the cutover this contract exists to survive. A literal that is only a fragment of a longer bound expression is not that value and is not exempt.',
      `${denominator}.`,
      `${scan.hits.length} typed host literal(s): ${cap(scan.hits, 8)}. Each one is a value that reads correct on this box and serves a search engine a url pointing at a machine nobody else can reach.`,
    ),
  );

  assert.ok(
    SEO_FILE !== null,
    msg(
      'the other direction of this contract: forbidding a literal proves nothing unless something DERIVES the value instead. An empty plugin passes the scan above perfectly.',
      `0 of ${PHP_FILES.length} plugin php file(s) define ${SEO_MARKER}(), so there is no SEO source to check for a derivation.`,
      `the scan above is currently vacuous - it passes because the plugin emits no url at all, not because it derives them. Land the SEO source (${REQUIRED_SIGNATURES[0]}) and this half becomes a real reading.`,
    ),
  );

  const derivers = ['home_url', 'get_permalink', 'wp_get_canonical_url', 'get_term_link', 'get_post_type_archive_link'];
  const used = derivers.filter((d) => new RegExp(`\\b${d}\\s*\\(`).test(blankStringsAndComments(SEO_FILE.text)));
  assert.ok(
    used.length > 0,
    msg(
      'the SEO source builds its urls from the installation itself.',
      `${SEO_FILE.rel} (${SEO_FILE.text.length} bytes) calls 0 of the ${derivers.length} url derivations WordPress offers (${derivers.join(', ')}).`,
      'a plugin that emits urls and calls none of these is building them some other way, and the only other ways are a literal - which the scan above forbids - or a value out of a database column nobody controls.',
    ),
  );
});

test('control rod: the JSON-LD vocabulary carve-out in the typed-host scan is a NARROWING and not a softening - the repaired scanner still catches a typed http host, a typed https host, a bare host literal, this installation\'s own current url, a url on a DIFFERENT host that merely carries the exempted token as a substring, and the exempted token standing as a FRAGMENT of a concatenated @context value rather than as the whole of it, while a file whose only scheme-bearing url is the vocabulary IRI standing as the WHOLE value of its own @context declaration passes with every occurrence accounted for', () => {
  // The one fixture that is not invented is derived, never typed: the url this
  // box really serves on comes out of the provisioner, so this rod keeps
  // proving the scan catches THE current host after somebody changes it.
  assert.ok(
    INSTALLED.ok,
    msg(
      "this rod proves the narrowed scan still catches the site's OWN current host, and that host is read out of the provisioner rather than typed here.",
      INSTALLED.reason,
      'with no readable installation url that direction could not be exercised at all, and a carve-out proved in five directions out of six is a carve-out nobody has measured in the sixth.',
    ),
  );

  const scanOne = (rel, text) => scanForTypedHostLiterals([{ rel, text }]);

  // --- direction 1: EVERY REAL TYPED HOST IS STILL CAUGHT ------------------
  // This is the whole proof. If one of these passes, the re-cut is a softening.
  const mustStillCatch = [
    ['a typed http site host', 'fixture-typed-http.php', "$canonical = 'http://ridgeline-mechanical.com/framing/';", /ridgeline-mechanical/],
    ['a typed https site host', 'fixture-typed-https.php', "$canonical = 'https://saguaro-roofworks.com/projects/';", /saguaro-roofworks/],
    ['a bare host literal carrying no scheme at all', 'fixture-bare-host.php', "$host = 'saguaro-roofworks.com';", /saguaro-roofworks/],
    ["this installation's own current url, derived from the provisioner", 'fixture-current-host.php', `$canonical = '${INSTALLED.url}/framing/';`, null],
    ['a url on a DIFFERENT host that merely carries the exempted token as a substring', 'fixture-substring-host.php', "$vocab = 'https://schema.org.example-cdn.com/vocab.jsonld';", /example-cdn/],
    ['the same substring attack dressed as the context declaration itself', 'fixture-substring-context.php', "return array( '@context' => 'https://schema.org.example-cdn.com/vocab.jsonld' );", /example-cdn/],
    ['a host that ends with the exempted token rather than being it', 'fixture-suffix-host.php', "$vocab = 'https://notschema.org/';", /notschema/],
    ['a real third-party host standing on the SAME line as a perfectly legal declaration', 'fixture-legal-and-illegal.php', "return array( '@context' => 'https://schema.org', 'tag' => 'https://ridgeline-mechanical.com/tag.js' );", /ridgeline-mechanical/],
    ['the vocabulary IRI itself where the specification does NOT compel it, outside any @context declaration', 'fixture-iri-unbound.php', "$link = 'https://schema.org';", /schema/],
    ['the vocabulary IRI as the FIRST FRAGMENT of a concatenated value, where the string the document really carries is the IRI plus whatever the variable holds and is therefore NOT byte identical to the IRI this rod compared', 'fixture-context-concat-suffix.php', "return array( '@context' => 'https://schema.org' . $suffix, '@graph' => $nodes );", /schema\.org/],
    ['the same continuation written as a second literal rather than a variable, which no reader would call a byte-identical declaration either', 'fixture-context-concat-literal.php', "return array( '@context' => 'https://schema.org' . '/ns/v99' );", /schema\.org/],
    ['the vocabulary IRI as the LAST fragment of a concatenated value, the direction the leading anchor has always covered and which is now stated rather than assumed', 'fixture-context-concat-prefix.php', "return array( '@context' => $prefix . 'https://schema.org' );", /schema\.org/],
    ['a json context member whose enclosing php string is concatenated onward, so the rod cannot read the bound expression to its end and refuses the exemption rather than guessing at it', 'fixture-context-json-concat.php', '$doc = \'{"@context": "https://schema.org"\' . $tail . \'}\';', /schema\.org/],
  ];

  for (const [why, rel, text, expected] of mustStillCatch) {
    const s = scanOne(rel, text);
    assert.ok(
      s.hits.length > 0,
      msg(
        `the carve-out exempts the JSON-LD vocabulary namespace IRI standing inside its own @context declaration and NOTHING else, so ${why} is still a violation.`,
        `the scanner matched ${s.occurrences} occurrence(s) over ${s.bytes} byte(s) of ${rel}, exempted ${s.exempted.length} and reported ${s.hits.length}: ${s.hits.length === 0 ? 'it reported nothing at all' : cap(s.hits, 4)}.`,
        'a scan that lets this through is a SOFTENING of the law and not a narrowing of a false positive, and the typed host it now waves past is the one thing that cannot survive the day this site leaves localhost.',
      ),
    );
    if (expected !== null) {
      assert.match(
        s.hits.join(' | '),
        expected,
        `the report must NAME the host it caught in ${rel}, so a reader can act on it without re-deriving the scan themselves. It reported: ${s.hits.join(' | ')}`,
      );
    }
  }

  // --- direction 2: THE FALSE POSITIVE IS GONE, and its removal is counted -
  const mustPass = [
    ['a php array binding, which is the shape the schema source really carries', 'fixture-context-php.php', "return array( '@context' => 'https://schema.org', '@graph' => $nodes );"],
    ['a json object member, which is the shape the same declaration takes when it is written out', 'fixture-context-json.php', '$doc = \'{"@context": "https://schema.org", "@graph": []}\';'],
    // The three shapes below exist because the trailing anchor added to this
    // carve-out could narrow it too far as easily as too little. A value ends at
    // a separator, at the close of the thing holding it, or at the end of its own
    // line, and all three must stay exempt or the anchor is not a narrowing of a
    // gap but a break of the declaration the specification compels.
    ['a member standing alone on its own line, the last one in a multi-line array, which ends at the end of the line and not at a separator', 'fixture-context-own-line.php', "\t\t'@context' => 'https://schema.org'"],
    ['a declaration closed by the array call itself on the same line', 'fixture-context-close-paren.php', "$doc = array( '@context' => 'https://schema.org' );"],
    ['a json member closed by the object that holds it', 'fixture-context-json-close.php', '$doc = \'{"@context": "https://schema.org"}\';'],
  ];

  for (const [why, rel, text] of mustPass) {
    const s = scanOne(rel, text);
    assert.equal(
      s.hits.length,
      0,
      msg(
        `${why}: JSON-LD requires the document to declare its vocabulary, the IRI is identical for every site on earth that emits structured data, and it does not move on the day this site leaves localhost, which is the harm the contract names.`,
        `the scanner matched ${s.occurrences} occurrence(s) over ${s.bytes} byte(s) of ${rel}, exempted ${s.exempted.length} and reported ${s.hits.length}: ${cap(s.hits, 4)}.`,
        'this is the false positive the re-cut exists to remove, and reporting it would leave the schema rung unable to emit a JSON-LD graph at all without dodging the instrument by assembling the IRI out of pieces.',
      ),
    );
    assert.ok(
      s.occurrences > 0,
      msg(
        'and it passes because every occurrence was JUDGED and exempted, not because nothing matched.',
        `the scanner matched ${s.occurrences} occurrence(s) over ${s.bytes} byte(s) of ${rel}.`,
        'a fixture nothing matches proves the fixture, not the instrument, and would print the same green if the carve-out were a blanket allowance of every url on earth.',
      ),
    );
    assert.equal(
      s.exempted.length,
      s.occurrences,
      msg(
        'every occurrence on that line lies inside the declaration, so all of them are exempted and each one says so by name and position.',
        `${s.occurrences} occurrence(s) matched, ${s.exempted.length} exempted: ${cap(s.exempted, 4)}.`,
        'an occurrence neither reported nor exempted is one this scanner dropped, and a dropped occurrence is a hole that prints as a clean reading.',
      ),
    );
    assert.match(s.exempted.join(' | '), /@context/, 'every exemption must state WHERE it fired and under what declaration, because a carve-out nobody counts is a hole nobody sees');
  }

  // --- direction 3: the exemption is SCOPED, so a legal declaration on one
  // line never buys silence for a typed host beside it ----------------------
  const mixed = scanOne('fixture-legal-and-illegal.php', "return array( '@context' => 'https://schema.org', 'tag' => 'https://ridgeline-mechanical.com/tag.js' );");
  assert.ok(
    mixed.exempted.length > 0 && mixed.hits.length > 0,
    msg(
      'one line can carry both: the declaration the specification compels, exempted, and a typed third-party host beside it, reported. The carve-out is judged by character span, so it covers the declaration and not the line.',
      `the scanner matched ${mixed.occurrences} occurrence(s), exempted ${mixed.exempted.length} (${cap(mixed.exempted, 2)}) and reported ${mixed.hits.length} (${cap(mixed.hits, 2)}).`,
      'a carve-out that blanked the whole line would hide exactly the literal that breaks on the cutover, and it would hide it behind a declaration that is entirely legal.',
    ),
  );

  // --- direction 4: the exemption is anchored at BOTH ENDS of the bound value,
  // so a literal that is only a FRAGMENT of the expression exempts nothing.
  // Proved as a MINIMAL PAIR: two lines identical but for the continuation, so
  // the reading below can only be attributed to the anchor. ------------------
  const wholeValue = scanOne('fixture-context-whole-value.php', "return array( '@context' => 'https://schema.org', '@graph' => $nodes );");
  const fragmentValue = scanOne('fixture-context-fragment-value.php', "return array( '@context' => 'https://schema.org' . $suffix, '@graph' => $nodes );");
  const pair = `the whole-value line matched ${wholeValue.occurrences} occurrence(s) and exempted ${wholeValue.exempted.length} (${wholeValue.exempted.length === 0 ? 'none at all' : cap(wholeValue.exempted, 2)}), reporting ${wholeValue.hits.length}; the fragment line, which differs from it by nothing but " . $suffix", matched ${fragmentValue.occurrences} occurrence(s) and exempted ${fragmentValue.exempted.length} (${fragmentValue.exempted.length === 0 ? 'none, which is the reading this rod demands' : cap(fragmentValue.exempted, 4)}), reporting ${fragmentValue.hits.length} (${cap(fragmentValue.hits, 4)})`;

  assert.ok(
    wholeValue.exempted.length > 0 && wholeValue.hits.length === 0,
    msg(
      'the control side of the pair is the declaration the specification compels, bound to a literal that IS the whole value, so it is exempt and the pair below measures the continuation rather than the shape.',
      `${pair}.`,
      'with the control side already red this pair proves nothing about the anchor, and the reading beneath it would belong to some other difference between the two lines.',
    ),
  );
  assert.equal(
    fragmentValue.exempted.length,
    0,
    msg(
      'the warrant for this carve-out is that the string reaching the document is BYTE IDENTICAL to the vocabulary IRI. A literal that merely opens a longer expression carries no such warrant: what the document would really carry is the IRI plus whatever the rest of the expression evaluates to, and that is a value this rod never read. So the exemption requires the closing quote to be followed by a token that ends a value and by nothing else.',
      `${pair}.`,
      'an exemption that fires on a fragment is BROADER than the invariant its own comments claim - it would hand a full span to a declaration whose runtime value is not the IRI - and a carve-out broader than its documentation is the exact shape every softening takes.',
    ),
  );
  assert.equal(
    fragmentValue.hits.length,
    fragmentValue.occurrences,
    msg(
      'and with no span granted, every occurrence on that line is REPORTED rather than dropped, so the narrowing shows up in the violation count and not only in the exemption count.',
      `${pair}.`,
      'an occurrence that is neither exempted nor reported has been lost between the two sides of the partition, and a scan that loses occurrences prints a violation count that means nothing in either direction.',
    ),
  );

  // --- direction 5: a scan over nothing exempts nothing and reports nothing,
  // which must not be mistaken for a clean reading of a real plugin ---------
  const empty = scanForTypedHostLiterals([]);
  assert.equal(
    empty.occurrences,
    0,
    msg(
      'the scanner over an empty file set matches nothing, which is why the contract above asserts the plugin ships php to scan BEFORE it reads this instrument at all.',
      `it matched ${empty.occurrences} occurrence(s) over ${empty.bytes} byte(s) of ${empty.files} file(s), exempting ${empty.exempted.length} and reporting ${empty.hits.length}.`,
      'a scan over nothing reports every forbidden pattern absent whether or not it is, and that reading belongs to the instrument rather than to the plugin.',
    ),
  );
});

test('seo derivation: not one of the client strings the provisioner seeds - the business name, the service counties, the licence number and both telephone numbers - appears as a literal anywhere in the plugin source', () => {
  assert.ok(SEEDED.ok, msg('the client strings this rod forbids are READ OUT OF the provisioner, never typed here, so a value the client changes tomorrow is still covered and no future author can green this rod by editing a list in a test.', SEEDED.reason, 'with no readable seeded set this rod forbids nothing at all, and a scan over an empty forbidden list cannot fail.'));
  assert.ok(PHP_FILES.length > 0, msg('the plugin ships php to scan.', `${path.relative(REPO_ROOT, PLUGIN_DIR)} lists ${PHP_FILES.length} php file(s).`, 'a scan over an empty directory reports every client string absent whether or not it is.'));

  const hits = [];
  let bytes = 0;
  for (const f of PHP_FILES) {
    bytes += f.text.length;
    const lines = f.text.split('\n');
    for (const v of SEEDED.values) {
      const re = v.word ? new RegExp(`\\b${esc(v.value)}\\b`, 'i') : new RegExp(esc(v.value), 'i');
      lines.forEach((line, i) => {
        if (re.test(line)) hits.push(`${f.rel}:${i + 1} types ${v.what} as ${JSON.stringify(v.value)}`);
      });
    }
  }

  assert.equal(
    hits.length,
    0,
    msg(
      "every one of these values reaches a served page through get_option() or get_bloginfo(), from the options table the settings screen writes. That is what 'liftable' means as a property rather than an aspiration: the same plugin, unedited, serves a contractor in another county with another licence and another telephone.",
      `scanned ${PHP_FILES.length} plugin php file(s) totalling ${bytes} byte(s) against ${SEEDED.values.length} seeded client string(s) derived at run time from ${COMPOSE_LABEL} (${SEEDED.reason}), and found ${hits.length} occurrence(s).`,
      `${hits.length} client string(s) typed into plugin source: ${cap(hits, 8)}. Each is a second copy of a value the options table already holds, and the copy is the one that will still say the old number after the client changes it.`,
    ),
  );
});

test('derivation control rod: the title format is a positional template with one slot per derived source and no client word of its own, and applying it to two different option sets in memory moves every derived segment while applying it twice to one set is byte identical', () => {
  assert.ok(
    SEO_FILE !== null,
    msg(
      `this is the proof the whole burn rests on: change an option and every derived string moves, change nothing and the output is byte identical. It is exercised over the implementation's OWN title format, extracted from its source and applied here in memory, because a rod that re-implemented the derivation would be measuring itself.`,
      `0 of ${PHP_FILES.length} plugin php file(s) define ${SEO_MARKER}().`,
      `there is no format to exercise. The green author owes ${SEO_MARKER}() returning a sprintf format with exactly ${TITLE_FORMAT_SLOTS} POSITIONAL placeholders - %1$s ${SLOT_NAMES[0]}, %2$s ${SLOT_NAMES[1]}, %3$s ${SLOT_NAMES[2]} - whose literal connective text carries no client word of any kind.`,
    ),
  );

  const body = functionBody(SEO_FILE.text, SEO_MARKER);
  assert.ok(body !== null, msg(`${SEO_MARKER}() has a body this rod can read.`, `${SEO_FILE.rel} declares it but no matched brace pair could be found around it.`, 'a format this rod cannot extract is a format it cannot exercise, and the derivation would be asserted rather than proved.'));

  const returned = /return\s+(['"])((?:\\.|(?!\1)[^\\])*)\1\s*;/.exec(blankCommentsOnly(body.raw));
  assert.ok(
    returned !== null,
    msg(
      `${SEO_MARKER}() returns ONE string literal, so the format is a readable artifact rather than a value assembled at run time out of pieces nobody can inspect.`,
      `its body is ${body.raw.length} byte(s) and carries no single quoted return statement this rod could read.`,
      'a format built by concatenation or read from an option is a format this control rod cannot extract, so the derivation proof below could not run at all.',
    ),
  );
  const fmt = returned[2].replace(/\\'/g, "'").replace(/\\"/g, '"');

  const slots = formatSlots(fmt);
  const bare = (fmt.match(BARE_RE) || []).length;
  BARE_RE.lastIndex = 0;
  const distinct = [...new Set(slots)].sort((a, b) => a - b);
  assert.deepEqual(
    distinct,
    [1, 2, 3],
    msg(
      `the format carries exactly ${TITLE_FORMAT_SLOTS} positional slots numbered 1..${TITLE_FORMAT_SLOTS}: %1$s ${SLOT_NAMES[0]}, %2$s ${SLOT_NAMES[1]}, %3$s ${SLOT_NAMES[2]}. Positional and not bare, because a bare %s carries no slot identity, so a reordering of the arguments would be invisible to every reader and to this rod.`,
      `${JSON.stringify(fmt)} carries ${slots.length} positional placeholder(s) at index ${JSON.stringify(distinct)} and ${bare} bare %s placeholder(s).`,
      `a title assembled from ${distinct.length} identified source(s) instead of ${TITLE_FORMAT_SLOTS} cannot carry the trade, the service area and the business name at once, and this rod cannot say which segment came from which option.`,
    ),
  );
  assert.equal(slots.length, TITLE_FORMAT_SLOTS, msg(`each of the ${TITLE_FORMAT_SLOTS} slots is used exactly once.`, `${JSON.stringify(fmt)} uses ${slots.length} placeholder(s) across ${distinct.length} distinct slot(s).`, 'a slot repeated puts one source into the title twice, which reads as a stutter and doubles the weight of one option over the others.'));
  assert.equal(bare, 0, msg('no bare %s appears in the format.', `${JSON.stringify(fmt)} carries ${bare} of them.`, 'a bare %s next to positional ones is a php error in the making and an untraceable segment in this rod.'));

  // --- TWO OPTION SETS, IN MEMORY. Neither is this client's: both are
  // invented, which is the point - if the format serves a contractor who does
  // not exist, it serves the next one who does.
  const setA = { subject: 'Sheet Metal Ducting', area: 'Kern and Tulare', business: 'Ridgeline Mechanical' };
  const setB = { subject: 'Tile Roofing', area: 'Pima', business: 'Saguaro Roofworks' };
  const argsOf = (s) => [s.subject, s.area, s.business];
  const outA = applyFormat(fmt, argsOf(setA));
  const outB = applyFormat(fmt, argsOf(setB));

  // --- direction 1: change EVERYTHING, and every segment moves -------------
  assert.notEqual(outA, outB, msg('two different option sets produce two different titles.', `set A produced ${JSON.stringify(outA)} and set B produced ${JSON.stringify(outB)}.`, 'a format that answers the same thing for two different businesses is a typed title wearing a placeholder costume.'));
  for (const [k, v] of Object.entries(setA)) {
    assert.ok(outA.includes(v), msg(`every source string of set A is TRACEABLE in set A's title - present, and present because it was put there.`, `${JSON.stringify(outA)} does not carry the ${k} ${JSON.stringify(v)}.`, 'a title that drops one of its three sources is deriving from two of them and inventing the third.'));
    assert.ok(!outB.includes(v), msg(`no source string of set A survives into set B's title.`, `${JSON.stringify(outB)} still carries set A's ${k} ${JSON.stringify(v)}.`, 'a segment that survives an option change is a typed segment, which is exactly the defect this whole file exists to catch.'));
  }

  // --- direction 2: change ONE slot at a time, and ONLY that segment moves -
  const keys = ['subject', 'area', 'business'];
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    const perturbed = { ...setA, [k]: setB[k] };
    const out = applyFormat(fmt, argsOf(perturbed));
    assert.notEqual(out, outA, msg(`moving ${SLOT_NAMES[i]} alone moves the title.`, `holding the other ${keys.length - 1} source(s) still and changing ${k} from ${JSON.stringify(setA[k])} to ${JSON.stringify(setB[k])} produced ${JSON.stringify(out)}, byte identical to ${JSON.stringify(outA)}.`, `a slot the output does not answer to is a slot the format ignores, and ${SLOT_NAMES[i]} would then be coming from somewhere this rod cannot see.`));
    const strippedA = outA.split(setA[k]).join(' ');
    const strippedOut = out.split(setB[k]).join(' ');
    assert.equal(strippedOut, strippedA, msg(`moving ${SLOT_NAMES[i]} alone moves NOTHING ELSE - the other ${keys.length - 1} segments and every literal byte between them are unchanged. This is the "change nothing and the output is byte identical" half of the derivation proof, asserted one variable at a time so it means something.`, `with ${k} replaced, the title around that segment reads ${JSON.stringify(strippedOut)} against ${JSON.stringify(strippedA)} before.`, 'a format whose other segments shift when one option changes is coupling sources that must stay independent, and no reader could then say which option produced which words.'));
  }

  // --- direction 3: same set twice is byte identical ----------------------
  assert.equal(applyFormat(fmt, argsOf(setA)), outA, msg('applying the format twice to one option set is byte identical, so nothing in the derivation is a clock, a counter or a random pick.', `two applications of ${JSON.stringify(fmt)} to the same set disagreed.`, 'a title that changes without its sources changing makes every cache, every canonical and every duplicate-title reading meaningless.'));

  // --- direction 4: the connective text is OURS, and carries no client word
  const connective = formatConnective(fmt);
  const fixtureWords = [...Object.values(setA), ...Object.values(setB)];
  for (const w of fixtureWords) {
    assert.ok(!connective.toLowerCase().includes(w.toLowerCase()), msg("the format's own literal text is connective only - separators and joining words - and carries no business name, no trade and no place.", `the connective text ${JSON.stringify(connective)} carries the fixture string ${JSON.stringify(w)}.`, 'a client word inside the format is a typed title, and every page on the site would carry it whatever the options say.'));
  }
  if (SEEDED.ok) {
    for (const v of SEEDED.values) {
      assert.ok(!connective.toLowerCase().includes(String(v.value).toLowerCase()), msg("the format's connective text carries none of the strings the provisioner seeds for THIS client either.", `the connective text ${JSON.stringify(connective)} carries ${v.what}, ${JSON.stringify(v.value)}.`, 'the same defect, in the one spelling that would look correct on this site and wrong on every other.'));
    }
  }
});

test('seo derivation: the description truncation rule is declared once as a named maximum inside a stated budget and a named non-empty ellipsis, and every named derivation function takes its sources as parameters rather than reaching into the options table, which is what makes them exercisable at all', () => {
  assert.ok(
    SEO_FILE !== null,
    msg(
      'a meta description is derived from the page\'s own content or its term description and cut at a STATED length by a STATED rule, declared once as named constants so that this rod, the live rod and the next reader all measure against the same number.',
      `0 of ${PHP_FILES.length} plugin php file(s) define ${SEO_MARKER}(), so there is no SEO source carrying a truncation rule.`,
      `no page gets a hand written description, and today no page gets one at all. The green author owes:\n    ${REQUIRED_SIGNATURES.join('\n    ')}`,
    ),
  );

  const max = constantValue(SEO_FILE.text, 'GROVES_SEO_DESCRIPTION_MAX_CHARS');
  const ell = constantValue(SEO_FILE.text, 'GROVES_SEO_DESCRIPTION_ELLIPSIS');
  assert.ok(max.found, msg('the maximum is a NAMED constant, so the live rod can read the same number off this file rather than carrying a copy that drifts.', `${SEO_FILE.rel} defines GROVES_SEO_DESCRIPTION_MAX_CHARS ${max.count} time(s).`, 'a truncation length typed inline in the emitter is a number the live rod would have to guess, and two guesses about one rule is how a gate goes vacuous.'));
  assert.equal(max.count, 1, msg('the maximum is declared exactly once.', `${SEO_FILE.rel} declares GROVES_SEO_DESCRIPTION_MAX_CHARS ${max.count} time(s).`, 'two declarations of one budget is two budgets, and the one that loses is invisible until a description comes out the wrong length.'));
  const maxValue = Number(String(max.raw).trim());
  assert.ok(Number.isInteger(maxValue), msg('the maximum is an integer literal this rod can read.', `${SEO_FILE.rel}:${max.line} declares it as ${JSON.stringify(max.raw)}.`, 'a budget assembled at run time cannot be checked here and cannot be checked by the live rod either.'));
  assert.ok(
    maxValue >= DESCRIPTION_MAX_FLOOR && maxValue <= DESCRIPTION_MAX_CEILING,
    msg(
      `the maximum is a real budget: at least ${DESCRIPTION_MAX_FLOOR} characters, because below that a description carries no sentence, and at most ${DESCRIPTION_MAX_CEILING}, because above that every major engine truncates it themselves and the declared rule would never be the rule that fires.`,
      `${SEO_FILE.rel}:${max.line} declares GROVES_SEO_DESCRIPTION_MAX_CHARS as ${maxValue}.`,
      `a maximum outside [${DESCRIPTION_MAX_FLOOR}, ${DESCRIPTION_MAX_CEILING}] makes the truncation rod below a rod that can never fire, and a rule that never fires is a rule nobody has tested.`,
    ),
  );

  assert.ok(ell.found, msg('the ellipsis is a NAMED constant too, so a reader of a truncated description can tell a deliberate cut from a sentence that happened to end there.', `${SEO_FILE.rel} defines GROVES_SEO_DESCRIPTION_ELLIPSIS ${ell.count} time(s).`, 'without a declared marker the live rod cannot tell which descriptions were truncated, and the truncation contract would have no subjects at all.'));
  assert.equal(ell.count, 1, msg('the ellipsis is declared exactly once.', `${SEO_FILE.rel} declares GROVES_SEO_DESCRIPTION_ELLIPSIS ${ell.count} time(s).`, 'two spellings of one marker means the live rod recognises some truncations and not others.'));
  const ellValue = /^\s*(['"])((?:\\.|(?!\1)[^\\])*)\1\s*$/.exec(String(ell.raw));
  assert.ok(ellValue !== null && ellValue[2].length > 0, msg('the ellipsis is a non-empty string literal.', `${SEO_FILE.rel}:${ell.line} declares it as ${JSON.stringify(ell.raw)}.`, 'an empty marker makes every truncated description indistinguishable from a complete one, and the word-boundary contract could never be stated over a set.'));

  // --- purity: the sources are PARAMETERS ---------------------------------
  const impurities = [];
  const present = [];
  for (const fn of PURE_FUNCTIONS) {
    const b = functionBody(SEO_FILE.text, fn);
    if (b === null) {
      impurities.push(`${fn}() is not defined in ${SEO_FILE.rel} at all`);
      continue;
    }
    present.push(fn);
    for (const call of IMPURE_CALLS) {
      if (new RegExp(`\\b${call}\\s*\\(`).test(b.blanked)) impurities.push(`${fn}() calls ${call}() inside its own body`);
    }
  }
  assert.equal(
    impurities.length,
    0,
    msg(
      `the ${PURE_FUNCTIONS.length} named derivation functions (${PURE_FUNCTIONS.join(', ')}) take every source they use as a PARAMETER. Exactly one function in this file, groves_seo_sources(), reads the options table, the site name and the home url; everything downstream of it is a pure function of what it was handed. That is not style: it is what makes the derivation exercisable with two option sets at all, here and by anybody who comes after.`,
      `${SEO_FILE.rel} defines ${present.length} of the ${PURE_FUNCTIONS.length} required derivation function(s) and this scan found ${impurities.length} impurity/impurities across them, checking ${IMPURE_CALLS.length} call(s) that reach outside a parameter list (${IMPURE_CALLS.join(', ')}).`,
      `${impurities.length} problem(s): ${cap(impurities, 8)}. A derivation that reaches for get_option() from inside itself can only ever be observed against the one option set this box happens to hold, so nobody can prove it moves when the option moves - which is the entire claim this burn makes about liftability.`,
    ),
  );

  const sources = functionBody(SEO_FILE.text, 'groves_seo_sources');
  assert.ok(sources !== null, msg('groves_seo_sources() exists and is the one place the outside world is read.', `${SEO_FILE.rel} defines no groves_seo_sources().`, 'with no single collector, every reader has to go looking through the file to find out which options the SEO spine depends on, and the next client is lifted by grep.'));
  const collects = IMPURE_CALLS.filter((c) => new RegExp(`\\b${c}\\s*\\(`).test(sources.blanked));
  assert.ok(collects.length > 0, msg('groves_seo_sources() really collects: it calls at least one of the readers the pure functions are forbidden.', `its body is ${sources.raw.length} byte(s) and calls 0 of the ${IMPURE_CALLS.length} readers (${IMPURE_CALLS.join(', ')}).`, 'a collector that collects nothing means the sources are being read somewhere else, and the purity reading above would be green over a file that reads options in a dozen places this scan never looked.'));
});

test('seo derivation: the noindex switch is a single named constant standing at the withheld setting, the SEO source documents the one line that flips it at launch, and nothing in this rod reads that constant back to decide what to require', () => {
  assert.ok(
    SEO_FILE !== null,
    msg(
      'the operator ruled: the full AEO scaffolding is built and serving, noindex is pinned ON until launch, and launch is ONE DOCUMENTED LINE. The switch is therefore a named constant, not a scattered condition.',
      `0 of ${PHP_FILES.length} plugin php file(s) define ${SEO_MARKER}(), so there is no SEO source and no switch.`,
      'nothing pins noindex today because nothing emits a robots meta at all, which means the site is scaffolding-free AND unprotected rather than scaffolded and held back.',
    ),
  );

  const flag = constantValue(SEO_FILE.text, 'GROVES_SEO_INDEXABLE');
  assert.ok(flag.found, msg('the launch switch is one named constant, GROVES_SEO_INDEXABLE.', `${SEO_FILE.rel} defines it ${flag.count} time(s).`, 'a switch spelled as a condition in the emitter is a switch nobody can find at launch, and the one documented line becomes an archaeology exercise under time pressure.'));
  assert.equal(flag.count, 1, msg('it is declared exactly once, because "launch is ONE line" is the ruling.', `${SEO_FILE.rel} declares GROVES_SEO_INDEXABLE ${flag.count} time(s).`, 'two switches means launch is two lines, and the site goes live half indexed.'));

  const value = String(flag.raw).trim().toLowerCase();
  assert.equal(
    value,
    'false',
    msg(
      'the switch stands at the WITHHELD setting today. This rod reads the constant, and the live rod reads the served page, and neither reads the other: the live rod asserts the literal token noindex on every route unconditionally, so flipping this constant at launch turns BOTH red at once. That is the deliberate act - two independent readings that must be changed together - rather than a gate keyed off the very value it guards, which would go green either way and measure nothing.',
      `${SEO_FILE.rel}:${flag.line} declares GROVES_SEO_INDEXABLE as ${JSON.stringify(String(flag.raw).trim())}.`,
      'the domain is still a casino farm and there is no deployment. A site that invites indexing before it is the client\'s site is a site inviting an engine to record somebody else\'s content under this name.',
    ),
  );

  const lines = SEO_FILE.text.split('\n');
  const from = Math.max(0, flag.line - 1 - LAUNCH_COMMENT_WINDOW);
  const window = lines.slice(from, flag.line).join('\n');
  assert.match(
    window,
    /LAUNCH:/,
    msg(
      `the one line that flips at launch says so in its own comment, carrying the token LAUNCH:, within ${LAUNCH_COMMENT_WINDOW} line(s) above the declaration it documents.`,
      `${SEO_FILE.rel} declares GROVES_SEO_INDEXABLE at line ${flag.line}, and the ${flag.line - from} line(s) above it carry no comment matching /LAUNCH:/.`,
      'an undocumented switch is a switch somebody flips by guessing, or does not flip at all, and the whole AEO scaffolding stays invisible on a live site because nobody knew there was a line.',
    ),
  );
});

test('seo derivation: the Open Graph image fallback names a frame the provisioner publishes, never one it withholds, and the withheld set is derived from the provisioner rather than typed into this file', () => {
  assert.ok(
    SEO_FILE !== null,
    msg(
      "the og:image comes from the post's featured image and falls back to ONE stated default. THEME LAW 6 is not relaxed by the POC posture: a withheld frame appears on NO surface, og:image, schema ImageObject and the sitemap included.",
      `0 of ${PHP_FILES.length} plugin php file(s) define ${SEO_MARKER}(), so there is no fallback declared anywhere.`,
      `a site with no og:image at all is not safe by accident - the day one is added without this contract standing, the default is picked by whichever frame looked good, and ${WITHHELD.ok ? WITHHELD.subjects.size : 'an unknown number of'} of the ${WITHHELD.ok ? WITHHELD.rows.length : 'unreadable'} frame(s) the provisioner accounts for are held at post_status=draft because the people in them have not approved their likeness being published.`,
    ),
  );
  assert.ok(WITHHELD.ok, msg('the withheld set is READ OUT OF the provisioner, so a third frame withheld later is covered without anybody remembering to edit a test.', WITHHELD.reason, 'with no readable carve-out this contract exempts nothing and can classify nothing, so it refuses rather than passing a fallback it cannot judge.'));

  const body = functionBody(SEO_FILE.text, 'groves_seo_fallback_image_file');
  assert.ok(body !== null, msg('the fallback is named by one function, groves_seo_fallback_image_file(), so there is exactly one frame to judge.', `${SEO_FILE.rel} defines no groves_seo_fallback_image_file().`, 'a fallback assembled inline at the emitter is a fallback this rod cannot extract, and law 6 would be enforced against nothing.'));
  const returned = /return\s+(['"])((?:\\.|(?!\1)[^\\])*)\1\s*;/.exec(blankCommentsOnly(body.raw));
  assert.ok(returned !== null, msg('it returns one string literal naming the file.', `its body is ${body.raw.length} byte(s) and carries no quoted return statement this rod could read.`, 'a filename built at run time cannot be classified against the provisioner here, so the only tier that could catch a withheld default would be a stranger seeing it in a link preview.'));

  const verdict = judgeFallbackFrame(returned[2], WITHHELD, SEO_FILE.rel);
  assert.ok(verdict.ok, msg('the fallback frame is one the provisioner declares post_status=publish.', verdict.message, 'an og:image is the one surface that reaches a stranger\'s timeline without anybody visiting the page, so a withheld frame there is published further than any page could publish it.'));

  const abs = path.join(IMAGES_DIR, path.basename(returned[2]));
  const vendored = fs.existsSync(IMAGES_DIR) ? fs.readdirSync(IMAGES_DIR).filter((n) => /\.jpe?g$/i.test(n)) : [];
  assert.ok(
    fs.existsSync(abs),
    msg(
      'the fallback frame is a file the theme really ships, so the default resolves to bytes rather than to a 404 in every link preview this site ever produces.',
      `${SEO_FILE.rel} names ${JSON.stringify(returned[2])}, and themes/groves/assets/images holds ${vendored.length} photograph(s), which does not include it.`,
      'a fallback pointing at a file that is not there means every page without a featured image gets a broken preview card, which looks worse than no card at all.',
    ),
  );
});

test('control rod: the withheld-frame judge used above is derived from the provisioner, fails on a fallback naming a withheld frame, passes on one naming a published frame, refuses when handed no carve-out, and refuses rather than exempting anything when its source cannot be parsed', () => {
  assert.ok(WITHHELD.ok, msg("this control rod builds its fixtures out of the REAL provisioner's own rows, so the judge is proved against the same names it meets in production.", WITHHELD.reason, 'a control rod over an invented carve-out proves the fixture, not the instrument.'));
  const withheldNames = [...WITHHELD.subjects];
  const publishedNames = [...WITHHELD.published];
  assert.ok(
    withheldNames.length > 0 && publishedNames.length > 0,
    msg(
      'both directions need a subject: at least one frame declared post_status=draft and at least one declared post_status=publish.',
      `${COMPOSE_LABEL} yielded ${withheldNames.length} withheld and ${publishedNames.length} published subject(s) out of ${WITHHELD.rows.length} row(s).`,
      'with one side empty only one direction could be exercised, and a judge proved in one direction is a judge that fails open in the other.',
    ),
  );

  // --- direction 1: a withheld frame FAILS --------------------------------
  const bad = judgeFallbackFrame(`${withheldNames[0]}-1440w.jpg`, WITHHELD, 'fixture');
  assert.equal(bad.ok, false, msg('a fallback naming a frame the provisioner withholds is refused.', `the judge answered ok=${bad.ok}: ${bad.message}`, 'a judge that passes a withheld frame is the very hole law 6 exists to close, and it would pass silently for as long as nobody looked at a link preview.'));
  assert.match(bad.message, /post_status=draft/, 'the refusal must say WHY - that the provisioner declares that frame draft - so a reader can act on it without re-deriving the carve-out themselves');

  // --- direction 2: a published frame PASSES ------------------------------
  const good = judgeFallbackFrame(`${publishedNames[0]}-1440w.jpg`, WITHHELD, 'fixture');
  assert.equal(good.ok, true, msg('a fallback naming a frame the provisioner publishes is accepted.', `the judge answered ok=${good.ok}: ${good.message}`, 'a judge that can never pass looks exactly like a healthy red, and the only way to green it would be to ship no fallback at all.'));
  assert.match(good.message, /post_status=publish/, 'the pass must state the classification it made, so a green here is legible rather than merely quiet');

  // --- direction 3: a frame on NO row fails -------------------------------
  const stranger = judgeFallbackFrame('a-frame-no-row-accounts-for-1440w.jpg', WITHHELD, 'fixture');
  assert.equal(stranger.ok, false, msg('a fallback the provisioner accounts for on no row at all is refused rather than assumed published.', `the judge answered ok=${stranger.ok}: ${stranger.message}`, 'defaulting an unknown frame to "published" is a carve-out running backwards: it would wave through exactly the frame nobody has approved.'));

  // --- direction 4: no carve-out handed in = refusal, not a silent default -
  const none = judgeFallbackFrame(`${publishedNames[0]}-1440w.jpg`, null, 'fixture');
  assert.equal(none.ok, false, msg('a caller that hands this judge no withheld set gets a refusal, not the live provisioner quietly substituted for the one it did not name.', `the judge answered ok=${none.ok}: ${none.message}`, 'a defaulted carve-out makes every verdict depend on an argument nobody at the call site can see.'));

  // --- direction 5: an unparseable provisioner exempts NOTHING ------------
  for (const broken of [
    { label: 'an empty provisioner', source: '' },
    { label: 'a provisioner carrying no status column', source: 'wp option update blogname X; wp theme activate groves' },
    { label: 'a row declaring a status but naming no image file', source: "groves_project post_status=draft a-frame-with-no-file 'A title' framing 'A town' 'A description'" },
  ]) {
    const w = withheldFrom(broken.source, 'fixture-broken.yaml');
    assert.equal(w.ok, false, msg(`${broken.label} yields NO withheld set.`, `the derivation returned ok=${w.ok} with ${w.subjects.size} withheld subject(s) over ${w.rows.length} row(s).`, 'a source this rod cannot read must never be reported as a carve-out it can trust.'));
    assert.equal(w.subjects.size, 0, msg(`${broken.label} exempts nothing.`, `it derived ${w.subjects.size} withheld subject(s).`, 'a set derived from an unparseable source is an invented set.'));
    const refused = judgeFallbackFrame(`${publishedNames[0]}-1440w.jpg`, w, 'fixture');
    assert.equal(refused.ok, false, msg(`with ${broken.label} the judge refuses rather than exempting anything.`, `it answered ok=${refused.ok}: ${refused.message}`, 'a gate that swallows its whole denominator the moment its source stops parsing is a gate that fails open, and the direction that fails costs a real person their photograph on the open internet.'));
  }

  // --- direction 6: a provisioner that withholds NOTHING derives an EMPTY
  // carve-out, which is a carve-out of nothing and not a missing one --------
  const allPublished = withheldFrom(WITHHELD.rows.map((r) => `${r.statement.replace('post_status=draft', 'post_status=publish')}`).join('; '), 'fixture-all-published.yaml');
  assert.equal(allPublished.ok, true, msg('a readable provisioner declaring every row publish still parses.', `it returned ok=${allPublished.ok} over ${allPublished.rows.length} row(s): ${allPublished.reason}`, 'an empty carve-out must be told apart from an unreadable one, or the two failure modes would be reported identically.'));
  assert.equal(allPublished.subjects.size, 0, msg('and it derives an EMPTY withheld set.', `it derived ${allPublished.subjects.size} withheld subject(s) out of ${allPublished.rows.length} row(s).`, 'a carve-out invented where the provisioner declares none would exempt a frame nobody withheld.'));
  const wouldPass = judgeFallbackFrame(`${withheldNames[0]}-1440w.jpg`, allPublished, 'fixture');
  assert.equal(wouldPass.ok, true, msg('under that fixture the frame this rod calls withheld in production is simply published, which proves the judge follows the PROVISIONER and not a list inside itself.', `it answered ok=${wouldPass.ok}: ${wouldPass.message}`, 'if the judge still refused, its carve-out would be typed somewhere in this file after all, and it would stop covering the third frame withheld next month.'));
});

test('seo derivation: this rod types no county, no licence number, no telephone number, no business name and no withheld frame name of its own - every one of them is read out of the provisioner at run time', () => {
  assert.ok(SEEDED.ok, msg('the seeded client strings are derivable, since that is what this self-scan is stated over.', SEEDED.reason, 'a self-scan over an empty forbidden list cannot fail, and would print green over a rod that had every client string typed into it.'));
  assert.ok(WITHHELD.ok, msg('the withheld frame names are derivable too.', WITHHELD.reason, 'the same vacuity, for the half of the forbidden set that matters most.'));
  assert.ok(SELF_TEXT.length > 0, msg('this rod can read its own source.', `${path.relative(REPO_ROOT, SELF_PATH)} read as ${SELF_TEXT.length} byte(s).`, 'a self-scan that cannot read itself scans nothing.'));

  const forbidden = [
    ...SEEDED.values.map((v) => ({ what: v.what, value: v.value, word: v.word })),
    ...[...WITHHELD.subjects].map((s) => ({ what: `the withheld frame ${JSON.stringify(s)}`, value: s, word: true })),
  ];
  const lines = SELF_TEXT.split('\n');
  const hits = [];
  for (const f of forbidden) {
    const re = f.word ? new RegExp(`\\b${esc(f.value)}\\b`, 'i') : new RegExp(esc(f.value), 'i');
    lines.forEach((line, i) => {
      if (re.test(line)) hits.push(`${path.relative(REPO_ROOT, SELF_PATH)}:${i + 1} types ${f.what}`);
    });
  }
  assert.equal(
    hits.length,
    0,
    msg(
      'the derivation law binds the ROD as hard as it binds the plugin. A rod carrying the client\'s own counties or the two withheld frame names would keep printing green on the day the client changes a county, and would stop covering the third frame somebody withholds next month.',
      `scanned ${SELF_TEXT.length} byte(s) of this file across ${lines.length} line(s) against ${forbidden.length} forbidden string(s) derived at run time from ${COMPOSE_LABEL} - ${SEEDED.values.length} seeded client string(s) and ${WITHHELD.subjects.size} withheld frame name(s) - and found ${hits.length} occurrence(s).`,
      `${hits.length} client or withheld string(s) typed into this rod: ${cap(hits, 8)}. Every fixture in this file is deliberately somebody else's business, because a derivation that only works for the client whose values are written down is not a derivation.`,
    ),
  );
});
