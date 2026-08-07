// ===========================================================================
// LIVE RED ROD: THE ANSWER-ENGINE SURFACE, THE CRAWLER POLICY AND SITEMAP
// HYGIENE, MEASURED OVER REAL HTTP AGAINST A RUNNING STACK.
//
// No browser. Every contract below is a contract about BYTES AND HEADERS on
// the wire: two plain-text documents, one XML index, and the status code a
// route answers with. Driving Chrome to read a robots.txt is slower, more
// brittle, and would measure a rendering of the thing rather than the thing.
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
// THE MEASURED STATE THIS ROD WAS WRITTEN AGAINST
// ---------------------------------------------------------------------------
//
//   /llms.txt                              404
//   /robots.txt                            200, text/plain, the VIRTUAL one
//                                          WordPress serves: a wildcard group
//                                          carrying the wp-admin disallow and
//                                          the admin-ajax allow, plus a
//                                          Sitemap: line
//   /wp-sitemap.xml                        200, and it lists a USERS section
//   /wp-sitemap-users-1.xml                200, and it hands out /author/admin/
//   the sample post route                  200, titled with the client's name
//   the default category archive           200, existing only because that one
//                                          post is filed in it
//
// ---------------------------------------------------------------------------
// THE CORRECTION THIS ROD IS BUILT AROUND, AND WHY IT IS NOT A SITEMAP RULE
// ---------------------------------------------------------------------------
//
// The obvious fix for the two demo sections is to filter them out of the
// sitemap. That fix is WRONG, and it is wrong in the exact shape this project
// already carries against its withheld frames: REMOVING A THING FROM AN INDEX
// IS NOT REMOVING THE THING. Draft status hides the post, not the file. A
// sitemap filter hides the url, not the route.
//
// The sample post is publicly served today and answers 200 at its own address.
// Dropping its sitemap section would leave it exactly as reachable as it is
// now, with nothing on the site left to report that it exists. So the contract
// below is stated over the ROUTE: the demo routes must not answer 200, which
// no sitemap filter on earth can bring about. The fix belongs in the
// provisioner, which is what created the post and never deletes it.
//
// The same reasoning governs the users section, which is asserted TWICE: once
// against the served index and once against the section url itself. A section
// removed from the index while its file still answers is concealment, and this
// estate has a standing incident on exactly the class of defect that leaks an
// operator handle.
//
// ---------------------------------------------------------------------------
// THE APPARENT CONTRADICTION, RESOLVED ON PURPOSE
// ---------------------------------------------------------------------------
//
// This site ships noindex on every page - pinned by a rod in the rung below -
// while its robots.txt ADMITS the named answer-engine agents. That is not a
// contradiction and it is not an oversight, so it is asserted as ONE contract
// holding in both halves at once rather than left for a later reader to
// rediscover as a bug.
//
// robots.txt governs FETCHING. The robots meta governs INDEXING. A crawler
// that is refused at robots.txt never reads the page, so it never reads the
// noindex either, and the whole scaffolding becomes unobservable: nobody can
// inspect what this site will say to an answer engine until the day it says
// it. Admitting the agents while every page tells them not to index is the
// only arrangement in which the surface is BUILT, SERVING and INSPECTABLE
// before launch, and launch stays one documented line. The failure mode this
// avoids is shipping an AEO surface nobody has ever seen a crawler read.
//
// ---------------------------------------------------------------------------
// WHERE EVERY DENOMINATOR IN THIS FILE COMES FROM
// ---------------------------------------------------------------------------
//
// THE ROUTE SET is read out of the SERVED SITEMAP at run time, never typed.
// THE CLIENT VALUES - the business name, the service counties, the licence and
// both telephone numbers - are read out of the provisioner that seeded them
// into the options table.
// THE TRADE VOCABULARY is read out of the plugin's own single declaration of
// it, and the trade sheet urls are read out of the served taxonomy section, so
// the two are proved against each other in BOTH directions.
// THE WITHHELD AND PUBLISHED FRAMES are derived from the provisioner's own
// post_status rows, in the shape the rung below already carries.
//
// FOUR THINGS ARE TYPED ON PURPOSE and read from nothing: the list of agents
// this site rules in, the two WordPress core demo routes, the robots directive
// pinned until launch, and the section kinds this site means to publish. A rod
// that asked the implementation what it should require would print green
// whichever way the implementation answered, which is the textbook vacuous
// gate. None of the four is a domain, a client string, a trade name or a
// count, so none of them is what the derivation law forbids.
// ===========================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';
const ORIGIN = new URL(BASE_URL).origin;
const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const PLUGIN_DIR = path.join(REPO_ROOT, 'plugins', 'groves-details');
const THEME_DIR = path.join(REPO_ROOT, 'themes');
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');
const SELF_PATH = fileURLToPath(import.meta.url);

// ---------------------------------------------------------------------------
// THE SERVED PATHS UNDER CONTRACT.
// ---------------------------------------------------------------------------
const LLMS_PATH = '/llms.txt';
const ROBOTS_PATH = '/robots.txt';
const SITEMAP_INDEX = '/wp-sitemap.xml';
// The users section as WordPress numbers it. Asserted directly, because an
// index that no longer lists it proves nothing about whether it still answers.
const USERS_SECTION_PATH = '/wp-sitemap-users-1.xml';

// A url no record on this site can ever answer. Its response is the control
// every 200 measured in this file rests on: on a WordPress with no rewrite
// rules EVERY url returns the same document, and a "200 with bytes" from
// /llms.txt would then be the homepage wearing a filename.
const MUST_NOT_EXIST_PATH = '/zzz-this-route-cannot-exist-4471/';

// ---------------------------------------------------------------------------
// THE AGENTS THIS SITE RULES IN. Typed here as literals ON PURPOSE and read
// from NOTHING.
//
// A rod that read the agent list out of the plugin and then checked the served
// robots.txt against it would pass for ANY list the plugin declared, the empty
// one included: the gate would be selecting its subject by the value it
// guards. This list is the operator's ruling written down, and the served file
// is measured against it.
//
// These are user-agent tokens published by the answer engines themselves. They
// are not a domain, not a client string, not a trade name and not a count, so
// none of them is a literal the derivation law forbids. TO CHANGE THE POLICY:
// change this list and the plugin's declaration together, in one commit, which
// is what makes an admission or an eviction a deliberate act.
// ---------------------------------------------------------------------------
const REQUIRED_AI_AGENTS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'meta-externalagent',
  'Amazonbot',
  'DuckAssistBot',
  'CCBot',
];

// The directives the wildcard group carries TODAY and must still carry after
// the policy lands. Written out because the whole point of this pair is that
// the new rules were ADDED to what WordPress serves rather than substituted
// for it: a robots.txt rebuilt from scratch that admits every agent and has
// quietly dropped the sitemap reference and the admin rules would print green
// against a rod that only looked for the new lines.
const PRESERVED_WILDCARD_RULES = [
  { directive: 'disallow', value: '/wp-admin/' },
  { directive: 'allow', value: '/wp-admin/admin-ajax.php' },
];

// The WordPress core demo content, at the paths core itself creates them at.
// TYPED ON PURPOSE for the reason the whole file is built around: the only
// place these two routes can be DERIVED from today is the very sitemap section
// somebody is about to delete, so a derived version of this contract would go
// vacuous at the exact moment it started to matter. That is a gate selecting
// by the value it guards, and it is the third species of vacuous gate.
//
// Neither string is a domain, a client string, a trade name or a count. Both
// are WordPress's own fixtures, identical on every installation on earth.
const WORDPRESS_DEMO_ROUTES = [
  { what: 'the WordPress sample post', path: '/hello-world/' },
  { what: 'the default category archive', path: '/category/uncategorized/' },
];

// The sitemap section kinds this site means to publish, as WordPress names
// them. These are structural identifiers - a post type and a taxonomy - and
// the derivation law names both of them as sources in its own text, so writing
// them here is naming the machinery, not typing the client's data.
const PUBLISHED_SECTION_KINDS = ['posts-page', 'posts-project', 'taxonomies-trade'];
const PROJECT_SECTION_KIND = 'posts-project';
const TRADE_SECTION_KIND = 'taxonomies-trade';

// The robots directive this site ships PINNED ON until launch, mirrored from
// the rung below so the two halves of the resolved tension are measured
// against one marker. Read from nothing, for the same reason as everything
// else in this block.
const PINNED_ROBOTS_DIRECTIVE = 'noindex';

// ---------------------------------------------------------------------------
// THE THRESHOLDS. Everything else printed below is a denominator read off the
// artifact or the wire at run time.
// ---------------------------------------------------------------------------
const REQUEST_TIMEOUT_MS = 20000;
const MAX_REDIRECTS = 3;
const MIN_LLMS_BYTES = 64;   // a "200" carrying less than this is a stub, not
                             // a document an answer engine could read
// A digit run at least this long is phone-shaped or licence-shaped. Shorter
// runs are years, house numbers and area-code fragments, and demanding that
// every one of them trace would fail a correct file for carrying a date.
const TRACEABLE_DIGIT_RUN = 7;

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
const digitsOf = (s) => String(s).replace(/\D+/g, '');
const readTextOrNull = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };

// WordPress texturises prose it renders, and a plain-text document assembled
// from the same option values can carry the same curly punctuation. Every
// comparison in this file runs on a string normalised through here. The dashes
// are written as ESCAPES rather than as themselves: the repository-wide law
// forbidding an em dash or an en dash in any file scans this rod too, and it
// cannot know that these six characters are the subject of the sentence rather
// than an author's typography. The character class is byte-for-byte the same.
// U+2010 hyphen, U+2011 non-breaking hyphen, U+2012 figure dash, U+2013 en,
// U+2014 em, U+2015 bar.
function normalise(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/[‘’‛′]/g, "'")
    .replace(/[“”″]/g, '"')
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015]/g, '-')
    .replace(/ /g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

const decodeXml = (s) => String(s)
  .replace(/&amp;/g, '&')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#0?39;/g, "'");

// ===========================================================================
// SERVED BYTES. The first-hop status is carried out alongside the settled one,
// because a route that 301s away from itself and lands on a 200 elsewhere has
// stopped serving what it used to serve, and a rod reading only the end of the
// chain cannot tell that from a route that never moved. This repo has already
// been bitten once by a canonical redirect masking a missing rule.
// ===========================================================================

function requestOnce(target) {
  return new Promise((res, rej) => {
    const url = new URL(target, BASE_URL);
    const req = http.get(
      { hostname: url.hostname, port: url.port || 80, path: `${url.pathname}${url.search}`, headers: { 'user-agent': 'groves-live-crawl-rod' } },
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
  let firstStatus = null;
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
    if (firstStatus === null) firstStatus = res.status;
    chain.push(`${current} -> ${res.status}`);
    if (res.status >= 300 && res.status < 400 && res.location !== null) {
      const next = new URL(res.location, `${BASE_URL}${current}`);
      current = `${next.pathname}${next.search}`;
      continue;
    }
    return { requested: target, label, final: current, moved: current !== target, firstStatus, status: res.status, type: res.type, body: res.body, bytes: res.bytes, chain: chain.join(', ') };
  }
  assert.fail(`the stack at ${BASE_URL} kept redirecting ${target} (${label}) past ${MAX_REDIRECTS} hop(s): ${chain.join(', ')}. A route that never settles was never measured.`);
  return null;
}

// ===========================================================================
// THE SITEMAP, READ AS A STRUCTURE RATHER THAN AS A STRING.
// ===========================================================================

const locsOf = (xml) => (xml.match(/<loc>([\s\S]*?)<\/loc>/gi) || []).map((l) => decodeXml(/<loc>([\s\S]*?)<\/loc>/i.exec(l)[1].trim()));

const pathOf = (absoluteUrl) => {
  const u = new URL(absoluteUrl, BASE_URL);
  return `${u.pathname}${u.search}`;
};

function sectionOf(sitemapUrl) {
  const base = path.basename(new URL(sitemapUrl, BASE_URL).pathname);
  const users = /^wp-sitemap-users-\d+\.xml$/.exec(base);
  if (users !== null) return { kind: 'users', name: base, subtype: null };
  const posts = /^wp-sitemap-posts-([a-z0-9_-]+)-\d+\.xml$/.exec(base);
  if (posts !== null) return { kind: `posts-${posts[1]}`, name: base, subtype: posts[1], family: 'posts' };
  const taxes = /^wp-sitemap-taxonomies-([a-z0-9_-]+)-\d+\.xml$/.exec(base);
  if (taxes !== null) return { kind: `taxonomies-${taxes[1]}`, name: base, subtype: taxes[1], family: 'taxonomies' };
  return { kind: 'other', name: base, subtype: null };
}

let SITEMAP = null;

// Reads the served index, then fetches EVERY section it lists - the users
// section included. Dropping the users section here would make the contract
// that forbids it unmeasurable, which is the difference between a rod and a
// courtesy.
async function readSitemap() {
  if (SITEMAP !== null) return SITEMAP;
  const index = await fetchOrFail(SITEMAP_INDEX, 'the sitemap index');
  const sections = locsOf(index.body).map((u) => ({ url: u, path: pathOf(u), ...sectionOf(u) }));
  const fetched = [];
  for (const s of sections) {
    const sub = await fetchOrFail(s.path, `the ${s.name} section`);
    fetched.push({ ...s, status: sub.status, bytes: sub.bytes, locs: sub.status === 200 ? locsOf(sub.body) : [] });
  }
  const census = fetched.map((s) => `${s.name} (${s.kind}) answered ${s.status} with ${s.locs.length} url(s)`).join('; ');
  SITEMAP = {
    index,
    sections: fetched,
    allLocs: fetched.flatMap((s) => s.locs.map((u) => ({ url: u, path: pathOf(u), section: s.name, kind: s.kind }))),
    reason: `${SITEMAP_INDEX} answered ${index.status} in ${index.bytes} byte(s) and listed ${sections.length} section(s): ${census === '' ? 'none at all' : census}`,
  };
  return SITEMAP;
}

// ===========================================================================
// THE ARTIFACT ON DISK: the seeded client values, the declared trades, and the
// provisioner's own published and withheld frames.
// ===========================================================================

const COMPOSE_TEXT = readTextOrNull(COMPOSE_PATH);
const COMPOSE_LABEL = path.relative(REPO_ROOT, COMPOSE_PATH);

// Every value the answer-engine document must be traceable to, read out of the
// provisioner that wrote them into the options table. Never typed here, so a
// changed licence or a fourth county is covered without anybody remembering to
// edit a test. FAILS CLOSED: a provisioner this rod cannot parse yields no
// sources at all, and a traceability scan over no sources cannot fail.
function seededFrom(text, label) {
  const bad = (reason) => ({ ok: false, reason, blogname: null, counties: [], licence: null, phones: [] });
  if (typeof text !== 'string' || text.trim() === '') return bad(`${label} read as ${text === null ? 'unreadable' : 'empty'}`);

  const one = (option) => {
    const m = new RegExp(`wp option update ${option} '([^']*)'`).exec(text);
    return m === null ? null : m[1];
  };
  const blogname = one('blogname');
  const licence = one('groves_details_licence');
  const phonePrimary = one('groves_details_phone_primary');
  const phoneSecondary = one('groves_details_phone_secondary');
  const rawCounties = /wp option update groves_details_counties '(\[[^']*\])'/.exec(text);

  const missing = [];
  if (blogname === null || blogname === '') missing.push('a blogname row');
  if (licence === null || licence === '') missing.push('a licence row');
  if (phonePrimary === null || phonePrimary === '') missing.push('a primary telephone row');
  if (phoneSecondary === null || phoneSecondary === '') missing.push('a secondary telephone row');
  if (rawCounties === null) missing.push('a counties row');
  if (missing.length > 0) return bad(`${label} (${text.length} bytes) declares no ${missing.join(', no ')}`);

  let counties = null;
  try {
    counties = JSON.parse(rawCounties[1].replace(/\\"/g, '"'));
  } catch (err) {
    return bad(`${label} declares the counties as ${JSON.stringify(rawCounties[1])}, which is not parseable JSON: ${err.message}`);
  }
  if (!Array.isArray(counties) || counties.length === 0) return bad(`${label} declares the counties as ${JSON.stringify(rawCounties[1])}, which parsed into no list of names`);

  const phones = [phonePrimary, phoneSecondary];
  if (phones.some((p) => digitsOf(p).length < TRACEABLE_DIGIT_RUN)) {
    return bad(`${label} declares ${phones.length} telephone row(s) and at least one of them carries fewer than ${TRACEABLE_DIGIT_RUN} digit(s), so it cannot be told apart from a fragment and cannot anchor a traceability scan`);
  }
  return {
    ok: true,
    reason: `${label} seeds a business name of ${blogname.length} character(s), ${counties.length} service county name(s), a licence of ${digitsOf(licence).length} digit(s) and ${phones.length} telephone number(s)`,
    blogname,
    counties: counties.map(String),
    licence,
    phones,
  };
}

// The trade vocabulary, read out of the plugin's ONE declaration of it. The
// plugin's own comment says the seeder and the activation path live in one
// function so they cannot drift; this rod reads that same function so it
// cannot drift from either.
function declaredTrades() {
  const file = path.join(PLUGIN_DIR, 'project-fields.php');
  const label = path.relative(REPO_ROOT, file);
  const text = readTextOrNull(file);
  if (text === null) return { ok: false, reason: `${label} is unreadable`, terms: [] };
  const start = text.indexOf('function groves_details_trade_terms');
  if (start === -1) return { ok: false, reason: `${label} (${text.length} bytes) declares no single trade vocabulary this rod can find`, terms: [] };
  const end = text.indexOf('\n}', start);
  const body = text.slice(start, end === -1 ? text.length : end);
  const terms = [];
  const re = /'([a-z0-9][a-z0-9-]*)'\s*=>\s*__\(\s*'([^']+)'/g;
  let m = re.exec(body);
  while (m !== null) {
    terms.push({ slug: m[1], name: m[2] });
    m = re.exec(body);
  }
  if (terms.length === 0) return { ok: false, reason: `${label} declares a trade vocabulary this rod parsed into no terms at all`, terms: [] };
  return { ok: true, reason: `${label} declares ${terms.length} trade term(s) as slug and displayed name pairs`, terms };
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
// typed here. Every string a surface could carry one BY is collected: the post
// slug, the seeded filename, and the filename with its width suffix and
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

// The other half of the same reading: the frames the provisioner PUBLISHES.
// Derived rather than typed for the same reason, and it fails closed for the
// same reason - a published set that read as empty would make "every published
// item appears in the sitemap" a contract over nothing.
function publishedFrom(text, label) {
  const parsed = provisionerRows(text);
  const published = parsed.rows.filter((r) => r.status === 'publish');
  if (published.length === 0) {
    return { ok: false, slugs: [], reason: `${label} split into ${parsed.statements} statement(s) and parsed into ${parsed.rows.length} project row(s), 0 of them post_status=publish, so the published set reads as EMPTY and every membership count stated over it would be a count of nothing` };
  }
  return { ok: true, slugs: published.map((r) => r.slug), reason: `${label} parsed into ${parsed.rows.length} project row(s), ${published.length} of them post_status=publish` };
}

const SEEDED = seededFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const TRADES = declaredTrades();
const WITHHELD = withheldFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const PUBLISHED = publishedFrom(COMPOSE_TEXT, COMPOSE_LABEL);

// ===========================================================================
// THE JUDGES. Each one is exercised in BOTH directions by the control rod at
// the bottom of this file, over fixtures, so that a green above is a
// measurement rather than an instrument that cannot fail.
// ===========================================================================

// --- robots.txt, parsed as the grouped record it is ------------------------
//
// A robots.txt is not a bag of lines: a directive belongs to the group of
// user-agents declared immediately above it, and consecutive User-agent lines
// share one group. A rod that searched the whole file for "Allow: /" would
// pass a file that allowed the wildcard and disallowed every named agent.
function parseRobots(text) {
  const groups = [];
  const sitemaps = [];
  const unparsed = [];
  let current = null;
  let acceptingAgents = false;
  const lines = String(text === null || text === undefined ? '' : text).split(/\r?\n/);
  lines.forEach((raw, i) => {
    const line = raw.replace(/#.*$/, '').trim();
    if (line === '') return;
    const at = line.indexOf(':');
    if (at === -1) { unparsed.push(`line ${i + 1}: ${JSON.stringify(raw)}`); return; }
    const key = line.slice(0, at).trim().toLowerCase();
    const value = line.slice(at + 1).trim();
    if (key === 'sitemap') { sitemaps.push({ line: i + 1, value }); return; }
    if (key === 'user-agent') {
      if (current === null || !acceptingAgents) {
        current = { agents: [], rules: [], line: i + 1 };
        groups.push(current);
      }
      acceptingAgents = true;
      current.agents.push(value);
      return;
    }
    if (current === null) { unparsed.push(`line ${i + 1}: ${JSON.stringify(raw)} stands outside any user-agent group`); return; }
    acceptingAgents = false;
    current.rules.push({ directive: key, value, line: i + 1 });
  });
  return { groups, sitemaps, unparsed, lines: lines.length };
}

const groupFor = (parsed, agent) => parsed.groups.filter((g) => g.agents.some((a) => a.toLowerCase() === String(agent).toLowerCase()));

// An agent is ADMITTED when its own group says so explicitly: an Allow of the
// site root, and no bare Disallow of the site root anywhere in the same group.
// Both halves are required. "No disallow" alone is silence, and this ruling is
// that the site speaks.
function judgeAdmission(parsed, agent) {
  const mine = groupFor(parsed, agent);
  if (mine.length === 0) return { ok: false, why: `no group in the served file names ${agent} at all, so it is governed only by the wildcard and this site has said nothing about it` };
  if (mine.length > 1) return { ok: false, why: `${mine.length} separate groups name ${agent} (at lines ${mine.map((g) => g.line).join(', ')}), and a crawler reading two groups for itself follows one of them` };
  const g = mine[0];
  const allowsRoot = g.rules.some((r) => r.directive === 'allow' && r.value === '/');
  const blocksRoot = g.rules.some((r) => r.directive === 'disallow' && r.value === '/');
  if (blocksRoot) return { ok: false, why: `the group naming ${agent} at line ${g.line} carries a bare Disallow of the site root, which shuts it out of every page` };
  if (!allowsRoot) return { ok: false, why: `the group naming ${agent} at line ${g.line} carries ${g.rules.length} rule(s) and none of them is an explicit Allow of the site root` };
  return { ok: true, why: `${agent} is named at line ${g.line} in a group of its own carrying ${g.rules.length} rule(s), including an explicit Allow of the site root and no Disallow of it` };
}

function judgeRobots(text, required) {
  const parsed = parseRobots(text);
  const problems = [];
  const admitted = [];
  for (const agent of required) {
    const verdict = judgeAdmission(parsed, agent);
    if (verdict.ok) admitted.push(agent);
    else problems.push(verdict.why);
  }
  const wildcard = groupFor(parsed, '*');
  const denominator = `parsed ${parsed.lines} line(s) into ${parsed.groups.length} user-agent group(s) and ${parsed.sitemaps.length} sitemap reference(s), ${parsed.unparsed.length} line(s) unparsed; measured against ${required.length} agent(s) this site rules in, of which ${admitted.length} are admitted and ${required.length - admitted.length} are not; ${wildcard.length} wildcard group(s) present`;
  return { ok: problems.length === 0, parsed, admitted, problems, message: problems.length === 0 ? denominator : `${denominator}. ${cap(problems, 8)}` };
}

// --- the withheld-token scan, in the shape the rung below already carries ---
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

// --- traceability -----------------------------------------------------------
//
// A source is a DERIVED value together with the way a document may legitimately
// carry it. Text sources match on normalised, case-folded substring; digit
// sources match on the digits of the line with every separator removed, so a
// telephone written with brackets and spaces and the same telephone written
// with a country code and hyphens both trace to the one seeded row, since a
// matcher sensitive to punctuation would fail a correctly formatted number and
// the failure would look exactly like a typed one; url sources match either in
// full or, when their path is more than the site root, by that path.
//
// NO EXAMPLE OF A REAL VALUE APPEARS IN THIS COMMENT. An earlier draft of this
// file illustrated the punctuation rule by writing the client's two telephone
// numbers out, which is the derivation law broken in the one place nobody
// scans, and it is exactly the mistake the skip-construct scanner at the
// bottom of this file was taught not to make: describe the shape, never
// demonstrate it with the real thing.
function buildSources(seeded, trades, tradeUrls, origin) {
  const sources = [];
  sources.push({ label: 'the site name the installation carries', kind: 'text', value: seeded.blogname });
  for (const c of seeded.counties) sources.push({ label: 'a service county the counties option carries', kind: 'text', value: c });
  sources.push({ label: 'the licence the licence option carries', kind: 'digits', value: digitsOf(seeded.licence) });
  for (const p of seeded.phones) sources.push({ label: 'a telephone the phone options carry', kind: 'digits', value: digitsOf(p) });
  for (const t of trades.terms) sources.push({ label: 'a trade the trade taxonomy carries', kind: 'text', value: t.name });
  for (const u of tradeUrls) sources.push({ label: 'a trade sheet url the trade taxonomy serves', kind: 'url', value: u });
  sources.push({ label: 'the site root home_url() answers at', kind: 'url', value: `${origin}/` });
  return sources;
}

function matchesSource(text, source) {
  const line = normalise(text);
  if (source.kind === 'digits') return source.value !== '' && digitsOf(line).includes(source.value);
  if (source.kind === 'url') {
    // The relative form counts only when it is a path of its own. The site
    // root's path is a single slash, and accepting that would attribute every
    // line carrying any url at all to home_url(), which would quietly excuse
    // the orphan lines this judge exists to catch.
    const relative = pathOf(source.value);
    return line.includes(source.value) || (relative.replace(/\/+$/, '') !== '' && line.includes(relative));
  }
  return source.value !== '' && line.toLowerCase().includes(normalise(source.value).toLowerCase());
}

// A line is STRUCTURAL when it is markdown scaffolding carrying no data of its
// own: blank, a heading, a block quote marker, or a rule. Everything else is a
// DATA line and owes an attribution. Prose glue that traces to nothing is a
// typed sentence about the client, and a typed sentence about the client is
// exactly what the derivation law and the POC posture both forbid: it belongs
// in an option, where the client can change it without a deploy.
const STRUCTURAL_LINE = /^\s*(?:#{1,6}\s|>|-{3,}\s*$|\*{3,}\s*$)/;

function judgeTraceability(document, sources) {
  if (!Array.isArray(sources) || sources.length === 0) {
    return { ok: false, message: 'this judge was handed no derived sources at all, so every line would be unattributable and the verdict would say nothing about the document' };
  }
  const lines = String(document === null || document === undefined ? '' : document).split(/\r?\n/);
  const structural = [];
  const data = [];
  lines.forEach((line, i) => {
    if (normalise(line) === '') return;
    if (STRUCTURAL_LINE.test(line)) structural.push({ line, n: i + 1 });
    else data.push({ line, n: i + 1 });
  });
  const attributed = [];
  const orphaned = [];
  for (const d of data) {
    const hits = sources.filter((s) => matchesSource(d.line, s));
    if (hits.length > 0) attributed.push({ ...d, labels: [...new Set(hits.map((h) => h.label))] });
    else orphaned.push(d);
  }
  const covered = sources.filter((s) => lines.some((l) => matchesSource(l, s)));
  const uncovered = sources.filter((s) => !covered.includes(s));
  const denominator = `read ${lines.length} line(s): ${structural.length} structural, ${data.length} carrying data, of which ${attributed.length} are attributable to a derived source and ${orphaned.length} are not; and of ${sources.length} derived source(s) ${covered.length} appear in the document and ${uncovered.length} do not`;
  const problems = [];
  if (data.length === 0) problems.push(`the document carries ${data.length} data line(s), so an attribution scan over it cannot fail and reports nothing about anything`);
  if (orphaned.length > 0) problems.push(`${orphaned.length} data line(s) trace to no derived source: ${cap(orphaned.map((o) => `line ${o.n} ${JSON.stringify(normalise(o.line).slice(0, 90))}`), 8)}`);
  if (uncovered.length > 0) problems.push(`${uncovered.length} derived source(s) appear nowhere in the document: ${cap(uncovered.map((s) => `${s.label} (${s.kind})`), 8)}`);
  return { ok: problems.length === 0, data, structural, attributed, orphaned, covered, uncovered, message: problems.length === 0 ? denominator : `${denominator}. ${problems.join('; ')}` };
}

// --- the repository tree, walked once --------------------------------------
function walk(dir, out) {
  let entries = [];
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (e.isFile()) out.push(full);
  }
  return out;
}

const PLUGIN_PHP = () => {
  let names = [];
  try { names = fs.readdirSync(PLUGIN_DIR).filter((n) => n.endsWith('.php')); } catch { names = []; }
  return names.map((n) => ({ name: n, text: readTextOrNull(path.join(PLUGIN_DIR, n)) || '' }));
};

// ===========================================================================
// THE TYPED-ABSOLUTE-URL SCAN OVER THE PLUGIN SOURCE, AND THE ONE CARVE-OUT IT
// CARRIES.
//
// ---------------------------------------------------------------------------
// THE CONTRACT THIS REPLACES, QUOTED VERBATIM
// ---------------------------------------------------------------------------
//
//   "THE SERVED BYTES CANNOT SETTLE THIS ON THEIR OWN. A document built from a
//   typed host that happens to equal the host serving it today reads
//   identically on the wire to one built from home_url(), and the two only
//   diverge after a cutover, when nobody is looking. So the artifact is read as
//   well: no php file in the plugin types an absolute url, whether for this
//   document, the canonical or anything else."
//
// It was measured by a per-line scan that reported the FIRST scheme-bearing url
// on any line and exempted nothing at all.
//
// ---------------------------------------------------------------------------
// WHAT SUPERSEDED IT, AND WHY THAT IS A NARROWING RATHER THAN A SOFTENING
// ---------------------------------------------------------------------------
//
// THE ROD WAS AUTHORED BEFORE THE THING IT NOW CATCHES EXISTED. The schema
// source landed in the plugin after this contract was written, and it emits a
// JSON-LD graph. JSON-LD requires every document to declare its vocabulary, and
// the value of that declaration is the vocabulary namespace IRI. So the scan
// above began reporting one occurrence, at the @context declaration, and the
// reading was a false positive rather than a defect.
//
// It is a false positive for a reason stated in the contract's own words. The
// harm named there is the value that "only diverges after a cutover": a host
// that reads correct on this box and becomes a wrong answer the day this site
// leaves localhost. The vocabulary IRI is not that value. It is fixed by the
// specification, byte identical for every site on earth that emits structured
// data, derivable from nothing on this box, and unmoved by the cutover. It is
// not the site's host, it is not an option, and building it by concatenation to
// slip past this scan would be dodging the instrument rather than satisfying it.
//
// THE CARVE-OUT IS NOT INVENTED HERE. tests/seo-derivation.test.mjs solved this
// exact problem for its own typed-host scan, and its shape - including the
// trailing anchor a refuter found missing there - is reproduced here rather than
// designed again. See the DUPLICATION note under the control rod at the bottom
// of this file.
//
// Three choices are being made, all three deliberate:
//
//   1. SCOPED TO THE DECLARATION, not to the file and not to the scheme. The
//      warrant for the exemption is precisely "the specification compels an
//      @context", so the exemption is made coextensive with its warrant. The
//      same IRI typed as a link href, assigned to a variable, or standing
//      anywhere else is NOT exempt and is still reported. Nothing about
//      schema.php as a file is exempt, and nothing about https:// as a scheme is
//      exempt.
//   2. JUDGED BY CHARACTER SPAN, not by line. A third-party host standing on the
//      same line as a perfectly legal declaration is still reported, because the
//      carve-out covers the declaration and not the line it sits on.
//   3. ANCHORED AT BOTH ENDS OF THE BOUND EXPRESSION. The leading end was
//      already anchored: only whitespace may stand between the binding operator
//      and the opening quote. The trailing end matters just as much, and it was
//      a REAL gap in the first attempt at this carve-out rather than a
//      hypothetical one - a literal that merely BEGINS a concatenated expression
//      would have been read, found equal to the IRI, and handed a full
//      exemption, while the string the document really carries is the IRI plus
//      whatever the rest of the expression evaluates to. So the closing quote
//      must be followed by a token that ENDS a value and by nothing else. A
//      continuation of any kind means this rod read a FRAGMENT rather than a
//      value, and a fragment exempts nothing.
//
// Every one of the three fails CLOSED: a legal declaration written in a shape
// this rod cannot read to the end of its value goes RED and needs a conductor's
// ruling. That is the only direction a carve-out is allowed to be wrong in.
//
// AND THE CARVE-OUT IS COUNTED. The denominator states how many occurrences were
// matched in total, how many were exempted, and names the file and line of every
// exemption. A carve-out nobody counts is a hole nobody sees, and an exemption
// that can grow without printing its own size is an exemption that grows
// silently.
// ===========================================================================

// The one forbidden class this contract is stated over: an absolute url, which
// is a url carrying a scheme. Unchanged from the scan this replaces.
const ABSOLUTE_URL_RE = /https?:\/\/[^\s'"<>)]+/gi;

// The JSON-LD vocabulary namespace IRI, spelled once. It is a SPECIFICATION
// constant and not a client value: it is not a domain this business owns, not a
// county, not a trade and not a count, so no derivation law is served by hiding
// it, and there is nothing on this box it could be derived FROM.
const JSONLD_VOCABULARY_IRI = 'https://schema.org';

// The tokens that can END a bound value: a member separator, the close of the
// array, object or call holding it, a statement terminator, or the end of the
// line - which is how a member sitting alone on its own line inside a
// multi-line array terminates. Spelled once and used as a zero-width lookahead,
// so the match still ends at the closing quote and the span arithmetic below is
// unaffected by it.
const JSONLD_CONTEXT_VALUE_END = "(?=\\s*(?:[,;)}\\]]|$))";

// A JSON-LD context declaration in the two spellings a php file can carry it:
// an array binding and a json object member. The key must be exactly @context,
// and the value must be a quoted literal that is the WHOLE bound expression -
// nothing but whitespace before the opening quote, nothing but a value
// terminator after the closing one. A literal that only begins the expression,
// or only ends it, is a FRAGMENT: the string the document really carries is not
// the one this rod compared, so the comparison buys no exemption at all.
const JSONLD_CONTEXT_BINDING_RE = new RegExp(`(['"])@context\\1\\s*(?:=>|:)\\s*(['"])([^'"]*)\\2${JSONLD_CONTEXT_VALUE_END}`, 'g');

// The character spans, within ONE line, of every @context value byte identical
// to the vocabulary IRI. A binding to anything else yields no span, and so does
// a binding this rod cannot read to the end of its value, so both exempt nothing
// and every literal inside them stays reportable.
function vocabularyContextSpans(line) {
  const spans = [];
  const re = new RegExp(JSONLD_CONTEXT_BINDING_RE.source, JSONLD_CONTEXT_BINDING_RE.flags);
  let m = re.exec(line);
  while (m !== null) {
    if (m[3] === JSONLD_VOCABULARY_IRI) {
      // m[0] ends at the closing quote, so the value sits immediately before it.
      // Computed rather than searched: indexOf would find the wrong copy on a
      // line carrying the token twice.
      const start = m.index + m[0].length - 1 - m[3].length;
      spans.push({ start, end: start + m[3].length });
    }
    if (m[0].length === 0) re.lastIndex += 1;
    m = re.exec(line);
  }
  return spans;
}

// THE SCANNER the contract and its control rod both run through, so the rod
// exercises the same code the contract does rather than a paraphrase of it. It
// reports a PARTITION: every occurrence it matched is either a violation or an
// exemption, it says how many of each, and it names the file and line of both.
function scanForTypedAbsoluteUrls(files) {
  const hits = [];
  const exempted = [];
  let bytes = 0;
  let occurrences = 0;
  for (const f of files) {
    const text = typeof f.text === 'string' ? f.text : '';
    bytes += text.length;
    text.split('\n').forEach((line, i) => {
      const spans = vocabularyContextSpans(line);
      const re = new RegExp(ABSOLUTE_URL_RE.source, ABSOLUTE_URL_RE.flags);
      let m = re.exec(line);
      while (m !== null) {
        occurrences += 1;
        const start = m.index;
        const end = m.index + m[0].length;
        const where = `${f.name}:${i + 1}`;
        if (spans.some((s) => start >= s.start && end <= s.end)) {
          exempted.push(`${where} types ${JSON.stringify(m[0].slice(0, 60))} INSIDE a JSON-LD @context declaration whose WHOLE bound value is the vocabulary namespace IRI`);
        } else {
          hits.push(`${where} types ${JSON.stringify(m[0].slice(0, 60))}`);
        }
        if (m[0].length === 0) re.lastIndex += 1;
        m = re.exec(line);
      }
    });
  }
  return { hits, exempted, bytes, occurrences, files: files.length };
}

// This installation's own current url, read out of the provisioner rather than
// typed here, so the control rod below proves the narrowed scan still catches
// THE host this box really serves on, and keeps proving it after that host
// changes. FAILS CLOSED: an unreadable provisioner yields no url and the control
// rod refuses rather than skipping that direction.
function installedUrlFrom(composeText, label) {
  const text = typeof composeText === 'string' ? composeText : '';
  const m = /wp core install[^;]*--url=(\S+)/.exec(text);
  if (m === null) {
    return { ok: false, url: null, reason: `${label} (${text.length} bytes) declares no wp core install --url=..., so this rod cannot say what url this installation is served at` };
  }
  return { ok: true, url: m[1], reason: `${label} installs this site at ${JSON.stringify(m[1])}` };
}

const INSTALLED = installedUrlFrom(COMPOSE_TEXT, COMPOSE_LABEL);

// ===========================================================================
// THE CONTRACTS.
// ===========================================================================

test('crawl surface: the served sitemap index parses into sections, every section it lists really answers, and a url that cannot exist answers no document, so every status this file reads afterwards is a fact about a route rather than about a fallback', async () => {
  const map = await readSitemap();
  const control = await fetchOrFail(MUST_NOT_EXIST_PATH, 'the must-not-exist control');

  assert.equal(map.index.status, 200, msg('the sitemap index answers, because it is the artifact half of this file derives its subject set from.', map.reason, 'with no sitemap there is no derived section census, and every count below would be a count of nothing.'));

  assert.ok(map.sections.length > 0, msg('the sitemap index lists sections this rod can classify.', map.reason, 'a sitemap this rod cannot parse yields an empty section set, and both the drop contract and the membership contract would pass because there is nothing to look at.'));

  const dead = map.sections.filter((s) => s.status !== 200).map((s) => `${s.name} answered ${s.status}`);
  assert.equal(dead.length, 0, msg('every section the index lists really serves its urls, because a section listed and not served is a hole in the derived subject set that nothing else reports.', `${map.reason}; ${dead.length} of ${map.sections.length} listed section(s) did not answer 200.`, `${cap(dead, 8)}.`));

  assert.ok(
    control.firstStatus >= 400,
    msg(
      `a url no record on this site can answer really refuses. This is the control the whole file rests on: on a WordPress that has lost its rewrite rules EVERY path answers 200 with the homepage, and then ${LLMS_PATH} "existing" and the demo routes "being gone" would both be readings of one document.`,
      `${MUST_NOT_EXIST_PATH} answered ${control.firstStatus} on its first hop and settled at ${control.status} in ${control.bytes} byte(s) (${control.chain}).`,
      'a stack that answers 200 for a route that cannot exist cannot distinguish a served document from a fallback, and every status in this file would be worthless in both directions.',
    ),
  );
});

test('crawl surface: /llms.txt answers 200 as a plain-text document of its own bytes, and not as the markup a WordPress with no rule for it would fall back to', async () => {
  const res = await fetchOrFail(LLMS_PATH, 'the answer-engine document');
  const control = await fetchOrFail(MUST_NOT_EXIST_PATH, 'the must-not-exist control');
  const root = await fetchOrFail('/', 'the site root');

  assert.equal(
    res.status,
    200,
    msg(
      'this site publishes an answer-engine document at the site root. An answer engine that cannot find one reconstructs the business from whatever it scraped, and this trade is one where the wrong licence number in an answer is a legal problem rather than a marketing one.',
      `${LLMS_PATH} answered ${res.status} in ${res.bytes} byte(s) with content-type ${JSON.stringify(res.type)} (${res.chain}).`,
      'with no document served there is nothing for the traceability contracts below to read, and the whole AEO surface is a plan rather than a thing.',
    ),
  );

  assert.ok(
    res.bytes >= MIN_LLMS_BYTES,
    msg(`the answer-engine document carries at least ${MIN_LLMS_BYTES} byte(s), which is the floor below which a 200 is a stub or a truncated write rather than a document.`, `${LLMS_PATH} answered 200 in ${res.bytes} byte(s).`, 'a file short enough to carry nothing would pass every scan below by having nothing in it to catch.'));

  assert.match(
    res.type,
    /^text\/plain/i,
    msg('the answer-engine document is served as plain text, which is the media type the convention is defined in and the one a crawler will read as prose rather than parse as markup.', `${LLMS_PATH} answered 200 in ${res.bytes} byte(s) with content-type ${JSON.stringify(res.type)}.`, 'a document served as HTML is a document an answer engine will strip tags out of before reading, and whatever it then reads is not what was written.'));

  const notMarkup = !/<html|<!doctype/i.test(res.body);
  assert.ok(
    notMarkup,
    msg('the answer-engine document is prose rather than a rendered page.', `${LLMS_PATH} answered 200 in ${res.bytes} byte(s) and its first line reads ${JSON.stringify(normalise(res.body.split(/\r?\n/)[0]).slice(0, 80))}.`, 'a WordPress serving its own template for an unknown path answers 200 with a full document, and a rod that only checked the status would call that a published file.'));

  assert.notEqual(
    res.body,
    control.body,
    msg(`the answer-engine document carries its OWN bytes rather than the bytes ${MUST_NOT_EXIST_PATH} answers.`, `${LLMS_PATH} answered ${res.bytes} byte(s) against a control answering ${control.firstStatus} in ${control.bytes} byte(s).`, 'a document byte-identical to a url that cannot exist is a fallback, and everything measured on it afterwards is measured on the wrong file.'));

  assert.notEqual(
    res.body,
    root.body,
    msg('the answer-engine document is not the homepage under another name.', `${LLMS_PATH} answered ${res.bytes} byte(s) against a site root answering ${root.status} in ${root.bytes} byte(s).`, 'the second way a 200 lies about a file existing is by serving the front page for it, and the status code alone cannot tell the two apart.'));
});

test('crawl surface: every data line of /llms.txt is attributable to a derived source, and every derived source - the site name, each service county, the licence, both telephones, each trade and each trade sheet url - really appears in it', async () => {
  assert.ok(SEEDED.ok, msg('the client values this document must be traceable to are READ OUT OF the provisioner that seeded them into the options table, never typed into this rod.', SEEDED.reason, 'a rod carrying its own copy of the licence or the telephone numbers keeps printing green on the day the client changes one, and lets a future author green a broken document by editing a test.'));
  assert.ok(TRADES.ok, msg('the trade vocabulary is READ OUT OF the plugin\'s single declaration of it, so a seventh trade is covered without anybody remembering to edit a test.', TRADES.reason, 'with no readable vocabulary the trade half of this contract forbids and requires nothing, and a scan over an empty source list cannot fail.'));

  const map = await readSitemap();
  const tradeSection = map.sections.filter((s) => s.kind === TRADE_SECTION_KIND);
  const tradeUrls = tradeSection.flatMap((s) => s.locs);
  assert.ok(
    tradeUrls.length > 0,
    msg(
      'the trade sheet urls are read off the SERVED taxonomy section, so they are the urls the site really answers at rather than urls this rod composed for itself.',
      `${map.reason}; ${tradeSection.length} trade taxonomy section(s) carried ${tradeUrls.length} url(s) between them.`,
      'with no served trade urls the coverage contract below would be stated over a shorter source list and would print green over a document naming no trade sheet at all.',
    ),
  );

  const res = await fetchOrFail(LLMS_PATH, 'the answer-engine document');
  assert.equal(res.status, 200, msg('the answer-engine document answers before its contents are judged.', `${LLMS_PATH} answered ${res.status} in ${res.bytes} byte(s).`, 'a traceability scan over a document that was never served is a scan of an empty string, and an empty string has no unattributable lines.'));

  const sources = buildSources(SEEDED, TRADES, tradeUrls, ORIGIN);
  const verdict = judgeTraceability(res.body, sources);
  assert.ok(
    verdict.ok,
    msg(
      `${LLMS_PATH} is BUILT, not written. Every data line it carries is attributable to one of the sources the derivation law names - the site name the installation carries, the counties option, the licence option, the two phone options, the trade taxonomy, and urls built from home_url() and the term links - and every one of those sources really appears in it. Presence alone would be no contract at all: a file carrying one sentence is non-empty, and a rod that only checked non-emptiness measures the disk rather than the document. A data line tracing to nothing is a typed sentence about this client, and under the POC posture a typed sentence belongs in an OPTION, never in code; glue that genuinely carries no data belongs in a heading, which this judge counts as structural and lets through.`,
      `${verdict.message}. The sources were derived at run time: ${SEEDED.reason}; ${TRADES.reason}; ${tradeUrls.length} trade sheet url(s) read off the served taxonomy section.`,
      'a document an answer engine reads is the one place this business speaks in its own words with nobody checking, so every word in it has to come from somewhere a person can change without a deploy.',
    ),
  );
});

test('crawl surface: /llms.txt names no host but the one that served it and no long number but the licence and the telephones the options carry, and no php file in the plugin types an absolute url at all', async () => {
  assert.ok(SEEDED.ok, msg('the licence and telephone digits a long number may legitimately trace to are read out of the provisioner.', SEEDED.reason, 'with no derived numbers every number in the document would be unattributable, or every one would be excused, depending on which way the scan failed.'));

  const res = await fetchOrFail(LLMS_PATH, 'the answer-engine document');
  assert.equal(res.status, 200, msg('the answer-engine document answers before its urls and its numbers are judged.', `${LLMS_PATH} answered ${res.status} in ${res.bytes} byte(s).`, 'a scan for a foreign host over a document that was never served finds none, and prints green.'));

  const urls = res.body.match(/https?:\/\/[^\s<>"'()\]]+/gi) || [];
  assert.ok(
    urls.length > 0,
    msg(
      'this document names at least one absolute url, which is what gives the scan below a denominator. Every url in it is built from home_url(), so an absolute form is what a correct document carries; a document written entirely in relative paths would pass a foreign-host scan by having no host in it to judge, and that is the denominator collapsing to zero rather than a site with no typed domain.',
      `read ${urls.length} absolute url(s) out of ${res.bytes} byte(s) of ${LLMS_PATH}.`,
      'a scan for a foreign host over zero urls reports zero foreign hosts, which is the healthiest verdict in this file printed over a document that could not be judged at all.',
    ),
  );
  const foreign = urls.filter((u) => { try { return new URL(u).origin !== ORIGIN; } catch { return true; } });
  assert.equal(
    foreign.length,
    0,
    msg(
      `every url this document names is built from home_url() and therefore names the origin that served the document. No domain is typed, for exactly the reason no domain is typed in the canonical: this site is served from a temporary address today, the client's own domain is still a casino farm, and a typed host becomes a wrong answer on the day of the cutover with nothing on the site to report it.`,
      `read ${urls.length} absolute url(s) out of ${res.bytes} byte(s), of which ${urls.length - foreign.length} name ${ORIGIN} and ${foreign.length} name something else.`,
      `${foreign.length} url(s) name a host this stack did not serve: ${cap(foreign.slice(0, 10), 6)}.`,
    ),
  );

  const runs = [...new Set(res.body.match(new RegExp(`\\d{${TRACEABLE_DIGIT_RUN},}`, 'g')) || [])];
  const known = [digitsOf(SEEDED.licence), ...SEEDED.phones.map(digitsOf)].filter((d) => d !== '');
  const stray = runs.filter((r) => !known.some((k) => r.includes(k) || k.includes(r)));
  assert.equal(
    stray.length,
    0,
    msg(
      `a run of ${TRACEABLE_DIGIT_RUN} or more digits in this document is licence-shaped or telephone-shaped, and every one of them traces to the licence option or to one of the two phone options. Shorter runs are years and street numbers and are not judged, because demanding that a date trace to a client value would fail a correct document for carrying one.`,
      `read ${runs.length} distinct digit run(s) of at least ${TRACEABLE_DIGIT_RUN} character(s) out of ${res.bytes} byte(s), measured against ${known.length} derived number(s) from ${COMPOSE_LABEL}: ${runs.length - stray.length} trace and ${stray.length} do not.`,
      `${stray.length} long number(s) in this document trace to no option: ${cap(stray.slice(0, 10), 6)}. A licence number typed into a template is the one error in this trade that is a legal problem rather than a marketing one.`,
    ),
  );

  const php = PLUGIN_PHP();
  assert.ok(php.length > 0, msg('the plugin source is readable, because the static half of this contract is stated over it.', `${path.relative(REPO_ROOT, PLUGIN_DIR)} yielded ${php.length} php file(s).`, 'a scan over no files finds no typed host and prints green.'));

  const scan = scanForTypedAbsoluteUrls(php);
  const denominator = `scanned ${scan.files} plugin php file(s) (${php.map((f) => f.name).join(', ')}) totalling ${scan.bytes} byte(s) for a typed absolute url, matched ${scan.occurrences} occurrence(s) in total, and exempted ${scan.exempted.length} of them under the one carve-out this scan carries, the JSON-LD vocabulary namespace IRI standing as the whole bound value of its own @context declaration (${scan.exempted.length === 0 ? 'the carve-out fired nowhere at all' : cap(scan.exempted, 8)}), leaving ${scan.hits.length} violation(s)`;

  // THE PARTITION IS STATED RATHER THAN ASSUMED. Every occurrence matched is
  // either reported or exempted, never quietly dropped between the two, so the
  // exempted count and the violation count together ARE the denominator rather
  // than two samples of it.
  assert.equal(
    scan.hits.length + scan.exempted.length,
    scan.occurrences,
    msg(
      'every occurrence this scan matches is accounted for on exactly one side of the carve-out, and every exemption names the file and the line it fired on, so the size of the carve-out is printed beside the verdict every single run.',
      `${denominator}.`,
      'an occurrence that is neither reported nor exempted has been dropped on the floor, and a scan that drops occurrences reports a violation count nobody can trust in either direction.',
    ),
  );

  assert.equal(
    scan.hits.length,
    0,
    msg(
      'THE SERVED BYTES CANNOT SETTLE THIS ON THEIR OWN. A document built from a typed host that happens to equal the host serving it today reads identically on the wire to one built from home_url(), and the two only diverge after a cutover, when nobody is looking. So the artifact is read as well: no php file in the plugin types an absolute url, whether for this document, the canonical or anything else. THE ONE EXCEPTION is the JSON-LD vocabulary namespace IRI standing as the WHOLE value of its own @context declaration: the specification compels that declaration, the IRI is identical for every site on earth that emits structured data, and it does not move on the day this site leaves localhost, which is the harm this contract names. A literal that is only a fragment of a longer bound expression is not that value and is not exempt.',
      `${denominator}.`,
      `${scan.hits.length} typed url(s): ${cap(scan.hits, 8)}. Each one reads correct on this box and serves an answer engine a url pointing at a machine nobody else can reach.`,
    ),
  );
});

test("control rod: the JSON-LD vocabulary carve-out in the typed-absolute-url scan is a NARROWING and not a softening - the re-cut scanner still catches a typed http site host, a typed https site host, this installation's own current url, a url on a DIFFERENT host that merely carries the exempted token as a substring, and the exempted token standing as a FRAGMENT of a concatenated @context value rather than as the whole of it, while a file whose only absolute url is the vocabulary IRI standing as the WHOLE value of its own @context declaration passes with every occurrence accounted for", () => {
  // The one fixture that is not invented is DERIVED, never typed: the url this
  // box really serves on comes out of the provisioner, so this rod keeps proving
  // the scan catches THE current host after somebody changes it.
  assert.ok(
    INSTALLED.ok,
    msg(
      "this rod proves the narrowed scan still catches the site's OWN current url, and that url is read out of the provisioner rather than typed here.",
      INSTALLED.reason,
      'with no readable installation url that direction could not be exercised at all, and a carve-out proved in every direction but one is a carve-out nobody has measured in the one.',
    ),
  );

  const scanOne = (name, text) => scanForTypedAbsoluteUrls([{ name, text }]);

  // --- direction 1: EVERY REAL TYPED HOST IS STILL CAUGHT -------------------
  // This is the whole proof. If one of these passes, the re-cut is a softening.
  const mustStillCatch = [
    ['a typed http site host', 'fixture-typed-http.php', "$canonical = 'http://ridgeline-mechanical.com/jobs/';", /ridgeline-mechanical/],
    ['a typed https site host', 'fixture-typed-https.php', "$canonical = 'https://saguaro-roofworks.com/jobs/';", /saguaro-roofworks/],
    ["this installation's own current url, derived from the provisioner", 'fixture-current-host.php', `$canonical = '${INSTALLED.url}/a-record/';`, new RegExp(esc(INSTALLED.url))],
    ['a url on a DIFFERENT host that merely carries the exempted token as a substring', 'fixture-substring-host.php', "$vocab = 'https://schema.org.example-cdn.com/vocab.jsonld';", /example-cdn/],
    ['the same substring attack dressed as the context declaration itself', 'fixture-substring-context.php', "return array( '@context' => 'https://schema.org.example-cdn.com/vocab.jsonld' );", /example-cdn/],
    ['a host that merely ENDS with the exempted token rather than being it', 'fixture-suffix-host.php', "$vocab = 'https://notschema.org/';", /notschema/],
    ['a real third-party host standing on the SAME line as a perfectly legal declaration', 'fixture-legal-and-illegal.php', "return array( '@context' => 'https://schema.org', 'tag' => 'https://ridgeline-mechanical.com/tag.js' );", /ridgeline-mechanical/],
    ['the vocabulary IRI itself where the specification does NOT compel it, outside any @context declaration', 'fixture-iri-unbound.php', "$link = 'https://schema.org';", /schema/],
    ['the vocabulary IRI as the FIRST FRAGMENT of a concatenated value, where the string the document really carries is the IRI plus whatever the variable holds and is therefore NOT byte identical to the IRI this rod compared', 'fixture-context-concat-suffix.php', "return array( '@context' => 'https://schema.org' . $suffix, '@graph' => $nodes );", /schema\.org/],
    ['the same continuation written as a second literal rather than a variable, which no reader would call a byte-identical declaration either', 'fixture-context-concat-literal.php', "return array( '@context' => 'https://schema.org' . '/ns/v99' );", /schema\.org/],
    ['the vocabulary IRI as the LAST fragment of a concatenated value, the direction the leading anchor has always covered and which is now stated rather than assumed', 'fixture-context-concat-prefix.php', "return array( '@context' => $prefix . 'https://schema.org' );", /schema\.org/],
    ['a json context member whose enclosing php string is concatenated onward, so the rod cannot read the bound expression to its end and refuses the exemption rather than guessing at it', 'fixture-context-json-concat.php', '$doc = \'{"@context": "https://schema.org"\' . $tail . \'}\';', /schema\.org/],
  ];

  for (const [why, name, text, expected] of mustStillCatch) {
    const s = scanOne(name, text);
    assert.ok(
      s.hits.length > 0,
      msg(
        `the carve-out exempts the JSON-LD vocabulary namespace IRI standing inside its own @context declaration and NOTHING else, so ${why} is still a violation.`,
        `the scanner matched ${s.occurrences} occurrence(s) over ${s.bytes} byte(s) of ${name}, exempted ${s.exempted.length} and reported ${s.hits.length}: ${s.hits.length === 0 ? 'it reported nothing at all' : cap(s.hits, 4)}.`,
        'a scan that lets this through is a SOFTENING of the law rather than a narrowing of a false positive, and the typed host it now waves past is the one thing that cannot survive the day this site leaves localhost.',
      ),
    );
    assert.match(
      s.hits.join(' | '),
      expected,
      `the report must NAME the url it caught in ${name}, so a reader can act on it without re-deriving the scan themselves. It reported: ${s.hits.join(' | ')}`,
    );
  }

  // --- direction 2: THE FALSE POSITIVE IS GONE, and its removal is counted ---
  const mustPass = [
    ['a php array binding, which is the shape the schema source really carries', 'fixture-context-php.php', "return array( '@context' => 'https://schema.org', '@graph' => $nodes );"],
    ['a json object member, which is the shape the same declaration takes when it is written out', 'fixture-context-json.php', '$doc = \'{"@context": "https://schema.org", "@graph": []}\';'],
    // The three shapes below exist because the trailing anchor can narrow this
    // carve-out too far as easily as too little. A value ends at a separator, at
    // the close of the thing holding it, or at the end of its own line, and all
    // three must stay exempt or the anchor is not the repair of a gap but a
    // break of the declaration the specification compels.
    ['a member standing alone on its own line, the last one in a multi-line array, which ends at the end of the line and not at a separator', 'fixture-context-own-line.php', "\t\t'@context' => 'https://schema.org'"],
    ['a declaration closed by the array call itself on the same line', 'fixture-context-close-paren.php', "$doc = array( '@context' => 'https://schema.org' );"],
    ['a json member closed by the object that holds it', 'fixture-context-json-close.php', '$doc = \'{"@context": "https://schema.org"}\';'],
  ];

  for (const [why, name, text] of mustPass) {
    const s = scanOne(name, text);
    assert.equal(
      s.hits.length,
      0,
      msg(
        `${why}: JSON-LD requires the document to declare its vocabulary, the IRI is identical for every site on earth that emits structured data, and it does not move on the day this site leaves localhost, which is the harm this contract names.`,
        `the scanner matched ${s.occurrences} occurrence(s) over ${s.bytes} byte(s) of ${name}, exempted ${s.exempted.length} and reported ${s.hits.length}: ${cap(s.hits, 4)}.`,
        'this is the false positive the re-cut exists to remove, and reporting it would leave the schema source unable to emit a JSON-LD graph at all without dodging the instrument by assembling the IRI out of pieces.',
      ),
    );
    assert.ok(
      s.occurrences > 0,
      msg(
        'and it passes because every occurrence was JUDGED and exempted, not because nothing matched it.',
        `the scanner matched ${s.occurrences} occurrence(s) over ${s.bytes} byte(s) of ${name}.`,
        'a fixture nothing matches proves the fixture rather than the instrument, and would print the same green if the carve-out were a blanket allowance of every url on earth.',
      ),
    );
    assert.equal(
      s.exempted.length,
      s.occurrences,
      msg(
        'every occurrence on that line lies inside the declaration, so all of them are exempted and each one says so by file, by line and by position.',
        `${s.occurrences} occurrence(s) matched, ${s.exempted.length} exempted: ${cap(s.exempted, 4)}.`,
        'an occurrence neither reported nor exempted is one this scanner dropped, and a dropped occurrence is a hole that prints as a clean reading.',
      ),
    );
    assert.match(s.exempted.join(' | '), /@context/, 'every exemption must state WHERE it fired and under what declaration, because a carve-out nobody counts is a hole nobody sees');
  }

  // --- direction 3: the exemption is SCOPED BY SPAN, so a legal declaration on
  // one line never buys silence for a typed host beside it -------------------
  const mixed = scanOne('fixture-legal-and-illegal.php', "return array( '@context' => 'https://schema.org', 'tag' => 'https://ridgeline-mechanical.com/tag.js' );");
  assert.ok(
    mixed.exempted.length > 0 && mixed.hits.length > 0,
    msg(
      'one line can carry both: the declaration the specification compels, exempted, and a typed third-party host beside it, reported. The carve-out is judged by character span, so it covers the declaration and not the line.',
      `the scanner matched ${mixed.occurrences} occurrence(s), exempted ${mixed.exempted.length} (${cap(mixed.exempted, 2)}) and reported ${mixed.hits.length} (${cap(mixed.hits, 2)}).`,
      'a carve-out that blanked the whole line would hide exactly the literal that breaks on the cutover, and it would hide it behind a declaration that is entirely legal.',
    ),
  );

  // --- direction 4: the anchor at the TRAILING end, proved as a MINIMAL PAIR.
  // Two lines identical but for the continuation, so the reading below can only
  // be attributed to the anchor and to nothing else about the shape. ---------
  const wholeValue = scanOne('fixture-context-whole-value.php', "return array( '@context' => 'https://schema.org', '@graph' => $nodes );");
  const fragmentValue = scanOne('fixture-context-fragment-value.php', "return array( '@context' => 'https://schema.org' . $suffix, '@graph' => $nodes );");
  const pair = `the whole-value line matched ${wholeValue.occurrences} occurrence(s) and exempted ${wholeValue.exempted.length} (${wholeValue.exempted.length === 0 ? 'none at all' : cap(wholeValue.exempted, 2)}), reporting ${wholeValue.hits.length}; the fragment line, which differs from it by nothing but the continuation appended to the same literal, matched ${fragmentValue.occurrences} occurrence(s) and exempted ${fragmentValue.exempted.length} (${fragmentValue.exempted.length === 0 ? 'none, which is the reading this rod demands' : cap(fragmentValue.exempted, 4)}), reporting ${fragmentValue.hits.length} (${cap(fragmentValue.hits, 4)})`;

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
      'the warrant for this carve-out is that the string reaching the document is BYTE IDENTICAL to the vocabulary IRI. A literal that merely opens a longer expression carries no such warrant: what the document really carries is the IRI plus whatever the rest of the expression evaluates to, and that is a value this rod never read. So the exemption requires the closing quote to be followed by a token that ends a value and by nothing else.',
      `${pair}.`,
      'an exemption that fires on a fragment is BROADER than the invariant its own comments claim, and a carve-out broader than its documentation is the exact shape every softening takes.',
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
  // which must never be mistaken for a clean reading of a real plugin --------
  const empty = scanForTypedAbsoluteUrls([]);
  assert.equal(
    empty.occurrences,
    0,
    msg(
      'the scanner over an empty file set matches nothing, which is why the contract above asserts the plugin ships php to scan BEFORE it reads this instrument at all.',
      `it matched ${empty.occurrences} occurrence(s) over ${empty.bytes} byte(s) of ${empty.files} file(s), exempting ${empty.exempted.length} and reporting ${empty.hits.length}.`,
      'a scan over nothing reports every forbidden pattern absent whether or not it is, and that reading belongs to the instrument rather than to the plugin.',
    ),
  );

  // -------------------------------------------------------------------------
  // DUPLICATION, RECORDED RATHER THAN HIDDEN.
  //
  // This carve-out now exists TWICE in this repository: here, and in
  // tests/seo-derivation.test.mjs, where it was authored first and where its
  // trailing anchor was found by a refuter. The test convention in this repo is
  // that every rod inlines its own helpers and imports nothing but node:
  // builtins, so extracting a shared module was out of scope for the re-cut that
  // brought the second copy in.
  //
  // TWO COPIES CAN DRIFT, and a carve-out that drifts is a carve-out that is
  // wider in one file than the reader of the other believes. The next hand
  // touching either one owes the other the same edit, and the pair is owed a
  // ticket of its own. Both paths are named above so that a grep for either
  // finds this note.
  // -------------------------------------------------------------------------
});

test('crawl surface: /llms.txt names the canonical url of every trade sheet the trade taxonomy serves, the served trade sheets and the trade vocabulary the plugin declares agree in both directions, and no url it names is one the sitemap does not carry', async () => {
  assert.ok(TRADES.ok, msg('the trade vocabulary is read out of the plugin.', TRADES.reason, 'with no vocabulary the agreement below has one side and proves nothing.'));

  const map = await readSitemap();
  const tradeUrls = map.sections.filter((s) => s.kind === TRADE_SECTION_KIND).flatMap((s) => s.locs);
  const declared = TRADES.terms.map((t) => t.slug);
  const servedSlugs = tradeUrls.map((u) => pathOf(u).replace(/\/+$/, '').split('/').pop());

  const notServed = declared.filter((s) => !servedSlugs.includes(s));
  const notDeclared = servedSlugs.filter((s) => !declared.includes(s));
  assert.equal(
    notServed.length + notDeclared.length,
    0,
    msg(
      'the trade vocabulary the plugin declares and the trade sheets this site really serves are ONE set, proved in BOTH directions: every declared trade has a url, and every served url is a declared trade. One direction alone is half a proof - a declaration nobody serves is a dead constant, and a url nothing declares is a term somebody typed into the database by hand.',
      `${TRADES.reason} against ${tradeUrls.length} url(s) in the served trade taxonomy section: ${declared.length - notServed.length} of ${declared.length} declared trade(s) are served and ${servedSlugs.length - notDeclared.length} of ${servedSlugs.length} served trade sheet(s) are declared.`,
      `${notServed.length} declared trade(s) serve no url and ${notDeclared.length} served url(s) are declared nowhere: ${cap([...notServed.map((s) => `${JSON.stringify(s)} is declared and not served`), ...notDeclared.map((s) => `${JSON.stringify(s)} is served and not declared`)], 8)}.`,
    ),
  );

  const res = await fetchOrFail(LLMS_PATH, 'the answer-engine document');
  assert.equal(res.status, 200, msg('the answer-engine document answers before its links are judged.', `${LLMS_PATH} answered ${res.status} in ${res.bytes} byte(s).`, 'a link scan over an unserved document finds no missing link and no foreign one.'));

  const missing = tradeUrls.filter((u) => !res.body.includes(u) && !res.body.includes(pathOf(u)));
  assert.equal(
    missing.length,
    0,
    msg(
      'the answer-engine document hands over the canonical url of every trade sheet, built from home_url() and the term link. A trade this business does and does not name in the one document an answer engine reads is a trade the engine will answer somebody else\'s question about.',
      `read ${tradeUrls.length} served trade sheet url(s) off the sitemap and found ${tradeUrls.length - missing.length} of them in ${res.bytes} byte(s) of ${LLMS_PATH}.`,
      `${missing.length} trade sheet(s) are not named: ${cap(missing.map((u) => pathOf(u)), 8)}.`,
    ),
  );

  const permitted = new Set([...map.allLocs.map((l) => l.path), '/', LLMS_PATH, ROBOTS_PATH, SITEMAP_INDEX]);
  const named = [...new Set((res.body.match(/https?:\/\/[^\s<>"'()\]]+/gi) || []).map((u) => { try { return pathOf(u); } catch { return u; } }))];
  const unknown = named.filter((p) => !permitted.has(p) && !permitted.has(`${p.replace(/\/+$/, '')}/`));
  assert.equal(
    unknown.length,
    0,
    msg(
      'every url this document hands an answer engine is a url the sitemap already advertises, or the site root, or one of the two crawler documents. A url in here that appears nowhere else on the site is an address invented for a machine to fetch, and there is no surface on which a person would ever see it was wrong.',
      `read ${named.length} distinct url path(s) out of ${LLMS_PATH} and measured them against ${permitted.size} permitted path(s) drawn from ${map.allLocs.length} sitemap url(s) plus the site root and the two crawler documents: ${named.length - unknown.length} are known and ${unknown.length} are not.`,
      `${unknown.length} url(s) name a path nothing else on this site does: ${cap(unknown, 8)}.`,
    ),
  );
});

test('crawl surface: neither crawler document names a frame the provisioner withholds, and the withheld set is derived from the provisioner rather than typed into this rod', async () => {
  assert.ok(WITHHELD.ok, msg('the withheld set is READ OUT OF the provisioner, so a third frame withheld later is covered without anybody remembering to edit a test.', WITHHELD.reason, 'with no readable carve-out this contract forbids nothing, and a scan over an empty forbidden list cannot fail. THEME LAW 6 fails CLOSED here on purpose: the direction that fails costs a real person their photograph on the open internet.'));

  const llms = await fetchOrFail(LLMS_PATH, 'the answer-engine document');
  assert.equal(llms.status, 200, msg('the answer-engine document answers before it is scanned for withheld frames.', `${LLMS_PATH} answered ${llms.status} in ${llms.bytes} byte(s).`, 'a law 6 scan over an unserved document prints green because there is nothing to look at, not because nothing is wrong.'));
  const robots = await fetchOrFail(ROBOTS_PATH, 'the crawler policy');

  const haystacks = [
    { where: `${LLMS_PATH} body`, value: llms.body },
    { where: `${ROBOTS_PATH} body`, value: robots.body },
  ];
  const verdict = judgeWithheldTokens(haystacks, WITHHELD);
  assert.ok(
    verdict.ok,
    msg(
      'THEME LAW 6 IS NOT RELAXED BY THE POC POSTURE and it is not relaxed by the medium either: the withheld frames appear on NO surface, and these two documents are the surfaces that exist to be read by machines nobody supervises. The withheld frames are reachable by DIRECT URL on this stack - draft hides the post, not the file - which is exactly why nothing anywhere may hand out the address.',
      `${verdict.message}; ${LLMS_PATH} answered ${llms.bytes} byte(s) and ${ROBOTS_PATH} answered ${robots.bytes} byte(s).`,
      'a name in a document written for a crawler is an invitation to fetch, and no post status on the WordPress side prevents the fetch once the address is public.',
    ),
  );
});

test('crawl surface: /robots.txt still carries the wildcard group WordPress serves today, its wp-admin rules intact, and its Sitemap line still names an index on this origin that really answers', async () => {
  const res = await fetchOrFail(ROBOTS_PATH, 'the crawler policy');
  assert.equal(res.status, 200, msg('the crawler policy answers, as it does today.', `${ROBOTS_PATH} answered ${res.status} in ${res.bytes} byte(s) with content-type ${JSON.stringify(res.type)} (${res.chain}).`, 'a robots.txt that stops answering is a robots.txt whose rules stopped applying, and crawlers treat the silence as permission.'));
  assert.match(res.type, /^text\/plain/i, msg('the crawler policy is served as plain text.', `${ROBOTS_PATH} answered ${res.status} in ${res.bytes} byte(s) with content-type ${JSON.stringify(res.type)}.`, 'a policy served as markup is a policy a crawler will not parse as rules.'));

  const parsed = parseRobots(res.body);
  const wildcard = groupFor(parsed, '*');
  assert.equal(
    wildcard.length,
    1,
    msg(
      'exactly one wildcard group governs every agent this site has said nothing about, which is the group WordPress serves today.',
      `parsed ${parsed.lines} line(s) into ${parsed.groups.length} group(s) naming ${parsed.groups.flatMap((g) => g.agents).length} agent(s) between them, ${wildcard.length} of the groups wildcard.`,
      'no wildcard group leaves every unnamed crawler ungoverned; two of them leave the answer depending on which one a crawler read first.',
    ),
  );

  const rules = wildcard.flatMap((g) => g.rules);
  const lost = PRESERVED_WILDCARD_RULES.filter((r) => !rules.some((x) => x.directive === r.directive && x.value === r.value));
  assert.equal(
    lost.length,
    0,
    msg(
      'THE NEW POLICY IS ADDED TO WHAT WORDPRESS ALREADY SERVES, NEVER SUBSTITUTED FOR IT. These rules are on the wire today; a rod that only looked for the new agent groups would print green over a robots.txt rebuilt from scratch that admitted every answer engine and had quietly thrown away the admin rules and the sitemap reference along the way. That is the same defect shape as removing a sitemap section instead of removing the thing, one document over.',
      `the wildcard group carries ${rules.length} rule(s) and ${PRESERVED_WILDCARD_RULES.length - lost.length} of the ${PRESERVED_WILDCARD_RULES.length} rule(s) WordPress serves today survive: ${rules.map((r) => `${r.directive}: ${JSON.stringify(r.value)}`).join(', ') || 'none at all'}.`,
      `${lost.length} preserved rule(s) are gone: ${cap(lost.map((r) => `${r.directive}: ${JSON.stringify(r.value)}`), 4)}.`,
    ),
  );

  const blocked = rules.filter((r) => r.directive === 'disallow' && r.value === '/');
  assert.equal(blocked.length, 0, msg('the wildcard group carries no bare disallow of the site root, because the scaffolding is meant to be fetched and inspected before launch.', `the wildcard group carries ${rules.length} rule(s), ${blocked.length} of them a bare disallow of the root.`, 'a site-wide disallow makes every contract in this file about admitting agents unobservable, and the pages tell honest crawlers not to index anyway.'));

  assert.ok(
    parsed.sitemaps.length > 0,
    msg('the crawler policy still points at a sitemap, which is the only line in it that tells a crawler where the content is.', `parsed ${parsed.lines} line(s) and found ${parsed.sitemaps.length} sitemap reference(s).`, 'this line is on the wire today, and the failure this pins is somebody rewriting the file around the new agent rules and dropping it.'),
  );
  const offOrigin = parsed.sitemaps.filter((s) => { try { return new URL(s.value).origin !== ORIGIN; } catch { return true; } });
  assert.equal(offOrigin.length, 0, msg('every sitemap reference names the origin that served the policy, because it is built from home_url() like everything else.', `${parsed.sitemaps.length} sitemap reference(s), ${parsed.sitemaps.length - offOrigin.length} of them on ${ORIGIN}.`, `${offOrigin.length} reference(s) name another host: ${cap(offOrigin.map((s) => `line ${s.line}: ${JSON.stringify(s.value)}`), 4)}.`));

  const resolved = [];
  for (const s of parsed.sitemaps) {
    const sub = await fetchOrFail(pathOf(s.value), `the sitemap named at line ${s.line} of the crawler policy`);
    resolved.push({ ...s, status: sub.status, sections: sub.status === 200 ? locsOf(sub.body).length : 0 });
  }
  const brokenRefs = resolved.filter((r) => r.status !== 200 || r.sections === 0);
  assert.equal(
    brokenRefs.length,
    0,
    msg(
      'every sitemap the policy names is FETCHED and really answers with sections, because a reference is only worth the file at the other end of it, and a policy naming a sitemap the server refuses is a broken promise no page on the site can show.',
      `fetched ${resolved.length} sitemap reference(s): ${resolved.map((r) => `${r.value} answered ${r.status} with ${r.sections} section(s)`).join('; ')}.`,
      `${brokenRefs.length} reference(s) do not resolve to a sitemap with sections in it: ${cap(brokenRefs.map((r) => `${r.value} answered ${r.status} with ${r.sections} section(s)`), 4)}.`,
    ),
  );
});

test('crawl surface: /robots.txt names every AI crawler this site rules in, each in a group of its own carrying an explicit allow of the site root and no disallow of it', async () => {
  const res = await fetchOrFail(ROBOTS_PATH, 'the crawler policy');
  assert.equal(res.status, 200, msg('the crawler policy answers before its groups are judged.', `${ROBOTS_PATH} answered ${res.status} in ${res.bytes} byte(s).`, 'an admission scan over an unserved policy finds no missing group.'));

  const verdict = judgeRobots(res.body, REQUIRED_AI_AGENTS);
  assert.ok(
    verdict.ok,
    msg(
      `THE OPERATOR'S RULING: the named answer-engine agents are ruled IN, explicitly, each in a group of its own. Silence is not admission - a crawler falling through to the wildcard learns only what this site says to everybody, and several of these agents are configured by their operators to treat an unnamed site conservatively. The list is TYPED in this rod and read from NOTHING: a rod that asked the plugin which agents to require would print green whichever list the plugin declared, the empty one included, which is a gate selecting by the value it guards. TO CHANGE THE POLICY: change the REQUIRED_AI_AGENTS list here and the plugin's declaration in the same commit, so an admission or an eviction is a deliberate act rather than a side effect.`,
      `${verdict.message}. The agents ruled in: ${REQUIRED_AI_AGENTS.join(', ')}.`,
      `the agents this site meant to admit are not admitted, so this business is invisible to the engines that are increasingly the only place a homeowner asks a question at all.`,
    ),
  );

  const parsed = verdict.parsed;
  assert.equal(
    parsed.unparsed.length,
    0,
    msg('every line of the served policy parses as a directive or a comment, because a line a crawler cannot parse is a rule that does not exist.', `parsed ${parsed.lines} line(s) into ${parsed.groups.length} group(s) and ${parsed.sitemaps.length} sitemap reference(s), with ${parsed.unparsed.length} left over.`, `${parsed.unparsed.length} unparsed line(s): ${cap(parsed.unparsed, 6)}.`));

  const named = parsed.groups.flatMap((g) => g.agents).filter((a) => a !== '*');
  assert.ok(
    named.length >= REQUIRED_AI_AGENTS.length,
    msg('the served policy names at least as many agents as this site rules in, stated apart from the admission judge so a reader can tell an unadmitted agent from a policy that names nobody at all.', `the policy names ${named.length} non-wildcard agent(s) across ${parsed.groups.length} group(s), against ${REQUIRED_AI_AGENTS.length} agent(s) ruled in.`, `a policy carrying only a wildcard group has said nothing about any answer engine, and the admission judge above would report ${REQUIRED_AI_AGENTS.length} identical failures for one cause.`),
  );
});

test('crawl surface: both crawler documents are served by the plugin through WordPress rather than written to disk, no static copy of either exists in the tree, and no theme file carries them', () => {
  const php = PLUGIN_PHP();
  assert.ok(php.length > 0, msg('the plugin source is readable, because every half of this contract is stated over it.', `${path.relative(REPO_ROOT, PLUGIN_DIR)} yielded ${php.length} php file(s).`, 'a scan over no files finds no missing hook and no misplaced document.'));

  const hooksRobots = php.filter((f) => /add_filter\(\s*'robots_txt'/.test(f.text));
  assert.ok(
    hooksRobots.length > 0,
    msg(
      "the crawler policy is FILTERED onto the virtual robots.txt WordPress already serves, through core's own robots_txt filter. It is not written to the docroot as a file: the provisioner owns that directory, it rewrites .htaccess on every boot, and two things writing one path is a fight nobody wins twice. Filtering is also what makes the preservation contract above possible at all, since the rules already on the wire arrive from core rather than from a copy somebody kept in step by hand.",
      `scanned ${php.length} plugin php file(s) (${php.map((f) => f.name).join(', ')}) and ${hooksRobots.length} of them register the robots_txt filter.`,
      'nothing in the plugin hooks the policy, so whatever is on the wire either came from core untouched or came from a file the provisioner will overwrite.',
    ),
  );

  const namesLlms = php.filter((f) => f.text.includes(LLMS_PATH.replace(/^\//, '')));
  assert.ok(
    namesLlms.length > 0,
    msg(
      `THEME LAW 2: the answer-engine surface lives in the PLUGIN, not the theme. A site that changes its look does not change what it says about itself to a machine, and a theme swap must not take the document with it.`,
      `scanned ${php.length} plugin php file(s) and ${namesLlms.length} of them name the answer-engine document at all.`,
      'no plugin file mentions the document, so it is either not built or it is built somewhere a theme swap can delete.',
    ),
  );

  const tree = walk(REPO_ROOT, []);
  const statics = tree.filter((f) => ['robots.txt', LLMS_PATH.replace(/^\//, '')].includes(path.basename(f).toLowerCase()));
  assert.equal(
    statics.length,
    0,
    msg(
      'NEITHER DOCUMENT EXISTS AS A FILE IN THIS TREE. A static robots.txt shadows the virtual one entirely, which silently discards every rule core contributes and every rule the filter adds, and the failure is invisible: the file answers 200 and reads plausibly.',
      `walked ${tree.length} tracked file(s) under ${path.relative(REPO_ROOT, REPO_ROOT) || '.'} and found ${statics.length} static copy of either crawler document.`,
      `${statics.length} static file(s): ${cap(statics.map((f) => path.relative(REPO_ROOT, f)), 6)}.`,
    ),
  );

  const themeFiles = walk(THEME_DIR, []).filter((f) => ['.php', '.html', '.json', '.css', '.js', '.mjs', '.txt', '.md'].includes(path.extname(f).toLowerCase()));
  const inTheme = themeFiles.filter((f) => { const t = readTextOrNull(f); return t !== null && (t.includes('robots_txt') || t.includes(LLMS_PATH.replace(/^\//, ''))); });
  assert.equal(
    inTheme.length,
    0,
    msg(
      'THEME LAW 2, in the other direction: no theme file hooks the crawler policy or names the answer-engine document. Stating this apart from the plugin contract is what tells a reader whether the surface is missing or merely in the wrong half of the estate.',
      `walked ${themeFiles.length} theme file(s) and ${inTheme.length} of them name the robots filter or the answer-engine document.`,
      `${inTheme.length} theme file(s) carry crawler policy: ${cap(inTheme.map((f) => path.relative(REPO_ROOT, f)), 6)}.`,
    ),
  );

  const compose = COMPOSE_TEXT === null ? '' : COMPOSE_TEXT;
  const provisioned = compose.includes('robots.txt') || compose.includes(LLMS_PATH.replace(/^\//, ''));
  assert.equal(
    provisioned,
    false,
    msg(
      'the provisioner writes neither document. It already writes .htaccess into the docroot on every boot, and a crawler document written from the same place would be a second author of a path the plugin is meant to own, with the last boot winning.',
      `read ${compose.length} byte(s) of ${COMPOSE_LABEL} and it ${provisioned ? 'names' : 'names neither'} crawler document.`,
      'the provisioner names a crawler document, so the file on the wire depends on boot order rather than on the plugin.',
    ),
  );
});

test('crawl surface: the crawler policy and the page policy hold at the same time - the named agents are admitted at /robots.txt while every route the sitemap advertises still serves exactly one robots meta naming noindex', async () => {
  const res = await fetchOrFail(ROBOTS_PATH, 'the crawler policy');
  const admission = judgeRobots(res.body, REQUIRED_AI_AGENTS);

  const map = await readSitemap();
  const routes = [...new Set(map.allLocs.filter((l) => l.kind !== 'users').map((l) => l.path))];
  routes.unshift('/');
  const distinct = [...new Set(routes)];
  assert.ok(
    distinct.length > 1,
    msg('this contract is stated over the routes the sitemap really advertises, plus the site root.', `${map.reason}; ${distinct.length} distinct route(s) were derived from it.`, 'a route set of one is a scan of one page, and the simultaneity below would be a claim about the homepage rather than about the site.'));

  const rows = [];
  for (const p of distinct) {
    const page = await fetchOrFail(p, `the route ${p}`);
    const head = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(page.body);
    const inHead = head === null ? '' : head[1];
    const metas = (inHead.match(/<meta\b[^>]*>/gi) || [])
      .filter((t) => /name\s*=\s*["']robots["']/i.test(t))
      .map((t) => { const m = /content\s*=\s*["']([^"']*)["']/i.exec(t); return m === null ? '' : m[1].toLowerCase(); });
    rows.push({ path: p, status: page.status, metas });
  }
  const wrongCount = rows.filter((r) => r.metas.length !== 1);
  const notWithheld = rows.filter((r) => r.metas.length === 1 && !r.metas[0].split(/\s*,\s*/).map((s) => s.trim()).includes(PINNED_ROBOTS_DIRECTIVE));

  const problems = [];
  if (!admission.ok) problems.push(`the crawler policy does not admit the agents: ${admission.message}`);
  if (wrongCount.length > 0) problems.push(`${wrongCount.length} route(s) do not serve exactly one robots meta: ${cap(wrongCount.map((r) => `${r.path} serves ${r.metas.length}`), 6)}`);
  if (notWithheld.length > 0) problems.push(`${notWithheld.length} route(s) serve a robots meta that does not name ${JSON.stringify(PINNED_ROBOTS_DIRECTIVE)}: ${cap(notWithheld.map((r) => `${r.path} -> ${JSON.stringify(r.metas[0])}`), 6)}`);

  assert.equal(
    problems.length,
    0,
    msg(
      `THE TWO POLICIES ARE DELIBERATE AND THEY HOLD TOGETHER, WHICH IS WHY THEY ARE ASSERTED IN ONE BREATH RATHER THAN IN TWO FILES. robots.txt governs FETCHING; the robots meta governs INDEXING. Refusing the agents at the door would mean they never read the page and therefore never read the ${JSON.stringify(PINNED_ROBOTS_DIRECTIVE)} either, and the whole scaffolding would be unobservable until the day it went live - which is precisely how a surface ships having never once been read by the thing it was built for. Admitting them while every page asks them not to index is the only arrangement in which this is BUILT, SERVING and INSPECTABLE before launch. A later reader finding these two facts in separate files would read them as a contradiction and would fix one of them.`,
      `measured ${distinct.length} derived route(s) and the served policy together: ${rows.filter((r) => r.metas.length === 1).length} route(s) serve exactly one robots meta, ${rows.filter((r) => r.metas.length === 0).length} serve none, ${rows.filter((r) => r.metas.length > 1).length} serve more than one, and ${rows.length - wrongCount.length - notWithheld.length} name ${JSON.stringify(PINNED_ROBOTS_DIRECTIVE)}; the policy admits ${admission.admitted.length} of ${REQUIRED_AI_AGENTS.length} agent(s) ruled in. ${map.reason}.`,
      problems.join('; '),
    ),
  );
});

test('crawl surface: the sitemap index lists no users section AND the users section url itself does not answer, because a file removed from an index while it still serves is concealment rather than removal', async () => {
  const map = await readSitemap();
  const users = map.sections.filter((s) => s.kind === 'users');
  assert.equal(
    users.length,
    0,
    msg(
      'the users section does not ship. Every url in it is an author archive, which is a route about a person rather than about the work, and on this installation the only author is the operator account: the section publishes an operator handle to every crawler that reads the index. This estate carries a standing incident on exactly that class of leak.',
      `${map.reason}; ${users.length} of ${map.sections.length} listed section(s) are users sections.`,
      `${users.length} users section(s) are still listed: ${cap(users.map((s) => `${s.name} carrying ${s.locs.length} url(s)`), 4)}.`,
    ),
  );

  const direct = await fetchOrFail(USERS_SECTION_PATH, 'the users sitemap section fetched directly');
  assert.notEqual(
    direct.firstStatus,
    200,
    msg(
      'THE SECTION URL ITSELF DOES NOT ANSWER, asserted separately from the index for the reason this whole file exists: removing an entry from an index does not remove the thing. A users section filtered out of the index while the file still serves is exactly as reachable as it was before, and now nothing on the site reports that it is there. The same defect shape as a draft post whose image file still answers, and as a sample post whose sitemap section somebody deleted.',
      `${USERS_SECTION_PATH} answered ${direct.firstStatus} on its first hop and settled at ${direct.status} in ${direct.bytes} byte(s) (${direct.chain}); the index listed ${map.sections.length} section(s).`,
      'the users section still serves on its own url, so an operator handle is one guessed filename away from any crawler, index or no index.',
    ),
  );

  const authorUrls = map.allLocs.filter((l) => /\/author\//.test(l.path));
  assert.equal(
    authorUrls.length,
    0,
    msg(
      'no section of the served sitemap advertises an author archive. EVERY section the index lists is scanned here, the users section included: dropping it from the scan the way a route-set reader does would make this contract unmeasurable, which is the difference between a rod and a courtesy.',
      `scanned ${map.allLocs.length} url(s) across ${map.sections.length} listed section(s) and ${authorUrls.length} of them are author archives.`,
      `${authorUrls.length} author archive(s) are advertised: ${cap(authorUrls.map((l) => `${l.path} in ${l.section}`), 6)}.`,
    ),
  );
});

test('crawl surface: no WordPress demo content is served - the sample post route and the default category archive answer no document of their own - so the fix lands in the provisioner that created them and no sitemap filter can satisfy this rod', async () => {
  const served = [];
  for (const demo of WORDPRESS_DEMO_ROUTES) {
    const res = await fetchOrFail(demo.path, demo.what);
    served.push({ ...demo, firstStatus: res.firstStatus, status: res.status, moved: res.moved, bytes: res.bytes, chain: res.chain });
  }
  const alive = served.filter((r) => r.firstStatus === 200);
  assert.equal(
    alive.length,
    0,
    msg(
      `THE CONTRACT IS ABOUT THE ROUTE, NOT THE INDEX ENTRY, and it is written this way on purpose because the brief that commissioned this rung asked for the two demo sitemap sections to be dropped as "empty" and "unused". THEY ARE NOT EMPTY. The sample post is publicly served today and its title tag carries this client's name; the default category archive exists only because that post is filed in it. DROPPING THE SECTIONS WOULD HIDE THE POST AND LEAVE IT REACHABLE AT ITS OWN URL - the same defect this project already carries against its withheld frames, where draft status hides the post and not the file. Removing a thing from an index is not removing the thing. THE FIX BELONGS IN THE PROVISIONER: it deletes the sample PAGE and has never deleted the sample POST, and no sitemap filter that has ever been written can make a route stop answering.`,
      `fetched ${served.length} WordPress demo route(s): ${served.map((r) => `${r.what} at ${r.path} answered ${r.firstStatus} on its first hop and settled at ${r.status} in ${r.bytes} byte(s)`).join('; ')}.`,
      `${alive.length} demo route(s) still serve a document of their own: ${cap(alive.map((r) => `${r.path} (${r.what}) answered ${r.firstStatus}`), 4)}. Each one is WordPress's own filler text published under this client's name, at an address a crawler can reach whether or not anything advertises it.`,
    ),
  );

  const map = await readSitemap();
  const demoSections = map.sections.filter((s) => s.kind === 'posts-post' || s.kind === 'taxonomies-category');
  const stillListed = demoSections.filter((s) => s.locs.length > 0);
  assert.equal(
    stillListed.length,
    0,
    msg(
      'and the sitemap follows the routes rather than leading them. This half is stated SECOND and separately: it is the consequence of the demo content being gone, not the mechanism, and a reader who sees only this line going green must not conclude the content was removed. WordPress omits a section with nothing in it, so an empty demo section here is evidence the post is gone rather than evidence somebody filtered the list.',
      `${map.reason}; ${demoSections.length} demo section(s) are listed and ${stillListed.length} of them carry urls.`,
      `${stillListed.length} demo section(s) still advertise content: ${cap(stillListed.map((s) => `${s.name} carrying ${s.locs.length} url(s): ${s.locs.map((u) => pathOf(u)).join(', ')}`), 4)}.`,
    ),
  );
});

test('crawl surface: the sitemap index lists only the sections this site means to publish, and the drop from what WordPress offers by default is counted out loud', async () => {
  const map = await readSitemap();
  const unexpected = map.sections.filter((s) => !PUBLISHED_SECTION_KINDS.includes(s.kind));
  const present = PUBLISHED_SECTION_KINDS.filter((k) => map.sections.some((s) => s.kind === k));
  const absent = PUBLISHED_SECTION_KINDS.filter((k) => !map.sections.some((s) => s.kind === k));

  assert.equal(
    absent.length,
    0,
    msg(
      'the sections this site means to publish are all there. Stated as its own half so a reader can tell a site that dropped too much from one that dropped too little: an index carrying nothing at all would satisfy the drop contract below perfectly.',
      `${map.reason}; of ${PUBLISHED_SECTION_KINDS.length} section kind(s) this site publishes (${PUBLISHED_SECTION_KINDS.join(', ')}), ${present.length} are listed and ${absent.length} are not.`,
      `${absent.length} published section kind(s) are missing: ${absent.join(', ')}.`,
    ),
  );

  assert.equal(
    unexpected.length,
    0,
    msg(
      `the index lists ONLY the pages, the project records and the trade sheets. Everything else WordPress offers by default is dropped, and the drop is COUNTED here rather than assumed, because a census that reported only what survived could not tell a section that was removed from one that was never generated.`,
      `${map.reason}; measured against ${PUBLISHED_SECTION_KINDS.length} section kind(s) this site publishes: ${map.sections.length - unexpected.length} listed section(s) are wanted and ${unexpected.length} are not.`,
      `${unexpected.length} unwanted section(s) are listed: ${cap(unexpected.map((s) => `${s.name} (${s.kind}) carrying ${s.locs.length} url(s)`), 6)}. Each one hands a crawler a set of urls this site did not mean to advertise.`,
    ),
  );
});

test('crawl surface: every project the provisioner publishes is advertised by the sitemap and neither frame it withholds appears in any listed section, with both sets derived from the provisioner rather than typed into this rod', async () => {
  assert.ok(PUBLISHED.ok, msg('the published set is READ OUT OF the provisioner, so a seventh frame published later is covered without anybody editing a test.', PUBLISHED.reason, 'a membership contract over an empty published set passes because there is nothing to look for, which is the denominator collapsing to zero.'));
  assert.ok(WITHHELD.ok, msg('the withheld set is read out of the same provisioner, from the same rows, by the same parse.', WITHHELD.reason, 'a scan over an empty forbidden list cannot fail, and THEME LAW 6 fails closed here on purpose.'));

  const map = await readSitemap();
  const projectLocs = map.allLocs.filter((l) => l.kind === PROJECT_SECTION_KIND);
  assert.ok(
    projectLocs.length > 0,
    msg('the project section really advertises records, because the membership contract below is stated over it.', `${map.reason}; ${projectLocs.length} url(s) came from the project section.`, 'an empty project section makes every published frame "missing" for one cause and reports nothing about any of them.'),
  );

  const missing = PUBLISHED.slugs.filter((slug) => !projectLocs.some((l) => l.path.replace(/\/+$/, '').split('/').pop() === slug));
  assert.equal(
    missing.length,
    0,
    msg(
      'every frame the provisioner PUBLISHES is advertised to crawlers. This is the direction nobody checks: a withholding rule written slightly too wide takes published work off the map with it, and the site looks fine to every visitor while the crawler sees half a portfolio.',
      `${PUBLISHED.reason}, measured against ${projectLocs.length} url(s) in the served project section: ${PUBLISHED.slugs.length - missing.length} of ${PUBLISHED.slugs.length} published frame(s) are advertised.`,
      `${missing.length} published frame(s) are advertised nowhere: ${cap(missing, 6)}.`,
    ),
  );

  const haystacks = map.allLocs.map((l) => ({ where: `${l.section} <loc>`, value: l.url }));
  const verdict = judgeWithheldTokens(haystacks, WITHHELD);
  assert.ok(
    verdict.ok,
    msg(
      'and no frame the provisioner WITHHOLDS appears in any section the index lists. Every section is scanned, not only the ones a route reader would keep. This already holds on this tree and is pinned anyway: it was never asserted anywhere, and the sitemap is regenerated by core on every content change, so the day somebody publishes a withheld frame to fix an unrelated bug there is currently nothing that would say so.',
      `${verdict.message}; ${map.reason}.`,
      'a url in a sitemap is a url a crawler will fetch, index and cache, and the withheld frames are reachable by DIRECT URL on this stack because draft status hides the post and not the file.',
    ),
  );
});

test('control rod: the robots parser, the admission judge and the traceability judge each prove BOTH directions over fixtures, so a green above is a measurement rather than an instrument that cannot fail', () => {
  // --- the robots parser and the admission judge ---------------------------
  const agent = REQUIRED_AI_AGENTS[0];
  const other = REQUIRED_AI_AGENTS[1];

  const admitted = judgeRobots(`User-agent: *\nDisallow: /wp-admin/\n\nUser-agent: ${agent}\nAllow: /\n`, [agent]);
  assert.equal(admitted.ok, true, msg('an agent named in a group of its own with an explicit allow of the root PASSES.', `the judge answered ok=${admitted.ok}: ${admitted.message}`, 'a judge that can never pass looks exactly like a healthy red, and the only way to green it would be to serve no policy at all.'));

  const silent = judgeRobots('User-agent: *\nAllow: /\n', [agent]);
  assert.equal(silent.ok, false, msg('a policy that allows the WILDCARD and names the agent nowhere FAILS. This is the direction the whole contract turns on: the agent is not blocked, and a rod searching the file for an allow of the root would find one and print green.', `the judge answered ok=${silent.ok}: ${silent.message}`, 'silence is not admission, and a scan that cannot tell a group apart from a file has no idea who any rule applies to.'));

  const blocked = judgeRobots(`User-agent: ${agent}\nAllow: /\nDisallow: /\n`, [agent]);
  assert.equal(blocked.ok, false, msg('an agent whose own group carries an allow of the root AND a bare disallow of it FAILS.', `the judge answered ok=${blocked.ok}: ${blocked.message}`, 'a judge satisfied by the presence of an allow would pass a group that shuts the agent out on the very next line.'));

  const misgrouped = judgeRobots(`User-agent: ${agent}\nDisallow: /private/\n\nUser-agent: ${other}\nAllow: /\n`, [agent]);
  assert.equal(misgrouped.ok, false, msg('an allow of the root belonging to a DIFFERENT agent\'s group does not admit this one.', `the judge answered ok=${misgrouped.ok}: ${misgrouped.message}`, 'this is the failure a line-oriented scan cannot see at all: the bytes "Allow: /" are in the file and they apply to somebody else.'));

  const doubled = judgeRobots(`User-agent: ${agent}\nAllow: /\n\nUser-agent: ${agent}\nDisallow: /\n`, [agent]);
  assert.equal(doubled.ok, false, msg('an agent named by TWO groups FAILS, because a crawler reading two groups for itself follows one of them and nobody can say which.', `the judge answered ok=${doubled.ok}: ${doubled.message}`, 'a judge that took the first matching group would report a policy as admitting an agent it also evicts.'));

  const shared = parseRobots(`User-agent: ${agent}\nUser-agent: ${other}\nAllow: /\n`);
  assert.equal(shared.groups.length, 1, msg('consecutive user-agent lines share ONE group, which is what the standard says and what a policy naming several agents at once relies on.', `the parser read ${shared.groups.length} group(s) naming ${shared.groups.flatMap((g) => g.agents).length} agent(s) and carrying ${shared.groups.flatMap((g) => g.rules).length} rule(s).`, 'a parser that opened a new group per user-agent line would report the first agent as carrying no rules and would fail a correct policy.'));
  assert.equal(judgeAdmission(shared, other).ok, true, msg('and both agents in a shared group are admitted by the rules beneath it.', `the judge answered ${JSON.stringify(judgeAdmission(shared, other).why)}.`, 'a parser that attached the rules to the last agent only would evict every agent but one from a correct policy.'));

  const commented = parseRobots(`# a comment\nUser-agent: ${agent} # trailing\nAllow: / # and here\n`);
  assert.equal(judgeAdmission(commented, agent).ok, true, msg('comments are stripped before directives are read.', `the parser read ${commented.groups.length} group(s) and ${commented.unparsed.length} unparsed line(s).`, 'a parser that read a trailing comment as part of a value would fail a correct policy for being documented.'));

  // --- the traceability judge ---------------------------------------------
  const src = [
    { label: 'a text source', kind: 'text', value: 'Sample Business' },
    { label: 'a digit source', kind: 'digits', value: '5550001' },
    { label: 'a url source', kind: 'url', value: `${ORIGIN}/somewhere/` },
  ];
  const good = judgeTraceability(`# heading\n\nSample Business\n- reach us on (555) 000-1 \n- ${ORIGIN}/somewhere/\n`, src);
  assert.equal(good.ok, true, msg('a document whose every data line traces, and which covers every source, PASSES - including a telephone written with separators, which must trace to the same seeded row as one written without.', `the judge answered ok=${good.ok}: ${good.message}`, 'a judge that could never pass would force the document to be empty to go green, and a digit matcher sensitive to punctuation would fail a correctly formatted number.'));

  const orphan = judgeTraceability(`# heading\n\nSample Business\n- reach us on (555) 000-1\n- ${ORIGIN}/somewhere/\nWe have been the best in town since forever.\n`, src);
  assert.equal(orphan.ok, false, msg('one data line tracing to NOTHING fails the whole document. This is the direction that catches a typed sentence about the client smuggled in beside derived ones.', `the judge answered ok=${orphan.ok}: ${orphan.message}`, 'a judge that only checked coverage would pass this exact document, because every source is still present.'));
  assert.match(orphan.message, /trace to no derived source/, 'the failure must say which way it failed, because a coverage failure and an attribution failure need different repairs');

  const thin = judgeTraceability('# heading\n\n## another heading\n', src);
  assert.equal(thin.ok, false, msg('a document of nothing but structural lines FAILS rather than passing for having no data to catch. This is the denominator collapsing to zero, and it is the species of vacuous gate this estate has shipped green three times.', `the judge answered ok=${thin.ok}: ${thin.message}`, 'an attribution scan over zero data lines has zero failures by construction, and would print the healthiest verdict in the file over an empty document.'));

  const partial = judgeTraceability('# heading\n\nSample Business\n', src);
  assert.equal(partial.ok, false, msg('a document that traces perfectly but COVERS only one source fails, because attribution and coverage are two different contracts and a document can satisfy either alone.', `the judge answered ok=${partial.ok}: ${partial.message}`, 'a judge that only checked attribution would pass a document naming the business and nothing else: no licence, no telephone, no trade, no url.'));
  assert.match(partial.message, /appear nowhere in the document/, 'the failure must name the direction, and the uncovered sources with it');

  const nothing = judgeTraceability('anything at all', []);
  assert.equal(nothing.ok, false, msg('a caller handing this judge no sources gets a refusal rather than a verdict.', `the judge answered ok=${nothing.ok}: ${nothing.message}`, 'a judge that defaulted its own sources would make every verdict depend on state nobody at the call site can see.'));

  // --- the withheld judge, over the REAL provisioner's own rows ------------
  assert.ok(WITHHELD.ok, msg("this control rod builds its fixtures out of the REAL provisioner's own draft rows, so the judge is proved against the same tokens it meets in production.", WITHHELD.reason, 'a control rod over an invented carve-out proves the fixture, not the instrument.'));
  const token = WITHHELD.tokens[0];
  const caught = judgeWithheldTokens([{ where: 'fixture', value: `${ORIGIN}/wp-content/uploads/2026/08/${token}-800x450.jpg` }], WITHHELD);
  assert.equal(caught.ok, false, msg('a surface naming a withheld frame is caught, including through a WordPress resized derivative built off the same stem.', `the judge answered ok=${caught.ok}: ${caught.message}`, 'a scan that only matched the exact seeded filename would miss every derivative WordPress generates.'));
  assert.match(caught.message, new RegExp(esc(token)), 'the failure must NAME the token it caught, because a count nobody can check against the provisioner is not actionable');

  const clean = judgeWithheldTokens([{ where: 'fixture', value: `${ORIGIN}/a-record-that-is-not-withheld/` }], WITHHELD);
  assert.equal(clean.ok, true, msg('a surface naming no withheld frame passes, with its denominator stated.', `the judge answered ok=${clean.ok}: ${clean.message}`, 'a judge that refused everything would force the sitemap to advertise nothing at all to go green.'));

  for (const [label, broken] of [
    ['an empty provisioner', ''],
    ['a provisioner with no status column', 'wp option update blogname X; wp theme activate a-theme'],
    ['a provisioner whose every row is published', WITHHELD.drafts.map((d) => d.statement.replace('post_status=draft', 'post_status=publish')).join('; ')],
  ]) {
    const w = withheldFrom(broken, 'fixture.yaml');
    assert.equal(w.ok, false, msg(`${label} yields NO usable withheld set.`, `the derivation returned ok=${w.ok} with ${w.tokens.length} forbidden token(s).`, 'a source this rod cannot read, or one declaring nothing withheld at all, must never be reported as a carve-out it can trust.'));
    const refused = judgeWithheldTokens([{ where: 'fixture', value: 'anything at all' }], w);
    assert.equal(refused.ok, false, msg(`with ${label} the judge REFUSES rather than exempting anything.`, `it answered ok=${refused.ok}: ${refused.message}`, 'a gate that swallows its whole denominator the moment its source stops parsing fails open, and the direction that fails costs a real person their photograph on the open internet.'));
  }

  // --- the seeded and published derivations -------------------------------
  for (const [label, broken] of [
    ['an empty provisioner', ''],
    ['a provisioner missing the licence row', String(COMPOSE_TEXT || '').replace(/wp option update groves_details_licence '[^']*'/, 'wp option update something_else ""')],
  ]) {
    const s = seededFrom(broken, 'fixture.yaml');
    assert.equal(s.ok, false, msg(`${label} yields NO usable client values, so the traceability contract refuses rather than measuring against a shorter list.`, `the derivation returned ok=${s.ok}: ${s.reason}`, 'a source list that silently shrinks makes the coverage contract weaker every time the provisioner breaks, and nothing reports the shrinkage.'));
  }
  const emptyPublished = publishedFrom('', 'fixture.yaml');
  assert.equal(emptyPublished.ok, false, msg('a provisioner declaring nothing published yields NO usable published set.', `the derivation returned ok=${emptyPublished.ok}: ${emptyPublished.reason}`, 'a membership contract over an empty published set passes for having nothing to look for.'));
  assert.ok(PUBLISHED.ok && PUBLISHED.slugs.length > 0, msg('and the REAL provisioner does yield one, so the contract above has subjects.', PUBLISHED.reason, 'a published set derived correctly but empty in production is the same vacuous gate arriving by a different road.'));

  // --- the trade vocabulary ------------------------------------------------
  assert.ok(TRADES.ok && TRADES.terms.length > 0, msg('the trade vocabulary really parses out of the plugin, in slug and name pairs.', TRADES.reason, 'a vocabulary that read as empty would shorten the source list and weaken the coverage contract with nothing reporting it.'));
  const slugs = TRADES.terms.map((t) => t.slug);
  assert.equal(new Set(slugs).size, slugs.length, msg('the parsed vocabulary carries no duplicate slug, which would inflate every denominator stated over it.', `parsed ${slugs.length} slug(s) into ${new Set(slugs).size} distinct one(s).`, 'a duplicated term would make the both-directions agreement above pass with one served url standing in for two declarations.'));
});

test('crawl surface: this rod never skips, and it types no domain, no county, no business name, no trade name and no withheld frame name of its own', () => {
  const self = readTextOrNull(SELF_PATH) || '';
  assert.ok(self.length > 0, msg('this rod can read its own source.', `${path.relative(REPO_ROOT, SELF_PATH)} read as ${self.length} byte(s).`, 'a self-scan that cannot read itself scans nothing.'));

  // Assembled at run time so the needles themselves never appear as literals
  // in this file, which would make the scan below find its own scanner.
  const S = ['s', 'k', 'i', 'p'].join('');
  const needles = [`test.${S}`, `it.${S}`, `describe.${S}`, `t.${S}(`, `--test-${S}-pattern`];
  // THE OPTIONS-OBJECT FORM NEEDS A SHAPE, NOT A SUBSTRING. A test-options object carrying that
  // property really is the construct; the sentence this file prints when the stack is unreachable,
  // which says out loud that it does not do the thing, is the exact opposite of it, and a bare
  // substring needle cannot tell the two apart. Requiring an opening brace with no closing brace
  // between it and the property is what separates a real options object from prose that happens to
  // contain the word.
  //
  // AND THE CONSTRUCT IS NOT SPELLED OUT ANYWHERE IN THIS COMMENT, which is the failure the
  // established rods in this repo learned the hard way: an earlier repair explained the shape by
  // writing an example of it, and a scanner that reads its own source found the example. Describe
  // the construct; never demonstrate it.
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
      `${found.length} skip construct(s): ${cap(found, 6)}. Every unreachable-stack path in this file calls assert.fail with the command that boots the stack instead.`,
    ),
  );

  assert.ok(SEEDED.ok, msg('the client strings this self-scan forbids are derivable from the provisioner.', SEEDED.reason, 'a self-scan over an empty forbidden list cannot fail.'));
  assert.ok(TRADES.ok, msg('the trade names it forbids are derivable from the plugin.', TRADES.reason, 'the same vacuity, for the half of the forbidden set the derivation law names first.'));
  assert.ok(WITHHELD.ok, msg('the withheld frame names are derivable too.', WITHHELD.reason, 'the same vacuity again, for the half that matters most.'));

  const forbidden = [
    { what: 'the business name', value: SEEDED.blogname, word: false },
    { what: 'the licence number', value: digitsOf(SEEDED.licence), word: true },
    // BOTH FORMS OF EACH TELEPHONE. The digits alone would not have caught the
    // draft of this very file that wrote a number out with its brackets and
    // hyphens in a comment: a run-together digit string never appears in a
    // number typed the way a person writes one, and the two forms fail
    // separately.
    ...SEEDED.phones.map((p) => ({ what: 'a telephone as the provisioner writes it', value: p, word: false })),
    ...SEEDED.phones.map((p) => ({ what: 'a telephone with its separators removed', value: digitsOf(p), word: true })),
    ...SEEDED.counties.map((c) => ({ what: `the service county ${JSON.stringify(c)}`, value: c, word: true })),
    ...TRADES.terms.map((t) => ({ what: `the trade ${JSON.stringify(t.name)}`, value: t.name, word: true })),
    ...TRADES.terms.map((t) => ({ what: `the trade slug ${JSON.stringify(t.slug)}`, value: t.slug, word: true })),
    ...WITHHELD.tokens.map((t) => ({ what: `the withheld token ${JSON.stringify(t)}`, value: t, word: true })),
  ];
  const typed = [];
  for (const f of forbidden) {
    if (typeof f.value !== 'string' || f.value === '') continue;
    const re = f.word ? new RegExp(`\\b${esc(f.value)}\\b`, 'i') : new RegExp(esc(f.value), 'i');
    lines.forEach((line, i) => { if (re.test(line)) typed.push(`${path.relative(REPO_ROOT, SELF_PATH)}:${i + 1} types ${f.what}`); });
  }
  assert.equal(
    typed.length,
    0,
    msg(
      "the derivation law binds the ROD as hard as it binds the plugin. A rod carrying the client's own counties, the licence number, a trade name or the two withheld frame names would keep printing green on the day one of them changes, and would stop covering the seventh trade or the third withheld frame the moment somebody adds it. The four things this file DOES type are named at the top and each one is a piece of machinery rather than a piece of the client: crawler user-agent tokens, two WordPress core fixture routes, a robots directive, and two structural identifiers the derivation law names in its own text.",
      `scanned ${lines.length} line(s) against ${forbidden.length} forbidden string(s) derived at run time from ${COMPOSE_LABEL} and the plugin (${SEEDED.reason}; ${TRADES.reason}; ${WITHHELD.reason}) and found ${typed.length}.`,
      `${typed.length} client, trade or withheld string(s) typed into this rod: ${cap(typed, 8)}.`,
    ),
  );
});
