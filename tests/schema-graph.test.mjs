// ===========================================================================
// STATIC RED ROD: THE JSON-LD SCHEMA GRAPH, MEASURED AS A DERIVATION AND AS AN
// HONESTY CONTRACT RATHER THAN AS A PRESENCE.
//
// This file reads PLUGIN SOURCE BYTES and the PROVISIONER on disk. It runs
// under "npm test", cold, with no docker, no network and no browser, and it
// imports nothing but node: builtins.
//
// ---------------------------------------------------------------------------
// WHY THE HONESTY CONTRACT COMES FIRST IN THIS FILE
// ---------------------------------------------------------------------------
//
// Schema is MACHINE-READABLE ASSERTION. A fabrication in prose is a sentence a
// reader might catch. A fabrication in JSON-LD is a claim engineered to be
// believed by machines and repeated, without attribution and without a reader
// ever seeing it, by every answer engine that ingests it. So the control rod
// that FAILS when a forbidden field appears is the most important assertion in
// this rung, it is written before any other contract below, and it is proved
// against EACH forbidden field on its own fixture rather than against one lump
// fixture carrying all of them, because a single fixture that trips on the
// first field it meets tells you nothing about the other twelve.
//
// The fields this site may never emit, and the reason each one is a lie here:
//
//   aggregateRating, reviewCount, ratingValue, review
//       We hold ZERO sourced reviews. A placeholder review count IS a
//       fabricated review count, and an inherited rod in this repo already
//       bans the "1000+ happy clients" claim such a field would encode.
//   foundingDate
//       Unknown. "Thirty years in the trade" is the client's claim about the
//       trade; the licence on the public registry is RECENT. A machine
//       readable founding date fuses the two into one number, which an
//       inherited rod in tests/content-truth.test.mjs forbids by name.
//   streetAddress, postalCode, postOfficeBoxNumber
//       WE DO NOT HAVE ONE. A placeholder street address in JSON-LD is a
//       fabricated address in the one form a machine will act on.
//   priceRange, openingHours, openingHoursSpecification
//       Not held. Absent is honest. Guessed is not.
//   employee, founder, and any node typed as a Person
//       The crew have not consented to be published. That is THEME LAW 6, and
//       law 6 is not relaxed by the POC posture.
//
// The scan is RECURSIVE. A forbidden key nested three levels down inside a
// @graph array is emitted exactly as loudly as one at the top, and a scanner
// that only read the outermost object would print green over it.
//
// ---------------------------------------------------------------------------
// THE DERIVATION LAW, AND WHY IT IS MEASURED HERE AND NOT ON THE WIRE
// ---------------------------------------------------------------------------
//
// NO literal domain, NO literal client string, NO literal trade name, NO
// literal count. Every schema value DERIVES from home_url(), the plugin's
// options table, the project post type or the trade taxonomy. The property
// that buys is LIFTABILITY: the same code serves the next contractor without
// an edit. Liftability is a property of the SOURCE. A served page cannot tell
// you whether the string on it was derived or typed, which is why that half of
// the law is settled here and the other half is settled by the live rod.
//
// ---------------------------------------------------------------------------
// THE POC POSTURE, AND THE ONE RULE THAT KEEPS IT COMPATIBLE WITH HONESTY
// ---------------------------------------------------------------------------
//
// Anta ruled that the data of this build may be PLACEHOLDER. A placeholder
// belongs in an OPTION the client can change, never typed into code. So the
// values we do not hold - the locality, the region, the licence
// classification - are seeded as options carrying provisional values, and the
// contract over them is exact:
//
//   A SCHEMA FIELD SHIPS IF AND ONLY IF ITS BACKING OPTION IS NON-EMPTY.
//
// Both directions. Option set, field appears. Option emptied, field ABSENT,
// not emitted blank and not defaulted. An empty addressLocality in JSON-LD is
// worse than no address at all: it is a machine readable statement that this
// business is located nowhere.
//
// ---------------------------------------------------------------------------
// WHAT THIS TIER CANNOT SETTLE
// ---------------------------------------------------------------------------
//
// This is a read of PHP source text. It cannot execute a line of PHP, so it
// cannot prove a served page carries a graph at all, that the graph parses,
// that its nodes cross-reference, or that no node is an orphan. That is
// settled by the live rod named in LIVE_ROD below, against a running stack,
// and every message in this file carries the caveat so nobody reads a green
// here as a statement about served bytes.
//
// ---------------------------------------------------------------------------
// THE SPECIFICATION. None of this exists on the tree this rod was written
// against; that absence IS the rod. Every failure message below prints what it
// wanted.
//
//   plugins/groves-details/<schema source>.php, require_once'd by the plugin
//   entry exactly as seo.php and project-fields.php already are.
//
//   groves_schema_sources() : array
//       THE ONLY function in the schema source permitted to touch the
//       installation: get_option(), get_bloginfo(), home_url(), a term query
//       over the trade taxonomy, a post query over the project post type, and
//       the attachment reads that go with it. Everything else takes what it
//       needs as a parameter. That purity is what makes the derivation
//       exercisable in memory at all, and it is the pattern seo.php already
//       established in this plugin.
//
//   groves_schema_optional_fields() : array
//       ONE readable table mapping each optional JSON-LD field name to the
//       option that backs it. The field ships if and only if that option is
//       non-empty. It is a table and not a scattering of conditions so that a
//       reader, and this rod, can see the whole rule in one place.
//
//   groves_schema_graph( array $sources ) : array
//       Pure. Builds the whole connected graph from the sources handed to it.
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
const PROJECT_FIELDS_PATH = path.join(PLUGIN_DIR, 'project-fields.php');
// The provisioner. It is READ, never quoted: every client string this rod
// forbids, the withheld set it measures against, and the option names the
// placeholder rule rests on are derived out of it at run time.
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');
const SELF_PATH = fileURLToPath(import.meta.url);

const LIVE_ROD = 'tests-live/schema-surface.test.mjs';
const STATIC_CAVEAT = `this is a static read of plugin source text on disk - it CANNOT prove a served page carries a graph, that the graph parses, that its nodes cross-reference or that none of them is an orphan; only ${LIVE_ROD} against a running stack can`;

// ---------------------------------------------------------------------------
// THE REQUIRED NAMES. These are the specification, declared once so no reader
// has to hunt for what this rod is stated over.
// ---------------------------------------------------------------------------
const SOURCES_FN = 'groves_schema_sources';
const TABLE_FN = 'groves_schema_optional_fields';
const GRAPH_FN = 'groves_schema_graph';
const REQUIRED_FUNCTIONS = [SOURCES_FN, TABLE_FN, GRAPH_FN];

// The JSON-LD field names whose value we do NOT hold and which must therefore
// be backed by an option the client can edit rather than by a constant in a
// PHP file. Field names are schema.org vocabulary, not client strings, so
// naming them here breaks no derivation law; the OPTION each one binds to is
// read out of the implementation's own table and is never typed here.
const REQUIRED_OPTIONAL_FIELDS = ['addressLocality', 'addressRegion', 'credentialCategory'];

// ---------------------------------------------------------------------------
// THE HONESTY LAW, DECLARED AS DATA. Written as literals ON PURPOSE and read
// from nothing the implementation controls: a rod that asked the plugin which
// fields it must not emit would print green whichever way the plugin answered,
// which is the textbook vacuous gate.
// ---------------------------------------------------------------------------
const FORBIDDEN_FIELDS = [
  { field: 'aggregateRating', why: 'we hold zero sourced reviews, so any rating aggregate is fabricated' },
  { field: 'reviewCount', why: 'a placeholder review count IS a fabricated review count' },
  { field: 'ratingValue', why: 'no review exists to have produced a value' },
  { field: 'review', why: 'not one review on this record was collected from a real client' },
  { field: 'foundingDate', why: 'unknown: the trade experience claim and the recent licence must never fuse into one machine readable date' },
  { field: 'streetAddress', why: 'we do not have one, and a placeholder street address is a fabricated address' },
  { field: 'postalCode', why: 'part of the address we do not have' },
  { field: 'postOfficeBoxNumber', why: 'part of the address we do not have' },
  { field: 'priceRange', why: 'not held; absent is honest, guessed is not' },
  { field: 'openingHours', why: 'not held; absent is honest, guessed is not' },
  { field: 'openingHoursSpecification', why: 'not held; absent is honest, guessed is not' },
  { field: 'employee', why: 'the crew have not consented to be published, which is theme law 6 and law 6 is not relaxed by the POC posture' },
  { field: 'founder', why: 'a named person who has not consented to be published' },
];

// A fabrication can arrive as a node TYPE rather than as a key, and a scanner
// that only read keys would walk straight past a node typed as a Person
// carrying nothing but a name.
const FORBIDDEN_TYPES = [
  { type: 'Person', why: 'a named human being on a public surface, which nobody on this crew has consented to' },
  { type: 'Review', why: 'we hold zero sourced reviews' },
  { type: 'AggregateRating', why: 'we hold zero sourced reviews' },
  { type: 'Rating', why: 'we hold zero sourced reviews' },
  { type: 'PostalAddress', why: 'we hold no postal address; the locality and the region ship as an address of their own shape, and a PostalAddress node invites the street line we must never emit' },
];

// ---------------------------------------------------------------------------
// THE THRESHOLDS IN THIS FILE, declared together so none of them can be
// softened quietly in the middle. Everything else printed below is a
// DENOMINATOR read off the artifact at run time.
// ---------------------------------------------------------------------------
const MIN_FORBIDDEN_FIELDS = 8;  // below this the honesty list has been gutted
const MIN_FORBIDDEN_TYPES = 3;
const FIXTURE_NEST_DEPTH = 3;    // how deep inside a @graph array the control
                                 // rod buries each forbidden field, because a
                                 // top level only scanner is the failure this
                                 // control rod exists to catch

// ===========================================================================
// DIAGNOSTIC HYGIENE. A message carrying "undefined" or "NaN" is a receipt
// proving a quantity beside a verdict was not a number, so the verdict means
// nothing in either direction. It is refused rather than printed.
// ===========================================================================

const POISONED = /undefined|NaN/;
const SELF_LABEL = path.relative(REPO_ROOT, SELF_PATH);

function msg(contract, world, failure) {
  const text = `CONTRACT: ${contract} WORLD: ${world} FAILURE: ${failure} (${STATIC_CAVEAT})`;
  const hit = POISONED.exec(text);
  if (hit !== null) {
    throw new Error(`diagnostic hygiene FAILED: a message built in ${SELF_LABEL} carries the text "${hit[0]}", which means a quantity it compared against was not a number. The verdict beside it is worthless in both directions and is refused rather than printed. The message was: ${text}`);
  }
  return text;
}

const cap = (list, n) => `${list.slice(0, n).join('; ')}${list.length > n ? `; and ${list.length - n} more` : ''}`;
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const readTextOrNull = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };

// ===========================================================================
// PHP SOURCE READING. Comments and string literals are blanked to equivalent
// spaces with newlines kept, so every line number this rod reports is true.
// ===========================================================================

// Blank every PHP COMMENT. String literals SURVIVE, because a field name typed
// into an array is a quoted string and a blanker that ate strings would report
// a plugin that types every forbidden field as carrying none of them.
function blankCommentsOnly(src) {
  // split('') and not Array.from(): this array is indexed in lockstep with
  // src[i], which is code UNITS. Array.from iterates code POINTS, so a single
  // astral character in a comment would shift every offset after it and every
  // reported line number would be quietly wrong from there on.
  const out = src.split('');
  let i = 0;
  const blank = (from, to) => { for (let k = from; k < to && k < out.length; k += 1) if (out[k] !== '\n') out[k] = ' '; };
  while (i < src.length) {
    const two = src.slice(i, i + 2);
    if (two === '//' || (src[i] === '#' && two !== '#[')) {
      let j = i;
      while (j < src.length && src[j] !== '\n') j += 1;
      blank(i, j); i = j; continue;
    }
    if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      const j = end === -1 ? src.length : end + 2;
      blank(i, j); i = j; continue;
    }
    if (src[i] === "'" || src[i] === '"') {
      const q = src[i];
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === q) { j += 1; break; }
        j += 1;
      }
      i = j; continue;
    }
    i += 1;
  }
  return out.join('');
}

// Blank every PHP comment AND every quoted string. Brace matching and the call
// scans run over THIS, never over raw source: a brace inside a string literal
// and a "get_option(" inside a comment are both look-alikes that would be read
// as code.
function blankStringsAndComments(src) {
  const out = src.split('');
  let i = 0;
  const blank = (from, to) => { for (let k = from; k < to && k < out.length; k += 1) if (out[k] !== '\n') out[k] = ' '; };
  while (i < src.length) {
    const two = src.slice(i, i + 2);
    if (two === '//' || src[i] === '#') {
      let j = i;
      while (j < src.length && src[j] !== '\n') j += 1;
      blank(i, j); i = j; continue;
    }
    if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      const j = end === -1 ? src.length : end + 2;
      blank(i, j); i = j; continue;
    }
    if (src[i] === "'" || src[i] === '"') {
      const q = src[i];
      let j = i + 1;
      while (j < src.length) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src[j] === q) { j += 1; break; }
        j += 1;
      }
      blank(i, j); i = j; continue;
    }
    i += 1;
  }
  return out.join('');
}

// The body of a named PHP function, brace matched over the blanked source so a
// brace inside a string or a comment cannot end it early. The RAW slice comes
// back because the caller wants the real bytes, and the blanked slice beside
// it because the caller wants to scan for calls without tripping on prose.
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

// Every function this file declares, by name, read off the blanked source.
function declaredFunctions(rawSrc) {
  const blanked = blankStringsAndComments(rawSrc);
  const re = /function\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
  const names = [];
  let m = re.exec(blanked);
  while (m !== null) { if (!names.includes(m[1])) names.push(m[1]); m = re.exec(blanked); }
  return names;
}

function pluginPhpFiles() {
  if (!fs.existsSync(PLUGIN_DIR)) return [];
  return fs.readdirSync(PLUGIN_DIR, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.php'))
    .map((e) => {
      const abs = path.join(PLUGIN_DIR, e.name);
      const text = readTextOrNull(abs) || '';
      return { name: e.name, abs, rel: path.relative(REPO_ROOT, abs), text, noComments: blankCommentsOnly(text), code: blankStringsAndComments(text) };
    })
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

const PLUGIN_FILES = pluginPhpFiles();

// THE SCHEMA SOURCE is located by the function it declares, not by a filename
// this rod invented. The implementer picks the filename; the contract is that
// exactly one file in the plugin carries the graph builder, because two files
// each building a graph is two graphs and a reader could not tell which one
// the page served.
function locateSchemaSource(files) {
  const carriers = files.filter((f) => new RegExp(`function\\s+${esc(GRAPH_FN)}\\s*\\(`).test(f.code));
  if (files.length === 0) {
    return { ok: false, file: null, reason: `${path.relative(REPO_ROOT, PLUGIN_DIR)} holds 0 php file(s), so there is no plugin source to read at all` };
  }
  if (carriers.length === 0) {
    return { ok: false, file: null, reason: `scanned ${files.length} plugin php file(s) (${files.map((f) => f.name).join(', ')}) and 0 of them declare ${GRAPH_FN}(), so this site emits no JSON-LD graph and there is no schema source for any contract in this file to be stated over` };
  }
  if (carriers.length > 1) {
    return { ok: false, file: null, reason: `${carriers.length} of ${files.length} plugin php file(s) declare ${GRAPH_FN}() (${carriers.map((c) => c.name).join(', ')}), and two graph builders is two graphs` };
  }
  return { ok: true, file: carriers[0], reason: `${carriers[0].name} is the one of ${files.length} plugin php file(s) declaring ${GRAPH_FN}(), at ${carriers[0].text.length} byte(s)` };
}

const SCHEMA = locateSchemaSource(PLUGIN_FILES);

// ===========================================================================
// THE ARTIFACTS ON DISK: the seeded client strings, the withheld frames, the
// declared trades and the option table. Every one of them is DERIVED at run
// time. Not one is typed into this file.
// ===========================================================================

const COMPOSE_TEXT = readTextOrNull(COMPOSE_PATH);
const COMPOSE_LABEL = path.relative(REPO_ROOT, COMPOSE_PATH);

// Every option row the provisioner writes, as a name to value map. This is how
// the placeholder rule is checked without typing an option name: the
// implementation's own table names the options, and this map says whether the
// provisioner really seeds each one.
function seededOptionsFrom(text, label) {
  if (typeof text !== 'string' || text.trim() === '') {
    return { ok: false, options: new Map(), reason: `${label} read as ${text === null ? 'unreadable' : 'empty'}, so no seeded option could be derived from it` };
  }
  const re = /wp option update ([a-z0-9_]+) '([^']*)'/g;
  const options = new Map();
  let m = re.exec(text);
  while (m !== null) { options.set(m[1], m[2]); m = re.exec(text); }
  if (options.size === 0) {
    return { ok: false, options, reason: `${label} (${text.length} bytes) carries 0 "wp option update" row(s), so the option set this rod measures the placeholder rule against reads as EMPTY and cannot be told apart from a provisioner this rod can no longer parse` };
  }
  return { ok: true, options, reason: `${label} (${text.length} bytes) seeds ${options.size} option(s): ${[...options.keys()].join(', ')}` };
}

// The client strings a schema value must be traceable to and must never be
// typed beside. Read out of the provisioner that put them in the options
// table, never typed here.
function seededClientStringsFrom(text, label, options) {
  if (options.ok !== true) return { ok: false, values: [], reason: options.reason };
  const want = ['blogname', 'groves_details_licence', 'groves_details_phone_primary', 'groves_details_phone_secondary', 'groves_details_counties'];
  const missing = want.filter((w) => !options.options.has(w));
  if (missing.length > 0) {
    return { ok: false, values: [], reason: `${label} seeds ${options.options.size} option(s) and ${missing.length} of the ${want.length} this rod derives its forbidden strings from are absent: ${missing.join(', ')}` };
  }
  let counties = null;
  const raw = options.options.get('groves_details_counties');
  try { counties = JSON.parse(String(raw).replace(/\\"/g, '"')); } catch (err) {
    return { ok: false, values: [], reason: `${label} declares the service counties as ${JSON.stringify(raw)}, which is not parseable JSON: ${err.message}` };
  }
  if (!Array.isArray(counties) || counties.length === 0) {
    return { ok: false, values: [], reason: `${label} declares the service counties as ${JSON.stringify(raw)}, which parsed into ${Array.isArray(counties) ? '0 entries' : 'something that is not a list'}` };
  }
  const values = [
    { what: 'the business name', value: options.options.get('blogname'), word: false },
    { what: 'the contractor licence number', value: options.options.get('groves_details_licence'), word: true },
    { what: 'the primary telephone number', value: options.options.get('groves_details_phone_primary'), word: false },
    { what: 'the secondary telephone number', value: options.options.get('groves_details_phone_secondary'), word: false },
    ...counties.map((c) => ({ what: `the service county ${JSON.stringify(String(c))}`, value: String(c), word: true })),
  ];
  // Both telephone numbers again, stripped to digits: a plugin that typed one
  // without its punctuation would slip past a scan for the seeded spelling.
  for (const key of ['groves_details_phone_primary', 'groves_details_phone_secondary']) {
    const digits = String(options.options.get(key)).replace(/\D/g, '');
    if (digits.length >= 7) values.push({ what: `${key} as digits only`, value: digits, word: true });
  }
  const empty = values.filter((v) => typeof v.value !== 'string' || v.value.trim() === '');
  if (empty.length > 0) {
    return { ok: false, values: [], reason: `${label} seeds ${values.length} client string(s) and ${empty.length} of them are empty (${empty.map((e) => e.what).join(', ')}), so a scan over them would forbid nothing` };
  }
  return { ok: true, values, counties: counties.map(String), reason: `${label} seeds ${values.length} forbidden client string(s) across ${options.options.size} option row(s), including ${counties.length} service county name(s)` };
}

// The withheld frames, derived from the provisioner's own post_status=draft
// rows in the shape tests-live/seo-surface.test.mjs already carries, so a
// third frame withheld next month is covered without anybody editing a test.
// IT FAILS CLOSED.
const STATUS_COLUMN_RE = /^post_status=(draft|publish)$/;
const ROW_IMAGE_FILE_RE = /[A-Za-z0-9][A-Za-z0-9_.-]*\.(?:jpe?g)/gi;

function provisionerRows(text) {
  const statements = String(text === null || text === undefined ? '' : text).split(';').map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s !== '');
  const rows = [];
  for (const statement of statements) {
    const tokens = statement.split(' ');
    if (tokens.length < 6) continue;
    const declared = STATUS_COLUMN_RE.exec(tokens[1]);
    if (declared === null) continue;
    const files = statement.match(ROW_IMAGE_FILE_RE) || [];
    rows.push({ status: declared[1], file: files.length > 0 ? files[0] : null, slug: tokens[3], statement });
  }
  return { rows, statements: statements.length };
}

function withheldFrom(text, label) {
  const parsed = provisionerRows(text);
  if (parsed.rows.length === 0) {
    return { ok: false, tokens: [], drafts: [], published: [], reason: `${label} split into ${parsed.statements} statement(s), 0 of which declare post_status=draft or post_status=publish as their own first column, so the withheld set reads as EMPTY and cannot be told apart from a provisioner this rod can no longer parse` };
  }
  const nameless = parsed.rows.filter((r) => r.file === null);
  if (nameless.length > 0) {
    return { ok: false, tokens: [], drafts: [], published: [], reason: `${label} parsed into ${parsed.rows.length} project row(s) and ${nameless.length} of them declare a post status but name no image file at all` };
  }
  const drafts = parsed.rows.filter((r) => r.status === 'draft');
  const published = parsed.rows.filter((r) => r.status === 'publish');
  if (drafts.length === 0) {
    return { ok: false, tokens: [], drafts: [], published, reason: `${label} parsed into ${parsed.rows.length} project row(s) of which 0 declare post_status=draft, so this contract would forbid nothing and a scan over an empty forbidden list cannot fail` };
  }
  const tokens = [];
  for (const d of drafts) {
    const stem = d.file.replace(/\.[a-z0-9]+$/i, '').replace(/-\d+w$/i, '');
    for (const t of [d.slug, d.file, stem]) if (typeof t === 'string' && t !== '' && !tokens.includes(t)) tokens.push(t);
  }
  return { ok: true, tokens, drafts, published, reason: `${label} parsed into ${parsed.rows.length} project row(s), ${drafts.length} of them post_status=draft and ${published.length} post_status=publish, yielding ${tokens.length} forbidden token(s)` };
}

// The trades, and the taxonomy they hang under, read off the plugin's own
// declaration. NEITHER THE NAMES NOR THE COUNT ARE TYPED HERE, which is the
// whole point: a seventh trade must need no code change and no test change,
// and this derivation is what proves it.
function declaredTradesFrom(text, label) {
  if (typeof text !== 'string' || text.trim() === '') {
    return { ok: false, slugs: [], names: [], taxonomy: null, reason: `${label} read as ${text === null ? 'unreadable' : 'empty'}, so no trade could be derived from it` };
  }
  const body = functionBody(text, 'groves_details_trade_terms');
  if (body === null) {
    return { ok: false, slugs: [], names: [], taxonomy: null, reason: `${label} (${text.length} bytes) declares no groves_details_trade_terms() body this rod can brace match, so the trade set reads as EMPTY` };
  }
  const re = /'([a-z0-9-]+)'\s*=>\s*__\(\s*'([^']*)'/g;
  const slugs = [];
  const names = [];
  let m = re.exec(body.raw);
  while (m !== null) { slugs.push(m[1]); names.push(m[2]); m = re.exec(body.raw); }
  if (slugs.length === 0) {
    return { ok: false, slugs: [], names: [], taxonomy: null, reason: `groves_details_trade_terms() in ${label} yielded 0 slug to name pair(s) out of ${body.raw.length} byte(s) of body` };
  }
  const tax = /register_taxonomy\(\s*'([a-z0-9_-]+)'/.exec(blankCommentsOnly(text));
  if (tax === null) {
    return { ok: false, slugs, names, taxonomy: null, reason: `${label} declares ${slugs.length} trade term(s) and no register_taxonomy() call this rod can read the taxonomy name out of` };
  }
  return { ok: true, slugs, names, taxonomy: tax[1], reason: `${label} declares ${slugs.length} trade term(s) under the taxonomy ${JSON.stringify(tax[1])}, and this rod reads both the count and the names off that declaration rather than typing either` };
}

// The project post type, read off its own registration for the same reason.
function declaredPostTypeFrom(text, label) {
  if (typeof text !== 'string' || text.trim() === '') return { ok: false, name: null, reason: `${label} read as ${text === null ? 'unreadable' : 'empty'}` };
  const m = /register_post_type\(\s*'([a-z0-9_-]+)'/.exec(blankCommentsOnly(text));
  if (m === null) return { ok: false, name: null, reason: `${label} (${text.length} bytes) carries no register_post_type() call this rod can read a post type name out of` };
  return { ok: true, name: m[1], reason: `${label} registers the post type ${JSON.stringify(m[1])}` };
}

const SEEDED_OPTIONS = seededOptionsFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const SEEDED = seededClientStringsFrom(COMPOSE_TEXT, COMPOSE_LABEL, SEEDED_OPTIONS);
const WITHHELD = withheldFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const TRADES = declaredTradesFrom(readTextOrNull(PROJECT_FIELDS_PATH), path.relative(REPO_ROOT, PROJECT_FIELDS_PATH));
const POST_TYPE = declaredPostTypeFrom(readTextOrNull(PLUGIN_ENTRY), path.relative(REPO_ROOT, PLUGIN_ENTRY));

// ===========================================================================
// THE JUDGES. Every contract below and every control rod run through the SAME
// functions, so a green above is a measurement of the instrument the control
// rod proved rather than of a second copy of it.
// ===========================================================================

// THE HONESTY JUDGE. Walks a parsed graph RECURSIVELY and reports every
// forbidden key and every forbidden node type, with the path it found them at.
// The forbidden lists are REQUIRED ARGUMENTS carrying no default: a defaulted
// forbidden list makes every verdict depend on an argument nobody at the call
// site can see.
function findForbiddenFields(graph, fields, types) {
  if (!Array.isArray(fields) || !Array.isArray(types)) {
    return { ok: false, hits: [], keys: 0, nodes: 0, message: `the forbidden lists are HANDED to this judge by its caller, and this call passed ${Array.isArray(fields) ? 'a field list' : 'no field list'} and ${Array.isArray(types) ? 'a type list' : 'no type list'}, so nothing at all would be forbidden and the scan could not fail` };
  }
  if (fields.length < MIN_FORBIDDEN_FIELDS || types.length < MIN_FORBIDDEN_TYPES) {
    return { ok: false, hits: [], keys: 0, nodes: 0, message: `the honesty list handed to this judge carries ${fields.length} forbidden field(s) against a floor of ${MIN_FORBIDDEN_FIELDS} and ${types.length} forbidden type(s) against a floor of ${MIN_FORBIDDEN_TYPES}, so it has been gutted to the point where the scan forbids almost nothing` };
  }
  const byField = new Map(fields.map((f) => [String(f.field).toLowerCase(), f]));
  const byType = new Map(types.map((t) => [String(t.type).toLowerCase(), t]));
  const hits = [];
  let keys = 0;
  let nodes = 0;
  const walk = (value, at) => {
    if (Array.isArray(value)) { value.forEach((entry, i) => walk(entry, `${at}[${i}]`)); return; }
    if (value === null || typeof value !== 'object') return;
    nodes += 1;
    for (const [key, inner] of Object.entries(value)) {
      keys += 1;
      const field = byField.get(key.toLowerCase());
      if (field !== undefined) hits.push(`${at}.${key} is forbidden: ${field.why}`);
      if (key.toLowerCase() === '@type') {
        for (const declared of (Array.isArray(inner) ? inner : [inner])) {
          const type = byType.get(String(declared).toLowerCase());
          if (type !== undefined) hits.push(`${at}.@type names ${JSON.stringify(String(declared))}, which is forbidden: ${type.why}`);
        }
      }
      walk(inner, `${at}.${key}`);
    }
  };
  walk(graph, '$');
  const denominator = `walked ${nodes} object node(s) and ${keys} key(s) of the graph recursively against ${fields.length} forbidden field name(s) and ${types.length} forbidden node type(s)`;
  if (nodes === 0) {
    return { ok: false, hits, keys, nodes, message: `${denominator}: the graph handed to this judge carries NO object node at all, so the scan had nothing to walk and a pass would report only that it was handed nothing` };
  }
  if (hits.length > 0) return { ok: false, hits, keys, nodes, message: `${denominator}: ${hits.length} fabrication(s). ${cap(hits, 12)}` };
  return { ok: true, hits, keys, nodes, message: `${denominator}: 0 fabrication(s)` };
}

// THE LITERAL SCANNER. Reports every line of a text carrying one of the
// needles handed to it. Used for the forbidden fields typed into plugin
// source, for the client strings, for the withheld frame names, and for this
// rod's own self-scan, so all four rest on one instrument.
function typedLiterals(text, label, needles) {
  if (!Array.isArray(needles)) {
    return { ok: false, hits: [], lines: 0, message: `the needle list is HANDED to this scanner by its caller and this call passed none, so nothing was forbidden and the scan could not fail` };
  }
  if (needles.length === 0) {
    return { ok: false, hits: [], lines: 0, message: `${label} was scanned against 0 needle(s), and a scan over an empty forbidden list cannot fail` };
  }
  const lines = String(text === null || text === undefined ? '' : text).split('\n');
  const hits = [];
  for (const needle of needles) {
    const value = String(needle.value);
    if (value === '') continue;
    const re = needle.word === true ? new RegExp(`\\b${esc(value)}\\b`, 'i') : new RegExp(esc(value), 'i');
    lines.forEach((line, i) => { if (re.test(line)) hits.push(`${label}:${i + 1} types ${needle.what}`); });
  }
  const denominator = `scanned ${lines.length} line(s) of ${label} against ${needles.length} forbidden literal(s)`;
  if (hits.length > 0) return { ok: false, hits, lines: lines.length, message: `${denominator}: ${hits.length} occurrence(s). ${cap(hits, 10)}` };
  return { ok: true, hits, lines: lines.length, message: `${denominator}: 0 occurrence(s)` };
}

// THE PLACEHOLDER RULE, applied. The table is the implementation's OWN
// declaration, extracted from its source; this function applies the rule that
// table declares to an option set handed to it, exactly as the seo rod applies
// the implementation's own title format to two invented option sets. A field
// ships if and only if its backing option is non-empty, and a blank value is
// never a value.
function shipsFields(table, options) {
  const shipped = {};
  const absent = [];
  for (const [field, option] of table) {
    const value = Object.prototype.hasOwnProperty.call(options, option) ? options[option] : '';
    if (typeof value === 'string' && value.trim() !== '') shipped[field] = value;
    else absent.push(field);
  }
  return { shipped, absent, fields: table.length };
}

// The implementation's optional field table, extracted from its own source.
function optionalFieldTable(file) {
  if (file === null) return { ok: false, table: [], reason: 'there is no schema source on disk to extract an optional field table from' };
  const body = functionBody(file.text, TABLE_FN);
  if (body === null) {
    return { ok: false, table: [], reason: `${file.rel} (${file.text.length} bytes) declares no ${TABLE_FN}() body this rod can brace match, so the placeholder rule has no readable table and a field could be shipped from anywhere` };
  }
  const re = /'([A-Za-z@][A-Za-z0-9_]*)'\s*=>\s*'([a-z0-9_]+)'/g;
  const table = [];
  let m = re.exec(body.raw);
  while (m !== null) { table.push([m[1], m[2]]); m = re.exec(body.raw); }
  if (table.length === 0) {
    return { ok: false, table: [], reason: `${TABLE_FN}() in ${file.rel} yielded 0 field to option pair(s) out of ${body.raw.length} byte(s) of body` };
  }
  return { ok: true, table, reason: `${TABLE_FN}() in ${file.rel} declares ${table.length} optional field(s): ${table.map(([f, o]) => `${f} backed by ${o}`).join(', ')}` };
}

// The calls that touch the installation. Everything in this list is the
// outside world; only SOURCES_FN may call any of them.
const OUTSIDE_WORLD_CALLS = [
  'get_option', 'get_bloginfo', 'home_url', 'site_url', 'get_site_url',
  'get_terms', 'get_term_link', 'get_the_terms', 'wp_get_post_terms',
  'get_posts', 'query_posts', 'get_permalink', 'get_post_field', 'get_post_meta',
  'get_post_thumbnail_id', 'wp_get_attachment_image_url', 'wp_get_attachment_image_src',
  'wp_get_attachment_metadata', 'get_the_ID', 'get_queried_object', 'get_queried_object_id',
];

function findImpureCalls(file, allowed) {
  const names = declaredFunctions(file.text);
  const impure = [];
  let scanned = 0;
  for (const name of names) {
    if (name === allowed) continue;
    const body = functionBody(file.text, name);
    if (body === null) continue;
    scanned += 1;
    for (const call of OUTSIDE_WORLD_CALLS) {
      if (new RegExp(`(?<![A-Za-z0-9_])${esc(call)}\\s*\\(`).test(body.blanked)) impure.push(`${name}() calls ${call}()`);
    }
  }
  return { impure, scanned, declared: names.length, names };
}

// ===========================================================================
// THE CONTRACTS. The honesty law is stated FIRST, before any other, because it
// is the one whose failure is a lie told to a machine.
// ===========================================================================

test('schema honesty: not one forbidden field name and not one forbidden node type is typed anywhere in the plugin source, because a fabrication in JSON-LD is a claim engineered to be believed by machines and repeated by answer engines', () => {
  assert.ok(
    SCHEMA.ok,
    msg(
      'the plugin ships a schema source, because a scan of a plugin that emits no JSON-LD at all forbids nothing and a green over it would be a green over an empty denominator.',
      SCHEMA.reason,
      `there is no ${GRAPH_FN}() in ${path.relative(REPO_ROOT, PLUGIN_DIR)} to scan, so this contract is refused rather than passed. The implementation owes a schema source declaring ${REQUIRED_FUNCTIONS.join('(), ')}().`,
    ),
  );

  const needles = [
    ...FORBIDDEN_FIELDS.map((f) => ({ what: `the forbidden field ${JSON.stringify(f.field)} (${f.why})`, value: `'${f.field}'`, word: false })),
    ...FORBIDDEN_FIELDS.map((f) => ({ what: `the forbidden field ${JSON.stringify(f.field)} in double quotes (${f.why})`, value: `"${f.field}"`, word: false })),
    ...FORBIDDEN_TYPES.map((t) => ({ what: `the forbidden node type ${JSON.stringify(t.type)} (${t.why})`, value: `'${t.type}'`, word: false })),
    ...FORBIDDEN_TYPES.map((t) => ({ what: `the forbidden node type ${JSON.stringify(t.type)} in double quotes (${t.why})`, value: `"${t.type}"`, word: false })),
  ];

  const offenders = [];
  let scannedFiles = 0;
  let scannedLines = 0;
  for (const file of PLUGIN_FILES) {
    // Comments are blanked and STRING LITERALS SURVIVE: a field name typed
    // into a schema array is a quoted string, and a scan that blanked strings
    // would report a plugin typing every forbidden field as carrying none.
    const verdict = typedLiterals(file.noComments, file.rel, needles);
    scannedFiles += 1;
    scannedLines += verdict.lines;
    if (verdict.ok !== true) offenders.push(...verdict.hits);
  }

  assert.equal(
    offenders.length,
    0,
    msg(
      `no forbidden field and no forbidden node type is emitted by this site. We hold zero sourced reviews, no founding date, no street address, no price range and no consent from any named person, so each of these fields would be a fabrication in the one form a machine acts on without a reader ever seeing it.`,
      `scanned ${scannedLines} line(s) across ${scannedFiles} plugin php file(s), comments blanked and string literals kept, against ${FORBIDDEN_FIELDS.length} forbidden field name(s) and ${FORBIDDEN_TYPES.length} forbidden node type(s) in both quoting styles, which is ${needles.length} literal needle(s), and found ${offenders.length}.`,
      `${offenders.length} forbidden schema literal(s) typed into the plugin: ${cap(offenders, 12)}.`,
    ),
  );
});

test('control rod: the recursive honesty judge catches EACH forbidden field and EACH forbidden node type on a fixture of its own, buried inside a @graph array, and passes a graph carrying none of them', () => {
  assert.ok(FORBIDDEN_FIELDS.length >= MIN_FORBIDDEN_FIELDS, msg('the honesty list is not gutted.', `it carries ${FORBIDDEN_FIELDS.length} field(s) against a floor of ${MIN_FORBIDDEN_FIELDS}.`, 'a list shrunk to nothing makes every scan below vacuous.'));
  assert.ok(FORBIDDEN_TYPES.length >= MIN_FORBIDDEN_TYPES, msg('the forbidden type list is not gutted.', `it carries ${FORBIDDEN_TYPES.length} type(s) against a floor of ${MIN_FORBIDDEN_TYPES}.`, 'the same vacuity, for the half that catches a fabrication arriving as a node type.'));

  // A graph shaped the way the real one will be: a @graph array of nodes, and
  // the offending field buried FIXTURE_NEST_DEPTH levels down inside one of
  // them, because a scanner that only read the outermost object is exactly the
  // instrument failure this control rod exists to catch.
  const nest = (leaf) => {
    let inner = leaf;
    for (let d = 0; d < FIXTURE_NEST_DEPTH; d += 1) inner = { '@id': `#wrapper-${d}`, contains: [inner] };
    return { '@context': 'https://schema.org', '@graph': [{ '@id': '#business', '@type': 'HomeAndConstructionBusiness', name: 'A NAME' }, inner] };
  };

  const missedFields = [];
  for (const forbidden of FORBIDDEN_FIELDS) {
    // ONE FIELD PER FIXTURE. A single fixture carrying all thirteen would go
    // red on the first one the judge happened to find and would say nothing at
    // all about the other twelve.
    const fixture = nest({ '@id': '#leaf', '@type': 'Thing', [forbidden.field]: 'a placeholder value' });
    const verdict = findForbiddenFields(fixture, FORBIDDEN_FIELDS, FORBIDDEN_TYPES);
    if (verdict.ok !== false) missedFields.push(`${forbidden.field} was NOT caught (${verdict.message})`);
    else if (!new RegExp(esc(forbidden.field)).test(verdict.message)) missedFields.push(`${forbidden.field} was caught but the failure does not name it: ${verdict.message}`);
  }
  assert.equal(
    missedFields.length,
    0,
    msg(
      'every forbidden field is caught on its own fixture, nested inside a @graph array, and the failure NAMES the field it caught, because a count nobody can trace to a field is not actionable.',
      `built ${FORBIDDEN_FIELDS.length} fixture(s), one per forbidden field, each burying the field ${FIXTURE_NEST_DEPTH} level(s) deep inside a @graph array, and ${FORBIDDEN_FIELDS.length - missedFields.length} of ${FORBIDDEN_FIELDS.length} were caught and named.`,
      `${missedFields.length} forbidden field(s) the judge does not catch: ${cap(missedFields, 8)}. A judge that cannot fail on a fabrication is a judge whose green over the real graph means nothing.`,
    ),
  );

  const missedTypes = [];
  for (const forbidden of FORBIDDEN_TYPES) {
    const fixture = nest({ '@id': '#leaf', '@type': forbidden.type, name: 'A NAME' });
    const verdict = findForbiddenFields(fixture, FORBIDDEN_FIELDS, FORBIDDEN_TYPES);
    if (verdict.ok !== false) missedTypes.push(`a node typed ${forbidden.type} was NOT caught (${verdict.message})`);
    // The same type inside a type ARRAY, which is how a real implementation
    // widens a node and how a fabrication would hide beside a legal type.
    const widened = nest({ '@id': '#leaf', '@type': ['Thing', forbidden.type], name: 'A NAME' });
    const widenedVerdict = findForbiddenFields(widened, FORBIDDEN_FIELDS, FORBIDDEN_TYPES);
    if (widenedVerdict.ok !== false) missedTypes.push(`a node typed ["Thing","${forbidden.type}"] was NOT caught (${widenedVerdict.message})`);
  }
  assert.equal(
    missedTypes.length,
    0,
    msg(
      'a fabrication arriving as a node TYPE is caught too, whether the type stands alone or beside a legal one in an array.',
      `built ${FORBIDDEN_TYPES.length * 2} fixture(s) across ${FORBIDDEN_TYPES.length} forbidden type(s), and ${FORBIDDEN_TYPES.length * 2 - missedTypes.length} of ${FORBIDDEN_TYPES.length * 2} were caught.`,
      `${missedTypes.length} forbidden node type fixture(s) the judge does not catch: ${cap(missedTypes, 8)}.`,
    ),
  );

  // The PASS direction. A judge that refuses everything would force this site
  // to emit no graph at all in order to go green, which is the failure that
  // looks exactly like a healthy red.
  const clean = findForbiddenFields(
    nest({ '@id': '#leaf', '@type': 'Service', name: 'A SERVICE NAME', provider: { '@id': '#business' } }),
    FORBIDDEN_FIELDS,
    FORBIDDEN_TYPES,
  );
  assert.equal(clean.ok, true, msg('a graph carrying no forbidden field and no forbidden type PASSES, with its denominator stated.', `the judge answered ok=${clean.ok}: ${clean.message}`, 'a rod that can never pass is indistinguishable from a rod that is working, and it forces the implementation to ship nothing.'));
  assert.match(clean.message, /forbidden field name\(s\)/, 'the pass must state how many field names it was measured against, or the forbidden list could shrink to nothing unseen');
  assert.match(clean.message, /object node\(s\)/, 'the pass must state how many nodes it walked, or a scan of an empty graph would read as a clean one');

  // The refusals. A judge handed no forbidden list, a gutted list, or a graph
  // with no node in it must REFUSE rather than pass.
  for (const [label, fields, types, graph] of [
    ['no field list at all', null, FORBIDDEN_TYPES, nest({ '@id': '#leaf' })],
    ['no type list at all', FORBIDDEN_FIELDS, null, nest({ '@id': '#leaf' })],
    ['a gutted field list', FORBIDDEN_FIELDS.slice(0, 1), FORBIDDEN_TYPES, nest({ '@id': '#leaf' })],
    ['a graph carrying no object node', FORBIDDEN_FIELDS, FORBIDDEN_TYPES, 'a bare string'],
  ]) {
    const verdict = findForbiddenFields(graph, fields, types);
    assert.equal(verdict.ok, false, msg(`with ${label} the judge REFUSES rather than reporting a clean graph.`, `it answered ok=${verdict.ok}: ${verdict.message}`, 'a gate that swallows its own denominator the moment its input stops making sense is a gate that fails open, and the direction that fails here publishes a fabrication.'));
  }
});

test('schema graph: the plugin ships a schema source declaring the three functions this rung is stated over, and the plugin entry requires it exactly as it already requires the seo spine', () => {
  assert.ok(SCHEMA.ok, msg(`the plugin ships exactly one schema source, located by the ${GRAPH_FN}() it declares rather than by a filename this rod invented.`, SCHEMA.reason, `THEME LAW 2 puts SEO and AEO in the plugin, and there is no JSON-LD anywhere on this site today. The implementation owes a php file in ${path.relative(REPO_ROOT, PLUGIN_DIR)} declaring ${REQUIRED_FUNCTIONS.join('(), ')}().`));

  const missing = REQUIRED_FUNCTIONS.filter((fn) => functionBody(SCHEMA.file.text, fn) === null);
  assert.equal(
    missing.length,
    0,
    msg(
      `the schema source declares all ${REQUIRED_FUNCTIONS.length} required functions: ${SOURCES_FN}() as the one reader of the installation, ${TABLE_FN}() as the one table binding an optional field to the option that backs it, and ${GRAPH_FN}() as the pure builder of the whole graph.`,
      `${SCHEMA.file.rel} declares ${declaredFunctions(SCHEMA.file.text).length} function(s) and ${REQUIRED_FUNCTIONS.length - missing.length} of the ${REQUIRED_FUNCTIONS.length} required ones.`,
      `${missing.length} required function(s) absent or unmatchable: ${missing.map((m) => `${m}()`).join(', ')}.`,
    ),
  );

  const entry = readTextOrNull(PLUGIN_ENTRY);
  assert.ok(typeof entry === 'string' && entry.length > 0, msg('the plugin entry is readable, because it is what loads the schema source at all.', `${path.relative(REPO_ROOT, PLUGIN_ENTRY)} read as ${entry === null ? 'unreadable' : `${entry.length} byte(s)`}.`, 'a schema source nothing requires is a file that never runs.'));
  const required = new RegExp(`require_once[^;]*${esc(SCHEMA.file.name)}`).test(blankCommentsOnly(entry));
  assert.ok(
    required,
    msg(
      'the plugin entry require_once the schema source, at load time and not behind a hook, exactly as it already requires the seo spine and the project record.',
      `${path.relative(REPO_ROOT, PLUGIN_ENTRY)} (${entry.length} bytes) carries ${(blankCommentsOnly(entry).match(/require_once/g) || []).length} require_once statement(s) and ${required ? 'one of them names' : 'none of them names'} ${SCHEMA.file.name}.`,
      'a graph builder in a file nothing loads emits nothing, and every live contract in the rung would fail with no reader able to see why.',
    ),
  );
});

test('schema graph: groves_schema_sources() is the ONLY function in the schema source that reads the installation, which is what makes every derivation below exercisable rather than merely asserted', () => {
  assert.ok(SCHEMA.ok, msg('there is a schema source to measure purity over.', SCHEMA.reason, 'a purity scan of a file that does not exist scans nothing.'));

  const verdict = findImpureCalls(SCHEMA.file, SOURCES_FN);
  assert.ok(
    verdict.declared > 1,
    msg(
      `the schema source declares more than the one reader, because a file whose every line lives inside ${SOURCES_FN}() has no derivation to be pure about.`,
      `${SCHEMA.file.rel} declares ${verdict.declared} function(s): ${verdict.names.join(', ')}.`,
      'a single monolithic function cannot be exercised against two option sets, which is the entire claim this plugin makes about being liftable to the next contractor.',
    ),
  );
  assert.equal(
    verdict.impure.length,
    0,
    msg(
      `${SOURCES_FN}() is the only function permitted to call the installation. Everything downstream takes what it needs as a parameter. A derivation that reaches for the options table from inside itself can only ever be observed against the one option set this box happens to hold, so nobody could prove it moves when the option moves.`,
      `scanned ${verdict.scanned} function body(ies) in ${SCHEMA.file.rel}, out of ${verdict.declared} declared, against ${OUTSIDE_WORLD_CALLS.length} installation call(s), and found ${verdict.impure.length} outside the one permitted reader.`,
      `${verdict.impure.length} impure call(s): ${cap(verdict.impure, 10)}. Move the read into ${SOURCES_FN}() and pass the value down as a parameter.`,
    ),
  );

  const sources = functionBody(SCHEMA.file.text, SOURCES_FN);
  assert.notEqual(sources, null, msg(`${SOURCES_FN}() has a body this rod can brace match.`, `${SCHEMA.file.rel} declares ${verdict.declared} function(s) and ${SOURCES_FN}() ${sources === null ? 'is not among the ones this rod could match' : 'was matched'}.`, 'with no readable body the purity claim above is unmeasured in the one direction that matters.'));
  const reads = OUTSIDE_WORLD_CALLS.filter((call) => new RegExp(`(?<![A-Za-z0-9_])${esc(call)}\\s*\\(`).test(sources.blanked));
  assert.ok(
    reads.includes('home_url') || reads.includes('site_url') || reads.includes('get_site_url'),
    msg(
      'the graph derives its identity from home_url(), never from a typed domain. This site is served today from a box, tomorrow from a host, and the client does not yet own the name it will finally answer to.',
      `${SOURCES_FN}() in ${SCHEMA.file.rel} calls ${reads.length} of the ${OUTSIDE_WORLD_CALLS.length} installation reader(s) this rod knows about (${reads.length === 0 ? 'none at all' : reads.join(', ')}).`,
      'a graph whose @id and url are typed is a graph that names the wrong site the day this one moves, and every answer engine that ingested it keeps the old address.',
    ),
  );
});

test('schema graph: not one client string the provisioner seeds, and not one trade name the plugin declares, is typed into the schema source', () => {
  assert.ok(SCHEMA.ok, msg('there is a schema source to scan for typed client strings.', SCHEMA.reason, 'a derivation scan of a file that does not exist proves nothing about derivation.'));
  assert.ok(SEEDED.ok, msg('the client strings this contract forbids are derivable from the provisioner rather than typed into this rod.', SEEDED.reason, 'a scan over an empty forbidden list cannot fail, and a list typed here would stop covering the value the client changes tomorrow.'));
  assert.ok(TRADES.ok, msg('the trade names are derivable from the plugin\'s own declaration.', TRADES.reason, 'the same vacuity, for the half of the forbidden set a services graph is most likely to type.'));

  const needles = [
    ...SEEDED.values.map((v) => ({ what: v.what, value: v.value, word: v.word })),
    ...TRADES.slugs.map((s) => ({ what: `the trade slug ${JSON.stringify(s)}`, value: s, word: true })),
    ...TRADES.names.map((n) => ({ what: `the trade name ${JSON.stringify(n)}`, value: n, word: true })),
  ];
  const verdict = typedLiterals(SCHEMA.file.noComments, SCHEMA.file.rel, needles);
  assert.ok(
    verdict.ok,
    msg(
      'every schema value DERIVES from home_url(), the options table, the project post type or the trade taxonomy. Nothing about this client is typed into the code that describes them, so the same file serves the next contractor without an edit and is correct on this box today and at whatever address this site is finally served from.',
      `${verdict.message} (${SEEDED.reason}; ${TRADES.reason}).`,
      `${verdict.hits.length} client or trade literal(s) typed into ${SCHEMA.file.rel}: ${cap(verdict.hits, 10)}.`,
    ),
  );
});

test('schema graph: the Service nodes are GENERATED from the trade taxonomy - the sources function queries the taxonomy by the name the plugin registers it under, and the schema source carries no trade name and no literal equal to the number of terms declared', () => {
  assert.ok(SCHEMA.ok, msg('there is a schema source to measure the service derivation over.', SCHEMA.reason, 'a taxonomy derivation cannot be measured against a file that does not exist.'));
  assert.ok(TRADES.ok, msg('the taxonomy name and the term count are derivable from the plugin declaration rather than typed here.', TRADES.reason, 'a rod that typed the count would need editing on the day a seventh trade is added, which is precisely the change this contract exists to make free.'));

  const sources = functionBody(SCHEMA.file.text, SOURCES_FN);
  assert.notEqual(sources, null, msg(`${SOURCES_FN}() has a readable body.`, `${SCHEMA.file.rel} declares ${declaredFunctions(SCHEMA.file.text).length} function(s).`, 'the term query lives in the one reader of the installation, so with no body there is nothing to look in.'));

  const queriesTaxonomy = new RegExp(`(?<![A-Za-z0-9_])get_terms\\s*\\(`).test(sources.blanked)
    && new RegExp(`['"]${esc(TRADES.taxonomy)}['"]`).test(sources.raw);
  assert.ok(
    queriesTaxonomy,
    msg(
      'the service list is read off the taxonomy at run time, so a SEVENTH TRADE NEEDS NO CODE CHANGE. The count and the names both come from the terms; neither is typed.',
      `${SOURCES_FN}() in ${SCHEMA.file.rel} is ${sources.raw.length} byte(s) long, ${new RegExp('(?<![A-Za-z0-9_])get_terms\\s*\\(').test(sources.blanked) ? 'calls get_terms()' : 'calls no get_terms()'} and ${new RegExp(`['"]${esc(TRADES.taxonomy)}['"]`).test(sources.raw) ? 'names the registered taxonomy' : 'names no taxonomy this rod could match against the one the plugin registers'}. The plugin declares ${TRADES.slugs.length} term(s) under that taxonomy.`,
      'a service list assembled from anything but the terms is a list that goes stale the day the client sells a trade this file never heard of, and nobody would see it go stale.',
    ),
  );

  // NO LITERAL COUNT. The number of terms must appear nowhere in the schema
  // source as a bare integer: a graph that checks for, slices to, or pads out
  // to that number has typed the count even though it typed no name.
  const count = TRADES.slugs.length;
  const countRe = new RegExp(`(?<![\\w.])${count}(?![\\w.])`);
  const codeLines = SCHEMA.file.code.split('\n');
  const countHits = [];
  codeLines.forEach((line, i) => { if (countRe.test(line)) countHits.push(`${SCHEMA.file.rel}:${i + 1}`); });
  assert.equal(
    countHits.length,
    0,
    msg(
      `the number of trades is DERIVED at run time, never typed. count(services) must equal count(terms) with both sides derived, so adding a trade needs no edit here and removing one needs no edit either.`,
      `scanned ${codeLines.length} line(s) of ${SCHEMA.file.rel} with strings and comments blanked, against the term count ${count} which this rod read off ${TRADES.reason.split(' declares ')[0]}, and found ${countHits.length} bare occurrence(s) of it.`,
      `${countHits.length} literal count(s) typed into the schema source: ${cap(countHits, 10)}. A literal there is a code change waiting to happen on the day the client adds a trade.`,
    ),
  );
});

test('schema graph: the frame set is queried PUBLISH ONLY and no name the provisioner withholds is typed anywhere in the plugin, because theme law 6 is not relaxed by the POC posture and a schema ImageObject is a surface like any other', () => {
  assert.ok(SCHEMA.ok, msg('there is a schema source to measure the frame query over.', SCHEMA.reason, 'law 6 cannot be measured against a file that does not exist.'));
  assert.ok(WITHHELD.ok, msg('the withheld set is derived from the provisioner\'s own post_status=draft rows rather than typed here, so a third frame withheld next month is covered without anybody editing a test.', WITHHELD.reason, 'a carve-out that swallows its own denominator the moment its source stops parsing is a gate that fails open, and the direction that fails costs a real person their photograph on the open internet.'));
  assert.ok(POST_TYPE.ok, msg('the project post type name is derivable from its own registration.', POST_TYPE.reason, 'a frame query this rod cannot locate is a frame query it cannot judge.'));

  const sources = functionBody(SCHEMA.file.text, SOURCES_FN);
  assert.notEqual(sources, null, msg(`${SOURCES_FN}() has a readable body.`, `${SCHEMA.file.rel} declares ${declaredFunctions(SCHEMA.file.text).length} function(s).`, 'the frame query lives in the one reader of the installation.'));

  const namesPostType = new RegExp(`['"]${esc(POST_TYPE.name)}['"]`).test(sources.raw);
  assert.ok(namesPostType, msg(`the frame set is read off the ${JSON.stringify(POST_TYPE.name)} post type the plugin registers.`, `${SOURCES_FN}() in ${SCHEMA.file.rel} ${namesPostType ? 'names' : 'does not name'} that post type across ${sources.raw.length} byte(s) of body.`, 'an ImageObject list assembled from anywhere but the record is a list nobody can trace to a job, and it is the list most likely to carry a frame the client withheld.'));

  // The status the query asks for is stated EXPLICITLY. Core defaults a post
  // query to published, and that default is exactly the kind of silent
  // correctness law 6 must not rest on: a later author adding a status
  // argument would take the whole carve-out out with one word nobody reads.
  const asksPublished = /['"]publish['"]/.test(sources.raw);
  const asksWider = /['"](?:draft|any|pending|private|future|inherit)['"]/.test(sources.raw);
  assert.ok(
    asksPublished && !asksWider,
    msg(
      'the frame query names the published status OUT LOUD and names no wider one. Two frames on this record are held at draft because the people in them have not approved their likeness, and a schema ImageObject reaches an answer engine without anybody visiting the page at all.',
      `${SOURCES_FN}() in ${SCHEMA.file.rel} ${asksPublished ? 'names the published post status' : 'names no published post status'} and ${asksWider ? 'ALSO names a wider status (draft, any, pending, private, future or inherit)' : 'names no wider status'}, measured over ${sources.raw.length} byte(s) of body. The provisioner holds ${WITHHELD.drafts.length} frame(s) at draft and publishes ${WITHHELD.published.length}.`,
      'relying on a platform default for a consent carve-out is relying on a word nobody has to write, and the day somebody widens the query the withheld frames appear in the graph with no test going red.',
    ),
  );

  const needles = WITHHELD.tokens.map((t) => ({ what: `the withheld frame token ${JSON.stringify(t)}`, value: t, word: true }));
  const offenders = [];
  let scannedLines = 0;
  for (const file of PLUGIN_FILES) {
    const verdict = typedLiterals(file.noComments, file.rel, needles);
    scannedLines += verdict.lines;
    if (verdict.ok !== true) offenders.push(...verdict.hits);
  }
  assert.equal(
    offenders.length,
    0,
    msg(
      'THE WITHHELD FRAMES APPEAR ON NO SURFACE, schema ImageObject included. A frame named in the plugin is a frame one edit away from being emitted, and consent is not a thing a POC posture relaxes.',
      `scanned ${scannedLines} line(s) across ${PLUGIN_FILES.length} plugin php file(s) against ${needles.length} forbidden token(s) derived from ${WITHHELD.drafts.length} post_status=draft row(s) - ${WITHHELD.reason} - and found ${offenders.length}.`,
      `${offenders.length} withheld frame name(s) typed into the plugin: ${cap(offenders, 10)}.`,
    ),
  );
});

test('schema graph: every optional field is declared in ONE option-backed table, every option that table names is seeded by the provisioner, and the ship-if-and-only-if-non-empty rule the table declares is exercised in memory over an option set that holds each value and one that has been emptied', () => {
  assert.ok(SCHEMA.ok, msg('there is a schema source carrying the optional field table.', SCHEMA.reason, 'the placeholder rule cannot be read off a file that does not exist.'));
  assert.ok(SEEDED_OPTIONS.ok, msg('the provisioner\'s option rows are readable, because they are what says a placeholder lives in an option the client can change rather than in code.', SEEDED_OPTIONS.reason, 'with no readable option set the placeholder rule has no other side to be checked against.'));

  const table = optionalFieldTable(SCHEMA.file);
  assert.ok(
    table.ok,
    msg(
      `${TABLE_FN}() declares every optional field in one readable table mapping the JSON-LD field name to the option that backs it, so a reader sees the whole placeholder rule in one place rather than as a scattering of conditions.`,
      table.reason,
      `Anta ruled the data may be PLACEHOLDER for this POC, and a placeholder belongs in an OPTION the client can change, never typed into code. A field with no declared option is a field with no source.`,
    ),
  );

  const declared = new Map(table.table);
  const missingFields = REQUIRED_OPTIONAL_FIELDS.filter((f) => !declared.has(f));
  assert.equal(
    missingFields.length,
    0,
    msg(
      `the three values this build does NOT hold - the locality, the region and the licence classification - are each backed by an option. They are the fields we intend to ship carrying provisional values, as opposed to the fields we have no source for at all, which are forbidden outright above.`,
      `${TABLE_FN}() in ${SCHEMA.file.rel} declares ${declared.size} optional field(s) and ${REQUIRED_OPTIONAL_FIELDS.length - missingFields.length} of the ${REQUIRED_OPTIONAL_FIELDS.length} required ones (${table.reason}).`,
      `${missingFields.length} required optional field(s) not backed by any option: ${missingFields.join(', ')}.`,
    ),
  );

  const unseeded = table.table.filter(([, option]) => !SEEDED_OPTIONS.options.has(option)).map(([field, option]) => `${field} is backed by ${option}, which the provisioner does not seed`);
  assert.equal(
    unseeded.length,
    0,
    msg(
      'every option the table names is really seeded by the provisioner, so the placeholder the client is meant to be able to change exists somewhere they can change it and is not a value that only ever reads as empty.',
      `checked ${table.table.length} declared option binding(s) against the ${SEEDED_OPTIONS.options.size} option(s) ${COMPOSE_LABEL} seeds, and ${table.table.length - unseeded.length} of ${table.table.length} are seeded.`,
      `${unseeded.length} unseeded binding(s): ${cap(unseeded, 10)}. A field bound to an option nobody seeds never ships, silently, and the graph is quietly poorer than the code reads.`,
    ),
  );

  // BOTH DIRECTIONS, exercised in memory against the table the implementation
  // itself declares, exactly as the seo rod applies the implementation's own
  // title format to two invented option sets. This proves the RULE the table
  // states; that the served graph really obeys it is settled by the live rod.
  const held = Object.fromEntries(table.table.map(([field, option]) => [option, `a provisional value for ${field}`]));
  const emptied = Object.fromEntries(table.table.map(([, option]) => [option, '']));

  const withValues = shipsFields(table.table, held);
  assert.equal(
    withValues.absent.length,
    0,
    msg(
      'OPTION SET, FIELD APPEARS. A placeholder that the client has filled in reaches the graph.',
      `applied the rule declared by ${TABLE_FN}() to an option set holding all ${table.table.length} value(s): ${Object.keys(withValues.shipped).length} field(s) ship and ${withValues.absent.length} are withheld.`,
      `${withValues.absent.length} field(s) failed to ship from a filled option: ${cap(withValues.absent, 10)}.`,
    ),
  );

  const withoutValues = shipsFields(table.table, emptied);
  assert.equal(
    Object.keys(withoutValues.shipped).length,
    0,
    msg(
      'OPTION EMPTIED, FIELD ABSENT - not emitted blank and not defaulted. An empty addressLocality in JSON-LD is worse than no address at all: it is a machine readable statement that this business is located nowhere, and the field we have no source for is the field a machine will repeat.',
      `applied the same rule to an option set in which all ${table.table.length} option(s) hold the empty string: ${Object.keys(withoutValues.shipped).length} field(s) still ship and ${withoutValues.absent.length} are correctly absent.`,
      `${Object.keys(withoutValues.shipped).length} field(s) ship from an emptied option: ${cap(Object.keys(withoutValues.shipped), 10)}.`,
    ),
  );

  // A whitespace-only option is an empty option. This is the case a naive
  // check for the empty string alone passes straight through, and it produces
  // exactly the blank field the contract above forbids.
  const blank = shipsFields(table.table, Object.fromEntries(table.table.map(([, option]) => [option, '   '])));
  assert.equal(
    Object.keys(blank.shipped).length,
    0,
    msg(
      'an option holding nothing but whitespace is an EMPTY option.',
      `applied the rule to an option set in which all ${table.table.length} option(s) hold whitespace only: ${Object.keys(blank.shipped).length} field(s) ship.`,
      `${Object.keys(blank.shipped).length} field(s) ship from a whitespace-only option: ${cap(Object.keys(blank.shipped), 10)}. A field carrying a space is a field carrying nothing, dressed as a field carrying something.`,
    ),
  );

  // Each optional field name must appear NOWHERE in the schema source outside
  // this table. A field emitted from a second place is a field the table does
  // not govern, and the whole rule above would then describe half the graph.
  const outside = [];
  const body = functionBody(SCHEMA.file.text, TABLE_FN);
  const lines = SCHEMA.file.noComments.split('\n');
  const tableFrom = body === null ? -1 : SCHEMA.file.noComments.slice(0, body.start).split('\n').length;
  const tableTo = body === null ? -1 : SCHEMA.file.noComments.slice(0, body.end).split('\n').length;
  for (const [field] of table.table) {
    const re = new RegExp(`['"]${esc(field)}['"]`);
    lines.forEach((line, i) => {
      const at = i + 1;
      if (at >= tableFrom && at <= tableTo) return;
      if (re.test(line)) outside.push(`${SCHEMA.file.rel}:${at} names the optional field ${JSON.stringify(field)} outside ${TABLE_FN}()`);
    });
  }
  assert.equal(
    outside.length,
    0,
    msg(
      `every optional field name appears in ${TABLE_FN}() and nowhere else in the schema source, so the table really is the one rule and not one of several.`,
      `scanned ${lines.length} line(s) of ${SCHEMA.file.rel}, exempting line(s) ${tableFrom} to ${tableTo} which are the table itself, against ${table.table.length} declared field name(s), and found ${outside.length}.`,
      `${outside.length} optional field name(s) written outside the table: ${cap(outside, 10)}. A field emitted from a second place is a field the ship-if-non-empty rule does not govern.`,
    ),
  );
});

test('control rod: the literal scanner and the placeholder rule each prove BOTH directions over fixtures, so a green above is a measurement rather than an instrument that cannot fail', () => {
  // --- the literal scanner ------------------------------------------------
  assert.ok(SEEDED.ok, msg('this control rod builds its fixtures out of the REAL provisioner\'s own seeded strings, so the scanner is proved against the same needles it meets in production.', SEEDED.reason, 'a control rod over an invented needle proves the fixture, not the instrument.'));
  const needle = SEEDED.values.find((v) => v.word === true);
  assert.notEqual(needle, undefined, msg('at least one seeded client string is a word-bounded needle.', `${SEEDED.values.length} seeded string(s) were derived, ${SEEDED.values.filter((v) => v.word === true).length} of them word-bounded.`, 'with no word-bounded needle the half of the scanner that must not fire on a substring is unexercised.'));

  const caught = typedLiterals(`$node['areaServed'] = '${needle.value}';`, 'fixture.php', [needle]);
  assert.equal(caught.ok, false, msg('a source line typing a seeded client string is CAUGHT.', `the scanner answered ok=${caught.ok}: ${caught.message}`, 'a scanner that cannot catch a typed client string is a scanner whose green says nothing about derivation.'));
  assert.match(caught.message, /fixture\.php:1/, 'the failure must name the file and the line it caught, because an unlocatable hit is not actionable');

  const clean = typedLiterals("$node['areaServed'] = $sources['counties'];", 'fixture.php', [needle]);
  assert.equal(clean.ok, true, msg('a source line DERIVING the same value from the sources array passes, with its denominator stated.', `the scanner answered ok=${clean.ok}: ${clean.message}`, 'a scanner that refuses every line would force the plugin to emit nothing at all to go green.'));
  assert.match(clean.message, /forbidden literal\(s\)/, 'the pass must state how many needles it was measured against, or the forbidden list could shrink to nothing unseen');

  for (const [label, needles] of [['no needle list at all', null], ['an empty needle list', []]]) {
    const refused = typedLiterals('anything at all', 'fixture.php', needles);
    assert.equal(refused.ok, false, msg(`with ${label} the scanner REFUSES rather than reporting a clean file.`, `it answered ok=${refused.ok}: ${refused.message}`, 'a scan over an empty forbidden list cannot fail, and it prints the same colour as a scan that measured something.'));
  }

  // --- the placeholder rule ------------------------------------------------
  const fixtureTable = [['aPlaceholderField', 'an_option_name'], ['aSecondField', 'a_second_option_name']];
  const bothHeld = shipsFields(fixtureTable, { an_option_name: 'a value', a_second_option_name: 'another value' });
  assert.equal(Object.keys(bothHeld.shipped).length, fixtureTable.length, msg('with every backing option filled, every field ships.', `${Object.keys(bothHeld.shipped).length} of ${fixtureTable.length} field(s) shipped.`, 'a rule that ships nothing from a filled option is a rule that empties the graph.'));

  const oneEmptied = shipsFields(fixtureTable, { an_option_name: '', a_second_option_name: 'another value' });
  assert.deepEqual(Object.keys(oneEmptied.shipped), ['aSecondField'], msg('emptying ONE option removes ONE field and leaves the other alone, which is the direction a lump check would not distinguish.', `${Object.keys(oneEmptied.shipped).length} of ${fixtureTable.length} field(s) shipped: ${JSON.stringify(Object.keys(oneEmptied.shipped))}.`, 'a rule that drops every field when any option empties is as wrong as one that drops none.'));

  const missingAltogether = shipsFields(fixtureTable, {});
  assert.equal(Object.keys(missingAltogether.shipped).length, 0, msg('an option that does not exist at all is an empty option, not a missing key the rule falls through on.', `${Object.keys(missingAltogether.shipped).length} of ${fixtureTable.length} field(s) shipped from an option set carrying no key at all.`, 'a fall-through on a missing key emits the literal name of the key, or the word for nothing, into a machine readable claim.'));
});

test('schema graph rod hygiene: this rod types no client string, no service county, no trade name and no withheld frame name of its own', () => {
  const self = readTextOrNull(SELF_PATH) || '';
  assert.ok(self.length > 0, msg('this rod can read its own source.', `${SELF_LABEL} read as ${self.length} byte(s).`, 'a self-scan that cannot read itself scans nothing.'));

  assert.ok(SEEDED.ok, msg('the client strings this self-scan forbids are derivable from the provisioner.', SEEDED.reason, 'a self-scan over an empty forbidden list cannot fail.'));
  assert.ok(WITHHELD.ok, msg('the withheld frame names are derivable too.', WITHHELD.reason, 'the same vacuity, for the half of the forbidden set that matters most.'));
  assert.ok(TRADES.ok, msg('the trade names are derivable from the plugin declaration.', TRADES.reason, 'a rod carrying the trade names would keep printing green on the day a seventh trade is added.'));

  const needles = [
    ...SEEDED.values.map((v) => ({ what: v.what, value: v.value, word: v.word })),
    ...TRADES.slugs.map((s) => ({ what: `the trade slug ${JSON.stringify(s)}`, value: s, word: true })),
    ...TRADES.names.map((n) => ({ what: `the trade name ${JSON.stringify(n)}`, value: n, word: true })),
    ...WITHHELD.tokens.map((t) => ({ what: `the withheld frame token ${JSON.stringify(t)}`, value: t, word: true })),
  ];
  const verdict = typedLiterals(self, SELF_LABEL, needles);
  assert.ok(
    verdict.ok,
    msg(
      'the derivation law binds the ROD as hard as it binds the plugin. A rod carrying the client\'s counties, their licence number or the two withheld frame names would keep printing green on the day a county changes, and would stop covering the third frame somebody withholds next month.',
      `${verdict.message} (${SEEDED.reason}; ${TRADES.reason}; ${WITHHELD.reason}).`,
      `${verdict.hits.length} client, trade or withheld string(s) typed into this rod: ${cap(verdict.hits, 10)}.`,
    ),
  );
});
