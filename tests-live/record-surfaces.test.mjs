// LIVE rod (RED) for RUNG 4, THE RECORD: the surfaces where a finished job
// appears because the CLIENT filled a form, not because a developer edited a
// template. That is theme law 3, and it is what every contract in this file
// defends.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker, no browser and no network. This file is
// deliberately outside that glob and runs under "npm run test:live". Base url
// comes from GROVES_BASE_URL, defaulting to http://localhost:8080. Browser
// binary comes from CHROME_BIN, defaulting to /usr/bin/google-chrome. Only
// node: builtins and Node 22's global WebSocket are imported: no Playwright,
// no Puppeteer, no dependency of any kind, because the repo ships
// "dependencies {}" and that is theme law 5.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, or Chrome will not
// launch, every assertion here FAILS LOUDLY. A skip records no measurement and
// prints next to a pass; an unmeasured site is a failed measurement, not an
// excused one. There is an assertion at the bottom that reads this file's own
// source and proves no skip construct was smuggled in.
//
// ===========================================================================
// THE WORLD THIS ROD WAS AUTHORED AGAINST, measured before any of it existed
// ===========================================================================
//
// Six PUBLISHED project posts, every one carrying a featured image. Per trade:
// framing 2, rough-carpentry 2, remodelling 1, foundations 0, grading 0,
// siding 1. Two further frames, foundation-forestville and
// frame-walls-mark-west, are seeded post_status=draft and must reach no
// surface at all.
//
// EVERY SEEDED PROJECT CARRIES post_content OF EXACTLY ONE BYTE. The record
// has no prose behind it yet, which is why anything reading an excerpt renders
// empty, and why nothing in this file reads one.
//
// /projects/ is answered by the CPT ARCHIVE, not by the seeded page of that
// name: the served body class is
// "archive post-type-archive post-type-archive-project". The project post type
// rewrites on 'projects', so a single job answers at /projects/<slug>/ and the
// archive at /projects/ itself.
//
// The three registered meta keys are groves_project_town (populated on every
// job), groves_project_spec (EMPTY on all six) and groves_project_year (EMPTY
// on all six). The emptiness is deliberate and is pinned by
// tests-live/project-posts.test.mjs. NOTHING HERE FILLS THEM. This rod
// contracts that the card is right whichever way the client leaves them.
//
// ===========================================================================
// THE TRAP THIS FILE WAS ALMOST BUILT ON, stated before the code
// ===========================================================================
//
// AN EMPTY BOUND META RENDERS BLANK, NOT A FALLBACK. A core/post-meta binding
// over a REGISTERED key holding the empty string resolves to the empty string;
// it does NOT fall back to the literal text sitting inside the block. So a rod
// that asserts "the card shows the fallback sentence when spec is empty"
// passes vacuously against a binding that resolved to nothing at all. Every
// stamp contract below is stated as a COUNT of stamps carrying painted text,
// measured against the count of registered keys the job really holds a
// non-empty value for, both read at run time.
//
// AND THE ONE THIS ROD CANNOT CLOSE, said out loud rather than papered over.
// No seeded job carries a value for groves_project_spec or
// groves_project_year, so the RENDERED "both values present" state does not
// exist anywhere on this record and cannot be measured over HTTP without
// inventing a fact about a real customer's home. The "present" half of the
// card contract is therefore carried by an ARTIFACT census - does the card
// offer a slot each registered key would render through - and the "absent"
// half by the rendered stamp count. Neither pretends to be the other, and the
// slot census names the keys it looked for and the files it looked in.
//
// innerText APPLIES text-transform AND INCLUDES INLINE SVG <text>. Nothing in
// this file reads innerText. Text is read with textContent and normalised, so
// a stamp set in uppercase by CSS is still compared as the characters the
// server actually sent.
//
// A visible() BUILT ONLY ON getBoundingClientRect() COUNTS visibility:hidden
// AND opacity:0 AS VISIBLE. tests-live/design-look.test.mjs carries the
// repaired predicate and the story of the false red it produced. The same
// notion is used here and nothing weaker: laid out, AND painted where a reader
// can see it, with visibility read on the element itself because it inherits
// and opacity walked UP the ancestor chain because it composites.
//
// ===========================================================================
// WHAT EVERY MESSAGE OWES
// ===========================================================================
//
// CONTRACT -> WORLD -> FAILURE, never a bare label, and every denominator read
// off the artifact at run time and printed in the message. A count with no
// denominator is not a measurement, and a gate that selects its subjects by
// the value it guards goes vacuous the moment that value moves.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const THEME_ROOT = path.join(REPO_ROOT, 'themes', 'groves');
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');

const REQUEST_TIMEOUT_MS = 15000;
const MAX_REDIRECTS = 3;

// --- routes ----------------------------------------------------------------

const PROJECT_ARCHIVE_PATH = '/projects/';
const PROJECT_REST_PATH = '/wp-json/wp/v2/project?per_page=100&orderby=date&order=desc';
const PROJECT_OPTIONS_PATH = '/wp-json/wp/v2/project';
const TRADE_REST_PATH = '/wp-json/wp/v2/trade?per_page=100&orderby=slug&order=asc';
const tradeArchivePath = (slug) => `/trade/${slug}/`;

// --- the numbers, in one place, so nothing below can quietly soften one -----

// The viewport every rendered card contract is stated at. The client views
// this site on a wide monitor and the archive grid is three columns there.
const CARD_VIEWPORT = { width: 1440, height: 900 };
const vpLabel = (v) => `${v.width}x${v.height}`;

// A card cell as core's post-template really renders it. Chosen over
// .project-card on purpose: patterns/project-card.php is NOT frozen by this
// rung, so a rod hung on its class name would go dark the moment the author
// renames it, while li.wp-block-post is core's own shape for one post in a
// query loop. The selector is reported in every message.
const CARD_SELECTOR = '.wp-block-post-template > li';
// The stamp row. This class IS safe to hang a rod on, because
// patterns/spec-row.php is byte-frozen by an assertion in this same file.
const STAMP_ROW_SELECTOR = '.spec-row';

const STAMP_ROW_MAX_LINE_BOXES = 1;   // the stamp row is one line high on the card
const LINE_BOX_TOLERANCE_PX = 2;      // sub-pixel drift between metrics
const NORMAL_LINE_HEIGHT_FACTOR = 1.25; // only used when computed line-height is the keyword 'normal', and said out loud when it is

const MAX_SIBLINGS = 3;               // "up to 3 same-trade siblings"
const RECORD_ENDS = 2;                // a record laid in one order has exactly two ends

// patterns/spec-row.php as it stands on groves/look-pass at authoring time.
// The pinned emptiness of spec and year lives in this file's prose, and this
// rung must not edit it: the two missing stamps land somewhere else.
const SPEC_ROW_RELPATH = path.join('patterns', 'spec-row.php');
const SPEC_ROW_BYTES = 3104;
const SPEC_ROW_SHA256 = '84d669818b6cc6f99efd43174af73c90d5d0c1d8c5907d2d4945b32a0baeaed6';

// The pattern file this rung owes, named by the brief. Its EXISTENCE is a
// driving limb: a scan of a file that is not there returns zero literals and
// reads exactly like a clean one.
const TRADE_FILTER_RELPATH = path.join('patterns', 'trade-filter.php');

// The record's own templates and patterns. Scanned for hard-coded trade urls.
// The six service pages (page-framing.html and friends) are NOT in this set
// and must not be: a service page naming its own trade is the page's whole
// job, and a rod that swept them would demand the author delete true copy.
const RECORD_SURFACE_RELPATHS = [
  path.join('templates', 'archive-project.html'),
  path.join('templates', 'single-project.html'),
  path.join('templates', 'taxonomy-trade.html'),
  path.join('patterns', 'project-card.php'),
  path.join('patterns', 'spec-row.php'),
];

// The two trades that hold no photograph. Named as CONSTANTS, deliberately,
// and NOT selected by "whichever trades report a count of zero": a gate that
// picks its subjects by the value it guards evaporates the day a photograph
// arrives. Their emptiness is asserted separately, in both directions.
const UNPHOTOGRAPHED_TRADES = ['grading', 'foundations'];

// ===========================================================================
// transport
// ===========================================================================

function requestOnce(method, target) {
  return new Promise((resolve, reject) => {
    const url = new URL(target, BASE_URL);
    const req = http.request(
      {
        method,
        hostname: url.hostname,
        port: url.port || 80,
        path: `${url.pathname}${url.search}`,
        headers: { 'user-agent': 'groves-record-rod', accept: '*/*' },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve({
            method,
            status: res.statusCode,
            location: res.headers.location || null,
            contentType: res.headers['content-type'] || '',
            body: buf.toString('utf8'),
            bytes: buf.length,
          });
        });
        res.on('error', reject);
      },
    );
    req.setTimeout(REQUEST_TIMEOUT_MS, () => { req.destroy(new Error(`no response from ${BASE_URL} within ${REQUEST_TIMEOUT_MS}ms`)); });
    req.on('error', reject);
    req.end();
  });
}

async function fetchFollowing(method, target) {
  const chain = [];
  let current = target;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const res = await requestOnce(method, current);
    chain.push(`${method} ${current} -> ${res.status}`);
    if (res.status >= 300 && res.status < 400 && res.location) {
      current = res.location;
      continue;
    }
    return { ...res, path: target, finalPath: current, chain };
  }
  return { method, status: 508, location: null, contentType: '', body: '', bytes: 0, path: target, finalPath: current, chain };
}

async function fetchOrFail(method, target) {
  let result = null;
  let failure = null;
  try {
    result = await fetchFollowing(method, target);
  } catch (err) {
    failure = err;
  }
  if (failure !== null) {
    assert.fail(`CONTRACT: the running stack answers ${method} ${target}. WORLD: the stack at ${BASE_URL} did not answer at all: ${failure.message}. FAILURE: this rod does not skip, an unmeasured site is a failed measurement and not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
  }
  return result;
}

async function jsonOrFail(method, target) {
  const res = await fetchOrFail(method, target);
  let parsed = null;
  try {
    parsed = JSON.parse(res.body);
  } catch (err) {
    assert.fail(`CONTRACT: ${method} ${target} answers with JSON this rod can count over, because every denominator below is read from it. WORLD: it answered ${res.status} with ${res.bytes} byte(s) of ${res.contentType || 'no declared content type'} that did not parse: ${err.message}. FAILURE: with no collection to count, every count below would report a denominator of zero and print as a pass.`);
  }
  return { ...res, json: parsed };
}

// ===========================================================================
// the record, read from the running site at run time
// ===========================================================================

// Every denominator in this file comes from here. Nothing is typed as a list
// of six slugs: the record is whatever the running site publishes, and a rod
// carrying its own copy of the record is a second source of truth that drifts.
async function readRecord() {
  const projects = await jsonOrFail('GET', PROJECT_REST_PATH);
  const trades = await jsonOrFail('GET', TRADE_REST_PATH);
  if (!Array.isArray(projects.json)) {
    assert.fail(`CONTRACT: ${PROJECT_REST_PATH} answers with an ARRAY of published projects, which is the denominator every per-job contract below is counted against. WORLD: it answered ${projects.status} with ${typeof projects.json === 'object' && projects.json !== null ? `an object carrying key(s) ${Object.keys(projects.json).join(', ')}` : typeof projects.json}. FAILURE: a rod that cannot enumerate the record measures nothing and must not print beside a pass.`);
  }
  if (!Array.isArray(trades.json)) {
    assert.fail(`CONTRACT: ${TRADE_REST_PATH} answers with an ARRAY of trade terms, which is the denominator every trade contract below is counted against. WORLD: it answered ${trades.status} with ${typeof trades.json}. FAILURE: with no term list, "one link per trade" would be checked against nothing.`);
  }

  const termById = new Map();
  const terms = trades.json.map((t) => {
    const term = { id: t.id, slug: String(t.slug), name: String(t.name), count: Number(t.count) };
    termById.set(term.id, term);
    return term;
  });

  const jobs = projects.json.map((p) => ({
    id: p.id,
    slug: String(p.slug),
    title: String(p.title && p.title.rendered ? p.title.rendered : ''),
    link: String(p.link || ''),
    pathname: p.link ? new URL(String(p.link), BASE_URL).pathname : '',
    tradeIds: Array.isArray(p.trade) ? p.trade.map(Number) : [],
    tradeSlugs: (Array.isArray(p.trade) ? p.trade : []).map((id) => (termById.has(Number(id)) ? termById.get(Number(id)).slug : `unknown-term-${id}`)),
    meta: (p.meta && typeof p.meta === 'object') ? p.meta : {},
  }));

  return { jobs, terms, jobsRaw: projects, termsRaw: trades };
}

// The registered meta keys, read from the REST schema of the collection rather
// than typed here. schema.properties.meta.properties is the only place an
// unauthenticated reader can see a key registered with show_in_rest, and it is
// what makes the slot census below count against the world instead of against
// a list somebody kept up to date by hand.
async function readRegisteredMetaKeys() {
  const res = await jsonOrFail('OPTIONS', PROJECT_OPTIONS_PATH);
  const props = res.json && res.json.schema && res.json.schema.properties && res.json.schema.properties.meta && res.json.schema.properties.meta.properties;
  if (props === undefined || props === null || typeof props !== 'object') {
    assert.fail(`CONTRACT: OPTIONS ${PROJECT_OPTIONS_PATH} exposes schema.properties.meta.properties, which is where the project's registered meta keys become observable and is the DENOMINATOR of the slot census below. WORLD: the response (${res.status}, ${res.bytes} bytes) carries no such object: schema.properties has key(s) ${res.json && res.json.schema && res.json.schema.properties ? Object.keys(res.json.schema.properties).join(', ') : 'nothing this rod could read'}. FAILURE: with no registered key list, "the card offers a slot for every registered key" would be checked against an empty set and would print as a pass.`);
  }
  const keys = Object.keys(props).filter((k) => k.startsWith('groves_project_')).sort();
  return { keys, allKeys: Object.keys(props).sort(), response: res };
}

// ===========================================================================
// the withheld set, DERIVED from the provisioner and never typed here
// ===========================================================================
//
// compose.yaml seeds each frame with one groves_project row whose first column
// declares post_status=publish or post_status=draft. The two draft rows are
// the withheld frames. Deriving them means this rod cannot drift from what the
// stack actually seeds, and it means law 6 is measured against the provisioner
// rather than against a name somebody remembered.
//
// IT FAILS CLOSED. If compose.yaml cannot be read, or no row parses, or no row
// is withheld, the derivation returns a refusal and every verdict built on it
// FAILS rather than exempting nothing quietly.

function withheldFrom(composeText, sourceLabel) {
  if (typeof composeText !== 'string' || composeText.length === 0) {
    return { ok: false, reason: `${sourceLabel} could not be read, or was empty`, rows: [], tokens: [] };
  }
  const rows = [];
  const re = /groves_project\s+post_status=(publish|draft)\s+(\S+)\s+(\S+)\s/g;
  let m = re.exec(composeText);
  while (m !== null) {
    rows.push({ status: m[1], image: m[2], slug: m[3] });
    m = re.exec(composeText);
  }
  if (rows.length === 0) {
    return { ok: false, reason: `${sourceLabel} parsed into 0 groves_project row(s)`, rows: [], tokens: [] };
  }
  const drafts = rows.filter((r) => r.status === 'draft');
  if (drafts.length === 0) {
    return { ok: false, reason: `${sourceLabel} parsed into ${rows.length} row(s) of which 0 declare post_status=draft`, rows, tokens: [] };
  }
  // Every string a served surface could carry the frame by: the post slug, the
  // seeded filename, and the filename with its width suffix and extension
  // stripped, because WordPress serves resized derivatives named
  // <stem>-800x450.jpg off the same stem.
  const tokens = [];
  for (const d of drafts) {
    const stem = d.image.replace(/\.[a-z0-9]+$/i, '').replace(/-\d+w$/i, '');
    for (const t of [d.slug, d.image, stem]) {
      if (!tokens.includes(t)) tokens.push(t);
    }
  }
  return { ok: true, reason: `${sourceLabel} parsed into ${rows.length} groves_project row(s), ${drafts.length} of them post_status=draft`, rows, drafts, tokens };
}

function readCompose() {
  try {
    return fs.readFileSync(COMPOSE_PATH, 'utf8');
  } catch {
    return '';
  }
}

// ===========================================================================
// artifact readers, and the comment stripper the slot census depends on
// ===========================================================================
//
// THE INSTRUMENT FAILURE THIS STRIPPER EXISTS TO NOT HAVE. patterns/spec-row.php
// carries a long block comment that NAMES groves_project_spec and
// groves_project_year while explaining precisely why neither is bound. A slot
// census run over raw file text would find both keys, report 3 of 3, and print
// green over a card that renders neither. Prose about a slot is not a slot.
//
// So PHP block and line comments are stripped, and so are HTML comments -
// EXCEPT the block delimiters, which are HTML comments that carry the whole
// binding (<!-- wp:paragraph {"metadata":{"bindings":...}} -->). Stripping
// those would delete the very thing being looked for.

function stripNonBindingComments(text) {
  let out = String(text);
  // HTML comments that are NOT block delimiters. A delimiter opens with wp: or
  // /wp: after the marker; everything else is prose.
  out = out.replace(/<!--([\s\S]*?)-->/g, (whole, inner) => (/^\s*\/?wp:/.test(inner) ? whole : ' '));
  // PHP block comments, docblocks included.
  out = out.replace(/\/\*[\s\S]*?\*\//g, ' ');
  // PHP line comments. Anchored to line starts or to whitespace so a // inside
  // a url in a string is not eaten.
  out = out.replace(/(^|\s)\/\/[^\n]*/gm, '$1 ');
  return out;
}

function readThemeFile(relpath) {
  const full = path.join(THEME_ROOT, relpath);
  try {
    return { ok: true, relpath, bytes: fs.readFileSync(full), text: fs.readFileSync(full, 'utf8') };
  } catch (err) {
    return { ok: false, relpath, error: err.code || err.message, bytes: null, text: null };
  }
}

function listThemeCompositionFiles() {
  const dirs = ['patterns', 'templates', 'parts'];
  const files = [];
  for (const d of dirs) {
    let entries = [];
    try {
      entries = fs.readdirSync(path.join(THEME_ROOT, d));
    } catch {
      entries = [];
    }
    for (const e of entries.sort()) {
      if (/\.(php|html)$/i.test(e)) files.push(path.join(d, e));
    }
  }
  return files;
}

// ===========================================================================
// html readers. No parser, no dependency: these read served bytes.
// ===========================================================================

function mainRegion(body) {
  const m = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(String(body));
  return m === null ? null : m[1];
}

function attrOf(tagText, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i');
  const m = re.exec(tagText);
  if (m === null) return null;
  return m[2] !== undefined ? m[2] : m[3];
}

function anchorsIn(html) {
  const out = [];
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let m = re.exec(String(html));
  while (m !== null) {
    const attrs = m[1];
    out.push({
      href: attrOf(attrs, 'href'),
      rel: (attrOf(attrs, 'rel') || '').toLowerCase().split(/\s+/).filter(Boolean),
      className: (attrOf(attrs, 'class') || '').toLowerCase(),
      text: m[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
      raw: m[0].slice(0, 200),
    });
    m = re.exec(String(html));
  }
  return out;
}

function imageRefsIn(html) {
  const out = [];
  const re = /<img\b([^>]*)>/gi;
  let m = re.exec(String(html));
  while (m !== null) {
    const src = attrOf(m[1], 'src');
    if (src) out.push(src);
    const srcset = attrOf(m[1], 'srcset');
    if (srcset) {
      for (const cand of srcset.split(',')) {
        const url = cand.trim().split(/\s+/)[0];
        if (url) out.push(url);
      }
    }
    m = re.exec(String(html));
  }
  return out;
}

// A served photograph, reduced to the frame it is a derivative OF. WordPress
// serves adu-occidental-1440w-768x432.jpg off adu-occidental-1440w.jpg, so a
// rod comparing raw filenames would read one photograph as five.
function plateStem(url) {
  let name = String(url).split('?')[0].split('#')[0];
  name = name.slice(name.lastIndexOf('/') + 1);
  name = name.replace(/\.[a-z0-9]+$/i, '');
  name = name.replace(/-\d+x\d+$/i, '');
  name = name.replace(/-\d+w$/i, '');
  name = name.replace(/-scaled$/i, '');
  return name;
}

const pathnameOf = (href) => {
  try {
    return new URL(String(href), BASE_URL).pathname;
  } catch {
    return null;
  }
};

// ===========================================================================
// the instrument: headless Chrome over the Chrome DevTools Protocol
// ===========================================================================

async function launchChrome() {
  const profile = await mkdtemp(path.join(tmpdir(), 'groves-record-'));
  const proc = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    let buf = '';
    const timer = setTimeout(() => reject(new Error('chrome did not announce a debug endpoint within 20000ms')), 20000);
    proc.stderr.on('data', (d) => {
      buf += d;
      const m = buf.match(/ws:\/\/[^\s]+/);
      if (m) { clearTimeout(timer); resolve(m[0]); }
    });
    proc.on('error', (err) => { clearTimeout(timer); reject(err); });
    proc.on('exit', (c) => { clearTimeout(timer); reject(new Error(`chrome exited ${c} before announcing a debug endpoint`)); });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = () => reject(new Error(`could not open a websocket to ${wsUrl}`)); });

  let id = 0;
  const pending = new Map();
  const waiters = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id != null && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    } else if (msg.method) {
      for (let i = waiters.length - 1; i >= 0; i -= 1) {
        if (waiters[i].method === msg.method) { waiters[i].resolve(msg.params); waiters.splice(i, 1); }
      }
    }
  };

  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const once = (method, ms = 30000) => new Promise((resolve, reject) => {
    const w = { method, resolve };
    waiters.push(w);
    setTimeout(() => {
      const i = waiters.indexOf(w);
      if (i >= 0) { waiters.splice(i, 1); reject(new Error(`timeout waiting for ${method}`)); }
    }, ms);
  });

  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const S = (m, p) => send(m, p, sessionId);
  await S('Page.enable');
  await S('Runtime.enable');

  return {
    async viewport(width, height) {
      await S('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    },
    async goto(url) {
      const loaded = once('Page.loadEventFired');
      await S('Page.navigate', { url });
      await loaded;
      await S('Runtime.evaluate', { expression: 'document.fonts.ready.then(()=>0)', awaitPromise: true });
    },
    async evaluate(fn, ...args) {
      const r = await S('Runtime.evaluate', {
        expression: `(${fn.toString()})(${args.map((a) => JSON.stringify(a)).join(',')})`,
        returnByValue: true,
        awaitPromise: true,
      });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'evaluation failed in the page');
      return r.result.value;
    },
    async close() {
      try { ws.close(); } catch { /* the socket is already gone */ }
      proc.kill();
      await rm(profile, { recursive: true, force: true }).catch(() => {});
    },
  };
}

let BROWSER = null;

async function browserOrFail() {
  if (BROWSER !== null) return BROWSER;
  let failure = null;
  try {
    BROWSER = await launchChrome();
  } catch (err) {
    failure = err;
  }
  if (failure !== null) {
    assert.fail(`CONTRACT: the card contracts in this file are measured in a REAL BROWSER at ${vpLabel(CARD_VIEWPORT)}, because a stamp row's height is a rendered fact and no amount of markup reading settles it. WORLD: headless Chrome at ${CHROME} would not launch: ${failure.message}. FAILURE: this rod does not skip, a look that was never rendered is a failed measurement and not an excused one. Install Chrome or point CHROME_BIN at a binary, then run this file again.`);
  }
  return BROWSER;
}

after(async () => {
  if (BROWSER !== null) {
    const b = BROWSER;
    BROWSER = null;
    await b.close();
  }
});

// Images on this site carry loading="lazy". An image that never entered the
// viewport has not loaded, and a card measured around an undecoded plate is a
// card measured at the wrong height. Every navigation walks the document,
// decodes, and returns to the top before anything is read.
const SETTLE = async () => {
  const height = document.documentElement.scrollHeight;
  const step = Math.max(200, window.innerHeight - 100);
  for (let y = 0; y < height; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => r()));
  }
  window.scrollTo(0, height);
  await new Promise((r) => setTimeout(r, 200));
  for (const img of [...document.images]) {
    try { await img.decode(); } catch { /* a plate that will not decode is another rod's business */ }
  }
  window.scrollTo(0, 0);
  await new Promise((r) => requestAnimationFrame(() => r()));
  return { images: document.images.length, scrollY: window.scrollY };
};

function assertViewportMatches(seen, want, where) {
  if (seen === null || seen === undefined || !Number.isFinite(Number(seen.innerWidth)) || !Number.isFinite(Number(seen.innerHeight))) {
    assert.fail(`CONTRACT: every rendered reading carries the viewport the PAGE reports, so a threshold is never applied against a quantity that failed to survive the trip out of the browser. WORLD: the reading from ${where} carries ${seen === null || seen === undefined ? 'no viewport object at all' : `innerWidth=${String(seen.innerWidth)}, innerHeight=${String(seen.innerHeight)}`}. FAILURE: a comparison against a non-number is false in BOTH directions, so the contract could neither go red nor go green and the pass beside it would mean nothing.`);
  }
  if (Number(seen.innerWidth) !== want.width || Number(seen.innerHeight) !== want.height) {
    assert.fail(`CONTRACT: ${where} is measured at ${vpLabel(want)}. WORLD: the page reports ${seen.innerWidth}x${seen.innerHeight}. FAILURE: a measurement tool that cannot fail loudly hands back a false world, so no reading is returned from this navigation.`);
  }
  if (Number(seen.scrollY) !== 0) {
    assert.fail(`CONTRACT: ${where} is measured with the document at the top. WORLD: the viewport is ${seen.innerWidth}x${seen.innerHeight} as asked but the document is scrolled to y=${seen.scrollY}. FAILURE: every card coordinate in this reading would be taken from the wrong origin.`);
  }
}

// The single reading taken from the rendered archive. It computes nothing and
// decides nothing: every threshold lives in a pure function on the node side,
// so each control rod can drive the same judgement over a fixture in the same
// real browser.
const CARD_SNAPSHOT = (cardSel, rowSel, normalFactor) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  // The repaired visibility predicate. A rect is a statement about LAYOUT and
  // says nothing about PAINT: visibility:hidden and opacity:0 both hand back a
  // full sized box. visibility is read on the element itself because it
  // INHERITS; opacity is walked UP the ancestor chain because it does not
  // inherit but composites down the subtree and no descendant can undo it.
  const laidOut = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const opaqueChain = (el) => {
    for (let n = el; n !== null && n.nodeType === 1; n = n.parentElement) {
      if (parseFloat(getComputedStyle(n).opacity) === 0) return false;
    }
    return true;
  };
  const visible = (el) => laidOut(el) && getComputedStyle(el).visibility === 'visible' && opaqueChain(el);
  const whyHidden = (el) => {
    if (!laidOut(el)) return 'no box at all';
    if (getComputedStyle(el).visibility !== 'visible') return `visibility:${getComputedStyle(el).visibility}`;
    if (!opaqueChain(el)) return 'opacity:0 on it or on an ancestor';
    return 'visible';
  };
  const lineBoxOf = (el) => {
    const cs = getComputedStyle(el);
    const lh = parseFloat(cs.lineHeight);
    if (Number.isFinite(lh) && lh > 0) return { px: round1(lh), from: 'computed line-height' };
    const fs = parseFloat(cs.fontSize);
    if (Number.isFinite(fs) && fs > 0) return { px: round1(fs * normalFactor), from: `the keyword 'normal', taken as ${normalFactor} x the ${round1(fs)}px font size and said so out loud` };
    return { px: null, from: 'neither a computed line-height nor a font size this rod could resolve' };
  };
  const cards = [...document.querySelectorAll(cardSel)];
  const readings = cards.map((card, i) => {
    const hrefs = [...card.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'));
    const row = card.querySelector(rowSel);
    const stampEls = row === null ? [] : [...row.children];
    const stamps = stampEls.map((el) => ({
      tag: el.tagName.toLowerCase(),
      text: norm(el.textContent),
      visible: visible(el),
      why: whyHidden(el),
      height: round1(el.getBoundingClientRect().height),
    }));
    // Every box inside the card that occupies vertical space while carrying no
    // text and containing no picture. That is the EMPTY GAP, measured directly
    // rather than inferred from a height difference.
    const all = [...card.querySelectorAll('*')];
    const emptyBoxes = all.filter((el) => {
      const tag = el.tagName.toLowerCase();
      if (tag === 'img' || tag === 'svg' || tag === 'picture' || tag === 'video' || tag === 'br') return false;
      if (el.querySelector('img,svg,picture,video,canvas') !== null) return false;
      if (norm(el.textContent) !== '') return false;
      const r = el.getBoundingClientRect();
      if (r.height <= 0) return false;
      if (!visible(el)) return false;
      const cs = getComputedStyle(el);
      // A box painting a colour or an image of its own is a designed surface,
      // not a gap. Only a box that paints NOTHING and still costs height is.
      if (cs.backgroundImage !== 'none') return false;
      const bg = cs.backgroundColor;
      if (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return false;
      return true;
    }).map((el) => `${el.tagName.toLowerCase()}${el.className ? `.${String(el.className).trim().split(/\s+/).join('.')}` : ''} occupies ${round1(el.getBoundingClientRect().height)}px carrying no text and no picture`);
    const lb = row === null ? { px: null, from: 'there is no stamp row on this card to resolve a line box from' } : lineBoxOf(row);
    return {
      index: i,
      hrefs,
      elementCount: all.length,
      cardHeight: round1(card.getBoundingClientRect().height),
      hasRow: row !== null,
      rowHeight: row === null ? null : round1(row.getBoundingClientRect().height),
      lineBoxPx: lb.px,
      lineBoxFrom: lb.from,
      stamps,
      emptyBoxes,
    };
  });
  return {
    viewport: { innerWidth: window.innerWidth, innerHeight: window.innerHeight, scrollY: window.scrollY },
    cardSelector: cardSel,
    rowSelector: rowSel,
    documentCards: cards.length,
    cards: readings,
  };
};

// ===========================================================================
// the judgements. Pure functions over plain data, so every control rod can
// drive the very same code path a served page drives.
// ===========================================================================

// --- the slot census -------------------------------------------------------

function judgeMetaSlots(keys, scannedFiles) {
  if (!Array.isArray(keys) || keys.length === 0) {
    return { ok: false, message: `CONTRACT: the card offers a rendered slot for every meta key the plugin REGISTERS, counted against a key list read from the running site. WORLD: the registered key list came back with ${Array.isArray(keys) ? 0 : 'no array at all'}. FAILURE: a slot census with an empty denominator reports "0 of 0" and prints as a pass over a card that renders nothing.` };
  }
  if (!Array.isArray(scannedFiles) || scannedFiles.length === 0) {
    return { ok: false, message: `CONTRACT: the slot census scans the theme files that really compose the record, listed at run time. WORLD: 0 file(s) were found under ${THEME_ROOT}. FAILURE: scanning nothing finds nothing, and finding nothing is not the same as there being nothing to find.` };
  }
  const found = keys.map((key) => {
    const carriers = scannedFiles.filter((f) => f.stripped.includes(key)).map((f) => f.relpath);
    return { key, carriers };
  });
  const withSlot = found.filter((f) => f.carriers.length > 0);
  const without = found.filter((f) => f.carriers.length === 0);
  const detail = found.map((f) => `${f.key} -> ${f.carriers.length === 0 ? 'NO slot in any scanned file' : f.carriers.join(' + ')}`).join('; ');
  const denominator = `scanned ${scannedFiles.length} theme composition file(s) (${scannedFiles.map((f) => f.relpath).join(', ')}) with prose comments stripped and block delimiters kept, against the ${keys.length} registered project meta key(s) the running site reports (${keys.join(', ')}): ${withSlot.length} of ${keys.length} key(s) have a slot - ${detail}`;
  if (without.length > 0) {
    return { ok: false, message: `CONTRACT: theme law 3 says the client adds a job by filling a form, so every field the plugin puts on the editor screen must have somewhere on the card to render. Each of the ${keys.length} registered meta key(s) is named by at least one theme file OUTSIDE a comment. WORLD: ${denominator}. FAILURE: ${without.length} registered key(s) render nowhere at all - ${without.map((f) => f.key).join(', ')}. A client who types a dimension into that field and saves the job sees nothing appear, which is a field that lies.` };
  }
  return { ok: true, message: `CONTRACT: each of the ${keys.length} registered meta key(s) is named by at least one theme composition file outside a comment. WORLD: ${denominator}.` };
}

// --- the rendered stamps ---------------------------------------------------

function judgeCardStamps(reading, expectedByPath, options) {
  const { maxLineBoxes, tolerance } = options;
  if (reading === null || reading === undefined || !Array.isArray(reading.cards) || reading.cards.length === 0) {
    return { ok: false, message: `CONTRACT: every project card on the archive renders exactly one painted stamp per registered meta key the job really holds a non-empty value for, and its stamp row stands ${maxLineBoxes} line box high. WORLD: the reading matched ${reading && reading.cardSelector ? reading.cardSelector : 'the card selector'} on ${reading && Array.isArray(reading.cards) ? reading.cards.length : 'no'} card(s). FAILURE: a card census with no cards in it examines nothing, and examining nothing is not a pass.` };
  }
  const failures = [];
  const lines = [];
  let stampsSeen = 0;
  let expectedTotal = 0;
  for (const card of reading.cards) {
    const jobPath = card.hrefs.map(pathnameOf).find((p) => p !== null && /^\/projects\/[^/]+\/$/.test(p) && p !== PROJECT_ARCHIVE_PATH);
    const key = jobPath === undefined ? null : jobPath;
    const expected = key !== null && Object.prototype.hasOwnProperty.call(expectedByPath, key) ? expectedByPath[key] : null;
    if (expected === null) {
      failures.push(`card #${card.index + 1} links no job url this rod can match to the record (hrefs: ${card.hrefs.join(', ') || 'none'}), so its stamps cannot be counted against anything`);
      continue;
    }
    if (!card.hasRow) {
      failures.push(`card #${card.index + 1} (${key}) renders no ${reading.rowSelector} at all, so the ${expected.nonEmptyKeys.length} value(s) the client filled in have nowhere to appear`);
      continue;
    }
    const painted = card.stamps.filter((s) => s.visible && s.text !== '');
    const blank = card.stamps.filter((s) => s.text === '');
    stampsSeen += painted.length;
    expectedTotal += expected.nonEmptyKeys.length;
    lines.push(`${key}: ${painted.length} painted stamp(s) [${painted.map((s) => JSON.stringify(s.text)).join(', ') || 'none'}] against ${expected.nonEmptyKeys.length} non-empty registered value(s) [${expected.nonEmptyKeys.join(', ') || 'none'}] out of ${expected.allKeys.length} registered key(s); card ${card.cardHeight}px, stamp row ${card.rowHeight}px, one line box ${card.lineBoxPx === null ? 'UNRESOLVED' : `${card.lineBoxPx}px`} (${card.lineBoxFrom})`);
    if (painted.length !== expected.nonEmptyKeys.length) {
      failures.push(`card #${card.index + 1} (${key}) paints ${painted.length} stamp(s) where the record holds ${expected.nonEmptyKeys.length} non-empty value(s) [${expected.nonEmptyKeys.join(', ') || 'none'}]`);
    }
    if (blank.length > 0) {
      failures.push(`card #${card.index + 1} (${key}) renders ${blank.length} stamp element(s) carrying NO text at all - an empty bound meta resolves to the empty string and never to the literal inside the block, so each of these is a blank line on the page`);
    }
    if (card.emptyBoxes.length > 0) {
      failures.push(`card #${card.index + 1} (${key}) carries ${card.emptyBoxes.length} empty gap(s) out of ${card.elementCount} element(s) in the card: ${card.emptyBoxes.join('; ')}`);
    }
    if (card.lineBoxPx === null || !Number.isFinite(Number(card.lineBoxPx))) {
      failures.push(`card #${card.index + 1} (${key}) hands back no resolvable line box (${card.lineBoxFrom}), so its stamp row height could not be judged in either direction`);
    } else if (Number(card.rowHeight) > (Number(card.lineBoxPx) * maxLineBoxes) + tolerance) {
      failures.push(`card #${card.index + 1} (${key}) stands its stamp row ${card.rowHeight}px tall against a budget of ${maxLineBoxes} line box(es) of ${card.lineBoxPx}px plus ${tolerance}px, so the stamps are stacking instead of standing side by side`);
    }
  }
  const denominator = `examined ${reading.cards.length} card(s) matched by "${reading.cardSelector}" at ${reading.viewport.innerWidth}x${reading.viewport.innerHeight}, carrying ${stampsSeen} painted stamp(s) in total against ${expectedTotal} non-empty registered value(s) across the record: ${lines.join(' | ') || 'no card produced a line'}`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: a project card renders exactly one painted stamp per registered meta key the job really holds a non-empty value for, no stamp element carrying nothing, no box in the card occupying height while painting nothing, and the stamp row standing at most ${maxLineBoxes} line box high. That is the ABSENT half of the card contract: a client who leaves a field blank must see no gap where it would have been. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.join('; ')}.` };
  }
  return { ok: true, message: `CONTRACT: every card renders one painted stamp per non-empty registered value, no blank stamp, no empty gap, and a stamp row of at most ${maxLineBoxes} line box. WORLD: ${denominator}.` };
}

// --- the generated trade filter -------------------------------------------

function judgeTradeFilterArtifact(filterFile, recordFiles, terms) {
  if (!Array.isArray(terms) || terms.length === 0) {
    return { ok: false, message: `CONTRACT: the trade links on the record are GENERATED from the taxonomy, so the literal scan is counted against the trade names and slugs the running site really holds. WORLD: the term list came back empty. FAILURE: scanning for zero forbidden literals finds zero, which prints exactly like a clean file.` };
  }
  const names = terms.map((t) => t.name);
  const slugs = terms.map((t) => t.slug);
  const failures = [];

  // Limb one: the file has to exist. A scan of a file that is not there
  // returns zero hits and reads exactly like a clean one - this is the vacuity
  // the brief's own denominator rule exists to stop.
  if (!filterFile.ok) {
    failures.push(`${TRADE_FILTER_RELPATH} does not exist under ${THEME_ROOT} (${filterFile.error}), so the trade filter is not a generated pattern at all and a literal scan over it would report a clean zero`);
  }

  // Limb two: zero literal trade name and zero literal slug inside it.
  let filterHits = [];
  if (filterFile.ok) {
    const stripped = stripNonBindingComments(filterFile.text);
    filterHits = [...names, ...slugs].filter((needle) => stripped.toLowerCase().includes(String(needle).toLowerCase()));
    if (filterHits.length > 0) {
      failures.push(`${TRADE_FILTER_RELPATH} names ${filterHits.length} of the ${names.length + slugs.length} trade literal(s) in its own body: ${filterHits.join(', ')} - a filter that types a trade is a seventh trade waiting to be typed`);
    }
  }

  // Limb three: the record templates carry no hard-coded trade url at all.
  const hardCoded = [];
  for (const f of recordFiles) {
    if (!f.ok) {
      failures.push(`${f.relpath} could not be read (${f.error}), so the hard-coded-url scan cannot report a denominator over it`);
      continue;
    }
    const stripped = stripNonBindingComments(f.text);
    const hits = [...stripped.matchAll(/\/trade\/([a-z0-9-]+)\/?/gi)].map((m) => m[0]);
    if (hits.length > 0) hardCoded.push({ relpath: f.relpath, hits });
  }
  if (hardCoded.length > 0) {
    failures.push(`${hardCoded.reduce((n, h) => n + h.hits.length, 0)} hard-coded trade url(s) survive in the record templates: ${hardCoded.map((h) => `${h.relpath} (${h.hits.join(', ')})`).join('; ')}`);
  }

  // Limb four: something on the record actually DRAWS the generated pattern.
  // The slug is read out of the pattern file's own header rather than typed
  // here, so the author names it and this rod follows.
  let slugDeclared = null;
  if (filterFile.ok) {
    const m = /^\s*\*\s*Slug:\s*(\S+)\s*$/im.exec(filterFile.text);
    slugDeclared = m === null ? null : m[1];
    if (slugDeclared === null) {
      failures.push(`${TRADE_FILTER_RELPATH} declares no "Slug:" header, so WordPress registers no pattern for it and nothing on the record can draw it`);
    } else {
      const drawers = recordFiles.filter((f) => f.ok && f.text.includes(slugDeclared));
      if (drawers.length === 0) {
        failures.push(`${TRADE_FILTER_RELPATH} declares the pattern slug ${slugDeclared} and not one of the ${recordFiles.length} record template(s) draws it, so the generated filter renders on no surface`);
      }
    }
  }

  const denominator = `scanned ${recordFiles.length} record template(s) (${recordFiles.map((f) => f.relpath).join(', ')}) plus ${TRADE_FILTER_RELPATH} for hard-coded trade urls, and scanned ${TRADE_FILTER_RELPATH} for each of the ${names.length} trade name(s) (${names.join(', ')}) and ${slugs.length} slug(s) (${slugs.join(', ')}) the taxonomy really holds; the filter file ${filterFile.ok ? `exists at ${filterFile.bytes.length} byte(s) and declares slug ${slugDeclared || 'NONE'}` : 'does not exist'}, ${filterHits.length} trade literal(s) found in it, ${hardCoded.reduce((n, h) => n + h.hits.length, 0)} hard-coded trade url(s) found across the record templates`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: /trade/ links on the record are GENERATED from the taxonomy - one pattern file, zero literal trade names or slugs inside it, zero hard-coded trade urls in any record template, and the pattern really drawn by one of them. Theme law 3 again: a seventh trade the client adds must appear without a developer editing a template. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.join('; ')}.` };
  }
  return { ok: true, message: `CONTRACT: the trade filter is one generated pattern carrying no trade literal, drawn by the record, with no hard-coded trade url anywhere in the record templates. WORLD: ${denominator}.` };
}

// --- one link per trade, served ------------------------------------------

function judgeServedTradeLinks(body, terms) {
  if (!Array.isArray(terms) || terms.length === 0) {
    return { ok: false, message: `CONTRACT: the record links every trade archive, one link per term, counted against the terms the taxonomy really holds. WORLD: the term list came back empty. FAILURE: "one link per term" over zero terms is satisfied by a page carrying no link at all.` };
  }
  const links = anchorsIn(body).map((a) => pathnameOf(a.href)).filter((p) => p !== null && /^\/trade\/[a-z0-9-]+\/$/i.test(p));
  const slugsLinked = links.map((p) => p.split('/')[2]);
  const want = terms.map((t) => t.slug).sort();
  const got = [...new Set(slugsLinked)].sort();
  const missing = want.filter((s) => !got.includes(s));
  const extra = got.filter((s) => !want.includes(s));
  const duplicated = [...new Set(slugsLinked.filter((s, i) => slugsLinked.indexOf(s) !== i))];
  const denominator = `read ${links.length} /trade/ link(s) off ${body.length} served byte(s) of ${PROJECT_ARCHIVE_PATH}, covering ${got.length} distinct trade slug(s) (${got.join(', ') || 'none'}) against the ${want.length} term(s) the taxonomy holds (${want.join(', ')})`;
  const failures = [];
  if (missing.length > 0) failures.push(`${missing.length} trade(s) are linked from nowhere on the record: ${missing.join(', ')}`);
  if (extra.length > 0) failures.push(`${extra.length} link(s) point at a trade the taxonomy does not hold: ${extra.join(', ')}`);
  if (duplicated.length > 0) failures.push(`${duplicated.length} trade(s) are linked more than once: ${duplicated.join(', ')}`);
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: the record links each of the ${want.length} trade archives exactly once, and links no trade the taxonomy does not hold. A trade a reader cannot reach from the record is a page nobody visits, and a trade linked twice is a filter that grew a duplicate. WORLD: ${denominator}. FAILURE: ${failures.join('; ')}.` };
  }
  return { ok: true, message: `CONTRACT: the record links each of the ${want.length} trade archives exactly once and no other. WORLD: ${denominator}.` };
}

// --- prev/next and the siblings rail --------------------------------------

const ADJACENCY_HOOKS = [
  { label: 'rel="prev"', kind: 'prev', test: (a) => a.rel.includes('prev') || a.rel.includes('previous') },
  { label: 'rel="next"', kind: 'next', test: (a) => a.rel.includes('next') },
  { label: 'a class carrying post-navigation-link-previous', kind: 'prev', test: (a) => a.className.includes('post-navigation-link-previous') },
  { label: 'a class carrying post-navigation-link-next', kind: 'next', test: (a) => a.className.includes('post-navigation-link-next') },
  { label: 'a class carrying pagination-previous', kind: 'prev', test: (a) => a.className.includes('pagination-previous') },
  { label: 'a class carrying pagination-next', kind: 'next', test: (a) => a.className.includes('pagination-next') },
];

function judgeRecordNavigation(pages, jobs, maxSiblings) {
  if (!Array.isArray(pages) || pages.length === 0) {
    return { ok: false, message: `CONTRACT: every published job page carries the reader along the record and across to same-trade work. WORLD: 0 job page(s) were read. FAILURE: a per-job contract over zero jobs is satisfied by a site with no record at all.` };
  }
  const byPath = new Map(jobs.map((j) => [j.pathname, j]));
  const jobPaths = new Set(jobs.map((j) => j.pathname));
  const tradeCounts = new Map();
  for (const j of jobs) {
    for (const s of j.tradeSlugs) tradeCounts.set(s, (tradeCounts.get(s) || 0) + 1);
  }

  const failures = [];
  const lines = [];
  let bothEnds = 0;
  let noneAtAll = 0;
  let hooksRecognised = 0;

  for (const page of pages) {
    const job = byPath.get(page.pathname);
    if (job === undefined) {
      failures.push(`${page.pathname} is not a job this rod could match to the record`);
      continue;
    }
    if (page.main === null) {
      failures.push(`${page.pathname} serves no <main> element, so nothing on it can be scoped to the job's own content`);
      continue;
    }
    const anchors = anchorsIn(page.main);
    const projectAnchors = anchors
      .map((a) => ({ ...a, pathname: pathnameOf(a.href) }))
      .filter((a) => a.pathname !== null && jobPaths.has(a.pathname));

    // THE EXCLUSION, PROVED EXPLICITLY. A siblings rail that lists the page you
    // are standing on is the defect this limb exists for, and it is invisible
    // to any check that only counts how many links the rail carries.
    const selfLinks = projectAnchors.filter((a) => a.pathname === job.pathname);
    if (selfLinks.length > 0) {
      failures.push(`${page.pathname} links ITSELF ${selfLinks.length} time(s) from inside <main> (${selfLinks.map((a) => JSON.stringify(a.text)).join(', ')}) - a rail that offers the reader the page they are already on is a rail that did not exclude the current post`);
    }

    const prev = projectAnchors.filter((a) => ADJACENCY_HOOKS.some((h) => h.kind === 'prev' && h.test(a)));
    const next = projectAnchors.filter((a) => ADJACENCY_HOOKS.some((h) => h.kind === 'next' && h.test(a)));
    hooksRecognised += prev.length + next.length;
    const adjacencyPaths = new Set([...prev, ...next].map((a) => a.pathname));

    const ends = (prev.length === 0 ? 1 : 0) + (next.length === 0 ? 1 : 0);
    if (ends === 2) noneAtAll += 1;
    else if (ends === 1) bothEnds += 1;

    // THE RAIL, and why it is counted twice over.
    //
    // The COUNT limb counts every distinct same-trade job the page links,
    // adjacency controls INCLUDED. Counting "links minus the prev/next
    // targets" reads correctly and is wrong here: with two framing jobs on the
    // record, the sibling a framing job owes IS very often its own neighbour
    // by date, and subtracting it would fail a page that is completely right.
    // A false red costs as much as a false green.
    //
    // The band's upper edge is the cap plus 2, because prev and next can each
    // carry one further same-trade job beyond whatever the rail itself shows.
    // Without an upper edge, "up to three" would mean "however many there are"
    // and a rail dumping the whole trade would read as clean.
    //
    // The TRADE limb is counted over the rail proper - the project links that
    // are NOT adjacency controls - because prev and next legitimately cross
    // trades: they walk the record, not the trade.
    const railPaths = [...new Set(projectAnchors.filter((a) => !adjacencyPaths.has(a.pathname) && a.pathname !== job.pathname).map((a) => a.pathname))];
    const sameTradeLinked = [...new Set(projectAnchors.map((a) => a.pathname))].filter((p) => {
      if (p === job.pathname) return false;
      const other = byPath.get(p);
      return other !== undefined && other.tradeSlugs.some((s) => job.tradeSlugs.includes(s));
    });
    const wrongTrade = railPaths.filter((p) => {
      const other = byPath.get(p);
      return other === undefined || other.tradeSlugs.every((s) => !job.tradeSlugs.includes(s));
    });
    const sameTradeTotal = job.tradeSlugs.reduce((n, s) => Math.max(n, tradeCounts.get(s) || 0), 0);
    const expectedSiblings = Math.min(maxSiblings, Math.max(0, sameTradeTotal - 1));
    const upperBand = expectedSiblings + 2;

    lines.push(`${page.pathname} [${job.tradeSlugs.join('+') || 'no trade'}, ${sameTradeTotal} job(s) in that trade]: ${prev.length} prev, ${next.length} next, ${sameTradeLinked.length} same-trade job(s) linked [${sameTradeLinked.join(', ') || 'none'}] against ${expectedSiblings} owed and a band of ${expectedSiblings} to ${upperBand}, ${railPaths.length} rail link(s) [${railPaths.join(', ') || 'none'}], ${selfLinks.length} self-link(s), ${projectAnchors.length} project link(s) in <main> out of ${anchors.length} anchor(s)`);

    if (sameTradeLinked.length < expectedSiblings) {
      failures.push(`${page.pathname} links ${sameTradeLinked.length} same-trade job(s) where the record holds ${sameTradeTotal} job(s) under ${job.tradeSlugs.join('+') || 'no trade'}, so ${expectedSiblings} sibling(s) are owed (at most ${maxSiblings}, the current job excluded)`);
    } else if (sameTradeLinked.length > upperBand) {
      failures.push(`${page.pathname} links ${sameTradeLinked.length} same-trade job(s) against a cap of ${maxSiblings} sibling(s) plus at most 2 adjacency controls, a band of ${expectedSiblings} to ${upperBand}, so the rail is dumping the trade rather than offering up to ${maxSiblings} of it`);
    }
    if (wrongTrade.length > 0) {
      failures.push(`${page.pathname} rails ${wrongTrade.length} job(s) sharing no trade with it: ${wrongTrade.join(', ')} - a rail of unrelated work is not a same-trade rail`);
    }
  }

  const denominator = `read ${pages.length} published job page(s) against a record of ${jobs.length} job(s) across ${tradeCounts.size} trade(s) (${[...tradeCounts.entries()].map(([s, n]) => `${s}:${n}`).join(', ')}), recognising ${hooksRecognised} adjacency control(s) through ${ADJACENCY_HOOKS.length} known hook(s) (${ADJACENCY_HOOKS.map((h) => h.label).join(', ')}): ${lines.join(' | ') || 'no page produced a line'}`;

  if (noneAtAll > 0) {
    failures.push(`${noneAtAll} of ${pages.length} job page(s) carry NO adjacency control at all, neither previous nor next, so a reader who lands on a job has no way along the record without going back to the archive`);
  }
  if (bothEnds > RECORD_ENDS) {
    failures.push(`${bothEnds} job page(s) carry only one of the two adjacency controls where a record laid in one order has exactly ${RECORD_ENDS} ends, so either the order is ambiguous or the controls are being dropped`);
  }

  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: a single job renders BOTH a previous and a next control along the record - all but the ${RECORD_ENDS} jobs at its ends - and up to ${maxSiblings} same-trade siblings, with the current job excluded from both and no job of another trade on the rail. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.join('; ')}.` };
  }
  return { ok: true, message: `CONTRACT: every job page carries the reader along the record and across to up to ${maxSiblings} same-trade siblings, itself excluded. WORLD: ${denominator}.` };
}

// --- law 6: the withheld frames, in SERVED BYTES --------------------------

function judgeWithheldBytes(surfaces, withheld) {
  if (withheld === undefined || withheld === null || withheld.ok !== true) {
    return { ok: false, message: `CONTRACT: theme law 6 is measured against the frames the PROVISIONER withholds, derived at run time and never typed into this file, so a row changing status in compose.yaml moves this rod with it. WORLD: ${withheld && withheld.reason ? withheld.reason : 'no withheld set was handed to this check at all'}. FAILURE: this check fails CLOSED. A law-6 verdict measured under a carve-out nobody can describe exempts everything and proves nothing, and the POC posture does not relax law 6.` };
  }
  if (!Array.isArray(surfaces) || surfaces.length === 0) {
    return { ok: false, message: `CONTRACT: every record surface is scanned, whole body, for every token a withheld frame could be carried by. WORLD: 0 surface(s) were handed to this check. FAILURE: scanning nothing finds nothing, which prints exactly like a site that withholds correctly.` };
  }
  const hits = [];
  let bytesScanned = 0;
  for (const s of surfaces) {
    bytesScanned += s.body.length;
    for (const token of withheld.tokens) {
      const lower = s.body.toLowerCase();
      const at = lower.indexOf(String(token).toLowerCase());
      if (at >= 0) {
        hits.push(`${s.path} carries "${token}" at byte ${at} of ${s.body.length}: ...${s.body.slice(Math.max(0, at - 60), at + 60).replace(/\s+/g, ' ')}...`);
      }
    }
  }
  const denominator = `scanned ${bytesScanned} served byte(s) across ${surfaces.length} record surface(s) (${surfaces.map((s) => `${s.path}:${s.body.length}B`).join(', ')}) for each of ${withheld.tokens.length} withheld token(s) (${withheld.tokens.join(', ')}), derived from the provisioner: ${withheld.reason}`;
  if (hits.length > 0) {
    return { ok: false, message: `CONTRACT: ZERO served bytes on ANY record surface reference either withheld frame - not the post slug, not the seeded filename, not a resized derivative off the same stem. Both frames are post_status=draft today, so a rod that only checked the published collection would pass vacuously; this one reads the bytes the server actually sends. Theme law 6, and the POC posture does NOT relax it. WORLD: ${denominator}. FAILURE: ${hits.length} reference(s): ${hits.join('; ')}.` };
  }
  return { ok: true, message: `CONTRACT: zero served bytes on any record surface reference either withheld frame. WORLD: ${denominator}.` };
}

// --- law 7: grading and foundations borrow nothing ------------------------

function judgeBorrowedPhotographs(archives, unphotographed, termCounts) {
  if (!Array.isArray(archives) || archives.length === 0) {
    return { ok: false, message: `CONTRACT: the empty trades borrow no photograph filed under another trade. WORLD: 0 trade archive(s) were read. FAILURE: an intersection taken over nothing is empty, and an empty intersection is exactly what a pass looks like here.` };
  }
  const byslug = new Map(archives.map((a) => [a.slug, a]));
  const lenders = archives.filter((a) => !unphotographed.includes(a.slug));
  const lentPlates = new Set();
  for (const a of lenders) for (const p of a.plates) lentPlates.add(p);

  const failures = [];
  // The instrument has to be shown to SEE photographs before its silence over
  // grading can mean anything. If the four populated archives serve none
  // either, the extractor is broken and this check must refuse, not pass.
  if (lentPlates.size === 0) {
    failures.push(`the ${lenders.length} archive(s) that DO carry work (${lenders.map((a) => a.slug).join(', ')}) served 0 distinct photograph(s) between them, so the plate extractor saw nothing anywhere and its silence over ${unphotographed.join(' and ')} proves nothing`);
  }
  for (const slug of unphotographed) {
    const a = byslug.get(slug);
    if (a === undefined) {
      failures.push(`/trade/${slug}/ was not read at all, so nothing was measured for it`);
      continue;
    }
    if (a.status !== 200) {
      failures.push(`/trade/${slug}/ answered ${a.status} rather than 200, so the page a reader lands on was never measured`);
    }
    const borrowed = a.plates.filter((p) => lentPlates.has(p));
    if (a.plates.length > 0) {
      failures.push(`/trade/${slug}/ serves ${a.plates.length} photograph(s) inside <main> (${a.plates.join(', ')}) where the taxonomy reports ${termCounts[slug] === undefined ? 'no count at all' : termCounts[slug]} job(s) filed under it${borrowed.length > 0 ? `, and ${borrowed.length} of them are photograph(s) filed under another trade: ${borrowed.join(', ')}` : ''}`);
    }
    if (termCounts[slug] !== 0) {
      failures.push(`the taxonomy reports ${termCounts[slug] === undefined ? 'no count at all' : termCounts[slug]} job(s) under ${slug} where the record holds none, so the count and the page disagree and one of them is wrong`);
    }
  }
  const denominator = `read ${archives.length} trade archive(s) (${archives.map((a) => `${a.slug}:${a.status}:${a.plates.length} plate(s)`).join(', ')}), of which ${lenders.length} carry work and serve ${lentPlates.size} distinct photograph(s) between them (${[...lentPlates].join(', ') || 'none'}); the two trades law 7 names are ${unphotographed.join(' and ')}, chosen by name and never by whichever archive happened to measure empty`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: theme law 7 - grading is never filled from another trade, and neither is foundations. Each serves ZERO photographs, its taxonomy count is ZERO, and no photograph served on any other trade archive appears on it. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.join('; ')}.` };
  }
  return { ok: true, message: `CONTRACT: ${unphotographed.join(' and ')} serve zero photographs and borrow none from the trades that do. WORLD: ${denominator}.` };
}

// ===========================================================================
// THE ASSERTIONS
// ===========================================================================

test('record: the card offers a rendered slot for every registered project meta key, counted against the keys the running site really registers and the theme files that really compose the record', async () => {
  const { keys, allKeys } = await readRegisteredMetaKeys();
  const files = listThemeCompositionFiles().map((relpath) => {
    const f = readThemeFile(relpath);
    return { relpath, ok: f.ok, stripped: f.ok ? stripNonBindingComments(f.text) : '' };
  }).filter((f) => f.ok);
  const verdict = judgeMetaSlots(keys, files);
  assert.ok(
    verdict.ok,
    `${verdict.message} (the OPTIONS schema exposed ${allKeys.length} meta key(s) in total, ${keys.length} of them the project's own: ${keys.join(', ')}.) This is the PRESENT half of the card contract, and it is an ARTIFACT census on purpose: no seeded job carries a value for spec or year, so the rendered "both values present" state exists nowhere on this record and cannot be measured over HTTP without inventing a fact about a real customer's home. Nothing here fills either value.`,
  );
});

test('record: every project card renders one painted stamp per non-empty registered value the job really holds, no blank stamp, no empty gap and a stamp row one line box high, at 1440x900', async () => {
  const { jobs } = await readRecord();
  const { keys } = await readRegisteredMetaKeys();
  const expectedByPath = {};
  for (const j of jobs) {
    expectedByPath[j.pathname] = {
      allKeys: keys,
      nonEmptyKeys: keys.filter((k) => typeof j.meta[k] === 'string' && j.meta[k].trim() !== ''),
    };
  }
  const browser = await browserOrFail();
  await browser.viewport(CARD_VIEWPORT.width, CARD_VIEWPORT.height);
  await browser.goto(`${BASE_URL}${PROJECT_ARCHIVE_PATH}`);
  await browser.evaluate(SETTLE);
  const reading = await browser.evaluate(CARD_SNAPSHOT, CARD_SELECTOR, STAMP_ROW_SELECTOR, NORMAL_LINE_HEIGHT_FACTOR);
  assertViewportMatches(reading.viewport, CARD_VIEWPORT, `the project archive at ${BASE_URL}${PROJECT_ARCHIVE_PATH}`);
  assert.equal(
    reading.cards.length,
    jobs.length,
    `CONTRACT: the rendered archive shows one card per published job, so the stamp census below has the record's own denominator. WORLD: "${CARD_SELECTOR}" matched ${reading.cards.length} card(s) at ${vpLabel(CARD_VIEWPORT)} against ${jobs.length} published job(s) at ${PROJECT_REST_PATH} (${jobs.map((j) => j.slug).join(', ')}). FAILURE: a card census taken over a different number of cards than the record holds is measuring some other page.`,
  );
  const verdict = judgeCardStamps(reading, expectedByPath, { maxLineBoxes: STAMP_ROW_MAX_LINE_BOXES, tolerance: LINE_BOX_TOLERANCE_PX });
  assert.ok(verdict.ok, verdict.message);
});

test('record: the /trade/ links are generated from the taxonomy - patterns/trade-filter.php exists, names zero of the trade literals the taxonomy holds, is drawn by the record, and no record template carries a hard-coded trade url', async () => {
  const { terms } = await readRecord();
  const filterFile = readThemeFile(TRADE_FILTER_RELPATH);
  const recordFiles = RECORD_SURFACE_RELPATHS.map(readThemeFile);
  const verdict = judgeTradeFilterArtifact(filterFile, recordFiles, terms);
  assert.ok(verdict.ok, verdict.message);
});

test('record: /projects/ links each trade archive exactly once and links no trade the taxonomy does not hold, counted over the served bytes', async () => {
  const { terms } = await readRecord();
  const archive = await fetchOrFail('GET', PROJECT_ARCHIVE_PATH);
  assert.equal(archive.status, 200, `CONTRACT: ${PROJECT_ARCHIVE_PATH} answers 200 with the record on it, because every link counted below is read off that response. WORLD: it answered ${archive.status} over the chain ${archive.chain.join(' -> ')} with ${archive.bytes} byte(s). FAILURE: links counted off a page nobody was served are not links a reader can follow.`);
  const verdict = judgeServedTradeLinks(archive.body, terms);
  assert.ok(verdict.ok, verdict.message);
});

test('record: every published job page renders prev and next along the record and up to three same-trade siblings, with the job itself excluded from both and no other trade on the rail', async () => {
  const { jobs } = await readRecord();
  assert.ok(
    jobs.length > 1,
    `CONTRACT: adjacency and siblings are contracts over a record holding more than one job. WORLD: ${PROJECT_REST_PATH} reports ${jobs.length} published job(s). FAILURE: with one job or none there is no neighbour and no sibling, and every limb below would pass over an empty world.`,
  );
  const pages = [];
  for (const job of jobs) {
    const res = await fetchOrFail('GET', job.pathname);
    assert.equal(res.status, 200, `CONTRACT: every published job answers 200 at its own url, because the navigation census is read off that response. WORLD: ${job.pathname} answered ${res.status} over ${res.chain.join(' -> ')}. FAILURE: a job page nobody was served carries no navigation to measure.`);
    pages.push({ pathname: job.pathname, body: res.body, main: mainRegion(res.body) });
  }
  const verdict = judgeRecordNavigation(pages, jobs, MAX_SIBLINGS);
  assert.ok(verdict.ok, verdict.message);
});

test('record: patterns/spec-row.php is byte-unchanged, so the deliberate emptiness of groves_project_spec and groves_project_year survives this rung untouched', () => {
  const file = readThemeFile(SPEC_ROW_RELPATH);
  assert.ok(
    file.ok,
    `CONTRACT: ${SPEC_ROW_RELPATH} is the one file both record surfaces read their stamped facts from, and this rung must not edit it. WORLD: it could not be read under ${THEME_ROOT} (${file.error}). FAILURE: a byte pin over a file that is gone cannot report a hash and must not pass.`,
  );
  const sha = crypto.createHash('sha256').update(file.bytes).digest('hex');
  assert.equal(
    `${file.bytes.length}/${sha}`,
    `${SPEC_ROW_BYTES}/${SPEC_ROW_SHA256}`,
    `CONTRACT: ${SPEC_ROW_RELPATH} is byte-for-byte what it was when this rung opened - ${SPEC_ROW_BYTES} byte(s), sha256 ${SPEC_ROW_SHA256}. Its prose states why spec and year are deliberately unbound, and the two owed stamps land in a NEW file rather than by editing this one. WORLD: the file on disk is ${file.bytes.length} byte(s), sha256 ${sha}. FAILURE: the pinned emptiness is the client's own record telling the truth about what it does not yet know, and filling it here would state a dimension and a year about a real customer's home that nobody measured.`,
  );
});

test('record: ZERO served bytes on the archive, on every published job page and on every trade archive reference either withheld frame, over a withheld set derived from the provisioner and never typed here', async () => {
  const { jobs, terms } = await readRecord();
  const withheld = withheldFrom(readCompose(), 'compose.yaml');
  const paths = [PROJECT_ARCHIVE_PATH, ...jobs.map((j) => j.pathname), ...terms.map((t) => tradeArchivePath(t.slug))];
  const surfaces = [];
  for (const p of paths) {
    const res = await fetchOrFail('GET', p);
    assert.equal(res.status, 200, `CONTRACT: every record surface answers 200, because law 6 is measured over the bytes the server actually sends. WORLD: ${p} answered ${res.status} over ${res.chain.join(' -> ')}. FAILURE: a surface nobody was served carries no bytes to scan, and an unscanned surface must never count as a clean one.`);
    surfaces.push({ path: p, body: res.body });
  }
  assert.ok(
    surfaces.length >= 3,
    `CONTRACT: the withheld scan covers the archive, every single job page and every trade archive - three kinds of surface at least. WORLD: ${surfaces.length} surface(s) were fetched from ${paths.length} path(s). FAILURE: both frames are post_status=draft today, so a scan over too few surfaces passes vacuously.`,
  );
  const verdict = judgeWithheldBytes(surfaces, withheld);
  assert.ok(verdict.ok, verdict.message);
});

test('record: the grading and foundations archives serve zero photographs and borrow none filed under another trade, against the distinct photographs the populated archives really serve', async () => {
  const { terms } = await readRecord();
  const termCounts = {};
  for (const t of terms) termCounts[t.slug] = t.count;
  const archives = [];
  for (const t of terms) {
    const res = await fetchOrFail('GET', tradeArchivePath(t.slug));
    const main = mainRegion(res.body);
    const plates = main === null ? [] : [...new Set(imageRefsIn(main).map(plateStem).filter((s) => s !== ''))];
    archives.push({ slug: t.slug, status: res.status, plates, mainBytes: main === null ? 0 : main.length });
  }
  const missingMain = archives.filter((a) => a.mainBytes === 0);
  assert.equal(
    missingMain.length,
    0,
    `CONTRACT: every trade archive serves a <main>, because the photograph census is scoped to it so the header mark and the colophon are never counted as work. WORLD: ${missingMain.length} of ${archives.length} archive(s) served no <main> at all: ${missingMain.map((a) => a.slug).join(', ')}. FAILURE: a census scoped to an element that is not there reads zero photographs on every page and prints as a clean law 7.`,
  );
  const verdict = judgeBorrowedPhotographs(archives, UNPHOTOGRAPHED_TRADES, termCounts);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// CONTROL RODS. Each drives the same judgement the served site drives, over a
// fixture carrying the defect and over one without it, so a rod that can never
// fire is caught here rather than by the client.
// ===========================================================================

test('control rod: the slot census catches a key no theme file names, is NOT fooled by a key named only inside a comment, passes a key bound in a block delimiter, and refuses an empty key list or an empty file list', () => {
  const KEYS = ['groves_project_town', 'groves_project_spec', 'groves_project_year'];

  // TODAY'S MEASURED WORLD: town bound, spec and year named only in prose.
  const todaySpecRow = `<?php
/*
 *   groves_project_town  populated on every job.
 *   groves_project_spec  empty. No caption states a dimension.
 *   groves_project_year  empty.
 */
?>
<!-- wp:paragraph {"metadata":{"bindings":{"content":{"source":"core/post-meta","args":{"key":"groves_project_town"}}}}} -->
<p>The town this job is on the record in</p>
<!-- /wp:paragraph -->`;
  const today = [{ relpath: 'patterns/spec-row.php', ok: true, stripped: stripNonBindingComments(todaySpecRow) }];
  const rToday = judgeMetaSlots(KEYS, today);
  assert.equal(rToday.ok, false, "today's card names spec and year ONLY inside a block comment explaining why they are unbound, and prose about a slot is not a slot: the census must catch it");
  assert.match(rToday.message, /1 of 3 key\(s\) have a slot/, 'the failure must report its own denominator, keys with a slot over keys registered');
  assert.match(rToday.message, /groves_project_spec -> NO slot/, 'the failure must name which key renders nowhere');
  assert.match(rToday.message, /a field that lies/, 'the failure must say why an unrendered registered field is a defect and not a cosmetic one');

  // The stripper itself, in both directions.
  const stripped = stripNonBindingComments(todaySpecRow);
  assert.ok(!stripped.includes('groves_project_spec'), 'the stripper must remove a key named inside a PHP block comment, or the census reads prose as markup and reports a false 3 of 3');
  assert.ok(stripped.includes('groves_project_town'), 'the stripper must KEEP a key inside a wp: block delimiter, because the delimiter carries the binding itself and stripping it would delete the very thing being looked for');
  const htmlProse = stripNonBindingComments('<!-- a note mentioning groves_project_year -->\n<!-- wp:paragraph {"key":"groves_project_year"} /-->');
  assert.ok(htmlProse.includes('"key":"groves_project_year"'), 'an HTML comment that IS a block delimiter must survive');
  assert.ok((htmlProse.match(/groves_project_year/g) || []).length === 1, 'and the prose HTML comment beside it must not, or a template comment could satisfy the census on its own');

  // The fixed world passes.
  const fixed = [
    { relpath: 'patterns/spec-row.php', ok: true, stripped: stripNonBindingComments(todaySpecRow) },
    { relpath: 'patterns/project-stamps.php', ok: true, stripped: "get_post_meta( $post_id, 'groves_project_spec', true ); get_post_meta( $post_id, 'groves_project_year', true );" },
  ];
  const rFixed = judgeMetaSlots(KEYS, fixed);
  assert.equal(rFixed.ok, true, `a card whose stamps cover all three registered keys must PASS, or this rod could never go green and a rod that cannot pass is as useless as one that cannot fail: ${rFixed.message}`);
  assert.match(rFixed.message, /3 of 3 key\(s\) have a slot/, 'the passing message must report its own denominator too');

  // Both empty-world refusals.
  assert.equal(judgeMetaSlots([], fixed).ok, false, 'an empty registered-key list must REFUSE rather than report 0 of 0 and print green');
  assert.match(judgeMetaSlots([], fixed).message, /prints as a pass over a card that renders nothing/, 'and it must say why');
  assert.equal(judgeMetaSlots(KEYS, []).ok, false, 'an empty file list must refuse too: scanning nothing finds nothing');
});

test('control rod: the card stamp census catches an empty bound paragraph, catches a stacked stamp row, catches a card that lost its stamp row, passes the card today really serves, and refuses a page with no card on it', () => {
  const OPTS = { maxLineBoxes: 1, tolerance: 2 };
  const expected = {
    '/projects/adu-occidental/': { allKeys: ['groves_project_town', 'groves_project_spec', 'groves_project_year'], nonEmptyKeys: ['groves_project_town'] },
  };
  const card = (over) => ({
    viewport: { innerWidth: 1440, innerHeight: 900, scrollY: 0 },
    cardSelector: '.wp-block-post-template > li',
    rowSelector: '.spec-row',
    documentCards: 1,
    cards: [{
      index: 0,
      hrefs: ['/projects/adu-occidental/'],
      elementCount: 9,
      cardHeight: 420,
      hasRow: true,
      rowHeight: 22,
      lineBoxPx: 22,
      lineBoxFrom: 'computed line-height',
      stamps: [{ tag: 'p', text: 'Occidental', visible: true, why: 'visible', height: 22 }],
      emptyBoxes: [],
      ...over,
    }],
  });

  const rToday = judgeCardStamps(card({}), expected, OPTS);
  assert.equal(rToday.ok, true, `the card the archive really serves today - one painted town stamp against one non-empty registered value, one line box high - must PASS, or this pin could never be satisfied: ${rToday.message}`);
  assert.match(rToday.message, /1 painted stamp\(s\) in total against 1 non-empty registered value\(s\)/, 'the passing message must report both sides of its own ratio');

  // THE DEFECT THE OBVIOUS FIX SHIPS. Binding spec and year unconditionally
  // resolves each to the empty string and paints two blank lines.
  const rEmptyBound = judgeCardStamps(card({
    stamps: [
      { tag: 'p', text: 'Occidental', visible: true, why: 'visible', height: 22 },
      { tag: 'p', text: '', visible: true, why: 'visible', height: 22 },
      { tag: 'p', text: '', visible: true, why: 'visible', height: 22 },
    ],
    emptyBoxes: ['p.measure occupies 22px carrying no text and no picture', 'p.measure occupies 22px carrying no text and no picture'],
    rowHeight: 22,
  }), expected, OPTS);
  assert.equal(rEmptyBound.ok, false, 'a card carrying two bound-but-empty paragraphs must be CAUGHT: an empty bound meta renders BLANK and never the literal inside the block, so this is exactly the empty gap the contract forbids');
  assert.match(rEmptyBound.message, /renders 2 stamp element\(s\) carrying NO text/, 'the failure must name the blank stamps');
  assert.match(rEmptyBound.message, /carries 2 empty gap\(s\) out of 9 element\(s\)/, 'and it must report the empty-gap census against the card element denominator');

  // A stamp row that stacks instead of standing side by side.
  const rStacked = judgeCardStamps(card({ rowHeight: 68 }), expected, OPTS);
  assert.equal(rStacked.ok, false, 'a 68px stamp row against a 22px line box must be caught, or an implementation that stacks the stamps vertically would pass');
  assert.match(rStacked.message, /stands its stamp row 68px tall against a budget of 1 line box\(es\) of 22px plus 2px/, 'the failure must print the height, the line box and the budget');

  // The row deleted outright.
  const rNoRow = judgeCardStamps(card({ hasRow: true, stamps: [], rowHeight: 0, emptyBoxes: [] }), expected, OPTS);
  assert.equal(rNoRow.ok, false, 'a card painting no stamp at all where the record holds a town must be caught, or deleting the stamps would read as clean');
  assert.match(rNoRow.message, /paints 0 stamp\(s\) where the record holds 1 non-empty value/, 'the failure must state both sides');

  // A stamp that lays out but is not painted. The rect-only predicate would
  // have counted it; the repaired one must not.
  const rHidden = judgeCardStamps(card({
    stamps: [{ tag: 'p', text: 'Occidental', visible: false, why: 'visibility:hidden', height: 22 }],
  }), expected, OPTS);
  assert.equal(rHidden.ok, false, 'a stamp laid out at full size but painted nowhere a reader can see it must NOT count as a rendered stamp: a rect is a statement about layout and says nothing about paint');

  // A line box that failed to survive the trip out of the browser.
  const rNaN = judgeCardStamps(card({ lineBoxPx: null, lineBoxFrom: 'neither a computed line-height nor a font size this rod could resolve' }), expected, OPTS);
  assert.equal(rNaN.ok, false, 'an unresolved line box must REFUSE rather than compare against a non-number: a comparison against NaN is false in both directions, so the row budget could neither go red nor go green');
  assert.match(rNaN.message, /judged in either direction/, 'and the refusal must say so');

  // Nothing to measure.
  assert.equal(judgeCardStamps({ cards: [], cardSelector: '.x', viewport: { innerWidth: 1440, innerHeight: 900 } }, expected, OPTS).ok, false, 'a page matching zero cards must refuse, not pass');
  assert.equal(judgeCardStamps(null, expected, OPTS).ok, false, 'and so must no reading at all');
});

test('control rod: the trade-filter scan catches a missing pattern file, catches a literal trade name inside it, catches a hard-coded /trade/ url in a record template, catches a pattern nothing draws, and passes a generated one', () => {
  const TERMS = [
    { slug: 'framing', name: 'Framing' },
    { slug: 'rough-carpentry', name: 'Rough Carpentry' },
  ];
  const absent = { ok: false, relpath: 'patterns/trade-filter.php', error: 'ENOENT', bytes: null, text: null };
  const generated = {
    ok: true,
    relpath: 'patterns/trade-filter.php',
    bytes: Buffer.from('x'.repeat(640)),
    text: `<?php
/**
 * Title: Trade filter
 * Slug: groves/trade-filter
 */
?>
<?php foreach ( get_terms( array( 'taxonomy' => 'trade', 'hide_empty' => false ) ) as $term ) : ?>
<a href="<?php echo esc_url( get_term_link( $term ) ); ?>"><?php echo esc_html( $term->name ); ?></a>
<?php endforeach; ?>`,
  };
  const cleanArchive = { ok: true, relpath: 'templates/archive-project.html', text: '<!-- wp:pattern {"slug":"groves/trade-filter"} /-->' };
  // TODAY'S MEASURED WORLD: six literal trade urls typed into the archive.
  const todayArchive = {
    ok: true,
    relpath: 'templates/archive-project.html',
    text: '<p>By trade: <a href="/trade/framing/">Framing</a>, <a href="/trade/rough-carpentry/">Rough Carpentry</a>.</p>',
  };

  const rToday = judgeTradeFilterArtifact(absent, [todayArchive], TERMS);
  assert.equal(rToday.ok, false, "today's world - no trade-filter.php and six trade urls typed into archive-project.html - must be caught, and it is the precise failure this rod exists for");
  assert.match(rToday.message, /does not exist under/, 'the failure must say the pattern file is absent, because a scan of a missing file returns a clean zero and would otherwise read as a pass');
  assert.match(rToday.message, /2 hard-coded trade url\(s\) survive/, 'and it must count the hard-coded urls it found');
  assert.match(rToday.message, /0 trade literal\(s\) found in it/, 'and it must report the literal denominator even when the file it would have scanned is missing, so nobody reads that zero as clean');

  const rLiteral = judgeTradeFilterArtifact({
    ...generated,
    text: generated.text.replace("$term->name", "'Rough Carpentry'"),
  }, [cleanArchive], TERMS);
  assert.equal(rLiteral.ok, false, 'a filter that types a trade name must be caught, or the generated pattern is just the same literals moved to a new file');
  assert.match(rLiteral.message, /names 1 of the 4 trade literal\(s\)/, 'the failure must report the literal denominator, names plus slugs');

  const rUndrawn = judgeTradeFilterArtifact(generated, [{ ok: true, relpath: 'templates/archive-project.html', text: '<p>nothing draws the filter</p>' }], TERMS);
  assert.equal(rUndrawn.ok, false, 'a correct pattern that no record template draws renders on no surface and must be caught');
  assert.match(rUndrawn.message, /renders on no surface/, 'and the failure must say so');

  const rSlugless = judgeTradeFilterArtifact({ ...generated, text: generated.text.replace(' * Slug: groves/trade-filter\n', '') }, [cleanArchive], TERMS);
  assert.equal(rSlugless.ok, false, 'a pattern file declaring no Slug header registers no pattern and must be caught');

  const rFixed = judgeTradeFilterArtifact(generated, [cleanArchive], TERMS);
  assert.equal(rFixed.ok, true, `a generated filter drawn by a clean archive must PASS, or this rod could never go green: ${rFixed.message}`);
  assert.match(rFixed.message, /0 hard-coded trade url\(s\) found across the record templates/, 'the passing message must report its own scan');

  assert.equal(judgeTradeFilterArtifact(generated, [cleanArchive], []).ok, false, 'an empty term list must refuse: scanning for zero forbidden literals finds zero and prints exactly like a clean file');

  // The comment stripper must not let a trade url hide inside a template
  // comment and must not count one either.
  const commented = { ok: true, relpath: 'templates/archive-project.html', text: '<!-- an earlier draft linked /trade/framing/ here -->\n<!-- wp:pattern {"slug":"groves/trade-filter"} /-->' };
  assert.equal(judgeTradeFilterArtifact(generated, [commented], TERMS).ok, true, 'a trade url mentioned inside a prose comment is not a link a reader can follow and must not be counted as one');
});

test('control rod: the served trade-link count catches a missing trade, catches a duplicate, catches a link to a trade the taxonomy does not hold, passes one link per term, and refuses an empty term list', () => {
  const TERMS = [{ slug: 'framing', name: 'Framing' }, { slug: 'grading', name: 'Grading' }];
  const ok = '<a href="/trade/framing/">Framing</a><a href="/trade/grading/">Grading</a>';
  const rOk = judgeServedTradeLinks(ok, TERMS);
  assert.equal(rOk.ok, true, `one link per term must PASS: ${rOk.message}`);
  assert.match(rOk.message, /read 2 \/trade\/ link\(s\) off \d+ served byte\(s\)/, 'the passing message must report the bytes it read and the links it found');

  const rMissing = judgeServedTradeLinks('<a href="/trade/framing/">Framing</a>', TERMS);
  assert.equal(rMissing.ok, false, 'a trade linked from nowhere must be caught: a trade a reader cannot reach from the record is a page nobody visits');
  assert.match(rMissing.message, /linked from nowhere on the record: grading/, 'and the failure must name it');

  const rDupe = judgeServedTradeLinks(`${ok}<a href="/trade/framing/">Framing again</a>`, TERMS);
  assert.equal(rDupe.ok, false, 'a duplicated trade link must be caught, or a generated filter that renders twice would read as clean');

  const rGhost = judgeServedTradeLinks(`${ok}<a href="/trade/decking/">Decking</a>`, TERMS);
  assert.equal(rGhost.ok, false, 'a link to a trade the taxonomy does not hold is a service the business never said it sells and must be caught');

  assert.equal(judgeServedTradeLinks(ok, []).ok, false, 'an empty term list must refuse: one-link-per-term over zero terms is satisfied by a page carrying no link at all');
});

test('control rod: the record navigation check catches a page with no adjacency control, catches a siblings rail that lists the page you are on, catches a rail of another trade, catches a rail that is short, passes a correct job page, and refuses an empty record', () => {
  const JOBS = [
    { pathname: '/projects/a/', slug: 'a', tradeSlugs: ['framing'] },
    { pathname: '/projects/b/', slug: 'b', tradeSlugs: ['framing'] },
    { pathname: '/projects/c/', slug: 'c', tradeSlugs: ['siding'] },
  ];
  const page = (pathname, mainHtml) => ({ pathname, body: `<main>${mainHtml}</main>`, main: mainHtml });

  // TODAY'S MEASURED WORLD: single-project.html carries one link, to the
  // archive, and nothing else.
  const rToday = judgeRecordNavigation(
    JOBS.map((j) => page(j.pathname, '<p><a href="/projects/">All projects</a></p>')),
    JOBS,
    3,
  );
  assert.equal(rToday.ok, false, "today's job page carries no prev, no next and no sibling: that is the precise failure this rod exists for");
  assert.match(rToday.message, /3 of 3 job page\(s\) carry NO adjacency control at all/, 'the failure must report how many job pages of how many carry nothing');
  assert.match(rToday.message, /0 same-trade job\(s\) linked \[none\] against 1 owed/, 'and it must state the sibling count beside the count the record owes');

  // A correct page. a is framing, so its one sibling is b; prev/next along the
  // record are marked with core's own rel attributes.
  const correct = [
    page('/projects/a/', '<a rel="prev" href="/projects/b/">Older</a><a rel="next" href="/projects/c/">Newer</a><ul><li><a href="/projects/b/">b</a></li></ul>'),
    page('/projects/b/', '<a rel="prev" href="/projects/c/">Older</a><a rel="next" href="/projects/a/">Newer</a><ul><li><a href="/projects/a/">a</a></li></ul>'),
    page('/projects/c/', '<a rel="prev" href="/projects/a/">Older</a><a rel="next" href="/projects/b/">Newer</a>'),
  ];
  const rCorrect = judgeRecordNavigation(correct, JOBS, 3);
  assert.equal(rCorrect.ok, true, `a record where every job carries prev, next and its owed same-trade siblings must PASS, or this rod could never go green: ${rCorrect.message}`);
  assert.match(rCorrect.message, /recognising 6 adjacency control\(s\)/, 'the passing message must report how many adjacency controls it recognised and through which hooks');

  // THE EXCLUSION, in the one direction that matters. A rail listing the page
  // you are standing on is invisible to any check that only counts links.
  const selfListing = [
    page('/projects/a/', '<a rel="prev" href="/projects/b/">Older</a><a rel="next" href="/projects/c/">Newer</a><ul><li><a href="/projects/a/">a</a></li><li><a href="/projects/b/">b</a></li></ul>'),
    correct[1],
    correct[2],
  ];
  const rSelf = judgeRecordNavigation(selfListing, JOBS, 3);
  assert.equal(rSelf.ok, false, 'a siblings rail that lists the current post must be CAUGHT - it carries the right NUMBER of links, so only an explicit exclusion check can see it');
  assert.match(rSelf.message, /links ITSELF 1 time\(s\) from inside <main>/, 'and the failure must say the page links itself');

  // A rail of unrelated work.
  const wrongTrade = [
    page('/projects/a/', '<a rel="prev" href="/projects/b/">Older</a><a rel="next" href="/projects/b/">Newer</a><ul><li><a href="/projects/c/">c</a></li></ul>'),
    correct[1],
    correct[2],
  ];
  const rWrong = judgeRecordNavigation(wrongTrade, JOBS, 3);
  assert.equal(rWrong.ok, false, 'a rail carrying a job that shares no trade with the current one must be caught: a rail of unrelated work is not a same-trade rail');
  assert.match(rWrong.message, /sharing no trade with it/, 'and the failure must say why those links do not count');

  // The cap. Four same-trade siblings must not all be shown.
  const BIG = [
    { pathname: '/projects/a/', slug: 'a', tradeSlugs: ['framing'] },
    { pathname: '/projects/b/', slug: 'b', tradeSlugs: ['framing'] },
    { pathname: '/projects/c/', slug: 'c', tradeSlugs: ['framing'] },
    { pathname: '/projects/d/', slug: 'd', tradeSlugs: ['framing'] },
    { pathname: '/projects/e/', slug: 'e', tradeSlugs: ['framing'] },
  ];
  const overCap = BIG.map((j, i) => page(
    j.pathname,
    `<a rel="prev" href="${BIG[(i + 1) % BIG.length].pathname}">Older</a><a rel="next" href="${BIG[(i + 2) % BIG.length].pathname}">Newer</a>${BIG.filter((o) => o.pathname !== j.pathname && o.pathname !== BIG[(i + 1) % BIG.length].pathname && o.pathname !== BIG[(i + 2) % BIG.length].pathname).map((o) => `<a href="${o.pathname}">${o.slug}</a>`).join('')}`,
  ));
  const rCap = judgeRecordNavigation(overCap, BIG, 1);
  assert.equal(rCap.ok, false, 'a rail showing more same-trade siblings than the cap allows must be caught, or "up to three" would mean "however many there are"');
  assert.match(rCap.message, /against a cap of 1 sibling\(s\) plus at most 2 adjacency controls/, 'and the failure must print the band it judged against, so nobody reads the cap as a bare number');

  // THE FALSE RED THIS BAND EXISTS TO NOT HAVE. With two framing jobs on the
  // record, the sibling a framing job owes IS its neighbour by date. A rail
  // counted as "project links minus the adjacency targets" reads zero here and
  // fails a page that is completely correct.
  const neighbourIsTheSibling = [
    page('/projects/a/', '<a rel="prev" href="/projects/b/">Older</a><a rel="next" href="/projects/c/">Newer</a>'),
    page('/projects/b/', '<a rel="prev" href="/projects/c/">Older</a><a rel="next" href="/projects/a/">Newer</a>'),
    page('/projects/c/', '<a rel="prev" href="/projects/a/">Older</a><a rel="next" href="/projects/b/">Newer</a>'),
  ];
  const rNeighbour = judgeRecordNavigation(neighbourIsTheSibling, JOBS, 3);
  assert.equal(rNeighbour.ok, true, `a framing job whose owed sibling IS its own prev link must PASS: subtracting the adjacency targets before counting siblings would fail a completely correct page, and a false red costs as much as a false green - ${rNeighbour.message}`);

  assert.equal(judgeRecordNavigation([], JOBS, 3).ok, false, 'a run that read no job page must refuse, not pass');
});

test('control rod: the withheld-bytes scan catches a draft slug in served markup, catches a resized derivative of a withheld frame, passes a published frame, derives its own carve-out from a fixture provisioner, and FAILS CLOSED when it cannot', () => {
  const fixtureCompose = [
    "groves_project post_status=publish adu-occidental-1440w.jpg adu-occidental 'Accessory dwelling unit' remodelling 'Occidental' 'alt'; ",
    "groves_project post_status=draft frame-walls-mark-west-1440w.jpg frame-walls-mark-west 'Wall framing' framing 'Mark West' 'alt'; ",
    "groves_project post_status=draft foundation-forestville-1440w.jpg foundation-forestville 'Foundation' foundations 'Forestville' 'alt'; ",
  ].join('');
  const derived = withheldFrom(fixtureCompose, 'fixture-compose.yaml');
  assert.equal(derived.ok, true, `the carve-out must be DERIVED from a provisioner and never typed into this file, so a row changing status moves the rod with it: ${derived.reason}`);
  assert.deepEqual(derived.drafts.map((d) => d.slug).sort(), ['foundation-forestville', 'frame-walls-mark-west'], 'the two draft rows and only those must be read as withheld');
  assert.ok(derived.tokens.includes('frame-walls-mark-west-1440w.jpg'), 'the derivation must carry the seeded filename as well as the post slug, because a frame can leak as an attachment url on a page that links no post');
  assert.ok(!derived.tokens.includes('adu-occidental'), 'a published frame must never enter the withheld set, or every surface carrying real work would read as a leak');

  const clean = [{ path: '/projects/', body: '<img src="/wp-content/uploads/2026/08/adu-occidental-1440w-768x432.jpg"><a href="/projects/adu-occidental/">ADU</a>' }];
  const rClean = judgeWithheldBytes(clean, derived);
  assert.equal(rClean.ok, true, `a surface serving only published work must PASS, or law 6 could never be satisfied: ${rClean.message}`);
  assert.match(rClean.message, /scanned \d+ served byte\(s\) across 1 record surface\(s\)/, 'the passing message must report the bytes scanned and the surfaces they came from');
  assert.match(rClean.message, /for each of \d+ withheld token\(s\)/, 'and the token denominator');

  const slugLeak = [{ path: '/trade/framing/', body: '<a href="/projects/frame-walls-mark-west/">Wall framing</a>' }];
  assert.equal(judgeWithheldBytes(slugLeak, derived).ok, false, 'a withheld job linked by slug from a trade archive must be caught');
  assert.match(judgeWithheldBytes(slugLeak, derived).message, /carries "frame-walls-mark-west"/, 'and the failure must quote the token and where it sat');

  const derivativeLeak = [{ path: '/projects/', body: '<img src="/wp-content/uploads/2026/08/foundation-forestville-1440w-300x169.jpg">' }];
  assert.equal(judgeWithheldBytes(derivativeLeak, derived).ok, false, 'a RESIZED derivative of a withheld frame must be caught too: the post can stay a draft while its attachment is served happily');

  // FAIL CLOSED, both ways.
  const unparseable = withheldFrom('nothing here declares a project row', 'fixture-empty.yaml');
  assert.equal(unparseable.ok, false, 'a provisioner that parses into no row must refuse to hand back a carve-out');
  assert.equal(judgeWithheldBytes(clean, unparseable).ok, false, 'and a law-6 verdict measured under a carve-out nobody can describe must FAIL, never pass quietly');
  assert.match(judgeWithheldBytes(clean, unparseable).message, /the POC posture does not relax law 6/, 'and it must say out loud that the POC posture does not reach this law');
  assert.equal(judgeWithheldBytes([], derived).ok, false, 'zero surfaces must refuse: both frames are drafts today, so a scan over nothing passes vacuously');
});

test('control rod: the borrowed-photograph check catches a framing plate served on the grading archive, catches a taxonomy count that disagrees with the page, refuses when the populated archives serve no photograph at all, and passes the record as it stands', () => {
  const COUNTS = { framing: 2, grading: 0, foundations: 0 };
  const populated = [
    { slug: 'framing', status: 200, plates: ['frame-trusses-northwood-golf-course', 'home-finished-mark-west'], mainBytes: 4000 },
    { slug: 'grading', status: 200, plates: [], mainBytes: 900 },
    { slug: 'foundations', status: 200, plates: [], mainBytes: 900 },
  ];
  const rOk = judgeBorrowedPhotographs(populated, ['grading', 'foundations'], COUNTS);
  assert.equal(rOk.ok, true, `the record as it stands - two empty trades beside a framing archive carrying two photographs - must PASS, or law 7 could never be satisfied: ${rOk.message}`);
  assert.match(rOk.message, /1 carry work and serve 2 distinct photograph\(s\)/, 'the passing message must report the lender denominator, or the silence over grading proves nothing');

  const borrowed = populated.map((a) => (a.slug === 'grading' ? { ...a, plates: ['frame-trusses-northwood-golf-course'] } : a));
  const rBorrowed = judgeBorrowedPhotographs(borrowed, ['grading', 'foundations'], COUNTS);
  assert.equal(rBorrowed.ok, false, 'a framing photograph dressed up as grading work must be caught: that is theme law 7 exactly, and it is a false statement about what the business has done');
  assert.match(rBorrowed.message, /photograph\(s\) filed under another trade: frame-trusses-northwood-golf-course/, 'and the failure must name the borrowed frame');

  const disagreeing = judgeBorrowedPhotographs(populated, ['grading', 'foundations'], { ...COUNTS, grading: 1 });
  assert.equal(disagreeing.ok, false, 'a taxonomy count of one against a page carrying nothing must be caught: the count and the page disagree and one of them is wrong');

  // THE DENOMINATOR COLLAPSE. If the extractor sees no photograph anywhere,
  // grading's emptiness is the instrument's silence and not the site's.
  const blind = populated.map((a) => ({ ...a, plates: [] }));
  const rBlind = judgeBorrowedPhotographs(blind, ['grading', 'foundations'], COUNTS);
  assert.equal(rBlind.ok, false, 'an extractor that found no photograph on ANY archive must refuse: an intersection taken over nothing is empty, and an empty intersection is exactly what a pass looks like here');
  assert.match(rBlind.message, /its silence over grading and foundations proves nothing/, 'and the refusal must say why');

  assert.equal(judgeBorrowedPhotographs([], ['grading'], COUNTS).ok, false, 'zero archives read must refuse too');

  // The plate stem reducer, in both directions.
  assert.equal(plateStem('/wp-content/uploads/2026/08/adu-occidental-1440w-768x432.jpg'), 'adu-occidental', 'a resized derivative must reduce to the frame it is a derivative OF, or one photograph reads as five');
  assert.equal(plateStem('/wp-content/uploads/2026/08/pergola-occidental-717w.jpg'), 'pergola-occidental', 'and so must the seeded original');
  assert.notEqual(plateStem('/a/frame-trusses-northwood-golf-course-1440w.jpg'), plateStem('/a/home-finished-mark-west-667w.jpg'), 'and two different frames must NOT collapse onto one stem, or every archive would read as serving the same photograph');
});

test('control rod: the served-markup readers pull anchors, rel tokens, srcset candidates and the <main> region out of real block markup, and hand back nothing rather than a false match when there is none', () => {
  const doc = '<html><body><nav><a href="/framing/">Framing</a></nav><main class="wp-block-group"><a rel="prev" class="post-navigation-link-previous" href="/projects/a/">Older</a><img src="/u/x-720w.jpg" srcset="/u/x-720w.jpg 720w, /u/x-1440w.jpg 1440w"></main><footer><a href="/contact/">Contact</a></footer></body></html>';
  const main = mainRegion(doc);
  assert.ok(main !== null, 'the <main> extractor must find the region, or every per-job census would be scoped to nothing');
  assert.equal(anchorsIn(main).length, 1, 'scoping to <main> must exclude the nav and the colophon, or a header link would count as a sibling on every page');
  assert.deepEqual(anchorsIn(main)[0].rel, ['prev'], 'the rel tokens must survive, because they are how an adjacency control is recognised');
  assert.ok(anchorsIn(main)[0].className.includes('post-navigation-link-previous'), 'and so must the class, because it is the second hook');
  assert.deepEqual(imageRefsIn(main), ['/u/x-720w.jpg', '/u/x-720w.jpg', '/u/x-1440w.jpg'], 'every srcset candidate must be read as well as the src, or a withheld frame offered only at 1440w would be invisible');
  assert.equal(mainRegion('<html><body><p>no main here</p></body></html>'), null, 'a document with no <main> must hand back null rather than the whole page, so the caller fails loudly instead of measuring the header');
  assert.deepEqual(anchorsIn('<p>no anchors</p>'), [], 'and markup with no anchor must hand back an empty list rather than a false match');
  assert.equal(pathnameOf('http://localhost:8080/projects/a/'), '/projects/a/', 'an absolute REST link and a root-relative href must reduce to the same pathname, or every comparison between them would fail on the host');
  assert.equal(pathnameOf('/projects/a/'), '/projects/a/', 'both directions');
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
  assert.deepEqual(found.map((c) => c.label), [], `CONTRACT: this file never skips. WORLD: checked ${SKIP_CONSTRUCTS.length} skip construct(s) against ${ownSource.length} bytes of this file's own source and found ${found.length}: ${found.map((c) => c.label).join(', ') || 'none'}. FAILURE: a live rod that skips when the stack is down records no measurement and prints beside a pass.`);
  assert.ok(ownSource.includes('this rod does not skip'), `CONTRACT: the unreachable-stack failure states, in the message the reader actually sees, that an unmeasured site is a failed measurement. WORLD: checked ${ownSource.length} bytes of this file's own source. FAILURE: a quiet transport failure reads as a broken test rather than as a broken site.`);
  assert.ok(ownSource.includes('GROVES_BASE_URL'), `CONTRACT: every failure can name the base url it measured. WORLD: checked ${ownSource.length} bytes of this file's own source for the environment variable that selects the stack. FAILURE: a green run against the wrong stack is worse than no run at all.`);
});
