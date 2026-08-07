// ===========================================================================
// LIVE RED ROD: THE SEO SPINE AS A VISITOR AND A CRAWLER ARE REALLY SERVED IT.
//
// Measured over real HTTP against a RUNNING stack. No browser: every contract
// below is a contract about BYTES IN THE DOCUMENT HEAD, and driving Chrome to
// read a <meta> tag is slower, more brittle, and has already cost this burn
// several instrument failures that had nothing to do with the subject.
//
// Runs under "npm run test:live". Base url comes from GROVES_BASE_URL,
// defaulting to http://localhost:8080. node: builtins only, no dependencies.
//
// THIS ROD NEVER SKIPS. If the stack is unreachable every assertion here FAILS
// LOUDLY, because a skip records no measurement and prints next to a pass. An
// assertion at the bottom reads this file's own source and proves no skip
// construct was smuggled in.
//
// ---------------------------------------------------------------------------
// THE MEASURED STATE THIS ROD WAS WRITTEN AGAINST, and the error it refuses to
// repeat
// ---------------------------------------------------------------------------
//
// Measured with curl, per route, before a line of this file was written:
//
//   meta description   0 on every route
//   Open Graph         0 on every route
//   JSON-LD            0 on every route
//   wp-sitemap.xml     200
//   robots.txt         200
//
// CANONICAL IS NOT ABSENT. WordPress core hooks its own rel_canonical to
// wp_head (wp-includes/default-filters.php) and ALREADY emits
// <link rel="canonical"> on SINGULAR routes: /framing/, /contact/ and
// /the-crew/ each carry one today. The FRONT PAGE and the project archive
// carry none.
//
// So the job is not "add a canonical everywhere". It is: fill the gap on the
// front page and the archives WITHOUT double emitting on the singulars. TWO
// canonical tags is a WORSE defect than one missing tag - a search engine
// resolves conflicting canonicals by ignoring both - and a rod asserting that
// "a canonical exists" would print GREEN over a page carrying two. Every
// canonical contract below therefore COUNTS, asserts EXACTLY ONE, and states
// the distribution it measured.
//
// ---------------------------------------------------------------------------
// WHERE EVERY DENOMINATOR IN THIS FILE COMES FROM
// ---------------------------------------------------------------------------
//
// THE ROUTE SET is read out of the SERVED SITEMAP at run time, never typed:
// the sitemap index is fetched, its sections are classified, the users section
// is DROPPED and the drop is COUNTED out loud, every remaining section is
// fetched, and the site root is added because the front page is a route
// whether or not core lists it. A route list typed into a test stops covering
// the page somebody adds tomorrow.
//
// THE CLIENT STRINGS a title must be traceable to - the business name and the
// service counties - are read out of compose.yaml, which is the provisioner
// that put them in the options table. They are never typed here.
//
// THE WITHHELD FRAMES are derived from the provisioner's own post_status=draft
// rows, in the shape tests/imagery.test.mjs already carries. The two names are
// never typed here, so a third frame withheld later is covered without anybody
// remembering to edit a test. The derivation FAILS CLOSED.
//
// THE DESCRIPTION BUDGET is read off the plugin's own named constants, so this
// rod and the static rod measure against the same number rather than against
// two copies that drift.
//
// ---------------------------------------------------------------------------
// WHAT THIS ROD DOES NOT SETTLE. It reads served bytes, so it cannot tell a
// derived string from a well chosen typed one. That is what
// tests/seo-derivation.test.mjs is for, and neither tier is sufficient alone:
// the static tier proves nothing is typed, this tier proves something is
// served, and the derivation law needs both.
// ===========================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';
const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const PLUGIN_DIR = path.join(REPO_ROOT, 'plugins', 'groves-details');
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');
const SELF_PATH = fileURLToPath(import.meta.url);
const STATIC_ROD = 'tests/seo-derivation.test.mjs';

// ---------------------------------------------------------------------------
// THE CONTRACT VALUES. Not thresholds: these are the contracts themselves,
// declared together so none of them can be softened quietly in the middle.
// ---------------------------------------------------------------------------
const CANONICALS_PER_ROUTE = 1;   // exactly one. Zero is a gap, two is worse.
const TITLES_PER_ROUTE = 1;
const DESCRIPTIONS_PER_ROUTE = 1;
const ROBOTS_METAS_PER_ROUTE = 1;
// The robots directive this site ships PINNED ON until launch. Written here as
// a literal ON PURPOSE and read from nothing: a rod that asked the plugin what
// it should require would print green whichever way the plugin answered, which
// is the textbook vacuous gate. At launch the plugin constant flips AND this
// rod goes red, and having to change two independent readings is what makes
// the flip a deliberate act rather than a side effect.
const PINNED_ROBOTS_DIRECTIVE = 'noindex';
// The Open Graph and Twitter properties every route owes, each exactly once.
const REQUIRED_OG = ['og:title', 'og:description', 'og:url', 'og:image', 'og:type'];
const REQUIRED_TWITTER = ['twitter:card'];

// ---------------------------------------------------------------------------
// THE FOUR THRESHOLDS. Everything else printed below is a denominator read off
// the artifact or the wire at run time.
// ---------------------------------------------------------------------------
const REQUEST_TIMEOUT_MS = 20000;
const MAX_REDIRECTS = 3;      // a canonical trailing-slash 301 is routing
const MIN_IMAGE_BYTES = 1024; // a "200" carrying less than this is an error
                              // page or a truncated write, not a photograph
const MIN_TRUNCATED = 1;      // the truncation rule must FIRE somewhere on the
                              // site, or it is a rule nobody has ever tested

// A url no record on this site can ever answer. Its response is the control
// every scan here rests on: on a WordPress with no rewrite rules EVERY url
// returns the same document, and a scan of twenty copies of one page is a scan
// of one page. This is a control, not a denominator.
const MUST_NOT_EXIST_PATH = '/zzz-this-route-cannot-exist-4471/';

const POISONED = /undefined|NaN/;

function msg(contract, world, failure) {
  const text = `CONTRACT: ${contract} WORLD: ${world} FAILURE: ${failure}`;
  const hit = POISONED.exec(text);
  if (hit !== null) {
    throw new Error(`diagnostic hygiene FAILED: a message built in ${path.relative(REPO_ROOT, SELF_PATH)} carries the text "${hit[0]}", which means a quantity it compared against was not a number. The verdict beside it is worthless in both directions and is refused rather than printed. The message was: ${text}`);
  }
  return text;
}

const cap = (list, n) => `${list.slice(0, n).join('; ')}${list.length > n ? `; and ${list.length - n} more` : ''}`;
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ===========================================================================
// MARKUP READING. Head only for <title>, <meta> and <link>: an <svg><title>
// in the body would otherwise be counted as a document title, and a rod that
// reported two titles on a page carrying one is a rod nobody can act on.
// ===========================================================================

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '-', mdash: '-', hellip: '…', rsquo: "'", lsquo: "'",
  ldquo: '"', rdquo: '"',
};

function decodeEntities(s) {
  return String(s)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => { try { return String.fromCodePoint(parseInt(h, 16)); } catch { return _; } })
    .replace(/&#(\d+);/g, (_, d) => { try { return String.fromCodePoint(Number(d)); } catch { return _; } })
    .replace(/&([a-zA-Z]+);/g, (m, n) => (Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, n) ? NAMED_ENTITIES[n] : m));
}

// WordPress texturises: the apostrophe a template types is served as &#8217;,
// and the hyphen in a title separator is served as an en dash. A scan of raw
// bytes for a typed string finds ZERO OCCURRENCES on a tree that serves it
// everywhere, and prints green. Every comparison in this file runs on a body
// normalised through here.
function normalise(s) {
  return decodeEntities(s)
    .replace(/[‘’‛′]/g, "'")
    .replace(/[“”″]/g, '"')
    // THE DASHES ARE WRITTEN AS ESCAPES, NOT AS THEMSELVES, and the reason is a second rod. This
    // line normalises every typographic dash a served page might carry down to an ASCII hyphen so a
    // comparison is not defeated by punctuation. Written as literal characters it does its job
    // perfectly and trips `no em dash (U+2014) or en dash (U+2013) appears in any file,
    // repository-wide`, which scans the WHOLE repo including its own rods and cannot know that these
    // six are the subject of the sentence rather than an author's typography. Escapes satisfy both:
    // the regex is byte-for-byte the same class, and the file carries no dash to find.
    // U+2010 hyphen, U+2011 non-breaking hyphen, U+2012 figure dash, U+2013 en, U+2014 em, U+2015 bar.
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015]/g, '-')
    .replace(/ /g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function headOf(body) {
  const open = /<head\b[^>]*>/i.exec(body);
  if (open === null) return null;
  const from = open.index + open[0].length;
  const close = body.toLowerCase().indexOf('</head>', from);
  return body.slice(from, close === -1 ? body.length : close);
}

function attrsOf(tag) {
  const out = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
  let m = re.exec(tag);
  while (m !== null) {
    out[m[1].toLowerCase()] = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
    m = re.exec(tag);
  }
  return out;
}

const tagsOf = (html, name) => (html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || []).map(attrsOf);

function titlesOf(head) {
  return (head.match(/<title\b[^>]*>([\s\S]*?)<\/title>/gi) || []).map((t) => normalise(/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(t)[1]));
}

const canonicalsOf = (head) => tagsOf(head, 'link').filter((a) => String(a.rel || '').toLowerCase().split(/\s+/).includes('canonical'));

function metaValue(head, key) {
  const k = key.toLowerCase();
  return tagsOf(head, 'meta')
    .filter((a) => String(a.property || '').toLowerCase() === k || String(a.name || '').toLowerCase() === k)
    .map((a) => (a.content === undefined ? '' : decodeEntities(a.content)));
}

const robotsMetasOf = (head) => tagsOf(head, 'meta').filter((a) => String(a.name || '').toLowerCase() === 'robots');

// The visible prose of a page: scripts and styles removed, comments removed,
// tags replaced by a space so two adjacent blocks do not fuse into one word,
// entities decoded, whitespace collapsed.
function proseOf(body) {
  return normalise(
    body
      .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<[^>]+>/g, ' '),
  );
}

// The classes WordPress itself printed on <body>. This is how a route says
// what WordPress decided it IS - a singular page, a single custom post, an
// archive, the front page - and it is read here because the alternative would
// be to classify routes by whether they carry a canonical, which is the value
// the singular contract guards. A gate that selects its subject by the thing
// it measures goes vacuous the moment the implementation changes.
function bodyClassesOf(body) {
  const m = /<body\b[^>]*\bclass\s*=\s*["']([^"']*)["']/i.exec(body);
  return m === null ? [] : m[1].split(/\s+/).filter((c) => c !== '');
}

// Singular in WordPress's own sense: a page or a single post of any type, and
// not an archive, not the front page, not a search. rel_canonical() in core is
// gated on is_singular(), so this is exactly the set core already covers.
function isSingularRoute(classes) {
  if (classes.includes('archive') || classes.includes('home') || classes.includes('search')) return false;
  return classes.includes('wp-singular') || classes.includes('single') || classes.includes('page');
}

function h1sOf(body) {
  return (body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi) || []).map((t) => normalise(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(t)[1].replace(/<[^>]+>/g, ' ')));
}

function jsonLdOf(body) {
  const blocks = body.match(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  return blocks.map((b) => {
    const inner = /<script\b[^>]*>([\s\S]*?)<\/script>/i.exec(b)[1];
    try {
      return { ok: true, raw: inner, value: JSON.parse(inner) };
    } catch (err) {
      return { ok: false, raw: inner, value: null, error: err.message };
    }
  });
}

// ===========================================================================
// SERVED BYTES.
// ===========================================================================

function requestOnce(target) {
  return new Promise((res, rej) => {
    const url = new URL(target, BASE_URL);
    const req = http.get(
      { hostname: url.hostname, port: url.port || 80, path: `${url.pathname}${url.search}`, headers: { 'user-agent': 'groves-live-seo-rod' } },
      (r) => {
        const chunks = [];
        r.on('data', (c) => chunks.push(c));
        r.on('end', () => {
          const buf = Buffer.concat(chunks);
          res({ status: r.statusCode, location: r.headers.location || null, type: r.headers['content-type'] || '', body: buf.toString('utf8'), bytes: buf.length });
        });
        r.on('error', rej);
      },
    );
    req.setTimeout(REQUEST_TIMEOUT_MS, () => { req.destroy(new Error(`no response from ${BASE_URL} within ${REQUEST_TIMEOUT_MS}ms`)); });
    req.on('error', rej);
  });
}

async function fetchOrFail(target, label) {
  const chain = [];
  let current = target;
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
    return { requested: target, label, final: current, status: res.status, type: res.type, body: res.body, bytes: res.bytes, chain: chain.join(', ') };
  }
  assert.fail(`the stack at ${BASE_URL} kept redirecting ${target} (${label}) past ${MAX_REDIRECTS} hop(s): ${chain.join(', ')}. A route that never settles was never measured.`);
  return null;
}

// ===========================================================================
// THE ROUTE SET, READ OUT OF THE SERVED SITEMAP.
// ===========================================================================

const SITEMAP_INDEX = '/wp-sitemap.xml';
const locsOf = (xml) => (xml.match(/<loc>([\s\S]*?)<\/loc>/gi) || []).map((l) => decodeEntities(/<loc>([\s\S]*?)<\/loc>/i.exec(l)[1].trim()));

function sectionOf(sitemapUrl) {
  const base = path.basename(new URL(sitemapUrl, BASE_URL).pathname);
  const users = /^wp-sitemap-users-\d+\.xml$/.exec(base);
  if (users !== null) return { kind: 'users', name: base };
  const posts = /^wp-sitemap-posts-([a-z0-9_-]+)-\d+\.xml$/.exec(base);
  if (posts !== null) return { kind: 'posts', name: base, subtype: posts[1] };
  const taxes = /^wp-sitemap-taxonomies-([a-z0-9_-]+)-\d+\.xml$/.exec(base);
  if (taxes !== null) return { kind: 'taxonomies', name: base, subtype: taxes[1] };
  return { kind: 'other', name: base };
}

const pathOf = (absoluteUrl) => {
  const u = new URL(absoluteUrl, BASE_URL);
  return `${u.pathname}${u.search}`;
};

let ROUTES = null;

async function readRouteSet() {
  if (ROUTES !== null) return ROUTES;
  const index = await fetchOrFail(SITEMAP_INDEX, 'the sitemap index');
  assert.equal(index.status, 200, msg('the sitemap index answers, because it is the artifact this whole file derives its route set from.', `${SITEMAP_INDEX} answered ${index.status} in ${index.bytes} byte(s) (${index.chain}).`, 'with no sitemap there is no derived route set, and any route list this rod invented for itself would stop covering the site the day somebody adds a page.'));

  const sections = locsOf(index.body).map((u) => ({ url: u, ...sectionOf(u) }));
  assert.ok(sections.length > 0, msg('the sitemap index lists sections.', `${SITEMAP_INDEX} answered ${index.bytes} byte(s) and parsed into ${sections.length} <loc> element(s).`, 'a sitemap this rod cannot parse yields an empty route set, and every count in this file would be a count of nothing.'));

  const dropped = sections.filter((s) => s.kind === 'users');
  const kept = sections.filter((s) => s.kind !== 'users');
  assert.ok(kept.length > 0, msg('at least one non-users section survives the drop.', `${sections.length} section(s) listed, ${dropped.length} of them users sections which are dropped, leaving ${kept.length}.`, 'an author archive is a route about a person rather than about the work, and dropping every section would leave nothing to measure.'));

  const urls = [];
  const perSection = [];
  for (const s of kept) {
    const sub = await fetchOrFail(pathOf(s.url), `the ${s.name} section`);
    assert.equal(sub.status, 200, msg('every section the index lists really answers.', `${s.name} answered ${sub.status} in ${sub.bytes} byte(s).`, 'a section listed and not served is a hole in the derived route set that nothing else would report.'));
    const found = locsOf(sub.body);
    perSection.push(`${s.name}: ${found.length} url(s)`);
    for (const u of found) urls.push({ path: pathOf(u), section: s.name, kind: s.kind, subtype: s.subtype || null });
  }

  // The site root. Core lists the front page in its posts section only under
  // some front-page configurations, so it is added here unconditionally and
  // counted out loud - the front page is the route this burn found carrying no
  // canonical at all, and a route set that could silently omit it would omit
  // the whole reason this file exists.
  const seen = new Map();
  const rootAlready = urls.some((u) => u.path === '/');
  if (!rootAlready) urls.unshift({ path: '/', section: '(added by this rod)', kind: 'front', subtype: null });
  for (const u of urls) if (!seen.has(u.path)) seen.set(u.path, u);
  const routes = [...seen.values()];

  ROUTES = {
    routes,
    dropped: dropped.length,
    droppedNames: dropped.map((d) => d.name),
    sections: sections.length,
    kept: kept.length,
    rootAlready,
    reason: `${SITEMAP_INDEX} listed ${sections.length} section(s); ${dropped.length} users section(s) were DROPPED (${dropped.length === 0 ? 'none present' : dropped.map((d) => d.name).join(', ')}) and ${kept.length} kept (${perSection.join('; ')}); the site root was ${rootAlready ? 'already listed' : 'added by this rod'}; ${urls.length} url(s) collapsed to ${routes.length} distinct route(s)`,
  };
  return ROUTES;
}

let PAGES = null;

async function readPages() {
  if (PAGES !== null) return PAGES;
  const set = await readRouteSet();
  const out = [];
  for (const r of set.routes) {
    const res = await fetchOrFail(r.path, `${r.kind} route from ${r.section}`);
    const head = headOf(res.body);
    const classes = bodyClassesOf(res.body);
    out.push({ ...r, ...res, head: head === null ? '' : head, hasHead: head !== null, prose: proseOf(res.body), h1s: h1sOf(res.body), classes, singular: isSingularRoute(classes) });
  }
  PAGES = out;
  return out;
}

let CONTROL = null;
const readControl = async () => (CONTROL !== null ? CONTROL : (CONTROL = await fetchOrFail(MUST_NOT_EXIST_PATH, 'the must-not-exist control')));

// ===========================================================================
// THE ARTIFACT ON DISK: the seeded client strings, the withheld frames, and
// the description budget the plugin declares.
// ===========================================================================

const readTextOrNull = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };
const COMPOSE_TEXT = readTextOrNull(COMPOSE_PATH);
const COMPOSE_LABEL = path.relative(REPO_ROOT, COMPOSE_PATH);

function seededFrom(text, label) {
  if (typeof text !== 'string' || text.trim() === '') return { ok: false, reason: `${label} read as ${text === null ? 'unreadable' : 'empty'}`, counties: [], blogname: null };
  const name = /wp option update blogname '([^']*)'/.exec(text);
  const raw = /wp option update groves_details_counties '(\[[^']*\])'/.exec(text);
  if (name === null || raw === null) return { ok: false, reason: `${label} (${text.length} bytes) declares ${name === null ? 'no blogname row' : 'a blogname row'} and ${raw === null ? 'no counties row' : 'a counties row'}`, counties: [], blogname: null };
  let counties = null;
  try {
    counties = JSON.parse(raw[1].replace(/\\"/g, '"'));
  } catch (err) {
    return { ok: false, reason: `${label} declares the counties as ${JSON.stringify(raw[1])}, which is not parseable JSON: ${err.message}`, counties: [], blogname: null };
  }
  if (!Array.isArray(counties) || counties.length === 0) return { ok: false, reason: `${label} declares the counties as ${JSON.stringify(raw[1])}, which parsed into no list of names`, counties: [], blogname: null };
  return { ok: true, reason: `${label} seeds the business name ${JSON.stringify(name[1])} and ${counties.length} service county name(s)`, counties: counties.map(String), blogname: name[1] };
}

const STATUS_COLUMN_RE = /^post_status=(draft|publish)$/;
const ROW_IMAGE_FILE_RE = /[A-Za-z0-9][A-Za-z0-9_.-]*\.(?:jpe?g)/gi;

function provisionerRows(text) {
  const rows = [];
  const statements = String(text === null || text === undefined ? '' : text).split(';').map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s !== '');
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

// The withheld frames, derived from the provisioner's own draft rows and never
// typed here. Every string a served page could carry one BY is collected: the
// post slug, the seeded filename, and the filename with its width suffix and
// extension stripped, because WordPress serves resized derivatives named
// <stem>-800x450.jpg off the same stem. IT FAILS CLOSED.
function withheldFrom(text, label) {
  const parsed = provisionerRows(text);
  if (parsed.rows.length === 0) {
    return { ok: false, tokens: [], drafts: [], reason: `${label} split into ${parsed.statements} statement(s), 0 of which declare post_status=draft or post_status=publish as their own first column, so the withheld set reads as EMPTY and cannot be told apart from a provisioner this rod can no longer parse` };
  }
  const nameless = parsed.rows.filter((r) => r.file === null);
  if (nameless.length > 0) {
    return { ok: false, tokens: [], drafts: [], reason: `${label} parsed into ${parsed.rows.length} project row(s) and ${nameless.length} of them declare a post status but name no image file at all` };
  }
  const drafts = parsed.rows.filter((r) => r.status === 'draft');
  if (drafts.length === 0) {
    return { ok: false, tokens: [], drafts: [], reason: `${label} parsed into ${parsed.rows.length} project row(s) of which 0 declare post_status=draft, so this contract would forbid nothing and a scan over an empty forbidden list cannot fail` };
  }
  const tokens = [];
  for (const d of drafts) {
    const stem = d.file.replace(/\.[a-z0-9]+$/i, '').replace(/-\d+w$/i, '');
    for (const t of [d.slug, d.file, stem]) if (typeof t === 'string' && t !== '' && !tokens.includes(t)) tokens.push(t);
  }
  return { ok: true, tokens, drafts, reason: `${label} parsed into ${parsed.rows.length} project row(s), ${drafts.length} of them post_status=draft, yielding ${tokens.length} forbidden token(s)` };
}

// The description budget, read off the plugin's own named constants so this
// rod and the static rod measure against ONE number.
function declaredBudget() {
  if (!fs.existsSync(PLUGIN_DIR)) return { ok: false, reason: `${path.relative(REPO_ROOT, PLUGIN_DIR)} does not exist`, max: null, ellipsis: null };
  const files = fs.readdirSync(PLUGIN_DIR).filter((n) => n.endsWith('.php')).map((n) => ({ n, text: readTextOrNull(path.join(PLUGIN_DIR, n)) || '' }));
  const grab = (name, pattern) => {
    for (const f of files) {
      const m = pattern.exec(f.text);
      if (m !== null) return { file: f.n, value: m[1] };
    }
    return null;
  };
  const max = grab('max', /(?:const\s+GROVES_SEO_DESCRIPTION_MAX_CHARS\s*=\s*|define\s*\(\s*['"]GROVES_SEO_DESCRIPTION_MAX_CHARS['"]\s*,\s*)(\d+)/);
  const ell = grab('ellipsis', /(?:const\s+GROVES_SEO_DESCRIPTION_ELLIPSIS\s*=\s*|define\s*\(\s*['"]GROVES_SEO_DESCRIPTION_ELLIPSIS['"]\s*,\s*)['"]([^'"]+)['"]/);
  if (max === null || ell === null) {
    return { ok: false, reason: `${files.length} plugin php file(s) declare ${max === null ? 'no GROVES_SEO_DESCRIPTION_MAX_CHARS' : `GROVES_SEO_DESCRIPTION_MAX_CHARS in ${max.file}`} and ${ell === null ? 'no GROVES_SEO_DESCRIPTION_ELLIPSIS' : `GROVES_SEO_DESCRIPTION_ELLIPSIS in ${ell.file}`}`, max: null, ellipsis: null };
  }
  return { ok: true, reason: `the plugin declares a maximum of ${max.value} character(s) in ${max.file} and the ellipsis ${JSON.stringify(ell.value)} in ${ell.file}`, max: Number(max.value), ellipsis: decodeEntities(ell.value) };
}

const SEEDED = seededFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const WITHHELD = withheldFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const BUDGET = declaredBudget();

// ---------------------------------------------------------------------------
// THE TWO JUDGES the contracts and the control rod both run through, so the
// control rod exercises the SAME code the real contracts do.
// ---------------------------------------------------------------------------

function judgeCanonicals(pages, origin) {
  const counts = pages.map((p) => ({ path: p.path, links: canonicalsOf(p.head) }));
  const wrong = counts.filter((c) => c.links.length !== CANONICALS_PER_ROUTE);
  const distribution = [...new Set(counts.map((c) => c.links.length))].sort((a, b) => a - b).map((n) => `${counts.filter((c) => c.links.length === n).length} route(s) carry ${n}`).join(', ');
  const mismatched = [];
  for (const c of counts) {
    for (const l of c.links) {
      const href = String(l.href || '');
      let u = null;
      try { u = new URL(href, origin); } catch { u = null; }
      if (u === null) { mismatched.push(`${c.path} carries an unparseable canonical href ${JSON.stringify(href)}`); continue; }
      if (u.origin !== origin) mismatched.push(`${c.path} canonicalises to the origin ${u.origin}, not to ${origin} which served it`);
      else if (u.pathname !== c.path.split('?')[0]) mismatched.push(`${c.path} canonicalises to the path ${u.pathname}, which is not its own`);
    }
  }
  const denominator = `examined ${pages.length} derived route(s) served from ${origin}: ${distribution === '' ? 'no counts at all' : distribution} rel=canonical link(s), ${wrong.length} route(s) off the contract of exactly ${CANONICALS_PER_ROUTE}, and ${mismatched.length} canonical(s) pointing somewhere other than the origin and path they were served from`;
  if (wrong.length > 0 || mismatched.length > 0) {
    const problems = [];
    if (wrong.length > 0) problems.push(`${wrong.length} route(s) do not carry exactly ${CANONICALS_PER_ROUTE}: ${cap(wrong.map((w) => `${w.path} carries ${w.links.length}`), 10)}`);
    if (mismatched.length > 0) problems.push(cap(mismatched, 10));
    return { ok: false, message: `${denominator}. ${problems.join('; ')}` };
  }
  return { ok: true, message: denominator };
}

function judgeWithheldTokens(haystacks, withheld) {
  if (withheld === undefined || withheld === null) {
    return { ok: false, message: `the withheld set is HANDED to this judge by its caller, and this call passed none at all (${withheld === undefined ? 'the argument was omitted' : 'the argument was null'}), so nothing is exempted and no coverage is reported` };
  }
  if (withheld.ok !== true) {
    return { ok: false, message: `the withheld set could not be derived: ${withheld.reason}. With no readable carve-out this judge can justify no exemption and refuses rather than passing surfaces it cannot classify` };
  }
  const hits = [];
  for (const h of haystacks) {
    for (const t of withheld.tokens) {
      if (String(h.value).includes(t)) hits.push(`${h.where} carries the withheld token ${JSON.stringify(t)} in ${JSON.stringify(String(h.value).slice(0, 160))}`);
    }
  }
  const denominator = `scanned ${haystacks.length} surface value(s) against ${withheld.tokens.length} forbidden token(s) derived from ${withheld.drafts.length} post_status=draft row(s) - ${withheld.reason}`;
  if (hits.length > 0) return { ok: false, message: `${denominator}: ${hits.length} occurrence(s). ${cap(hits, 10)}` };
  return { ok: true, message: `${denominator}: 0 occurrence(s)` };
}

const ORIGIN = new URL(BASE_URL).origin;

// ===========================================================================
// THE CONTRACTS.
// ===========================================================================

test('seo surface: the route set is read out of the served sitemap index, the users section is dropped and the drop is counted, and every route on it answers with bytes of its own rather than with the bytes a url that cannot exist answers', async () => {
  const set = await readRouteSet();
  const pages = await readPages();
  const control = await readControl();

  assert.equal(pages.length, set.routes.length, msg('every derived route is fetched, because a route nobody fetched cannot fail any contract in this file.', `${set.reason}, and ${pages.length} of ${set.routes.length} were read.`, 'a route set larger than the set really measured makes every denominator below a claim rather than a count.'));

  const authorRoutes = pages.filter((p) => /\/author\//.test(p.path));
  assert.equal(authorRoutes.length, 0, msg(`the users section is DROPPED from the route set and the drop is COUNTED, so a reader can tell an author archive that was excluded from one that was never there.`, `${set.dropped} users section(s) were dropped (${set.dropped === 0 ? 'the index listed none' : set.droppedNames.join(', ')}) out of ${set.sections} listed section(s), and ${authorRoutes.length} of the ${pages.length} surviving route(s) still look like author archives.`, 'an author archive is a route about a person rather than about the work, and it carries none of the derived values this file is stated over.'));

  const bad = pages.filter((p) => p.status !== 200).map((p) => `${p.path} answered ${p.status} (${p.chain})`);
  assert.equal(bad.length, 0, msg('every route the sitemap advertises really serves a document.', `fetched ${pages.length} derived route(s) and ${bad.length} did not answer 200.`, `a url a sitemap hands a crawler and the server then refuses is a broken promise nobody on the site can see: ${cap(bad, 8)}.`));

  const noHead = pages.filter((p) => !p.hasHead).map((p) => p.path);
  assert.equal(noHead.length, 0, msg('every route serves a document head, since that is where every contract in this file is measured.', `${pages.length} route(s) fetched, ${noHead.length} of them serving no <head> this rod could find.`, `a route with no head has nowhere to put a title, a canonical or a description, and would be silently exempt from every count below: ${cap(noHead, 8)}.`));

  const identical = pages.filter((p) => p.body === control.body).map((p) => p.path);
  const shortest = Math.min(...pages.map((p) => p.bytes));
  assert.equal(
    identical.length,
    0,
    msg(
      `routing on this site really exists, so a mapped route answers with its own bytes rather than with the bytes ${MUST_NOT_EXIST_PATH} answers. This is the control every count in this file rests on: on a WordPress with no rewrite rules EVERY url returns the same document, and a scan of ${pages.length} copies of one page is a scan of one page.`,
      `fetched ${pages.length} derived route(s), ${shortest} bytes at the shortest, against a control answering ${control.status} in ${control.bytes} byte(s); ${set.reason}.`,
      `${identical.length} route(s) are byte identical to a url that cannot exist: ${cap(identical, 10)}. Every denominator in this file would be vacuous.`,
    ),
  );
});

test('seo surface: every route serves exactly one non-empty title element in its document head', async () => {
  const pages = await readPages();
  const counts = pages.map((p) => ({ path: p.path, titles: titlesOf(p.head) }));
  const wrong = counts.filter((c) => c.titles.length !== TITLES_PER_ROUTE || c.titles.some((t) => t === ''));
  const distribution = [...new Set(counts.map((c) => c.titles.length))].sort((a, b) => a - b).map((n) => `${counts.filter((c) => c.titles.length === n).length} route(s) carry ${n}`).join(', ');
  assert.equal(
    wrong.length,
    0,
    msg(
      `every route serves exactly ${TITLES_PER_ROUTE} non-empty <title>. This is pinned BEFORE the SEO spine lands rather than after, because the same hook that fills the front page's missing canonical is the hook that could add a second title beside the theme's, and a rod written afterwards would be pinning whatever shipped.`,
      `examined the document head of ${pages.length} derived route(s): ${distribution === '' ? 'no counts at all' : distribution} title element(s).`,
      `${wrong.length} route(s) off the contract: ${cap(wrong.map((w) => `${w.path} carries ${w.titles.length} (${JSON.stringify(w.titles.slice(0, 2))})`), 10)}. Two titles in one head is a document whose name depends on which one the reader's parser picked.`,
    ),
  );
});

test('seo surface: exactly one rel=canonical link is served per route across the whole derived route set, and each one names the origin the page was served from and that route own path, because two conflicting canonicals is a worse defect than one missing tag', async () => {
  const pages = await readPages();
  const set = await readRouteSet();
  const verdict = judgeCanonicals(pages, ORIGIN);
  assert.ok(
    verdict.ok,
    msg(
      `every route carries exactly ${CANONICALS_PER_ROUTE} rel=canonical, built from home_url() and the permalink so that it names the origin that served it. Core's own rel_canonical already covers the SINGULAR routes today and the front page and the archives carry NONE, so this one assertion is red for two different reasons at once and both of them matter: a missing canonical lets an engine pick its own preferred url, and a DOUBLE canonical - core's plus the plugin's - is resolved by ignoring both, which is strictly worse. A rod asserting only that "a canonical exists" would print green over a page carrying two.`,
      `${verdict.message}. The route set: ${set.reason}.`,
      'until every route carries exactly one canonical naming its own origin and path, the site is telling crawlers either nothing or two contradictory things, and no typed domain may ever appear in either answer or the whole set breaks on the day this site leaves this host.',
    ),
  );
});

test('seo surface: every singular route core already canonicalises still serves exactly one canonical, so the plugin filled the gap on the front page and the archives without adding a second tag beside core own', async () => {
  const pages = await readPages();
  // Singular = what WORDPRESS says the route is, read off the classes core
  // printed on <body>. Never from the canonical count: core's rel_canonical is
  // gated on is_singular(), so this is the set core already covers, and a
  // subset chosen by the value under contract is the textbook vacuous gate.
  const singulars = pages.filter((p) => p.singular);
  const shape = [...new Set(pages.map((p) => (p.singular ? 'singular' : 'not singular')))].map((k) => `${pages.filter((p) => (p.singular ? 'singular' : 'not singular') === k).length} ${k}`).join(', ');
  assert.ok(
    singulars.length > 0,
    msg(
      "this contract is stated over the routes WordPress core already canonicalises, and they are identified by the classes core itself printed on <body> - core's rel_canonical is gated on is_singular() - rather than by whether they happen to carry a canonical.",
      `${pages.length} derived route(s) classify as ${shape === '' ? 'nothing at all' : shape}; the classes on the first route are ${JSON.stringify(pages.length > 0 ? pages[0].classes.slice(0, 8) : [])}.`,
      'with no singular routes there is nothing to double-emit onto, and this tripwire would print green over any implementation at all.',
    ),
  );
  const verdict = judgeCanonicals(singulars, ORIGIN);
  assert.ok(
    verdict.ok,
    msg(
      `singular routes carry exactly ${CANONICALS_PER_ROUTE} canonical TODAY, emitted by core's rel_canonical hook. They must still carry exactly one afterwards. This is reported apart from the whole-set contract so a reader can tell the two failures apart: the whole-set rod going red means a gap somewhere, THIS rod going red means the plugin added a second tag beside core's and made the singulars worse than it found them.`,
      verdict.message,
      "a plugin that hooks wp_head without calling remove_action( 'wp_head', 'rel_canonical' ) first serves two canonicals on every one of these routes, and a search engine resolves the conflict by ignoring both.",
    ),
  );
});

test('seo surface: every route title is traceable to the same three derived sources - the site name the installation carries, the service area the plugin counties option carries, and the route own subject - and no two routes share a title', async () => {
  const pages = await readPages();
  assert.ok(SEEDED.ok, msg('the business name and the service counties a title must be traceable to are READ OUT OF the provisioner that seeded them into the options table, never typed here.', SEEDED.reason, 'a rod carrying its own copy of the client\'s counties stops covering them the day the client adds a fourth, and would let a future author green this by editing a test.'));

  const business = normalise(SEEDED.blogname);
  const counties = SEEDED.counties.map(normalise);

  // The counties really are in the served world, not merely in compose: the
  // licence block renders them. Checked here so the traceability below is
  // against a value a reader can see rather than against a file on disk.
  const countyOnPage = pages.filter((p) => counties.some((c) => new RegExp(`\\b${esc(c)}\\b`).test(p.prose))).length;

  const rows = pages.map((p) => {
    const titles = titlesOf(p.head);
    const title = titles.length > 0 ? titles[0] : '';
    return {
      path: p.path,
      title,
      hasBusiness: title !== '' && title.includes(business),
      county: counties.find((c) => title.includes(c)) || null,
      h1: p.h1s.length > 0 ? p.h1s[0] : null,
      hasSubject: p.h1s.length > 0 && title !== '' && title.toLowerCase().includes(p.h1s[0].toLowerCase()),
    };
  });

  const withH1 = rows.filter((r) => r.h1 !== null);
  const noBusiness = rows.filter((r) => !r.hasBusiness).map((r) => `${r.path} -> ${JSON.stringify(r.title)}`);
  const noCounty = rows.filter((r) => r.county === null).map((r) => `${r.path} -> ${JSON.stringify(r.title)}`);
  const noSubject = withH1.filter((r) => !r.hasSubject).map((r) => `${r.path} -> title ${JSON.stringify(r.title)} does not carry its own h1 ${JSON.stringify(r.h1)}`);
  const byTitle = new Map();
  for (const r of rows) byTitle.set(r.title, [...(byTitle.get(r.title) || []), r.path]);
  const shared = [...byTitle.entries()].filter(([, ps]) => ps.length > 1).map(([t, ps]) => `${JSON.stringify(t)} is served by ${ps.length} route(s): ${ps.join(', ')}`);

  const denominator = `examined ${rows.length} derived route(s) against ${SEEDED.reason}: ${rows.length - noBusiness.length} carry the site name, ${rows.length - noCounty.length} carry at least one of the ${counties.length} service county name(s), ${withH1.length} carry an h1 at all and ${withH1.length - noSubject.length} of those carry it in the title, ${byTitle.size} distinct title(s) across ${rows.length} route(s), and ${countyOnPage} route(s) render a county name in their own visible prose so the service area is a served fact rather than only a line in the provisioner`;
  const problems = [];
  if (noBusiness.length > 0) problems.push(`${noBusiness.length} route(s) carry no site name: ${cap(noBusiness, 6)}`);
  if (noCounty.length > 0) problems.push(`${noCounty.length} route(s) carry no service county: ${cap(noCounty, 6)}`);
  if (noSubject.length > 0) problems.push(`${noSubject.length} route(s) do not carry their own subject: ${cap(noSubject, 6)}`);
  if (shared.length > 0) problems.push(`${shared.length} title(s) are shared by more than one route: ${cap(shared, 6)}`);

  assert.equal(
    problems.length,
    0,
    msg(
      "a trade sheet's title is BUILT: the trade term, plus the business name blogname carries, plus the service area the plugin's counties option carries. No page gets a hand written title, which is why the test is traceability in three directions rather than \"the title is not empty\" - that has a denominator of one and measures nothing. Distinctness is asserted in the same breath because a derived title that comes out the same for two routes is a derivation that dropped the segment telling them apart, and duplicate titles are the classic way a service page and its taxonomy archive cannibalise each other.",
      denominator,
      problems.join('; '),
    ),
  );
});

test('seo surface: every route serves exactly one non-empty meta description, within the maximum the plugin declares, and no two routes share one', async () => {
  const pages = await readPages();
  assert.ok(BUDGET.ok, msg('the description budget is read off the plugin\'s own named constants, so this rod and the static rod measure against ONE number rather than two copies that drift.', BUDGET.reason, `a length this rod chose for itself would be a second budget, and the one that loses is invisible until a description comes out the wrong size. The green author owes GROVES_SEO_DESCRIPTION_MAX_CHARS and GROVES_SEO_DESCRIPTION_ELLIPSIS in plugins/groves-details/, and ${STATIC_ROD} states their full contract.`));

  const rows = pages.map((p) => ({ path: p.path, values: metaValue(p.head, 'description').map(normalise) }));
  const wrongCount = rows.filter((r) => r.values.length !== DESCRIPTIONS_PER_ROUTE);
  const empty = rows.filter((r) => r.values.length === DESCRIPTIONS_PER_ROUTE && r.values[0] === '');
  const tooLong = rows.filter((r) => r.values.length === DESCRIPTIONS_PER_ROUTE && r.values[0].length > BUDGET.max);
  const byText = new Map();
  for (const r of rows) for (const v of r.values) byText.set(v, [...(byText.get(v) || []), r.path]);
  const shared = [...byText.entries()].filter(([t, ps]) => t !== '' && ps.length > 1).map(([t, ps]) => `${JSON.stringify(t.slice(0, 80))} is served by ${ps.length} route(s): ${ps.join(', ')}`);

  const denominator = `examined ${pages.length} derived route(s) against ${BUDGET.reason}: ${rows.filter((r) => r.values.length === DESCRIPTIONS_PER_ROUTE).length} carry exactly ${DESCRIPTIONS_PER_ROUTE} meta description, ${rows.filter((r) => r.values.length === 0).length} carry none, ${rows.filter((r) => r.values.length > 1).length} carry more than one, ${empty.length} carry an empty one, ${tooLong.length} exceed the declared maximum of ${BUDGET.max} character(s), and ${byText.size} distinct description(s) were served across ${pages.length} route(s)`;
  const problems = [];
  if (wrongCount.length > 0) problems.push(`${wrongCount.length} route(s) do not carry exactly ${DESCRIPTIONS_PER_ROUTE}: ${cap(wrongCount.map((r) => `${r.path} carries ${r.values.length}`), 8)}`);
  if (empty.length > 0) problems.push(`${empty.length} route(s) carry an EMPTY description: ${cap(empty.map((r) => r.path), 8)}`);
  if (tooLong.length > 0) problems.push(`${tooLong.length} route(s) exceed the declared maximum: ${cap(tooLong.map((r) => `${r.path} at ${r.values[0].length} character(s)`), 8)}`);
  if (shared.length > 0) problems.push(`${shared.length} description(s) are shared by more than one route: ${cap(shared, 6)}`);

  assert.equal(
    problems.length,
    0,
    msg(
      "a description is DERIVED from the page's own content or from its term description, cut at the declared maximum. No page gets a hand written one, and distinctness is part of the same contract: one sentence repeated across every route is a typed description wearing a derivation's clothes, present on every page and traceable to none of them.",
      denominator,
      problems.join('; '),
    ),
  );
});

test('seo surface: the description truncation rule really fires - every truncated description ends with the declared ellipsis, stays within the declared maximum, and its cut lands on a word boundary of prose the page itself serves', async () => {
  const pages = await readPages();
  assert.ok(BUDGET.ok, msg("the truncation rule's maximum and ellipsis are read off the plugin's own named constants.", BUDGET.reason, `with no declared rule this rod cannot tell a truncated description from a short one, and the whole contract would have no subjects. ${STATIC_ROD} states the full constant contract.`));

  const served = pages.map((p) => ({ path: p.path, prose: p.prose, values: metaValue(p.head, 'description').map(normalise) })).filter((r) => r.values.length > 0 && r.values[0] !== '');
  const ellipsis = normalise(BUDGET.ellipsis);
  const truncated = served.filter((r) => r.values[0].endsWith(ellipsis));

  assert.ok(
    truncated.length >= MIN_TRUNCATED,
    msg(
      `the truncation rule FIRES on this site. A rule that never fires is a rule nobody has ever tested, and it would ship as a green over a branch no request has taken.`,
      `${served.length} of ${pages.length} derived route(s) serve a non-empty description, and ${truncated.length} of them end with the declared ellipsis ${JSON.stringify(ellipsis)} against a declared maximum of ${BUDGET.max} character(s); the longest served description is ${served.length === 0 ? 0 : Math.max(...served.map((r) => r.values[0].length))} character(s).`,
      `fewer than ${MIN_TRUNCATED} truncated description(s) across all ${pages.length} derived route(s) means the cut never happened anywhere on this site, so the boundary rule below is stated over nothing and would print green over a truncation that has never once run.`,
    ),
  );

  const problems = [];
  let traceable = 0;
  let boundaryOk = 0;
  for (const r of truncated) {
    const full = r.values[0];
    const body = full.slice(0, full.length - ellipsis.length).trim();
    if (full.length > BUDGET.max) problems.push(`${r.path} serves ${full.length} character(s) including the ellipsis, over the declared maximum of ${BUDGET.max}`);
    if (body === '') { problems.push(`${r.path} serves an ellipsis with nothing in front of it`); continue; }
    const at = r.prose.indexOf(body);
    if (at === -1) {
      problems.push(`${r.path} serves a truncated description this rod could not find anywhere in the page's own visible prose (${r.prose.length} character(s) of it), so the sentence is not traceable to anything a reader can see: ${JSON.stringify(body.slice(0, 100))}`);
      continue;
    }
    traceable += 1;
    const next = r.prose[at + body.length];
    if (next !== undefined && !/\s/.test(next)) {
      problems.push(`${r.path} cut mid-word: the source continues ${JSON.stringify(r.prose.slice(at + body.length, at + body.length + 20))} immediately after ${JSON.stringify(body.slice(-24))}`);
    } else {
      boundaryOk += 1;
    }
  }

  assert.equal(
    problems.length,
    0,
    msg(
      `a description longer than the declared maximum is cut at the declared boundary: it ends with the declared ellipsis, the whole string stays inside the maximum, and the cut lands on a WORD boundary - the source text continues with whitespace at exactly the point the description stopped. A cut that lands mid-word tells a reader the sentence was chopped by a machine that did not read it.`,
      `${truncated.length} of ${served.length} served description(s) are truncated, measured against a declared maximum of ${BUDGET.max} character(s) and the declared ellipsis ${JSON.stringify(ellipsis)}: ${traceable} of ${truncated.length} are traceable to prose the page itself serves, and ${boundaryOk} of ${traceable} traceable one(s) cut on a word boundary.`,
      problems.join('; '),
    ),
  );
});

test('seo surface: every route carries the Open Graph and Twitter properties exactly once each, and og:url agrees byte for byte with that route own canonical', async () => {
  const pages = await readPages();
  const required = [...REQUIRED_OG, ...REQUIRED_TWITTER];
  const problems = [];
  let filled = 0;
  const slots = pages.length * required.length;
  const mismatchedUrls = [];
  for (const p of pages) {
    for (const key of required) {
      const values = metaValue(p.head, key);
      if (values.length === 1 && String(values[0]).trim() !== '') filled += 1;
      else problems.push(`${p.path} carries ${values.length} ${key}${values.length === 1 ? ' and it is empty' : ''}`);
    }
    const og = metaValue(p.head, 'og:url');
    const canon = canonicalsOf(p.head).map((l) => String(l.href || ''));
    if (og.length === 1 && canon.length === 1 && og[0] !== canon[0]) {
      mismatchedUrls.push(`${p.path} declares og:url ${JSON.stringify(og[0])} against a canonical of ${JSON.stringify(canon[0])}`);
    }
  }
  const denominator = `examined ${pages.length} derived route(s) against ${required.length} required propert(ies) each (${required.join(', ')}), which is ${slots} slot(s) in total: ${filled} filled exactly once with a non-empty value, ${slots - filled} not; and ${mismatchedUrls.length} route(s) where a single og:url and a single canonical disagree`;
  assert.equal(
    problems.length + mismatchedUrls.length,
    0,
    msg(
      "a link preview is the first thing a stranger sees of this business, and it is assembled from these properties or from whatever the crawler guesses. og:url agrees with the canonical byte for byte because two different answers to \"what is this page\" on one page is the same defect as two canonicals, one step further out.",
      denominator,
      [problems.length > 0 ? `${problems.length} missing or duplicated slot(s): ${cap(problems, 10)}` : '', mismatchedUrls.length > 0 ? cap(mismatchedUrls, 6) : ''].filter((s) => s !== '').join('; '),
    ),
  );
});

test('seo surface: every route declares exactly one og:image and every one of them is fetched and answers 200 with real image bytes', async () => {
  const pages = await readPages();
  const rows = pages.map((p) => ({ path: p.path, urls: metaValue(p.head, 'og:image').filter((v) => String(v).trim() !== '') }));
  const wrong = rows.filter((r) => r.urls.length !== 1);
  assert.equal(
    wrong.length,
    0,
    msg(
      "every route declares exactly one og:image: the post's own featured image where it has one, the stated default where it does not.",
      `examined ${pages.length} derived route(s): ${rows.filter((r) => r.urls.length === 1).length} declare exactly one og:image, ${rows.filter((r) => r.urls.length === 0).length} declare none, ${rows.filter((r) => r.urls.length > 1).length} declare more than one.`,
      `${wrong.length} route(s) off the contract: ${cap(wrong.map((r) => `${r.path} declares ${r.urls.length}`), 10)}. A page with no og:image gets a preview card with a blank rectangle where a framed house should be; a page with two gets whichever the crawler picked.`,
    ),
  );

  const broken = [];
  let ok = 0;
  for (const r of rows) {
    const res = await fetchOrFail(pathOf(r.urls[0]), `the og:image declared by ${r.path}`);
    if (res.status !== 200) broken.push(`${r.path} declares ${JSON.stringify(r.urls[0])}, which answers ${res.status}`);
    else if (res.bytes < MIN_IMAGE_BYTES) broken.push(`${r.path} declares ${JSON.stringify(r.urls[0])}, which answers 200 in only ${res.bytes} byte(s) with content-type ${JSON.stringify(res.type)}`);
    else if (!/^image\//i.test(res.type)) broken.push(`${r.path} declares ${JSON.stringify(r.urls[0])}, which answers 200 in ${res.bytes} byte(s) but with content-type ${JSON.stringify(res.type)} rather than an image type`);
    else ok += 1;
  }
  assert.equal(
    broken.length,
    0,
    msg(
      `a declared og:image is FETCHED, because a template can name a path the server answers with a 404 or with an HTML error page while the page around it still returns 200 - and the failure is invisible on the site itself, visible only in somebody else's timeline.`,
      `fetched ${rows.length} declared og:image url(s), one per derived route, against a floor of ${MIN_IMAGE_BYTES} byte(s) and an image/* content type: ${ok} answered with real image bytes.`,
      `${broken.length} declared og:image(s) do not resolve to a photograph: ${cap(broken, 8)}.`,
    ),
  );
});

test('seo surface: no og:image, no twitter image, no schema image and no sitemap url anywhere on this site names a frame the provisioner withholds, and the withheld set is derived from the provisioner rather than typed into this rod', async () => {
  const pages = await readPages();
  const set = await readRouteSet();
  assert.ok(WITHHELD.ok, msg('the withheld set is READ OUT OF the provisioner, so a third frame withheld later is covered without anybody remembering to edit a test.', WITHHELD.reason, 'with no readable carve-out this contract forbids nothing, and a scan over an empty forbidden list cannot fail. THEME LAW 6 fails CLOSED here on purpose: the direction that fails costs a real person their photograph on the open internet.'));

  const haystacks = [];
  for (const p of pages) {
    for (const key of ['og:image', 'og:image:secure_url', 'twitter:image', 'twitter:image:src']) {
      for (const v of metaValue(p.head, key)) haystacks.push({ where: `${p.path} ${key}`, value: v });
    }
    for (const b of jsonLdOf(p.body)) haystacks.push({ where: `${p.path} JSON-LD block`, value: b.raw });
  }
  const ogSlots = pages.reduce((n, p) => n + metaValue(p.head, 'og:image').length, 0);
  const ldBlocks = pages.reduce((n, p) => n + jsonLdOf(p.body).length, 0);

  // The og:image denominator must not be empty, or this scan passes because
  // there is nothing to scan rather than because nothing is wrong. That is the
  // vacuous gate this repo has already shipped three species of.
  assert.equal(
    ogSlots,
    pages.length,
    msg(
      'this scan has a real denominator: one og:image per derived route.',
      `${pages.length} derived route(s) declare ${ogSlots} og:image value(s) and carry ${ldBlocks} JSON-LD block(s), giving ${haystacks.length} surface value(s) to scan.`,
      `a law 6 scan over ${ogSlots} og:image value(s) would print green because there is nothing to look at, not because nothing is wrong. The og:image contract has to land first for this one to mean anything.`,
    ),
  );

  const onPages = judgeWithheldTokens(haystacks, WITHHELD);
  assert.ok(onPages.ok, msg('THEME LAW 6 is NOT relaxed by the POC posture: the withheld frames appear on NO surface, og:image, twitter image and schema ImageObject included. An og:image is the one surface that reaches a stranger without anybody visiting the page, so a withheld frame there is published further than any page could publish it.', onPages.message, 'withheld from the record and served in a link preview at the same time is not withholding at all.'));

  // The sitemap is the other surface a crawler reads, and it is served from
  // the same stack: a draft post must not be listed there either.
  const sitemapHaystacks = [];
  const index = await fetchOrFail(SITEMAP_INDEX, 'the sitemap index');
  for (const s of locsOf(index.body)) {
    if (/wp-sitemap-users-\d+\.xml$/.test(s)) continue;
    const sub = await fetchOrFail(pathOf(s), `the ${path.basename(pathOf(s))} section`);
    for (const u of locsOf(sub.body)) sitemapHaystacks.push({ where: `${path.basename(pathOf(s))} <loc>`, value: u });
  }
  const inSitemap = judgeWithheldTokens(sitemapHaystacks, WITHHELD);
  assert.ok(
    inSitemap.ok,
    msg(
      'the sitemap hands a crawler a list of urls to go and read, so a withheld frame named there is an invitation to fetch it. The withheld frames are reachable by DIRECT URL on this stack - draft hides the post, not the file - which is exactly why nothing may ever hand out the address.',
      `${inSitemap.message}; the route set this was measured beside: ${set.reason}.`,
      'a url in a sitemap is a url a crawler will fetch, index and cache, and no post status on the WordPress side prevents any of that once the address is public.',
    ),
  );
});

test('seo surface: every route serves exactly one robots meta and it names noindex, because the scaffolding ships built and serving while the site is held back until launch', async () => {
  const pages = await readPages();
  const rows = pages.map((p) => ({ path: p.path, metas: robotsMetasOf(p.head).map((a) => String(a.content || '').toLowerCase()) }));
  const wrongCount = rows.filter((r) => r.metas.length !== ROBOTS_METAS_PER_ROUTE);
  const notWithheld = rows.filter((r) => r.metas.length === ROBOTS_METAS_PER_ROUTE && !r.metas[0].split(/\s*,\s*/).includes(PINNED_ROBOTS_DIRECTIVE));

  const denominator = `examined ${pages.length} derived route(s): ${rows.filter((r) => r.metas.length === ROBOTS_METAS_PER_ROUTE).length} carry exactly ${ROBOTS_METAS_PER_ROUTE} robots meta, ${rows.filter((r) => r.metas.length === 0).length} carry none, ${rows.filter((r) => r.metas.length > 1).length} carry more than one, and ${rows.length - notWithheld.length - wrongCount.length} of them name ${JSON.stringify(PINNED_ROBOTS_DIRECTIVE)} in their directive list`;
  const problems = [];
  if (wrongCount.length > 0) problems.push(`${wrongCount.length} route(s) do not carry exactly ${ROBOTS_METAS_PER_ROUTE} robots meta: ${cap(wrongCount.map((r) => `${r.path} carries ${r.metas.length}`), 8)}`);
  if (notWithheld.length > 0) problems.push(`${notWithheld.length} route(s) carry a robots meta that does not name ${JSON.stringify(PINNED_ROBOTS_DIRECTIVE)}: ${cap(notWithheld.map((r) => `${r.path} -> ${JSON.stringify(r.metas[0])}`), 8)}`);

  assert.equal(
    problems.length,
    0,
    msg(
      `the operator's ruling: the full AEO scaffolding is BUILT and SERVING, ${JSON.stringify(PINNED_ROBOTS_DIRECTIVE)} is pinned on until launch, and launch is ONE DOCUMENTED LINE. TO INVERT THIS ROD AT LAUNCH: change ${JSON.stringify(PINNED_ROBOTS_DIRECTIVE)} in the PINNED_ROBOTS_DIRECTIVE constant at the top of this file to the directive the launched site ships, in the SAME commit that flips GROVES_SEO_INDEXABLE in the plugin. The directive is written here as a literal and read from NOTHING: a rod that asked the plugin what to require would print green whichever way the plugin answered. Two independent readings that must be changed together is what makes the flip a deliberate act instead of a side effect.`,
      denominator,
      `${problems.join('; ')}. The domain is still a casino farm and there is no deployment: a route inviting an engine in today is a route inviting it to record somebody else's content under this client's name.`,
    ),
  );
});

test('control rod: the canonical counter and the withheld judge this file rests on each prove BOTH directions over fixtures, so a green above is a measurement rather than an instrument that cannot fail', () => {
  const page = (head) => ({ path: '/fixture/', head, kind: 'posts', section: 'fixture' });

  // --- the canonical counter ----------------------------------------------
  const one = judgeCanonicals([page(`<link rel="canonical" href="${ORIGIN}/fixture/" />`)], ORIGIN);
  assert.equal(one.ok, true, msg(`exactly ${CANONICALS_PER_ROUTE} canonical naming the served origin and the route's own path PASSES.`, `the judge answered ok=${one.ok}: ${one.message}`, 'a counter that can never pass looks exactly like a healthy red, and the only way to green it would be to ship no canonical at all.'));

  const none = judgeCanonicals([page('<link rel="stylesheet" href="/x.css" />')], ORIGIN);
  assert.equal(none.ok, false, msg('ZERO canonicals FAILS - this is the front page and the project archive on this tree today.', `the judge answered ok=${none.ok}: ${none.message}`, 'a gap nothing reports is a gap that ships.'));
  assert.match(none.message, /carry 0/, 'the failure must state the count it saw, not merely that something was wrong');

  const two = judgeCanonicals([page(`<link rel="canonical" href="${ORIGIN}/fixture/" /><link rel="canonical" href="${ORIGIN}/fixture/" />`)], ORIGIN);
  assert.equal(
    two.ok,
    false,
    msg(
      'TWO canonicals FAILS, and this is the direction the whole file is built around: a rod asserting that "a canonical exists" would print GREEN on this exact fixture, because one is present. A search engine resolves two conflicting canonicals by ignoring both, so this is a worse defect than the missing one above.',
      `the judge answered ok=${two.ok}: ${two.message}`,
      'a counter that only checks presence cannot tell the healthiest page on the site from the most broken one.',
    ),
  );
  assert.match(two.message, /carry 2/, 'the failure must state that it counted two, so a reader can tell a double emission from an absence');

  const foreign = judgeCanonicals([page('<link rel="canonical" href="http://a-host-this-stack-is-not.example/fixture/" />')], ORIGIN);
  assert.equal(foreign.ok, false, msg('a single canonical naming a DIFFERENT origin FAILS, which is precisely what a typed domain looks like once the site moves.', `the judge answered ok=${foreign.ok}: ${foreign.message}`, 'a canonical pointing at another host tells every engine that the real copy of this page is somewhere else, and this is the failure that only appears after a cutover, when nobody is looking.'));

  const wrongPath = judgeCanonicals([page(`<link rel="canonical" href="${ORIGIN}/some-other-page/" />`)], ORIGIN);
  assert.equal(wrongPath.ok, false, msg("a single canonical on the right origin but naming another route's path FAILS.", `the judge answered ok=${wrongPath.ok}: ${wrongPath.message}`, 'a whole site canonicalising to one url is how an entire catalogue disappears from an index while every page still returns 200.'));

  // --- the withheld judge -------------------------------------------------
  assert.ok(WITHHELD.ok, msg("this control rod builds its fixtures out of the REAL provisioner's own draft rows, so the judge is proved against the same tokens it meets in production.", WITHHELD.reason, 'a control rod over an invented carve-out proves the fixture, not the instrument.'));
  const forbidden = WITHHELD.tokens[0];
  const caught = judgeWithheldTokens([{ where: 'fixture og:image', value: `${ORIGIN}/wp-content/uploads/2026/08/${forbidden}-800x450.jpg` }], WITHHELD);
  assert.equal(caught.ok, false, msg('a surface naming a withheld frame is caught, including through a WordPress resized derivative built off the same stem.', `the judge answered ok=${caught.ok}: ${caught.message}`, 'a scan that only matched the exact seeded filename would miss every derivative WordPress generates, which is every size a link preview actually uses.'));
  assert.match(caught.message, new RegExp(esc(forbidden)), 'the failure must NAME the withheld token it caught, because a count nobody can check against the provisioner is not actionable');

  const clean = judgeWithheldTokens([{ where: 'fixture og:image', value: `${ORIGIN}/wp-content/themes/groves/assets/images/a-frame-that-is-not-withheld-1440w.jpg` }], WITHHELD);
  assert.equal(clean.ok, true, msg('a surface naming no withheld frame passes, with its denominator stated.', `the judge answered ok=${clean.ok}: ${clean.message}`, 'a judge that refuses everything would force the site to serve no images at all to go green.'));
  assert.match(clean.message, /forbidden token\(s\)/, 'the pass must state how many tokens it was measured against, or a carve-out could shrink to nothing unseen');

  for (const [label, broken] of [
    ['an empty provisioner', ''],
    ['a provisioner with no status column', 'wp option update blogname X; wp theme activate groves'],
    ['a provisioner whose every row is published', WITHHELD.drafts.map((d) => d.statement.replace('post_status=draft', 'post_status=publish')).join('; ')],
  ]) {
    const w = withheldFrom(broken, 'fixture.yaml');
    assert.equal(w.ok, false, msg(`${label} yields NO usable withheld set.`, `the derivation returned ok=${w.ok} with ${w.tokens.length} forbidden token(s).`, 'a source this rod cannot read, or one declaring nothing withheld at all, must never be reported as a carve-out it can trust - a scan over an empty forbidden list cannot fail.'));
    const refused = judgeWithheldTokens([{ where: 'fixture', value: 'anything at all' }], w);
    assert.equal(refused.ok, false, msg(`with ${label} the judge REFUSES rather than exempting anything.`, `it answered ok=${refused.ok}: ${refused.message}`, 'a gate that swallows its whole denominator the moment its source stops parsing is a gate that fails open, and the direction that fails costs a real person their photograph on the open internet.'));
  }

  const noCarveOut = judgeWithheldTokens([{ where: 'fixture', value: 'anything at all' }], null);
  assert.equal(noCarveOut.ok, false, msg('a caller that hands this judge no withheld set gets a refusal, not the live provisioner quietly substituted for the one it did not name.', `it answered ok=${noCarveOut.ok}: ${noCarveOut.message}`, 'a defaulted carve-out makes every verdict depend on an argument nobody at the call site can see.'));
});

test('seo surface: this rod never skips, and it types no county, no business name and no withheld frame name of its own', () => {
  const self = readTextOrNull(SELF_PATH) || '';
  assert.ok(self.length > 0, msg('this rod can read its own source.', `${path.relative(REPO_ROOT, SELF_PATH)} read as ${self.length} byte(s).`, 'a self-scan that cannot read itself scans nothing.'));

  // Assembled at run time so the needles themselves never appear as literals
  // in this file, which would make the scan below find its own scanner.
  const S = ['s', 'k', 'i', 'p'].join('');
  const needles = [`test.${S}`, `it.${S}`, `describe.${S}`, `t.${S}(`, `--test-${S}-pattern`];
  // THE OPTIONS-OBJECT FORM NEEDS A SHAPE, NOT A SUBSTRING, and this rod failed on itself twice for
  // want of one. A test-options object carrying that property really is the construct; the sentence
  // this file prints when the stack is unreachable -- which says out loud that it does not do the
  // thing, and ends in a colon -- is the exact opposite of it, and a bare substring needle cannot
  // tell the two apart. Every live rod in this repo prints that sentence on purpose: design-look
  // and responsive each carry it twice and their own scanners stay quiet, because they match the
  // SHAPE. Requiring an opening brace with no closing brace between it and the property is what
  // separates a real options object from prose that happens to contain the word.
  //
  // AND THE CONSTRUCT IS NOT SPELLED OUT ANYWHERE IN THIS COMMENT, which is the second failure and
  // the more instructive one: the first repair explained the shape by writing an example of it, and
  // a scanner that reads its own source found the example. The established rods carry the same
  // warning for the same reason. Describe the construct; never demonstrate it.
  const propertyForm = new RegExp('\\{[^\\n}]*\\b' + S + '\\s*:');
  const lines = self.split('\n');
  const found = [];
  needles.forEach((n) => lines.forEach((line, i) => { if (line.includes(n)) found.push(`${path.relative(REPO_ROOT, SELF_PATH)}:${i + 1} carries ${JSON.stringify(n)}`); }));
  lines.forEach((line, i) => { if (propertyForm.test(line)) found.push(`${path.relative(REPO_ROOT, SELF_PATH)}:${i + 1} carries the property form`); });
  assert.equal(
    found.length,
    0,
    msg(
      'this rod never skips. A skip records no measurement and prints beside a pass, so a suite that skips when the stack is down reports the same colour as a suite that measured a healthy site.',
      `scanned ${lines.length} line(s) of this file against ${needles.length} skip construct(s), assembled at run time so the needles are not themselves literals here, and found ${found.length}.`,
      `${found.length} skip construct(s): ${cap(found, 6)}. Every unreachable-stack path in this file calls assert.fail with the command that boots it instead.`,
    ),
  );

  assert.ok(SEEDED.ok, msg('the client strings this self-scan forbids are derivable from the provisioner.', SEEDED.reason, 'a self-scan over an empty forbidden list cannot fail.'));
  assert.ok(WITHHELD.ok, msg('the withheld frame names are derivable too.', WITHHELD.reason, 'the same vacuity, for the half of the forbidden set that matters most.'));
  const forbidden = [
    { what: 'the business name', value: SEEDED.blogname, word: false },
    ...SEEDED.counties.map((c) => ({ what: `the service county ${JSON.stringify(c)}`, value: c, word: true })),
    ...WITHHELD.tokens.map((t) => ({ what: `the withheld token ${JSON.stringify(t)}`, value: t, word: true })),
  ];
  const typed = [];
  for (const f of forbidden) {
    const re = f.word ? new RegExp(`\\b${esc(f.value)}\\b`, 'i') : new RegExp(esc(f.value), 'i');
    lines.forEach((line, i) => { if (re.test(line)) typed.push(`${path.relative(REPO_ROOT, SELF_PATH)}:${i + 1} types ${f.what}`); });
  }
  assert.equal(
    typed.length,
    0,
    msg(
      'the derivation law binds the ROD as hard as it binds the plugin: a rod carrying the client\'s own counties or the two withheld frame names would keep printing green on the day a county changes, and would stop covering the third frame somebody withholds next month.',
      `scanned ${lines.length} line(s) against ${forbidden.length} forbidden string(s) derived at run time from ${COMPOSE_LABEL} (${SEEDED.reason}; ${WITHHELD.reason}) and found ${typed.length}.`,
      `${typed.length} client or withheld string(s) typed into this rod: ${cap(typed, 8)}.`,
    ),
  );
});
