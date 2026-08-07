// LIVE rod (RED) for RUNG 5: THE REMAINING ROUTES, THE DUPLICATION, AND THE
// CLIENT-COPY LEDES. Measured over real HTTP against a RUNNING stack, and over
// the theme's own source bytes on disk. Nothing here reads a template and
// calls that a measurement of what a visitor is served, and nothing here reads
// a served page and calls that a measurement of what an implementer must go
// and edit: the two are asserted separately and both are reported.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker and no network. This file is deliberately
// outside that glob and runs under "npm run test:live". Base url comes from
// GROVES_BASE_URL, defaulting to http://localhost:8080.
// node:test, node:assert, node:fs, node:http, node:path and node:url only.
// No dependencies. NO BROWSER: every contract below is a contract about bytes,
// and four of the seven instrument failures this burn has already paid for
// were fixtures rendered in a browser that did not need one.
//
// THIS ROD NEVER SKIPS. If the stack is unreachable every assertion here FAILS
// LOUDLY. A skip records no measurement and prints next to a pass. An
// assertion at the bottom reads this file's own source and proves no skip
// construct was smuggled in.
//
// ---------------------------------------------------------------------------
// WHAT THIS RUNG IS, AND WHY IT IS THE ONLY CROSS-CUTTING ONE
// ---------------------------------------------------------------------------
//
// The four rungs under this one landed the system, the cover, the six trade
// sheets and the project record. Each was fenced inside its own surface, and
// three things fall between those fences and could not be settled from inside
// any of them:
//
//   THE ROUTES NOBODY DREW. theme.json offers the editor a custom template it
//   has no file for. An offer with nothing behind it is worse than no offer:
//   the client picks "Page, wide measure" from a dropdown, WordPress silently
//   serves the default page template, and the page he chose a width for is
//   drawn at the width he did not.
//
//   THE DUPLICATION. Six trade names are typed out, in full, in FOUR separate
//   source files. Two contact patterns ship for one job, the retired one is
//   referenced by thirteen templates and the designed one by none. Law 4 of
//   this repo says single-source anything appearing twice and prefer a pattern
//   over a template part. A name typed four times is a name that will be
//   corrected three times and wrong once.
//
//   THE CLIENT-COPY PROBLEM. Eight served routes carry the literal sentence
//   "DRAFT COPY, needs the client's sign off:" in large type at the top of the
//   page. That was the honest thing to ship while the pages were scaffolding
//   and it is the wrong thing to put in front of the client at a demo, because
//   a demo that reads as unfinished is read as unfinished work. The operator's
//   own instruction is the resolution: the page READS finished, and the fact
//   that this factory wrote the sentence rather than the client survives as an
//   HTML COMMENT, invisible on screen and greppable in the source. Nothing
//   this factory wrote may ever be mistaken for the client's own words.
//
// ---------------------------------------------------------------------------
// THE ROD THIS FILE INVALIDATES, NAMED HERE SO NOBODY IS FENCED OUT OF IT
// ---------------------------------------------------------------------------
//
// Two INHERITED live rods assert the exact opposite of the served-label
// contract below, and they are correct about the tree they were written for:
//
//   tests-live/service-pages.test.mjs
//     "service pages: every one of the six carries the client draft copy
//      marker as visible text on the lede nobody sourced..."
//   tests-live/pages-and-blocks.test.mjs
//     "pages and blocks: the two pages whose lede nobody sourced carry the
//      client draft copy marker as visible text..."
//
// Both demand the label be VISIBLE. This rung moves the same honesty from
// visible text to a source comment, so both MUST BE RE-CUT IN THE SAME COMMIT
// that satisfies this file: their contract becomes the marker in the template
// source plus a lede that reads finished. Deleting them is not re-cutting
// them, and leaving them is shipping a suite that cannot go green in either
// direction. Their CONTROL rods are fixture-driven and survive untouched.
//
// ---------------------------------------------------------------------------
// EIGHT INSTRUMENT FAILURES, SEVEN OF THEM ALREADY PAID FOR ON THIS BURN
// ---------------------------------------------------------------------------
//
// The eighth was found while writing this file and it would have shipped a
// green that measured nothing at all:
//
//   WORDPRESS TEXTURISES THE APOSTROPHE. The label typed in the template as
//   "DRAFT COPY, needs the client's sign off:" is SERVED as
//   "DRAFT COPY, needs the client&#8217;s sign off:". A scan of served bytes
//   for the literal typed string finds ZERO OCCURRENCES ON A TREE THAT SERVES
//   IT ON EIGHT ROUTES, and prints green. Every served-byte scan below runs on
//   a normalised body in which the four entity spellings and the two Unicode
//   characters for a right single quote all collapse to an apostrophe, and the
//   control rod drives the exact bytes this stack really sends.
//
// Of the seven paid for earlier, three bear directly on this file:
//
//   PROSE INSIDE AN HTML COMMENT IS NOT MARKUP. Four source files name all six
//   trades; two more mention several of them in explanatory prose inside
//   comments. A scan that cannot tell those apart reports six enumerations
//   where there are four and sends an implementer to delete a comment. So the
//   source scanner FOLDS PHP FIRST, then blanks comments to spaces so that
//   line numbers survive, and it KEEPS Gutenberg block delimiters, which are
//   comment-shaped but are the markup itself.
//
//   A DENOMINATOR THAT COLLAPSES IS NOT A PASS. Every count below reports the
//   set it really examined, read from compose.yaml, theme.json, the plugin and
//   the filesystem at run time. Not one threshold in this file is a number
//   chosen to make a reading come out; the three that are thresholds rather
//   than denominators are declared together at the top and each says what it
//   is for.
//
//   A SCAN OVER AN EMPTY FORBIDDEN LIST CANNOT FAIL. The withheld set is
//   derived from the provisioner's own post_status=draft rows and the law 6
//   contract FAILS CLOSED if it cannot be derived. The two names are never
//   typed here.
//
// ---------------------------------------------------------------------------
// WHAT THIS ROD DOES NOT SETTLE. It does not read the ledes it forces somebody
// to write. A sentence can carry the marker, read finished, and still be a
// plausible invention about a regulated trade. The marker exists so that the
// client can be handed a grep and told exactly which sentences are ours.
// ===========================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { join, relative, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const THEME_DIR = join(REPO_ROOT, 'themes', 'groves');
const THEME_TEMPLATES = join(THEME_DIR, 'templates');
const THEME_PATTERNS = join(THEME_DIR, 'patterns');
const THEME_JSON = join(THEME_DIR, 'theme.json');
const PLUGIN_DIR = join(REPO_ROOT, 'plugins', 'groves-details');
const PLUGIN_MAIN = join(PLUGIN_DIR, 'groves-details.php');
const PLUGIN_FIELDS = join(PLUGIN_DIR, 'project-fields.php');
const COMPOSE_PATH = join(REPO_ROOT, 'compose.yaml');

// The retired label, as it is TYPED in a template. Never matched raw against
// served bytes: see the texturising note above.
const RETIRED_LABEL = "DRAFT COPY, needs the client's sign off";

// The operator's own marker, verbatim. An HTML comment on purpose: invisible
// to the client reading the demo, greppable by anybody asking which sentences
// on this site the client has not signed off.
const POC_MARKER = '<!-- POC PLACEHOLDER: client copy owed -->';

// The retired contact band and the designed one that stands in for it. Both
// slugs are read off the pattern files' own headers where they still exist;
// these constants are what the SLUG SCAN looks for, which is the thing under
// contract rather than a denominator.
const RETIRED_PATTERN_FILE = 'cta-contact.php';
const RETIRED_PATTERN_SLUG = 'groves/cta-contact';
const RETIRED_BAND_CLASS = 'cta-band';
const CLOSING_PATTERN_FILE = 'contact-close.php';
const CLOSING_PATTERN_SLUG = 'groves/contact-close';
const CLOSING_BAND_CLASS = 'contact-close';

// A path no record on this site can ever answer. Its response is the control
// every scan below is made against: on a WordPress with no rewrite rules every
// url returns the homepage, and a scan of twenty-seven copies of one page is a
// scan of one page. This is a control, not a denominator.
const MUST_NOT_EXIST_PATH = '/zzz-this-route-cannot-exist-4471/';

// THE THREE THRESHOLDS IN THIS FILE, declared together so none of them can be
// softened quietly somewhere in the middle.
const SINGLE_SOURCE_FILES = 1;   // a set of names belongs in exactly one file
const MARKER_LINE_WINDOW = 3;    // a marker further than this from the lede it
                                 // labels is a marker sitting somewhere in the
                                 // file rather than with its own sentence
const MAX_REDIRECTS = 3;         // a canonical trailing-slash 301 is routing

const cap = (list, n) => `${list.slice(0, n).join('; ')}${list.length > n ? `; and ${list.length - n} more` : ''}`;

// A diagnostic carrying "undefined" or "NaN" is a receipt proving the quantity
// beside it was not a number, so the verdict next to it means nothing in
// either direction. It is refused rather than printed.
const POISONED_MESSAGE = /undefined|NaN/;

function sealed(name, judge) {
  return (...args) => {
    const verdict = judge(...args);
    if (verdict === null || typeof verdict !== 'object' || typeof verdict.ok !== 'boolean' || typeof verdict.message !== 'string') {
      throw new Error(`${name} returned something that is not a verdict, so there is no ok and no diagnostic to report: ${JSON.stringify(verdict)}`);
    }
    const hit = POISONED_MESSAGE.exec(verdict.message);
    if (hit !== null) {
      throw new Error(`diagnostic hygiene FAILED in ${name}: its message carries the text "${hit[0]}", which means a quantity this judgement compared against was not a number. The verdict it reported (ok=${verdict.ok}) is worthless in both directions and is refused rather than printed. The message was: ${verdict.message}`);
    }
    return verdict;
  };
}

// ===========================================================================
// THE ARTIFACT, READ AT RUN TIME. Every denominator below comes from one of
// these five readers. Not one of them falls back to a value written into this
// file, and every one of them reports what it read rather than what it hoped
// to read.
// ===========================================================================

function readTextFile(path) {
  try {
    return { ok: true, text: fs.readFileSync(path, 'utf8'), label: path };
  } catch (err) {
    return { ok: false, text: '', label: `${path} (${err.code || err.message})` };
  }
}

// The six trade names, in the client's own spelling, derived by joining the
// provisioner's trade loop to the page rows it creates. Neither half is this
// rod's to choose: the loop says which of the twelve pages are trades, the
// page rows say what each one is called.
function tradeNamesFrom(composeText, sourceLabel) {
  if (typeof composeText !== 'string' || composeText.length === 0) {
    return { ok: false, reason: `${sourceLabel} could not be read, or held 0 byte(s)`, slugs: [], names: [] };
  }
  const loop = /for\s+s\s+in\s+((?:[a-z0-9-]+\s+)*[a-z0-9-]+)\s*;\s*do/.exec(composeText);
  if (loop === null) {
    return { ok: false, reason: `${sourceLabel} (${composeText.length} bytes) carries no trade loop this rod can read`, slugs: [], names: [] };
  }
  const slugs = loop[1].split(/\s+/).filter((s) => s !== '');
  const titles = new Map();
  const re = /wp post create --post_type=page --post_title='([^']*)' --post_name=([a-z0-9-]+) --post_status=publish/g;
  let m = re.exec(composeText);
  while (m !== null) {
    titles.set(m[2], m[1]);
    m = re.exec(composeText);
  }
  if (titles.size === 0) {
    return { ok: false, reason: `${sourceLabel} parsed into ${slugs.length} trade slug(s) but 0 page row(s), so no trade has a name`, slugs, names: [] };
  }
  const missing = slugs.filter((s) => !titles.has(s));
  if (missing.length > 0) {
    return { ok: false, reason: `${sourceLabel} declares the trade loop ${slugs.join(', ')} and creates ${titles.size} page(s), but ${missing.length} trade(s) have no page row and therefore no name: ${missing.join(', ')}`, slugs, names: [] };
  }
  const names = slugs.map((s) => titles.get(s));
  return { ok: true, reason: `${sourceLabel} declares ${slugs.length} trade(s) (${slugs.join(', ')}) among ${titles.size} seeded page(s), named ${names.join(', ')}`, slugs, names };
}

// The project rows. Status, seeded image, slug and trade, all four of them the
// provisioner's own columns.
function projectsFrom(composeText, sourceLabel) {
  if (typeof composeText !== 'string' || composeText.length === 0) {
    return { ok: false, reason: `${sourceLabel} could not be read, or held 0 byte(s)`, rows: [] };
  }
  const rows = [];
  const re = /groves_project\s+post_status=(publish|draft)\s+(\S+)\s+(\S+)\s+'([^']*)'\s+(\S+)\s/g;
  let m = re.exec(composeText);
  while (m !== null) {
    rows.push({ status: m[1], image: m[2], slug: m[3], title: m[4], trade: m[5] });
    m = re.exec(composeText);
  }
  if (rows.length === 0) {
    return { ok: false, reason: `${sourceLabel} (${composeText.length} bytes) parsed into 0 project row(s)`, rows: [] };
  }
  return { ok: true, reason: `${sourceLabel} parsed into ${rows.length} project row(s), ${rows.filter((r) => r.status === 'publish').length} published and ${rows.filter((r) => r.status === 'draft').length} draft`, rows };
}

// The withheld frames, derived from the provisioner's own draft rows. This is
// the shape tests-live/service-pages.test.mjs already carries and it is
// followed rather than reinvented: the two names are never typed, and a
// derivation that refuses takes the whole law 6 contract red with it.
function withheldFrom(projects, sourceLabel) {
  if (projects === null || typeof projects !== 'object' || projects.ok !== true) {
    const why = (projects !== null && typeof projects === 'object' && typeof projects.reason === 'string') ? projects.reason : 'the project derivation returned nothing this rod could read';
    return { ok: false, reason: why, drafts: [], tokens: [] };
  }
  const drafts = projects.rows.filter((r) => r.status === 'draft');
  if (drafts.length === 0) {
    return { ok: false, reason: `${sourceLabel} parsed into ${projects.rows.length} project row(s) of which 0 declare post_status=draft`, drafts: [], tokens: [] };
  }
  // Every string a served page could carry a withheld frame by: the post slug,
  // the seeded filename, and the filename with its width suffix and extension
  // stripped, because WordPress serves resized derivatives named
  // <stem>-800x450.jpg off the same stem.
  const tokens = [];
  for (const d of drafts) {
    const stem = d.image.replace(/\.[a-z0-9]+$/i, '').replace(/-\d+w$/i, '');
    for (const t of [d.slug, d.image, stem]) if (!tokens.includes(t)) tokens.push(t);
  }
  return { ok: true, reason: `${sourceLabel} parsed into ${projects.rows.length} project row(s), ${drafts.length} of them post_status=draft, yielding ${tokens.length} forbidden token(s)`, drafts, tokens };
}

// The rewrite bases, read off the plugin that registers them. A route list
// that typed "projects" and "trade" would keep passing on the day somebody
// renamed either one and stopped scanning the routes it named.
function rewriteBaseFrom(text, sourceLabel, what) {
  if (typeof text !== 'string' || text.length === 0) {
    return { ok: false, reason: `${sourceLabel} could not be read, or held 0 byte(s)`, base: '' };
  }
  const m = /'rewrite'\s*=>\s*array\(\s*'slug'\s*=>\s*'([a-z0-9-]+)'/.exec(text);
  if (m === null) {
    return { ok: false, reason: `${sourceLabel} (${text.length} bytes) declares no rewrite slug for the ${what}`, base: '' };
  }
  return { ok: true, reason: `${sourceLabel} registers the ${what} on the rewrite base /${m[1]}/`, base: m[1] };
}

// The custom templates theme.json OFFERS an editor. This is the offer under
// contract: a name here with no file behind it is a dropdown entry that does
// nothing, and a name here that no page ever selects is furniture nobody sits
// on.
function customTemplatesFrom(themeJsonText, sourceLabel) {
  if (typeof themeJsonText !== 'string' || themeJsonText.length === 0) {
    return { ok: false, reason: `${sourceLabel} could not be read, or held 0 byte(s)`, entries: [] };
  }
  let parsed = null;
  try {
    parsed = JSON.parse(themeJsonText);
  } catch (err) {
    return { ok: false, reason: `${sourceLabel} (${themeJsonText.length} bytes) is not parseable JSON: ${err.message}`, entries: [] };
  }
  const declared = parsed && Array.isArray(parsed.customTemplates) ? parsed.customTemplates : null;
  if (declared === null) {
    return { ok: false, reason: `${sourceLabel} declares no customTemplates array at all`, entries: [] };
  }
  const entries = declared.map((e, i) => ({
    name: e && typeof e.name === 'string' ? e.name : `(entry ${i} declares no name)`,
    title: e && typeof e.title === 'string' ? e.title : `(entry ${i} declares no title)`,
  }));
  return { ok: true, reason: `${sourceLabel} declares ${entries.length} custom template(s): ${entries.map((e) => `${e.name} ("${e.title}")`).join(', ')}`, entries };
}

// ===========================================================================
// THE SOURCE SCANNER. Folds PHP first, then blanks comments to spaces so line
// numbers survive, and KEEPS Gutenberg block delimiters, which look like
// comments and are the markup.
// ===========================================================================

const SOURCE_EXTENSIONS = ['.php', '.html', '.css', '.json', '.js'];

function blank(text) {
  return text.replace(/[^\n]/g, ' ');
}

// A block delimiter opens with "wp:" or "/wp:" and is the only comment-shaped
// thing in a block template that carries meaning. Everything else between
// <!-- and --> is prose about the markup, not the markup.
const BLOCK_DELIMITER = /^<!--\s*\/?wp:/;

function stripSource(rel, text) {
  let out = text;
  const ext = extname(rel).toLowerCase();
  if (ext === '.php') {
    // PHP FIRST. A comment opening inside a PHP string must not be able to
    // swallow the markup under it, and a pattern's whole documentation header
    // lives inside the opening PHP region.
    out = out.replace(/<\?php[\s\S]*?(\?>|$)/g, blank);
  }
  if (ext === '.css' || ext === '.js') {
    out = out.replace(/\/\*[\s\S]*?\*\//g, blank);
  }
  if (ext === '.js') {
    out = out.replace(/(^|[^:])\/\/[^\n]*/g, (m0, lead) => lead + blank(m0.slice(lead.length)));
  }
  if (ext === '.php' || ext === '.html') {
    out = out.replace(/<!--[\s\S]*?-->/g, (m0) => (BLOCK_DELIMITER.test(m0) ? m0 : blank(m0)));
  }
  return out;
}

function walkSource(dir) {
  const files = [];
  const stack = [dir];
  while (stack.length > 0) {
    const here = stack.pop();
    let entries = [];
    try {
      entries = fs.readdirSync(here, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const full = join(here, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile() && SOURCE_EXTENSIONS.includes(extname(entry.name).toLowerCase())) {
        let text = '';
        try {
          text = fs.readFileSync(full, 'utf8');
        } catch {
          continue;
        }
        files.push({ rel: relative(REPO_ROOT, full), text });
      }
    }
  }
  files.sort((a, b) => (a.rel < b.rel ? -1 : 1));
  return files;
}

// ===========================================================================
// SERVED BYTES. One hop is followed up to MAX_REDIRECTS, because a canonical
// trailing-slash 301 is routing rather than a defect.
// ===========================================================================

const REQUEST_TIMEOUT_MS = 20000;

function requestOnce(target) {
  return new Promise((res, rej) => {
    const url = new URL(target, BASE_URL);
    const req = http.get({
      hostname: url.hostname,
      port: url.port || 80,
      path: `${url.pathname}${url.search}`,
      headers: { 'user-agent': 'groves-live-routes-rod' },
    }, (r) => {
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');
        res({ status: r.statusCode, location: r.headers.location || null, body, bytes: Buffer.byteLength(body) });
      });
      r.on('error', rej);
    });
    req.setTimeout(REQUEST_TIMEOUT_MS, () => { req.destroy(new Error(`no response from ${BASE_URL} within ${REQUEST_TIMEOUT_MS}ms`)); });
    req.on('error', rej);
  });
}

async function fetchOrFail(path, label) {
  const chain = [];
  let current = path;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    let res = null;
    let failure = null;
    try {
      res = await requestOnce(current);
    } catch (err) {
      failure = err;
    }
    if (failure !== null) {
      assert.fail(`the stack at ${BASE_URL} did not answer ${current} (${label}): ${failure.message}. This rod does not skip: an unmeasured route is a failed measurement, not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
    }
    chain.push(`${current} -> ${res.status}`);
    if (res.status >= 300 && res.status < 400 && res.location !== null) {
      const next = new URL(res.location, `${BASE_URL}${current}`);
      current = `${next.pathname}${next.search}`;
      continue;
    }
    return { path, label, final: current, status: res.status, body: res.body, bytes: res.bytes, chain: chain.join(', ') };
  }
  assert.fail(`the stack at ${BASE_URL} kept redirecting ${path} (${label}) past ${MAX_REDIRECTS} hop(s): ${chain.join(', ')}. A route that never settles was never measured.`);
  return null;
}

// ===========================================================================
// THE ROUTE SET, DERIVED. Front page, every seeded page, the project archive
// and each published project on it, each trade archive the provisioner really
// files work under, and the search route. Every member comes out of
// compose.yaml or the plugin; none of them is typed here.
// ===========================================================================

function routesFrom(trades, projects, archive, taxonomy, composeText, sourceLabel) {
  const problems = [];
  if (!trades.ok) problems.push(`the trade derivation refused: ${trades.reason}`);
  if (!projects.ok) problems.push(`the project derivation refused: ${projects.reason}`);
  if (!archive.ok) problems.push(`the project archive base refused: ${archive.reason}`);
  if (!taxonomy.ok) problems.push(`the trade taxonomy base refused: ${taxonomy.reason}`);
  if (typeof composeText !== 'string' || composeText.length === 0) problems.push(`${sourceLabel} could not be read, or held 0 byte(s)`);
  if (problems.length > 0) {
    return { ok: false, reason: `${problems.length} derivation(s) refused: ${problems.join('; ')}`, routes: [] };
  }

  const routes = [{ path: '/', label: 'the front page' }];

  const pageSlugs = [];
  const re = /wp post create --post_type=page --post_title='([^']*)' --post_name=([a-z0-9-]+) --post_status=publish/g;
  let m = re.exec(composeText);
  while (m !== null) {
    pageSlugs.push(m[2]);
    m = re.exec(composeText);
  }
  if (pageSlugs.length === 0) {
    return { ok: false, reason: `${sourceLabel} creates 0 published page(s), so this rod has no page route to scan`, routes: [] };
  }
  for (const slug of pageSlugs) routes.push({ path: `/${slug}/`, label: `the ${slug} page` });

  routes.push({ path: `/${archive.base}/`, label: `the project archive (/${archive.base}/)` });
  const published = projects.rows.filter((r) => r.status === 'publish');
  if (published.length === 0) {
    return { ok: false, reason: `${sourceLabel} publishes 0 project(s), so this rod has no record route to scan`, routes: [] };
  }
  for (const p of published) routes.push({ path: `/${archive.base}/${p.slug}/`, label: `the project record for ${p.slug}` });

  const filedTrades = [...new Set(projects.rows.map((r) => r.trade))];
  if (filedTrades.length === 0) {
    return { ok: false, reason: `${sourceLabel} files 0 project(s) under any trade, so this rod has no trade archive to scan`, routes: [] };
  }
  for (const t of filedTrades) routes.push({ path: `/${taxonomy.base}/${t}/`, label: `the ${t} trade archive` });

  routes.push({ path: `/?s=${trades.slugs[0]}`, label: `the search route for "${trades.slugs[0]}"` });

  const seen = new Set();
  const unique = routes.filter((r) => (seen.has(r.path) ? false : (seen.add(r.path), true)));
  return {
    ok: true,
    reason: `derived ${unique.length} distinct route(s) from ${sourceLabel} and the plugin: the front page, ${pageSlugs.length} seeded page(s), the /${archive.base}/ archive and its ${published.length} published record(s), ${filedTrades.length} trade archive(s) under /${taxonomy.base}/, and one search route`,
    routes: unique,
  };
}

// ===========================================================================
// NORMALISATION. WordPress texturises quotes on the way out, so the sentence a
// template types and the sentence a browser receives are different byte
// strings. Every served-byte comparison below runs on this.
// ===========================================================================

function normaliseServed(html) {
  if (typeof html !== 'string') return '';
  return html
    .replace(/&#0*8217;|&#[xX]0*2019;|&rsquo;|&#0*8216;|&#[xX]0*2018;|&lsquo;/g, "'")
    .replace(/[‘’ʼ]/g, "'")
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/\s+/g, ' ');
}

const normalisedLabel = () => RETIRED_LABEL.replace(/\s+/g, ' ');

// ===========================================================================
// PURE JUDGEMENTS. Every one reports the set it really examined, every one
// fails when it examined nothing, and not one selects the things it examines
// by the value it is guarding.
// ===========================================================================

// --- 1. the six trade names live in exactly one source file ----------------

function judgeSingleSourceNamesRaw(files, names, wanted) {
  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, message: `CONTRACT: the six trade names are enumerated in exactly ${wanted} source file. WORLD: this judgement was handed ${Array.isArray(files) ? files.length : 0} source file(s) to scan. FAILURE: a scan over no files finds no duplication and prints the same green as a scan that found none, and an untaken measurement is not a passed one.` };
  }
  if (!Array.isArray(names) || names.length === 0) {
    return { ok: false, message: `CONTRACT: the trade names this scan looks for are derived from the provisioner at run time. WORLD: it was handed ${Array.isArray(names) ? names.length : 0} name(s). FAILURE: a scan for zero names matches every file or none of them, and either way it is measuring nothing.` };
  }
  const enumerating = [];
  let scannedBytes = 0;
  for (const file of files) {
    const stripped = stripSource(file.rel, file.text);
    scannedBytes += stripped.length;
    const hits = names.filter((n) => new RegExp(`(^|[^A-Za-z])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z]|$)`).test(stripped));
    if (hits.length === names.length) {
      const lines = [];
      const split = stripped.split('\n');
      for (let i = 0; i < split.length; i += 1) {
        if (names.some((n) => split[i].includes(n))) lines.push(i + 1);
      }
      enumerating.push({ rel: file.rel, lines });
    }
  }
  const denominator = `scanned ${files.length} source file(s) totalling ${scannedBytes} character(s) after folding PHP and blanking prose comments, for all ${names.length} trade name(s) (${names.join(', ')}); ${enumerating.length} file(s) name every one of them`;
  if (enumerating.length !== wanted) {
    const where = enumerating.map((e) => `${e.rel} (line(s) ${e.lines.join(', ')})`);
    const direction = enumerating.length > wanted
      ? `${enumerating.length - wanted} file(s) too many: the client's own six trade names, in the client's own spelling, are typed out in full in each of them, so correcting one spelling corrects it in one place and leaves it wrong in ${enumerating.length - 1}`
      : `${wanted - enumerating.length} file(s) too few: no file names all six, so either the enumeration moved somewhere this scan cannot see it or the scanner stopped seeing markup it used to see, and a rod that cannot find the thing it single-sources cannot tell those two apart`;
    return { ok: false, message: `CONTRACT: LAW 4, single-source anything appearing twice. The six trade names are enumerated in exactly ${wanted} source file under the theme and every other surface that lists the trades draws them from it, preferably as a pattern. WORLD: ${denominator}: ${where.length === 0 ? 'no file at all' : cap(where, 8)}. FAILURE: ${direction}.` };
  }
  return { ok: true, message: `${denominator}: exactly ${wanted}, ${enumerating.map((e) => e.rel).join(', ')}` };
}
const judgeSingleSourceNames = sealed('judgeSingleSourceNames', judgeSingleSourceNamesRaw);

// --- 2a. every declared custom template has a file -------------------------

function judgeTemplateFilesRaw(declared, presentFiles) {
  if (declared === null || typeof declared !== 'object' || declared.ok !== true) {
    const why = (declared !== null && typeof declared === 'object' && typeof declared.reason === 'string') ? declared.reason : 'the declaration could not be read at all';
    return { ok: false, message: `CONTRACT: the custom templates under contract are the ones theme.json really declares, read at run time. WORLD: ${why}. FAILURE: this rod FAILS CLOSED rather than checking an empty list, because a scan over zero declarations cannot fail and would print green on a theme.json nobody could parse.` };
  }
  if (declared.entries.length === 0) {
    return { ok: false, message: `CONTRACT: every custom template theme.json offers an editor is backed by a template file the theme really ships. WORLD: ${declared.reason}, and ${Array.isArray(presentFiles) ? presentFiles.length : 0} template file(s) sit in the templates directory. FAILURE: the declaration list is EMPTY, so this contract has no denominator and passing it would mean nothing. If the offer was withdrawn deliberately rather than honoured, this rod is the wrong shape and must be re-cut in the same commit, not left to print a green over a collapsed set.` };
  }
  const missing = [];
  for (const entry of declared.entries) {
    if (!presentFiles.includes(`${entry.name}.html`)) missing.push(`${entry.name} ("${entry.title}") has no templates/${entry.name}.html`);
  }
  const denominator = `${declared.reason}; the templates directory ships ${presentFiles.length} file(s) (${presentFiles.join(', ')})`;
  if (missing.length > 0) {
    return { ok: false, message: `CONTRACT: every custom template theme.json offers is backed by a template file the theme really ships. WORLD: ${denominator}. FAILURE: ${missing.length} declaration(s) have no file: ${cap(missing, 6)}. THIS HALF IS ABOUT THE FILE, NOT ABOUT SELECTION: an editor who picks this entry out of the dropdown is served templates/page.html instead, silently, and the width he chose is not the width he gets.` };
  }
  return { ok: true, message: `${denominator}: every declaration has its file` };
}
const judgeTemplateFiles = sealed('judgeTemplateFiles', judgeTemplateFilesRaw);

// --- 2b. every declared custom template is really selected -----------------

// WordPress prints "page-template-<slug>" in the body class of a singular page
// that selects a custom template, and "page-template-default" on one that does
// not. The default class is this judgement's own instrument control: if no
// route prints ANY page-template class the reading is the instrument's fault,
// not the theme's, and the two are reported apart.
const TEMPLATE_CLASS = /\bpage-template-([a-z0-9-]+)\b/g;

function judgeTemplateResolutionRaw(declared, served) {
  if (declared === null || typeof declared !== 'object' || declared.ok !== true) {
    const why = (declared !== null && typeof declared === 'object' && typeof declared.reason === 'string') ? declared.reason : 'the declaration could not be read at all';
    return { ok: false, message: `CONTRACT: the custom templates under contract are the ones theme.json really declares, read at run time. WORLD: ${why}. FAILURE: this rod FAILS CLOSED rather than checking an empty list.` };
  }
  if (!Array.isArray(served) || served.length === 0) {
    return { ok: false, message: `CONTRACT: resolution is proven on the routes this site really answers. WORLD: ${Array.isArray(served) ? served.length : 0} served route(s) were handed to this check against ${declared.entries.length} declaration(s). FAILURE: a route nobody fetched cannot select a template and cannot fail.` };
  }
  if (declared.entries.length === 0) {
    return { ok: false, message: `CONTRACT: every custom template theme.json offers is really selected by at least one page this site serves. WORLD: ${declared.reason}, measured over ${served.length} served route(s). FAILURE: the declaration list is EMPTY, so this contract has no denominator. A withdrawn offer is a defensible fix and it is not this rod, which must then be re-cut rather than left printing a green over a collapsed set.` };
  }
  const seen = new Map();
  let routesPrintingAnyClass = 0;
  for (const page of served) {
    const body = typeof page.body === 'string' ? page.body : '';
    TEMPLATE_CLASS.lastIndex = 0;
    let hit = TEMPLATE_CLASS.exec(body);
    let any = false;
    while (hit !== null) {
      any = true;
      const list = seen.get(hit[1]) || [];
      if (!list.includes(page.path)) list.push(page.path);
      seen.set(hit[1], list);
      hit = TEMPLATE_CLASS.exec(body);
    }
    if (any) routesPrintingAnyClass += 1;
  }
  const instrument = `${routesPrintingAnyClass} of ${served.length} served route(s) print a page-template class at all, and the classes seen are ${[...seen.keys()].sort().map((k) => `${k} on ${seen.get(k).length} route(s)`).join(', ') || 'none at all'}`;
  const unselected = declared.entries.filter((e) => !seen.has(e.name));
  const denominator = `${declared.reason}, measured over ${served.length} served route(s); ${instrument}`;
  if (routesPrintingAnyClass === 0) {
    return { ok: false, message: `CONTRACT: a declared custom template is proven to RESOLVE by the body class WordPress prints on the page that selects it. WORLD: ${denominator}. FAILURE: not one route printed a page-template class of any kind, including the page-template-default that a page with no custom template prints. That is an INSTRUMENT reading, not a theme reading: this judgement cannot tell an unselected template from a body class it can no longer see, and it refuses to call either one a pass.` };
  }
  if (unselected.length > 0) {
    return { ok: false, message: `CONTRACT: every custom template theme.json offers is really SELECTED by at least one page this site serves, proven by the page-template-<name> body class WordPress prints on it. WORLD: ${denominator}. FAILURE: ${unselected.length} declaration(s) are selected by no served route: ${unselected.map((e) => `${e.name} ("${e.title}")`).join(', ')}. THIS HALF IS ABOUT SELECTION, NOT ABOUT THE FILE: a template that exists and that nothing chooses is furniture in a dropdown, and it is indistinguishable from the page.html fallback to everybody except the person who shipped it.` };
  }
  return { ok: true, message: `${denominator}: every declaration is selected by a route this site really serves` };
}
const judgeTemplateResolution = sealed('judgeTemplateResolution', judgeTemplateResolutionRaw);

// --- 3. the retired contact band is gone, all three ways -------------------

function classCount(body, token) {
  const re = new RegExp(`class="[^"]*\\b${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b[^"]*"`, 'g');
  const found = String(body).match(re);
  return found === null ? 0 : found.length;
}

function judgeRetiredPatternRaw(files, patternFilePresent, served) {
  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, message: `CONTRACT: the retired contact band is referenced by no source file in this theme. WORLD: ${Array.isArray(files) ? files.length : 0} source file(s) were scanned. FAILURE: a scan over no files finds no reference and cannot fail.` };
  }
  if (!Array.isArray(served) || served.length === 0) {
    return { ok: false, message: `CONTRACT: the retired contact band is served on no route. WORLD: ${Array.isArray(served) ? served.length : 0} served route(s) were handed to this check. FAILURE: a route nobody fetched cannot serve the band and cannot fail.` };
  }
  const referencing = files.filter((f) => f.text.includes(RETIRED_PATTERN_SLUG)).map((f) => f.rel);
  const servingIt = served.filter((p) => classCount(p.body, RETIRED_BAND_CLASS) > 0).map((p) => `${p.path} (${classCount(p.body, RETIRED_BAND_CLASS)} band(s))`);
  const denominator = `scanned ${files.length} source file(s) for the slug ${RETIRED_PATTERN_SLUG} and ${served.length} served route(s) for a section carrying the class ${RETIRED_BAND_CLASS}; the pattern file patterns/${RETIRED_PATTERN_FILE} is ${patternFilePresent ? 'PRESENT' : 'absent'}, ${referencing.length} source file(s) reference the slug and ${servingIt.length} route(s) serve the band`;
  const failures = [];
  if (patternFilePresent) failures.push(`patterns/${RETIRED_PATTERN_FILE} still exists, so the theme ships two patterns for one job and an editor is offered both`);
  if (referencing.length > 0) failures.push(`${referencing.length} source file(s) still reference ${RETIRED_PATTERN_SLUG}: ${cap(referencing, 14)} - and a referenced slug whose file has been deleted renders NOTHING AT ALL, silently, on every page that calls it`);
  if (servingIt.length > 0) failures.push(`${servingIt.length} route(s) still serve a .${RETIRED_BAND_CLASS} section: ${cap(servingIt, 14)}`);
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: the retired contact band is gone in all three senses at once - the pattern file is deleted, no source file references its slug, and no route serves its band. The designed close ${CLOSING_PATTERN_SLUG} stands in for it and says so in its own header. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.join('; ')}. The two halves fail differently and both are fatal: a deleted file whose slug is still referenced renders nothing, and a referenced slug whose file is gone is a silent hole at the foot of every page that calls it.` };
  }
  return { ok: true, message: `${denominator}: the retired band is gone from the file system, from every source reference and from every served route` };
}
const judgeRetiredPattern = sealed('judgeRetiredPattern', judgeRetiredPatternRaw);

// --- 3b. the designed close is really used, exactly once per page ----------

function judgeClosingPatternRaw(files, patternFilePresent, served) {
  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, message: `CONTRACT: the designed contact close is referenced by the templates that end on it. WORLD: ${Array.isArray(files) ? files.length : 0} source file(s) were scanned. FAILURE: a scan over no files cannot fail.` };
  }
  if (!Array.isArray(served) || served.length === 0) {
    return { ok: false, message: `CONTRACT: the designed contact close is served, once, on the routes that end on it. WORLD: ${Array.isArray(served) ? served.length : 0} served route(s) were handed to this check. FAILURE: a route nobody fetched cannot serve it and cannot fail.` };
  }
  const referencing = files.filter((f) => f.rel.indexOf(`patterns/${CLOSING_PATTERN_FILE}`) === -1 && f.text.includes(CLOSING_PATTERN_SLUG)).map((f) => f.rel);
  const counts = served.map((p) => ({ path: p.path, n: classCount(p.body, CLOSING_BAND_CLASS) }));
  const carrying = counts.filter((c) => c.n > 0);
  const doubled = counts.filter((c) => c.n > 1);
  const denominator = `patterns/${CLOSING_PATTERN_FILE} is ${patternFilePresent ? 'present' : 'ABSENT'}; scanned ${files.length} source file(s) for the slug ${CLOSING_PATTERN_SLUG} outside the pattern's own file and found ${referencing.length}; scanned ${served.length} served route(s) for a section carrying the class ${CLOSING_BAND_CLASS} and found it on ${carrying.length} of them, ${doubled.length} of which carry more than one`;
  const failures = [];
  if (!patternFilePresent) failures.push(`patterns/${CLOSING_PATTERN_FILE} does not exist, so there is nothing to close a page with`);
  if (referencing.length === 0) failures.push(`no template or pattern references ${CLOSING_PATTERN_SLUG}, so the designed close is furniture nobody sits on: it shipped, it is styled in style.css, and it is drawn on no page`);
  if (carrying.length === 0) failures.push(`no served route carries a .${CLOSING_BAND_CLASS} section, so whatever the source says, a reader reaching the foot of any page on this site is given no way to call`);
  if (doubled.length > 0) failures.push(`${doubled.length} route(s) carry the close MORE THAN ONCE: ${cap(doubled.map((c) => `${c.path} carries ${c.n}`), 8)} - which is the duplication this rung exists to remove, drawn twice on one page`);
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: the designed contact close exists once as a pattern, is referenced by the templates that end on it, and is served EXACTLY ONCE on every route that ends on it. The telephone is the only way in on this site, so the close is the conversion and a page missing it is a dead end. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.join('; ')}.` };
  }
  return { ok: true, message: `${denominator}: referenced in source and served exactly once wherever it appears` };
}
const judgeClosingPattern = sealed('judgeClosingPattern', judgeClosingPatternRaw);

// --- 4. no served route carries the retired client-copy label --------------

function judgeServedLabelRaw(served, label) {
  if (!Array.isArray(served) || served.length === 0) {
    return { ok: false, message: `CONTRACT: zero served routes carry the retired client-copy label. WORLD: ${Array.isArray(served) ? served.length : 0} route(s) were handed to this check. FAILURE: a route nobody fetched cannot carry the label and cannot fail, and an untaken measurement is not a passed one.` };
  }
  if (typeof label !== 'string' || label.length === 0) {
    return { ok: false, message: `CONTRACT: the label this scan looks for is a real sentence. WORLD: it was handed ${typeof label === 'string' ? `${label.length} character(s)` : 'something that is not a string at all'}. FAILURE: a scan for an empty needle matches every page, which is a failure that means nothing, or none, which is a pass that means nothing.` };
  }
  const needle = label.replace(/\s+/g, ' ');
  const hits = [];
  let scanned = 0;
  for (const page of served) {
    const body = normaliseServed(page.body);
    scanned += body.length;
    let count = 0;
    let at = body.indexOf(needle);
    const first = at;
    while (at !== -1) {
      count += 1;
      at = body.indexOf(needle, at + needle.length);
    }
    if (count > 0) hits.push(`${page.path} serves it ${count} time(s), first at offset ${first}: ${JSON.stringify(body.slice(Math.max(0, first - 30), first + needle.length + 90))}`);
  }
  const denominator = `scanned ${served.length} served route(s) totalling ${scanned} normalised character(s) for the sentence ${JSON.stringify(needle)}, after collapsing whitespace and folding the six spellings of a right single quote onto an apostrophe`;
  if (hits.length > 0) {
    return { ok: false, message: `CONTRACT: ZERO served routes carry the literal label ${JSON.stringify(needle)}. It was the honest thing to print while these pages were scaffolding and it is the wrong thing to hand a client at a demo, because a page that says it is a draft is read as one. The honesty moves to an HTML comment in the template source, which the client never sees and a grep always finds. WORLD: ${denominator}. FAILURE: ${hits.length} route(s) still serve it: ${cap(hits, 10)}.` };
  }
  return { ok: true, message: `${denominator}: not one route serves it` };
}
const judgeServedLabel = sealed('judgeServedLabel', judgeServedLabelRaw);

// --- 5. the marker replaced the label, and sits with its own lede ----------

// The set under contract is derived from the artifact, not typed: it is every
// theme source file carrying EITHER the retired label OR the marker. That
// union cannot be gamed. Keeping the label fails. Deleting the marker empties
// the union and FAILS CLOSED. Only replacing one with the other passes.
function judgeMarkerRaw(files, label, marker, window) {
  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, message: `CONTRACT: every lede this factory wrote in place of the client's own words carries the marker ${JSON.stringify(marker)} beside it. WORLD: ${Array.isArray(files) ? files.length : 0} source file(s) were scanned. FAILURE: a scan over no files finds no unmarked lede and cannot fail.` };
  }
  const union = files.filter((f) => f.text.includes(label) || f.text.includes(marker));
  if (union.length === 0) {
    return { ok: false, message: `CONTRACT: every lede this factory wrote carries ${JSON.stringify(marker)} beside it, and the set under contract is derived at run time as every source file carrying EITHER that marker OR the retired label ${JSON.stringify(label)}. WORLD: ${files.length} source file(s) were scanned and NOT ONE carries either. FAILURE: this rod FAILS CLOSED. An empty union means either that every unsourced lede was deleted outright, which is not what was asked, or that the marker was written differently from the operator's own wording, which is exactly the drift the marker exists to prevent. Both look identical to a green.` };
  }
  const failures = [];
  const marked = [];
  for (const file of union) {
    const lines = file.text.split('\n');
    if (file.text.includes(label)) {
      const at = lines.map((l, i) => (l.includes(label) ? i + 1 : 0)).filter((n) => n > 0);
      failures.push(`${file.rel} still types the retired label at line(s) ${at.join(', ')}`);
    }
    const markerLines = lines.map((l, i) => (l.includes(marker) ? i + 1 : 0)).filter((n) => n > 0);
    if (markerLines.length === 0) {
      failures.push(`${file.rel} carries the retired label and no marker at all, so the sentence that replaces it would be indistinguishable from the client's own words`);
      continue;
    }
    for (const line of markerLines) {
      // The lede is the first paragraph block opening after the marker. A
      // marker sitting anywhere else in the file labels nothing.
      let distance = -1;
      for (let i = line; i < Math.min(lines.length, line + window); i += 1) {
        const text = lines[i].trim();
        if (text === '') continue;
        if (/^<!--\s*wp:paragraph\b/.test(text) || /^<p[\s>]/.test(text)) { distance = i + 1 - line; break; }
        break;
      }
      if (distance === -1) {
        const following = lines.slice(line, Math.min(lines.length, line + window)).map((l) => l.trim()).filter((l) => l !== '');
        failures.push(`${file.rel} line ${line} carries the marker but the first non-empty line within ${window} line(s) below it opens no paragraph block; what follows it is ${JSON.stringify(cap(following, 3))}`);
      } else {
        marked.push(`${file.rel} line ${line} labels the paragraph ${distance} line(s) below it`);
      }
    }
  }
  const denominator = `scanned ${files.length} source file(s); ${union.length} of them carry the retired label or the marker and are the set under contract (${union.map((f) => f.rel).join(', ')}); ${marked.length} marker(s) sit within ${window} line(s) of a paragraph block`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: the honesty the visible label carried moves into the source, verbatim, as ${JSON.stringify(marker)}. It is an HTML comment because the demo must READ finished on screen; it is greppable because nothing this factory wrote may ever be mistaken for the client's own words; and it sits WITH the lede it belongs to rather than somewhere in the file, because a marker at the top of a four hundred line pattern labels the pattern rather than the sentence. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 10)}.` };
  }
  return { ok: true, message: `${denominator}: every one of them replaced the label with a marker standing beside its own lede, ${cap(marked, 8)}` };
}
const judgeMarker = sealed('judgeMarker', judgeMarkerRaw);

// --- 6. LAW 6 over every route this site answers ---------------------------

function judgeWithheldRaw(served, withheld) {
  if (withheld === null || typeof withheld !== 'object' || withheld.ok !== true) {
    const why = (withheld !== null && typeof withheld === 'object' && typeof withheld.reason === 'string') ? withheld.reason : 'the derivation returned nothing this rod could read';
    return { ok: false, message: `CONTRACT: the withheld set is DERIVED from the provisioner's own draft rows at run time and never typed into this file, so law 6 is measured against what the stack really seeds and a third frame withheld tomorrow is covered the day it is withheld. WORLD: ${why}. FAILURE: this rod FAILS CLOSED rather than exempting nothing quietly. A withheld list that could not be derived is an empty list, and a scan for zero forbidden names is a scan that cannot fail.` };
  }
  if (!Array.isArray(served) || served.length === 0) {
    return { ok: false, message: `CONTRACT: law 6 is measured over the bytes the server really sends, on every route it answers. WORLD: ${Array.isArray(served) ? served.length : 0} served route(s) were handed to this check against ${withheld.tokens.length} forbidden token(s). FAILURE: an unscanned route cannot carry a withheld frame and cannot fail.` };
  }
  const failures = [];
  let scanned = 0;
  let comparisons = 0;
  for (const page of served) {
    const body = typeof page.body === 'string' ? page.body : '';
    scanned += body.length;
    for (const token of withheld.tokens) {
      comparisons += 1;
      const at = body.indexOf(token);
      if (at !== -1) failures.push(`${page.path} serves ${body.length} character(s) and references the withheld frame ${JSON.stringify(token)} at offset ${at}: ${JSON.stringify(body.slice(Math.max(0, at - 40), at + 60))}`);
    }
  }
  const denominator = `scanned ${served.length} served route(s) totalling ${scanned} character(s) against ${withheld.tokens.length} forbidden token(s) (${withheld.tokens.join(', ')}) derived at run time from ${withheld.drafts.length} draft row(s), making ${comparisons} comparison(s)`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: LAW 6, NOT relaxed by the POC posture. Zero served bytes on ANY route this site answers reference a frame the provisioner holds as a draft, by post slug, by seeded filename or by the stem WordPress serves its derivatives off. Both frames carry identifiable crew members and the client has not approved publishing them on a public record. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 10)}.` };
  }
  return { ok: true, message: `${denominator}: not one route references a withheld frame` };
}
const judgeWithheld = sealed('judgeWithheld', judgeWithheldRaw);

// --- 7. LAW 8, the telephone is the only way in ----------------------------
//
// Measured on MARKUP, never on prose. /work-with-us/ carries the sentence
// "There is no application form on this site and nothing on it takes your
// details, so the telephone is the way in", which a phrase-matching rod would
// condemn for saying the true thing out loud. What law 8 forbids is a control
// that COLLECTS. The site's own search field is navigation, not collection: it
// is exempted by shape rather than by url, and every exemption is counted.

const FORM_TAG = /<form\b[^>]*>([\s\S]*?)<\/form>/gi;
const COLLECTING_INPUT = /<input\b[^>]*\btype\s*=\s*"(?:email|tel|file|password|text|number|url)"/i;
const CART_MARK = /\badd[-_]to[-_]cart\b|\bwoocommerce\b|\bwc-block\b|\bwp-block-woocommerce\b/i;

function judgeNoIntakeRaw(served) {
  if (!Array.isArray(served) || served.length === 0) {
    return { ok: false, message: `CONTRACT: no route serves a form, a cart or an applicant tracker. WORLD: ${Array.isArray(served) ? served.length : 0} route(s) were handed to this check. FAILURE: a route nobody fetched cannot serve an intake and cannot fail.` };
  }
  const failures = [];
  const exempt = [];
  let formsSeen = 0;
  for (const page of served) {
    const body = typeof page.body === 'string' ? page.body : '';
    FORM_TAG.lastIndex = 0;
    let m = FORM_TAG.exec(body);
    while (m !== null) {
      formsSeen += 1;
      const openTag = m[0].slice(0, m[0].indexOf('>') + 1);
      const inner = m[1];
      const isSearch = /\brole\s*=\s*"search"/i.test(openTag);
      const isGet = !/\bmethod\s*=\s*"post"/i.test(openTag);
      const collects = COLLECTING_INPUT.test(inner) || /<textarea\b/i.test(inner) || /<select\b/i.test(inner);
      if (isSearch && isGet && !collects) {
        exempt.push(`${page.path} carries the site search field, role="search" over GET with no collecting control in it`);
      } else {
        failures.push(`${page.path} serves a form this rod cannot read as the site search: ${JSON.stringify(openTag.slice(0, 160))}, holding ${inner.length} character(s)${collects ? ' including at least one control that collects a detail off the reader' : ''}`);
      }
      m = FORM_TAG.exec(body);
    }
    if (/<textarea\b/i.test(body)) failures.push(`${page.path} serves a <textarea>, which exists to take a message`);
    if (CART_MARK.test(body)) failures.push(`${page.path} serves cart or checkout markup: ${JSON.stringify(String(CART_MARK.exec(body)[0]))}`);
  }
  const denominator = `scanned ${served.length} served route(s) and found ${formsSeen} form element(s), of which ${exempt.length} are the site's own search field and ${failures.length} are not`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: LAW 8. No route serves a form, a cart or an applicant tracker. A form that quietly drops an enquiry costs the client a job and shows up as nothing at all, so the telephone is the only way in and the designed close sets both numbers where the reader already is. The site's own search field is navigation and is exempted by shape, never by url. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 8)}.` };
  }
  return { ok: true, message: `${denominator}: nothing on this site takes a detail off a reader` };
}
const judgeNoIntake = sealed('judgeNoIntake', judgeNoIntakeRaw);

// ===========================================================================
// THE READING, TAKEN ONCE AND SHARED.
// ===========================================================================

const COMPOSE = readTextFile(COMPOSE_PATH);
const TRADES = tradeNamesFrom(COMPOSE.text, COMPOSE.label);
const PROJECTS = projectsFrom(COMPOSE.text, COMPOSE.label);
const WITHHELD = withheldFrom(PROJECTS, COMPOSE.label);
const ARCHIVE_BASE = rewriteBaseFrom(readTextFile(PLUGIN_MAIN).text, PLUGIN_MAIN, 'project post type');
const TAXONOMY_BASE = rewriteBaseFrom(readTextFile(PLUGIN_FIELDS).text, PLUGIN_FIELDS, 'trade taxonomy');
const ROUTES = routesFrom(TRADES, PROJECTS, ARCHIVE_BASE, TAXONOMY_BASE, COMPOSE.text, COMPOSE.label);
const DECLARED_TEMPLATES = customTemplatesFrom(readTextFile(THEME_JSON).text, THEME_JSON);

const THEME_SOURCE = walkSource(THEME_DIR);
const PLUGIN_SOURCE = walkSource(PLUGIN_DIR);
const ALL_SOURCE = [...THEME_SOURCE, ...PLUGIN_SOURCE];

function templateFilesPresent() {
  try {
    return fs.readdirSync(THEME_TEMPLATES).filter((f) => f.toLowerCase().endsWith('.html')).sort();
  } catch {
    return [];
  }
}

function patternPresent(filename) {
  try {
    return fs.statSync(join(THEME_PATTERNS, filename)).isFile();
  } catch {
    return false;
  }
}

let SERVED = null;
let CONTROL = null;

async function readRoutes() {
  if (SERVED !== null) return SERVED;
  assert.ok(ROUTES.ok, `CONTRACT: the route set every scan in this file is stated over is derived from compose.yaml and the plugin at run time. WORLD: ${ROUTES.reason}. FAILURE: a route list this rod chose for itself is a list that stops covering the site the day somebody adds a page, and a derivation that quietly returned nothing turns every scan below into a scan of nothing.`);
  const pages = [];
  for (const route of ROUTES.routes) pages.push(await fetchOrFail(route.path, route.label));
  SERVED = pages;
  return pages;
}

async function readControl() {
  if (CONTROL !== null) return CONTROL;
  CONTROL = await fetchOrFail(MUST_NOT_EXIST_PATH, 'the must-not-exist control');
  return CONTROL;
}

// ===========================================================================
// THE CONTRACTS.
// ===========================================================================

test('routes: the route set is derived from the provisioner and the plugin, and every route on it answers with bytes of its own rather than with the bytes a url that cannot exist answers', async () => {
  const served = await readRoutes();
  const control = await readControl();
  assert.equal(served.length, ROUTES.routes.length, `CONTRACT: every derived route is fetched. WORLD: ${ROUTES.reason}, and ${served.length} of ${ROUTES.routes.length} were read. FAILURE: a route nobody fetched cannot fail any contract in this file.`);
  const identical = served.filter((p) => p.body === control.body).map((p) => p.path);
  const shortest = Math.min(...served.map((p) => p.bytes));
  assert.equal(identical.length, 0, `CONTRACT: routing on this site really exists, so a mapped route answers with its own bytes rather than with the bytes ${MUST_NOT_EXIST_PATH} answers. This is the control every scan in this file rests on: on a WordPress with no rewrite rules EVERY url returns the same page, and a scan of ${served.length} copies of one document is a scan of one document. WORLD: fetched ${served.length} derived route(s), ${shortest} bytes at the shortest, against a control answering ${control.status} in ${control.bytes} bytes; ${ROUTES.reason}. FAILURE: ${identical.length} route(s) are byte-identical to a url that cannot exist: ${cap(identical, 10)}. Every count in this file would be vacuous.`);
});

test('routes and duplication: the six trade names, in the client own spelling, are enumerated in exactly one source file and every other surface draws them from it', async () => {
  assert.ok(TRADES.ok, `CONTRACT: the trade names under contract are the provisioner's own, joined from its trade loop and its page rows at run time. WORLD: ${TRADES.reason}. FAILURE: names this rod typed for itself would keep passing on the day the client corrected one of them.`);
  const verdict = judgeSingleSourceNames(ALL_SOURCE, TRADES.names, SINGLE_SOURCE_FILES);
  assert.ok(verdict.ok, verdict.message);
});

test('routes and duplication: every custom template theme.json offers an editor is backed by a template file the theme really ships', async () => {
  const present = templateFilesPresent();
  assert.ok(present.length > 0, `CONTRACT: the templates directory ships templates. WORLD: ${THEME_TEMPLATES} lists ${present.length} html file(s). FAILURE: a comparison against an empty directory reports every declaration missing whether or not it is, so the reading would be the instrument's and not the theme's.`);
  const verdict = judgeTemplateFiles(DECLARED_TEMPLATES, present);
  assert.ok(verdict.ok, verdict.message);
});

test('routes and duplication: every custom template theme.json offers is really selected by a page this site serves, proven by the body class WordPress prints and not by the file existing', async () => {
  const served = await readRoutes();
  const verdict = judgeTemplateResolution(DECLARED_TEMPLATES, served);
  assert.ok(verdict.ok, verdict.message);
});

test('routes and duplication: the retired contact call to action is gone from the file system, from every source reference and from every served route', async () => {
  const served = await readRoutes();
  const verdict = judgeRetiredPattern(ALL_SOURCE, patternPresent(RETIRED_PATTERN_FILE), served);
  assert.ok(verdict.ok, verdict.message);
});

test('routes and duplication: the designed contact close is referenced by the templates that end on it and is served exactly once on every route that carries it', async () => {
  const served = await readRoutes();
  const verdict = judgeClosingPattern(ALL_SOURCE, patternPresent(CLOSING_PATTERN_FILE), served);
  assert.ok(verdict.ok, verdict.message);
});

test('routes and copy: not one route this site answers serves the retired draft copy label, measured after folding the entity WordPress texturises the apostrophe into', async () => {
  const served = await readRoutes();
  const verdict = judgeServedLabel(served, normalisedLabel());
  assert.ok(verdict.ok, verdict.message);
});

test('routes and copy: every lede this factory wrote carries the POC placeholder marker beside it in the template source, invisible on screen and greppable in the tree', async () => {
  const verdict = judgeMarker(THEME_SOURCE, RETIRED_LABEL, POC_MARKER, MARKER_LINE_WINDOW);
  assert.ok(verdict.ok, verdict.message);
});

test('routes and law 6: not one served byte on any route this site answers references a frame the provisioner holds as a draft, with the withheld set derived at run time and the check failing closed if it cannot be', async () => {
  const served = await readRoutes();
  const verdict = judgeWithheld(served, WITHHELD);
  assert.ok(verdict.ok, verdict.message);
  assert.ok(WITHHELD.tokens.length > 0, `CONTRACT: the scan above ran against a non-empty list of forbidden names. WORLD: ${WITHHELD.reason}. FAILURE: a scan for zero forbidden names is a scan that cannot fail, and it prints exactly the same green as a clean site.`);
});

test('routes and law 8: no route serves a form, a cart or an applicant tracker, with the site own search field exempted by shape rather than by url and counted', async () => {
  const served = await readRoutes();
  const verdict = judgeNoIntake(served);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// CONTROL RODS. Each one drives the judgement above it over a fixture built
// here, in memory, so that a rod which can never fail is caught before it is
// trusted. NOT ONE of these fixtures is rendered: every judgement in this file
// is a judgement about bytes, and four of this burn's seven instrument
// failures were browsers asked to hold a fixture they did not need to.
// ===========================================================================

const srcFile = (rel, text) => ({ rel, text });
const servedPage = (path, body) => ({ path, label: path, final: path, status: 200, body, bytes: Buffer.byteLength(body), chain: `${path} -> 200` });

test('control rod: the single-source scan counts a file that names all six trades, ignores the same names written in a prose comment or inside a PHP header, and fails both when it finds too many and when it finds none', () => {
  const names = ['Framing', 'Rough Carpentry', 'Remodelling', 'Foundations', 'Grading', 'Siding'];
  const list = `<ul>${names.map((n) => `<li><a href="/x/">${n}</a></li>`).join('')}</ul>`;

  const one = judgeSingleSourceNames([srcFile('themes/groves/patterns/service-index.php', `<?php\n/**\n * Slug: groves/service-index\n */\n?>\n${list}\n`), srcFile('themes/groves/templates/404.html', '<!-- wp:pattern {"slug":"groves/service-index"} /-->\n')], names, 1);
  assert.equal(one.ok, true, `sanity: one file naming all six and one referencing the pattern must pass, got: ${one.message}`);
  assert.match(one.message, /scanned 2 source file\(s\)/, 'the passing message must report the denominator it really scanned');

  const four = judgeSingleSourceNames([
    srcFile('themes/groves/patterns/service-index.php', `${list}\n`),
    srcFile('themes/groves/templates/404.html', `${list}\n`),
    srcFile('themes/groves/templates/page-the-crew.html', `${list}\n`),
    srcFile('themes/groves/templates/page-work-with-us.html', `${list}\n`),
  ], names, 1);
  assert.equal(four.ok, false, 'four files each naming all six trades must FAIL: that is the duplication this contract exists to remove');
  assert.match(four.message, /4 file\(s\) name every one of them/, `the failure must report how many files it found: ${four.message}`);
  assert.match(four.message, /3 file\(s\) too many/, `the failure must say which direction it failed in: ${four.message}`);
  assert.match(four.message, /page-work-with-us\.html/, `the failure must name every file an implementer has to go to: ${four.message}`);

  // The two shapes that must NOT count. A PHP documentation header naming the
  // trades, and an HTML prose comment naming them, are prose about the markup.
  const phpProse = `<?php\n/**\n * A reader paging from ${names.join(' to ')} cannot tell one sheet from the next.\n */\n?>\n<p>Nothing here names a trade.</p>\n`;
  const htmlProse = `<!-- The trades are ${names.join(', ')}, and they are listed by the pattern below. -->\n<!-- wp:pattern {"slug":"groves/service-index"} /-->\n`;
  const cssProse = `/* ${names.join(', ')} all measure differently in the display face. */\n.x { color: red; }\n`;
  const prose = judgeSingleSourceNames([srcFile('themes/groves/patterns/service-index.php', list), srcFile('themes/groves/patterns/service-page.php', phpProse), srcFile('themes/groves/templates/404.html', htmlProse), srcFile('themes/groves/style.css', cssProse)], names, 1);
  assert.equal(prose.ok, true, `a trade name written in a PHP header, an HTML prose comment or a CSS comment is PROSE ABOUT the markup and must not count as an enumeration, or this rod sends an implementer to delete a comment: ${prose.message}`);
  assert.match(prose.message, /scanned 4 source file\(s\)/, 'the passing message must still report all four files as scanned, not only the one that counted');

  // And the block delimiter, which is comment-shaped and IS the markup, must
  // survive the stripper: a scan that blanked it would stop seeing the list
  // inside a template altogether.
  const delimited = stripSource('themes/groves/templates/404.html', '<!-- wp:list-item -->\n<li>Framing</li>\n<!-- /wp:list-item -->\n');
  assert.match(delimited, /wp:list-item/, 'the stripper must KEEP Gutenberg block delimiters: they are comment-shaped and they are the markup');
  assert.match(delimited, /<li>Framing<\/li>/, 'the stripper must keep the markup between the delimiters');
  const stripped = stripSource('themes/groves/templates/404.html', '<!-- prose about Framing -->\n<li>Framing</li>\n');
  assert.doesNotMatch(stripped.split('\n')[0], /Framing/, 'the stripper must blank prose comments');
  assert.equal(stripped.split('\n').length, 3, 'the stripper must blank comments to spaces so LINE NUMBERS SURVIVE, or every line number this rod reports sends an implementer to the wrong line');

  const none = judgeSingleSourceNames([srcFile('themes/groves/templates/404.html', '<p>nothing</p>')], names, 1);
  assert.equal(none.ok, false, 'a tree where NO file names all six must also fail: this rod cannot tell "single-sourced somewhere I cannot see" from "the scanner stopped working"');
  assert.match(none.message, /1 file\(s\) too few/, `the failure must say which direction it failed in: ${none.message}`);
  assert.equal(judgeSingleSourceNames([], names, 1).ok, false, 'a scan handed zero files must fail rather than pass quietly');
  assert.equal(judgeSingleSourceNames([srcFile('a.html', list)], [], 1).ok, false, 'a scan handed zero names must fail rather than pass quietly');
});

test('control rod: the custom template checks catch a declaration with no file, catch a file no page selects, tell those two failures apart, and refuse a reading in which no route printed a template class at all', () => {
  const declared = { ok: true, reason: 'a fixture declaring 1 custom template', entries: [{ name: 'page-wide', title: 'Page, wide measure' }] };

  const noFile = judgeTemplateFiles(declared, ['page.html', 'index.html']);
  assert.equal(noFile.ok, false, 'a declaration with no file must fail');
  assert.match(noFile.message, /has no templates\/page-wide\.html/, `the failure must name the missing file: ${noFile.message}`);
  assert.match(noFile.message, /THIS HALF IS ABOUT THE FILE/, `the file half must say so, so the two failures are never confused: ${noFile.message}`);
  assert.equal(judgeTemplateFiles(declared, ['page.html', 'page-wide.html']).ok, true, 'a declaration whose file ships must pass the file half');

  const bodyOf = (cls) => `<body class="${cls} wp-embed-responsive"><main>x</main></body>`;
  const defaults = [servedPage('/a/', bodyOf('page-template-default page page-id-1')), servedPage('/b/', bodyOf('page-template-default page page-id-2'))];
  const unselected = judgeTemplateResolution(declared, defaults);
  assert.equal(unselected.ok, false, 'a template no page selects must fail even when its file ships');
  assert.match(unselected.message, /THIS HALF IS ABOUT SELECTION/, `the selection half must say so: ${unselected.message}`);
  assert.match(unselected.message, /2 of 2 served route\(s\) print a page-template class/, `the instrument reading must be reported so a zero is never read as a defect: ${unselected.message}`);

  const selected = judgeTemplateResolution(declared, [...defaults, servedPage('/c/', bodyOf('page-template page-template-page-wide page page-id-3'))]);
  assert.equal(selected.ok, true, `a page really selecting the template must pass: ${selected.message}`);

  const blind = judgeTemplateResolution(declared, [servedPage('/a/', '<body class="page page-id-1"></body>')]);
  assert.equal(blind.ok, false, 'a reading in which NO route printed any page-template class must be refused');
  assert.match(blind.message, /INSTRUMENT reading, not a theme reading/, `it must be refused as an instrument failure and not reported as an unselected template: ${blind.message}`);

  const empty = { ok: true, reason: 'a fixture declaring 0 custom templates', entries: [] };
  assert.equal(judgeTemplateFiles(empty, ['page.html']).ok, false, 'an empty declaration list must FAIL CLOSED in the file half rather than pass over a collapsed denominator');
  assert.equal(judgeTemplateResolution(empty, defaults).ok, false, 'an empty declaration list must FAIL CLOSED in the selection half too');
  assert.equal(judgeTemplateFiles({ ok: false, reason: 'theme.json is not parseable JSON' }, ['page.html']).ok, false, 'a derivation that refused must take the contract red with it');
  assert.equal(judgeTemplateResolution(declared, []).ok, false, 'a selection check handed zero served routes must fail rather than pass quietly');
});

test('control rod: the contact band checks catch the retired pattern file, its slug left behind in a template, its band still served, the designed close referenced nowhere, and the designed close drawn twice on one page', () => {
  const clean = [srcFile('themes/groves/templates/page.html', `<!-- wp:pattern {"slug":"${CLOSING_PATTERN_SLUG}"} /-->`)];
  const cleanServed = [servedPage('/a/', `<section class="wp-block-group ${CLOSING_BAND_CLASS}">call</section>`), servedPage('/b/', '<main>no close on this one</main>')];

  const good = judgeRetiredPattern(clean, false, cleanServed);
  assert.equal(good.ok, true, `sanity: a tree with the retired pattern deleted, unreferenced and unserved must pass: ${good.message}`);
  assert.match(good.message, /scanned 1 source file\(s\).*2 served route\(s\)/s, 'the passing message must report both denominators');

  const stillThere = judgeRetiredPattern(clean, true, cleanServed);
  assert.equal(stillThere.ok, false, 'the retired pattern file still existing must fail');
  assert.match(stillThere.message, /still exists/, `the failure must name the file half: ${stillThere.message}`);

  const stillReferenced = judgeRetiredPattern([...clean, srcFile('themes/groves/templates/search.html', `<!-- wp:pattern {"slug":"${RETIRED_PATTERN_SLUG}"} /-->`)], false, cleanServed);
  assert.equal(stillReferenced.ok, false, 'a deleted pattern whose slug is still referenced must fail: it renders nothing at all, silently');
  assert.match(stillReferenced.message, /renders NOTHING AT ALL/, `the failure must say what a dangling slug does: ${stillReferenced.message}`);

  const stillServed = judgeRetiredPattern(clean, false, [servedPage('/a/', `<section class="wp-block-group ${RETIRED_BAND_CLASS} has-ink-background-color">ready?</section>`)]);
  assert.equal(stillServed.ok, false, 'the retired band still reaching a reader must fail even when the source looks clean');

  const unused = judgeClosingPattern([srcFile('themes/groves/patterns/contact-close.php', `Slug: ${CLOSING_PATTERN_SLUG}`)], true, [servedPage('/a/', '<main>nothing</main>')]);
  assert.equal(unused.ok, false, 'a designed close that ships, is styled and is referenced by nothing must fail');
  assert.match(unused.message, /furniture nobody sits on/, `the failure must name what is wrong with it: ${unused.message}`);
  assert.match(unused.message, /outside the pattern's own file/, 'the reference scan must not count the pattern file declaring its own slug, or a pattern referenced by nothing counts itself and passes');

  const twice = judgeClosingPattern(clean, true, [servedPage('/a/', `<section class="${CLOSING_BAND_CLASS}">one</section><section class="wp-block-group ${CLOSING_BAND_CLASS}">two</section>`)]);
  assert.equal(twice.ok, false, 'the close drawn twice on one page must fail: that is the duplication this rung exists to remove');
  assert.match(twice.message, /carries 2/, `the failure must report how many it counted: ${twice.message}`);

  assert.equal(judgeClosingPattern(clean, true, cleanServed).ok, true, 'sanity: referenced in source and served once must pass');
  assert.equal(judgeRetiredPattern([], false, cleanServed).ok, false, 'a source scan over zero files must fail rather than pass quietly');
  assert.equal(judgeRetiredPattern(clean, false, []).ok, false, 'a served scan over zero routes must fail rather than pass quietly');
  assert.equal(judgeClosingPattern(clean, true, []).ok, false, 'a served scan over zero routes must fail rather than pass quietly');
});

test('control rod: the served label scan catches the label as WordPress really sends it with the apostrophe texturised into an entity, catches it typed plainly and split across lines, and does not fire on a page that only says the words apart', () => {
  const needle = normalisedLabel();

  const entity = judgeServedLabel([servedPage('/merch/', '<p class="has-large-font-size">DRAFT COPY, needs the client&#8217;s sign off: shirts and hats carrying the mark.</p>')], needle);
  assert.equal(entity.ok, false, 'THE EIGHTH INSTRUMENT FAILURE: WordPress texturises the apostrophe into &#8217; on the way out, so a scan of served bytes for the typed string finds nothing on a tree that serves it on eight routes. This fixture is the exact byte string the running stack sends and it MUST be caught');
  assert.match(entity.message, /serves it 1 time\(s\)/, `the failure must report how many times, per route: ${entity.message}`);

  for (const [what, body] of [
    ['the numeric hex entity', '<p>DRAFT COPY, needs the client&#x2019;s sign off: x</p>'],
    ['the named entity', '<p>DRAFT COPY, needs the client&rsquo;s sign off: x</p>'],
    ['the unicode character itself', '<p>DRAFT COPY, needs the client’s sign off: x</p>'],
    ['a plain ascii apostrophe', "<p>DRAFT COPY, needs the client's sign off: x</p>"],
    ['the sentence broken over two lines', "<p>DRAFT COPY, needs the\n   client's sign off: x</p>"],
  ]) {
    const r = judgeServedLabel([servedPage('/x/', body)], needle);
    assert.equal(r.ok, false, `the scan must catch ${what}, or a single spelling change hides the label from this rod`);
  }

  const honest = judgeServedLabel([servedPage('/work-with-us/', '<h2>How to apply</h2><p>There is no application form on this site and nothing on it takes your details, so the telephone is the way in.</p><p>A draft of the roster is on the wall and the crew sign off on it.</p>')], needle);
  assert.equal(honest.ok, true, `a page that says "draft" and "sign off" in unrelated sentences must PASS: a rod that fires on the words apart condemns the honest sentence /work-with-us/ really carries: ${honest.message}`);
  assert.match(honest.message, /scanned 1 served route\(s\)/, 'the passing message must report its denominator');

  assert.equal(judgeServedLabel([], needle).ok, false, 'a scan handed zero routes must fail rather than pass quietly');
  assert.equal(judgeServedLabel([servedPage('/x/', '<p>x</p>')], '').ok, false, 'a scan for an empty needle must fail rather than report a meaningless pass');
});

test('control rod: the marker check catches a file that kept the label, catches a file that lost the marker, catches a marker sitting away from any lede, passes one standing beside its lede, and fails closed when no file carries either', () => {
  const lede = (body) => `<!-- wp:post-title {"level":1} /-->\n\n<!-- wp:paragraph {"fontSize":"large"} -->\n<p class="has-large-font-size">${body}</p>\n<!-- /wp:paragraph -->\n`;
  const marked = `<!-- wp:post-title {"level":1} /-->\n\n${POC_MARKER}\n<!-- wp:paragraph {"fontSize":"large"} -->\n<p class="has-large-font-size">Wall and roof framing across Sonoma, Marin and Napa.</p>\n<!-- /wp:paragraph -->\n`;

  const good = judgeMarker([srcFile('themes/groves/templates/page-merch.html', marked)], RETIRED_LABEL, POC_MARKER, MARKER_LINE_WINDOW);
  assert.equal(good.ok, true, `sanity: a marker standing immediately above the paragraph it labels must pass: ${good.message}`);
  assert.match(good.message, /labels the paragraph 1 line\(s\) below it/, `the passing message must report the distance it measured: ${good.message}`);

  const kept = judgeMarker([srcFile('themes/groves/templates/page-merch.html', lede(`${RETIRED_LABEL}: shirts and hats.`))], RETIRED_LABEL, POC_MARKER, MARKER_LINE_WINDOW);
  assert.equal(kept.ok, false, 'a file that kept the visible label and added no marker must fail');
  assert.match(kept.message, /still types the retired label at line\(s\) 4/, `the failure must name the line: ${kept.message}`);

  const stranded = `${POC_MARKER}\n\n<!-- wp:group -->\n<div class="wp-block-group">\n<!-- wp:heading -->\n<h2>Merch</h2>\n<!-- /wp:heading -->\n${lede('Shirts and hats carrying the mark.')}</div>\n`;
  const away = judgeMarker([srcFile('themes/groves/templates/page-merch.html', stranded)], RETIRED_LABEL, POC_MARKER, MARKER_LINE_WINDOW);
  assert.equal(away.ok, false, 'a marker at the top of the file labels the FILE, not the sentence, and must fail');
  assert.match(away.message, /the first non-empty line within 3 line\(s\) below it opens no paragraph block/, `the failure must say what adjacency it measured: ${away.message}`);

  const emptied = judgeMarker([srcFile('themes/groves/templates/page-merch.html', lede('Shirts and hats carrying the mark, ordered by telephone.'))], RETIRED_LABEL, POC_MARKER, MARKER_LINE_WINDOW);
  assert.equal(emptied.ok, false, 'a tree where the label is gone and NO marker exists must FAIL CLOSED: an empty union cannot tell "the honesty was moved" from "the honesty was deleted"');
  assert.match(emptied.message, /FAILS CLOSED/, `the empty-union failure must say so: ${emptied.message}`);

  assert.equal(judgeMarker([], RETIRED_LABEL, POC_MARKER, MARKER_LINE_WINDOW).ok, false, 'a scan handed zero files must fail rather than pass quietly');
});

test('control rod: the law 6 check fails closed on a withheld set it could not derive, catches a leak by post slug, by seeded filename and by the derivative stem, and passes a clean set of routes', () => {
  const derived = withheldFrom({ ok: true, rows: [
    { status: 'publish', image: 'adu-occidental-1440w.jpg', slug: 'adu-occidental', trade: 'remodelling' },
    { status: 'draft', image: 'frame-walls-mark-west-1440w.jpg', slug: 'frame-walls-mark-west', trade: 'framing' },
  ] }, 'a fixture provisioner');
  assert.equal(derived.ok, true, `sanity: a fixture with one draft row must derive: ${derived.reason}`);
  // Three strings are derived and two survive: on this provisioner the stem of
  // the seeded filename, once its width suffix and extension are stripped, IS
  // the post slug, so the third token deduplicates into the first. That is a
  // property of how the client's frames are named and not a shortcut, and it
  // is asserted rather than assumed because a derivation that silently yielded
  // one token would still print a green over a scan of almost nothing.
  assert.deepEqual(derived.tokens, ['frame-walls-mark-west', 'frame-walls-mark-west-1440w.jpg'], `the derivation must yield the post slug and the seeded filename, with the derivative stem coinciding with the slug: ${derived.tokens.join(', ')}`);

  const clean = [servedPage('/a/', '<img src="/wp-content/uploads/adu-occidental-1440w.jpg" alt="x">'), servedPage('/b/', '<p>nothing withheld here</p>')];
  const ok = judgeWithheld(clean, derived);
  assert.equal(ok.ok, true, `sanity: routes referencing only published frames must pass: ${ok.message}`);
  assert.match(ok.message, /scanned 2 served route\(s\).*2 forbidden token\(s\)/s, 'the passing message must report routes and tokens');
  assert.match(ok.message, /making 4 comparison\(s\)/, 'the passing message must report the comparisons it really made, or a scan that examined nothing looks like a clean one');

  for (const [what, body] of [
    ['the post slug', '<a href="/projects/frame-walls-mark-west/">Wall framing</a>'],
    ['the seeded filename', '<img src="/wp-content/uploads/frame-walls-mark-west-1440w.jpg">'],
    ['a resized derivative off the same stem', '<img srcset="/wp-content/uploads/frame-walls-mark-west-800x450.jpg 800w">'],
  ]) {
    const leaked = judgeWithheld([servedPage('/a/', body)], derived);
    assert.equal(leaked.ok, false, `a route referencing a withheld frame by ${what} must fail`);
    assert.match(leaked.message, /LAW 6, NOT relaxed by the POC posture/, `the failure must name the law and that the POC posture does not relax it: ${leaked.message}`);
  }

  assert.equal(judgeWithheld(clean, { ok: false, reason: 'compose.yaml parsed into 0 project row(s)' }).ok, false, 'a withheld set that could not be derived must take the contract red with it, never exempt nothing quietly');
  assert.equal(judgeWithheld([], derived).ok, false, 'a scan handed zero routes must fail rather than pass quietly');
  assert.equal(withheldFrom({ ok: true, rows: [{ status: 'publish', image: 'a-1440w.jpg', slug: 'a', trade: 'framing' }] }, 'a fixture with no drafts').ok, false, 'a provisioner declaring zero drafts must refuse rather than hand back an empty forbidden list');
});

test('control rod: the law 8 check catches an enquiry form, a message box, a file upload and cart markup, and passes the site own search field exactly as this stack serves it', () => {
  const searchForm = '<form class="groves-search" role="search" method="get" action="/"><input class="groves-search__field" type="search" name="s" aria-label="Search this site" placeholder="Search the site"/><button class="wp-element-button" type="submit">Search</button></form>';

  const nav = judgeNoIntake([servedPage('/?s=framing', searchForm), servedPage('/a/', '<main>no form at all</main>')]);
  assert.equal(nav.ok, true, `the site's own search field is NAVIGATION and must pass: it is exempted by shape, role="search" over GET with nothing in it that collects: ${nav.message}`);
  assert.match(nav.message, /found 1 form element\(s\), of which 1 are the site's own search field/, `the exemption must be COUNTED and reported, never silent: ${nav.message}`);

  const prose = judgeNoIntake([servedPage('/work-with-us/', '<h2>How to apply</h2><p>There is no application form on this site and nothing on it takes your details, so the telephone is the way in.</p>')]);
  assert.equal(prose.ok, true, `law 8 is measured on MARKUP, never on prose: /work-with-us/ really carries the sentence "There is no application form on this site", and a phrase-matching rod condemns the page for saying the true thing out loud: ${prose.message}`);

  for (const [what, body] of [
    ['an enquiry form', '<form method="post" action="/send"><input type="email" name="email"><button>Send</button></form>'],
    ['a message box', '<form method="get" role="search"><textarea name="message"></textarea></form>'],
    ['a resume upload', '<form method="post"><input type="file" name="cv"></form>'],
    ['a stray message box outside any form', '<div><textarea name="tell-us"></textarea></div>'],
    ['cart markup', '<div class="wp-block-woocommerce-cart"><button class="add-to-cart">Add to cart</button></div>'],
  ]) {
    const r = judgeNoIntake([servedPage('/x/', body)]);
    assert.equal(r.ok, false, `law 8 must catch ${what}: the telephone is the only way in and a form that quietly drops an enquiry costs the client the job`);
  }

  assert.equal(judgeNoIntake([]).ok, false, 'a scan handed zero routes must fail rather than pass quietly');
});

test('control rod: this file never skips, and every judgement in it refuses a diagnostic carrying a quantity that was not a number', () => {
  const ownSource = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  // The labels below deliberately spell no construct out, and every pattern is
  // structural rather than literal, because this check reads its OWN source
  // and a check that catches itself is the ninth instrument failure.
  const SKIP_CONSTRUCTS = [
    { label: 'skip invoked on the test function', re: /\btest\s*\.\s*skip\s*\(/ },
    { label: 'skip invoked on it or describe', re: /\b(it|describe)\s*\.\s*skip\s*\(/ },
    { label: 'a skip property in a test options object', re: /\{[^\n}]*\bskip\s*:/ },
    { label: 'a todo property in a test options object', re: /\{[^\n}]*\btodo\s*:/ },
    { label: 'skip invoked on the test context', re: /\b(t|ctx|context)\s*\.\s*skip\s*\(/ },
  ];
  const found = SKIP_CONSTRUCTS.filter((c) => c.re.test(ownSource));
  assert.deepEqual(found.map((c) => c.label), [], `CONTRACT: this rod never skips. WORLD: checked ${SKIP_CONSTRUCTS.length} skip construct(s) against ${ownSource.length} bytes of this file's own source and found ${found.length}: ${found.map((c) => c.label).join(', ')}. FAILURE: a skipped assertion records no measurement and prints beside a pass, so a stack nobody could reach reads exactly like a stack that answered all ${ROUTES.routes.length} of its routes correctly.`);
  assert.ok(ownSource.includes('This rod does not skip'), `CONTRACT: the unreachable-stack path is a LOUD failure. WORLD: this file's own ${ownSource.length} bytes do not carry the sentence that says so. FAILURE: the reader of a red run must be told in the failure itself that an unmeasured route is a failed measurement, or somebody will read it as an environment problem and move on.`);

  assert.throws(() => sealed('a poisoned judgement', () => ({ ok: true, message: 'scanned undefined route(s)' }))(), /diagnostic hygiene FAILED/, 'a verdict whose message carries "undefined" must be refused rather than printed, in BOTH directions');
  assert.throws(() => sealed('a poisoned failure', () => ({ ok: false, message: 'found NaN form(s)' }))(), /diagnostic hygiene FAILED/, 'a failing verdict is refused on the same terms as a passing one, or a poisoned red looks like a real one');
  assert.throws(() => sealed('a shapeless judgement', () => 'green')(), /is not a verdict/, 'a judgement that returned something other than a verdict must throw rather than be read as a pass');
});
