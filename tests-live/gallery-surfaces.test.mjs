// LIVE rod (RED) for the GALLERY SURFACES rung: the archive grid, the single
// job page, the trade archive, the project card and the spec row. Measured
// over real HTTP and in a REAL BROWSER, at stated viewports, against a RUNNING
// stack. Nothing here reads a template and calls that a measurement of what a
// visitor sees, with exactly one declared exception that names itself out loud.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker, no browser and no network. This file is
// deliberately outside that glob and runs under "npm run test:live". Base url
// comes from GROVES_BASE_URL, defaulting to http://localhost:8080. Browser
// binary comes from CHROME_BIN, defaulting to /usr/bin/google-chrome.
// node:test, node:assert, node:child_process, node:fs, node:http, node:os,
// node:path, node:url and Node 22's global WebSocket only. No dependencies,
// no Playwright, no Puppeteer: the whole CDP driver is inlined below because
// every test file in this repo imports only from node: builtins, and because
// importing the driver out of tests-live/design-look.test.mjs would make that
// file's contracts run again inside this one.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, or Chrome will not
// launch, every assertion here FAILS LOUDLY. A skip records no measurement and
// prints next to a pass. An assertion at the bottom reads this file's own
// source and proves no skip construct was smuggled in.
//
// ---------------------------------------------------------------------------
// WHY THIS ROD IS SHAPED THE WAY IT IS
// ---------------------------------------------------------------------------
//
// ONE: A CONTRACT ABOUT ONE URL IS A CONTRACT ABOUT ONE URL. Two rungs shipped
// roughly 190 structural assertions over this site and the client called the
// result horrible in four seconds. A design pass then authored eleven contracts
// that really did measure the rendered look, and every one of them was scoped
// to the homepage. The six service pages inherited none of them and shipped
// with a heading flush on a photograph at a measured gap of 0px, and with two
// different left edges on one page (h1 at 416px, photograph at 112px) while a
// sibling page held both at 416px, so the pages did not even agree with each
// other. Every LOOK contract in this file is therefore stated over a PAGE SET,
// iterates that set, and reports the size of the set it measured. A set that
// silently shrank is a visible failure here, not a quieter green.
//
// TWO: GEOMETRY IS NOT PAINT. "A photograph is above the fold" is satisfied by
// a rect, and a rect exists for an image that decodes nothing. A 200x150 box
// carrying a broken source has a top, a width and a height, and it is a hole in
// the page. So the paint contract below reads naturalWidth after an explicit
// decode and treats zero as unpainted, and its control rod drives it over a
// fixture that holds the box and paints nothing.
//
// THREE: THE EMPTY BINDING RENDERS AS AN EMPTY LINE, NOT AS THE FALLBACK. A
// core/post-meta binding over a REGISTERED key whose value is the empty string
// resolves to the empty string. It does NOT fall back to the literal text
// sitting in the block. The design bundle's card binds groves_project_spec and
// its single template binds groves_project_year, and this project holds NO data
// for either: no caption on any shipped frame states a dimension, and 34 of the
// 53 source posts share one bulk backfill date, so a post date records the
// upload rather than the job. Neither is ours to invent about a real customer's
// home. A contract phrased only as "the placeholder string never renders" is
// therefore satisfied, cleanly and greenly, by a site where every single card
// carries a blank paragraph where a fact should be. So the contract below is
// POSITIVE: the bound line renders NON-EMPTY, it equals the town recorded for
// that project exactly, it is not one of the placeholder literals, it is
// asserted per project with a denominator naming which card drifted, and a
// control rod proves the comparison goes RED on an empty string rather than
// passing over it.
//
// FOUR: NO GATE SELECTS BY THE VALUE IT GUARDS. The gap contract does not find
// its pairs by looking for images that sit below a heading, because that filter
// would make every measured gap non negative by construction and leave the
// contract able to fail only on an exact zero. Pairs are formed by DOCUMENT
// ORDER and by horizontal overlap, both of which are independent of the gap,
// so a heading painted on top of its photograph measures a negative gap and is
// caught. The paint contract does not select images by whether they painted.
// The contrast contract does not select text by its own ratio.
//
// FIVE: EVERY COUNT REPORTS ITS DENOMINATOR. An assertion over an empty set is
// vacuously true, and today several of these pages render nothing at all worth
// counting. Every judgement below refuses to return a pass when it examined
// nothing, and says how many things it examined in the message a reader sees.
//
// WHAT THIS ROD STILL CANNOT SETTLE. It measures geometry, paint, text and
// contrast. It does not measure taste. A gallery can satisfy every contract
// here and still be a bad gallery. These are floors under a design, not a
// substitute for the client looking at it.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome';

// The two viewports every LOOK contract is stated at. The wide one matters
// because the client reads this site on a wide monitor, and the defect this
// rung exists to close was measured on a wide monitor.
const NARROW = { width: 1440, height: 900 };
const WIDE = { width: 1920, height: 1080 };
const VIEWPORTS = [NARROW, WIDE];
const vpLabel = (v) => `${v.width}x${v.height}`;

// ---------------------------------------------------------------------------
// The world the previous rung left, verified by the conductor on the running
// stack. Held as constants ON PURPOSE rather than read back out of the site at
// measurement time: a check that reads its expectation from the same source the
// implementer edits accepts any rewrite at all.
//
// town: every town below is named in the client's OWN caption for that
// photograph. Not one is inferred from what an image looks like, and this file
// states no dimension, no square footage and no year for any job, because this
// project holds none of those facts.
// ---------------------------------------------------------------------------

const PUBLISHED_PROJECTS = [
  { slug: 'frame-trusses-northwood-golf-course', trade: 'framing', town: 'Northwood Golf Course' },
  { slug: 'adu-occidental', trade: 'remodelling', town: 'Occidental' },
  { slug: 'siding-t1-11-rincon-valley', trade: 'siding', town: 'Rincon Valley' },
  { slug: 'deck-enclosure-forestville', trade: 'rough-carpentry', town: 'Forestville' },
  { slug: 'pergola-occidental', trade: 'rough-carpentry', town: 'Occidental' },
  { slug: 'home-finished-mark-west', trade: 'framing', town: 'Mark West' },
];

// Withheld pending the client's approval of a crew member's likeness, in a
// PUBLIC repo. These two must be absent from every surface this rod measures.
const WITHHELD_SLUGS = ['frame-walls-mark-west', 'foundation-forestville'];

// The four trades that carry work, and the two that do not. foundations is
// empty because its only photograph is withheld; grading is empty because no
// grading photograph exists. Both are real client visible states and both must
// be designed rather than accidental.
const POPULATED_TRADES = [
  { slug: 'framing', name: 'Framing', projects: ['frame-trusses-northwood-golf-course', 'home-finished-mark-west'] },
  { slug: 'rough-carpentry', name: 'Rough Carpentry', projects: ['deck-enclosure-forestville', 'pergola-occidental'] },
  { slug: 'remodelling', name: 'Remodelling', projects: ['adu-occidental'] },
  { slug: 'siding', name: 'Siding', projects: ['siding-t1-11-rincon-valley'] },
];
const EMPTY_TRADES = [
  { slug: 'foundations', name: 'Foundations' },
  { slug: 'grading', name: 'Grading' },
];

const ARCHIVE_PATH = '/projects/';
const singlePath = (slug) => `/projects/${slug}/`;
const tradePath = (slug) => `/trade/${slug}/`;

// A project slug and a trade slug chosen so no real record can ever carry
// them. They are the must-not-exist controls every routing assertion below is
// made against: without them, "the trade archive answers 200" is satisfied by a
// server that answers 200 to everything, which proves nothing about routing.
const MUST_NOT_EXIST_PROJECT = 'zzz-this-project-cannot-exist-4471';
const MUST_NOT_EXIST_TRADE = 'zzz-this-trade-cannot-exist-4471';

// THE PAGE SET. Eleven pages: the archive, the six published jobs, the four
// populated trade archives. Every LOOK contract iterates exactly this list and
// fails if it is not eleven long, so a set that quietly shrank cannot pass.
const PAGE_SET = [
  { path: ARCHIVE_PATH, kind: 'archive', label: 'the project archive', expectCards: PUBLISHED_PROJECTS.map((p) => p.slug) },
  ...PUBLISHED_PROJECTS.map((p) => ({ path: singlePath(p.slug), kind: 'single', label: `the "${p.slug}" job page`, project: p })),
  ...POPULATED_TRADES.map((t) => ({ path: tradePath(t.slug), kind: 'trade', label: `the "${t.slug}" trade archive`, expectCards: t.projects })),
];
const PAGE_SET_SIZE = 11;

// The literals the design bundle ships inside the blocks this rung will bind.
// A rendered line equal to any of them is an unresolved binding as far as a
// reader is concerned, and a label reading exactly "Town" beside a value is
// indistinguishable from one, so the spec row labels its value differently or
// does not label it at all.
const PLACEHOLDER_LITERALS = ['Town, dimension, stage', 'Town', 'Year'];

// The generic index fallback copy. A trade archive that renders this sentence
// has fallen through to templates/index.html rather than being designed.
const INDEX_FALLBACK_MARK = 'Nothing on the record matches this';

// Contract numbers, in one place, so nothing below can quietly soften one.
const MIN_GAP_PX = 0;             // a heading and the plate under it must not touch
const EDGE_TOLERANCE_PX = 4;      // the primary heading and the primary plate agree within this
const EDGE_CLUSTER_PX = 2;        // two heading left edges closer than this are the same edge
const AA_NORMAL = 4.5;            // WCAG AA, normal text
const AA_LARGE = 3;               // WCAG AA, large text
const LARGE_PX = 24;              // at or above this, text is large
const LARGE_BOLD_PX = 18.66;      // at or above this AND bold, text is large

// ===========================================================================
// The instrument: headless Chrome over the Chrome DevTools Protocol.
//
// THE VIEWPORT IS SET WITH Emulation.setDeviceMetricsOverride AND NEVER
// THROUGH THE OS WINDOW. Measured on this box: a tiled window manager silently
// no-opped a window level resize and then returned confident numbers from a
// viewport nobody asked for. Every reading below therefore carries the page's
// own window.innerWidth and window.innerHeight and is refused if they are not
// the ones requested.
// ===========================================================================

async function launchChrome() {
  const profile = await mkdtemp(join(tmpdir(), 'groves-gallery-'));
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

  const wsUrl = await new Promise((res, rej) => {
    let buf = '';
    const timer = setTimeout(() => rej(new Error('chrome did not announce a debug endpoint within 20000ms')), 20000);
    proc.stderr.on('data', (d) => {
      buf += d;
      const m = buf.match(/ws:\/\/[^\s]+/);
      if (m) { clearTimeout(timer); res(m[0]); }
    });
    proc.on('error', (err) => { clearTimeout(timer); rej(err); });
    proc.on('exit', (c) => { clearTimeout(timer); rej(new Error(`chrome exited ${c} before announcing a debug endpoint`)); });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error(`could not open a websocket to ${wsUrl}`)); });

  let id = 0;
  const pending = new Map();
  const waiters = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id != null && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) rej(new Error(msg.error.message)); else res(msg.result);
    } else if (msg.method) {
      for (let i = waiters.length - 1; i >= 0; i -= 1) {
        if (waiters[i].method === msg.method) { waiters[i].res(msg.params); waiters.splice(i, 1); }
      }
    }
  };

  const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
    const mid = ++id;
    pending.set(mid, { res, rej });
    ws.send(JSON.stringify({ id: mid, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const once = (method, ms = 45000) => new Promise((res, rej) => {
    const w = { method, res };
    waiters.push(w);
    setTimeout(() => {
      const i = waiters.indexOf(w);
      if (i >= 0) { waiters.splice(i, 1); rej(new Error(`timeout waiting for ${method}`)); }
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
    assert.fail(`could not launch headless Chrome at ${CHROME}: ${failure.message}. This rod does not skip: a gallery that was never rendered is a failed measurement, not an excused one. Install Chrome or point CHROME_BIN at a binary, then run this file again.`);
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

function assertViewportMatches(seen, want, where) {
  const got = `${seen.innerWidth}x${seen.innerHeight}`;
  const asked = `${want.width}x${want.height}`;
  if (seen.innerWidth !== want.width || seen.innerHeight !== want.height) {
    throw new Error(`viewport self-check FAILED at ${where}: asked the browser for ${asked} and the page reports ${got}. An instrument that cannot fail loudly hands back a false world, so no reading is returned from this navigation.`);
  }
  if (seen.scrollY !== 0) {
    throw new Error(`viewport self-check FAILED at ${where}: the viewport is ${got} as asked, but the document is scrolled to y=${seen.scrollY}, so every coordinate in this reading would be measured from the wrong origin.`);
  }
  return `${where} measured at ${got} as requested, document at the top`;
}

// Lazy images are walked into view, decoded, and the document is returned to
// the top before anything is measured. The load event fires before raster: a
// screenshot or a paint assertion taken on load is a claim about a page that
// has not been drawn. Anything that will not decode is reported by name.
const SETTLE_IMAGES = async () => {
  const incompleteBefore = [...document.images].filter((i) => !i.complete).length;
  const height = document.documentElement.scrollHeight;
  const step = Math.max(200, window.innerHeight - 100);
  for (let y = 0; y < height; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => r()));
  }
  window.scrollTo(0, height);
  await new Promise((r) => setTimeout(r, 250));
  const images = [...document.images];
  const undecoded = [];
  await Promise.all(images.map(async (img) => {
    try {
      await img.decode();
    } catch (err) {
      undecoded.push(`${String(img.currentSrc || img.src || '(no source at all)').slice(-64)} (${err.name})`);
    }
  }));
  await document.fonts.ready;
  window.scrollTo(0, 0);
  await new Promise((r) => requestAnimationFrame(() => r()));
  return {
    total: images.length,
    incompleteBefore,
    stillIncomplete: images.filter((i) => !i.complete).length,
    undecoded,
    scrollY: window.scrollY,
  };
};

const REPORT_VIEWPORT = () => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  scrollY: window.scrollY,
  documentHeight: document.documentElement.scrollHeight,
});

// ===========================================================================
// HTTP. Raw, one hop, no redirect following, because one of the contracts
// below is precisely that there is no redirect: a missing rewrite rule on this
// site 301s silently to a page of the same name rather than 404ing, and to a
// human that reads exactly like a working link.
// ===========================================================================

const REQUEST_TIMEOUT_MS = 20000;

function requestOnce(target) {
  return new Promise((res, rej) => {
    const url = new URL(target, BASE_URL);
    const req = http.get({
      hostname: url.hostname,
      port: url.port || 80,
      path: `${url.pathname}${url.search}`,
      headers: { 'user-agent': 'groves-live-gallery-rod' },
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

async function fetchOrFail(target) {
  let res = null;
  let failure = null;
  try {
    res = await requestOnce(target);
  } catch (err) {
    failure = err;
  }
  if (failure !== null) {
    assert.fail(`the stack at ${BASE_URL} did not answer ${target}: ${failure.message}. This rod does not skip: an unmeasured gallery is a failed measurement, not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
  }
  return { ...res, path: target };
}

const describeResponse = (res) => `${res.status}${res.location === null ? '' : ` with Location ${res.location}`}, ${res.bytes} byte(s)`;

// ===========================================================================
// The single reading taken from a rendered page. It computes nothing and
// decides nothing: every threshold lives in a pure function on the node side,
// so each control rod can drive the same judgement over a fixture page in the
// same real browser.
// ===========================================================================

const GALLERY_SNAPSHOT = (config) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) !== 0;
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && norm(n.nodeValue) !== '');
  const tagOf = (el) => String(el.tagName || '').toLowerCase();
  const classOf = (el) => String(el.className || '').slice(0, 48);

  const main = document.querySelector('main');
  const root = main || document.body;

  // --- colours and contrast, over the pairs the page RENDERS ---------------
  //
  // The previous WCAG rod on this project graded the palette's DECLARED pairs
  // and missed a heading rendering cream on cream at 1:1, invisible on the
  // page. This one asks each rendered element what colour it is painted in and
  // walks its ancestors for the colour it is painted ON. Where that cannot be
  // resolved (a background image, a partly transparent fill) the element is
  // reported as unresolved by name rather than dropped, so an exemption is
  // never silent.
  const parseColor = (c) => {
    const m = String(c).match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const parts = m[1].split(/[\s,/]+/).filter((s) => s !== '').map(Number);
    if (parts.length < 3 || parts.slice(0, 3).some((n) => !Number.isFinite(n))) return null;
    const a = parts.length > 3 && Number.isFinite(parts[3]) ? parts[3] : 1;
    return { r: parts[0], g: parts[1], b: parts[2], a };
  };
  const relLum = (c) => {
    const f = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  };
  const contrastOf = (fg, bg) => {
    const a = relLum(fg);
    const b = relLum(bg);
    const hi = Math.max(a, b);
    const lo = Math.min(a, b);
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
  };
  // The canvas under everything. A browser paints an unstyled document white,
  // so an element with no opaque ancestor background is judged against white
  // and the reading says so.
  const CANVAS = { r: 255, g: 255, b: 255, a: 1 };
  const backdropOf = (el) => {
    for (let n = el; n !== null && n !== document.documentElement.parentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') {
        return { color: null, why: `painted over a background image on <${tagOf(n)}>`, source: tagOf(n) };
      }
      const c = parseColor(cs.backgroundColor);
      if (c === null) return { color: null, why: `an unreadable background colour "${cs.backgroundColor}" on <${tagOf(n)}>`, source: tagOf(n) };
      if (c.a === 1) return { color: c, why: '', source: tagOf(n) };
      if (c.a > 0) return { color: null, why: `a partly transparent background (alpha ${c.a}) on <${tagOf(n)}>`, source: tagOf(n) };
    }
    return { color: CANVAS, why: '', source: 'the white canvas' };
  };

  const textElements = [...document.querySelectorAll('body *')]
    .filter((el) => !['script', 'style', 'noscript', 'template'].includes(tagOf(el)))
    .filter((el) => ownText(el) && visible(el));
  const contrast = textElements.map((el, index) => {
    const cs = getComputedStyle(el);
    const fg = parseColor(cs.color);
    const back = backdropOf(el);
    const px = round1(parseFloat(cs.fontSize));
    const weight = Number(cs.fontWeight) || 400;
    const sample = norm(el.textContent).slice(0, 44);
    if (fg === null || fg.a !== 1 || back.color === null) {
      const why = fg === null ? `an unreadable text colour "${cs.color}"` : (fg.a !== 1 ? `a partly transparent text colour (alpha ${fg.a})` : back.why);
      return { index, tag: tagOf(el), sample, px, weight, resolved: false, why, ratio: null, fg: cs.color, bg: 'not resolved' };
    }
    return {
      index,
      tag: tagOf(el),
      sample,
      px,
      weight,
      resolved: true,
      why: '',
      ratio: contrastOf(fg, back.color),
      fg: `rgb(${fg.r}, ${fg.g}, ${fg.b})`,
      bg: `rgb(${back.color.r}, ${back.color.g}, ${back.color.b}) from ${back.source}`,
    };
  });

  // --- images, and whether they PAINTED -----------------------------------
  const imgEls = [...root.querySelectorAll('img')];
  const images = imgEls.map((img, index) => {
    const r = img.getBoundingClientRect();
    return {
      index,
      src: String(img.currentSrc || img.getAttribute('src') || '(no source at all)').slice(-72),
      naturalWidth: Number(img.naturalWidth) || 0,
      naturalHeight: Number(img.naturalHeight) || 0,
      complete: Boolean(img.complete),
      width: round1(r.width),
      height: round1(r.height),
      top: round1(r.top),
      left: round1(r.left),
      alt: String(img.getAttribute('alt') === null ? '(no alt attribute)' : img.getAttribute('alt')).slice(0, 60),
    };
  });

  // --- headings, their left edge, and the band exception -------------------
  const bgOf = (el) => getComputedStyle(el).backgroundColor;
  const isTransparent = (c) => { const s = String(c).replace(/\s+/g, ''); return s === 'transparent' || s === 'rgba(0,0,0,0)'; };
  let pageBackground = 'rgba(0, 0, 0, 0)';
  for (const r of [document.body, document.documentElement]) {
    if (r === null) continue;
    const c = bgOf(r);
    if (!isTransparent(c)) { pageBackground = c; break; }
  }
  // WHAT COUNTS AS A SECTION HEADING, argued rather than assumed: h1 and h2.
  // Those are the elements that START a section, so their left edge is the
  // page's spine and a reader reads them as a column. h3 and below sit INSIDE a
  // component, in a card or a figure, where the left edge belongs to that
  // component and not to the page. A card title is therefore an h3, or it sits
  // inside a card painting its own background colour and is exempted as a band.
  // Selection is by tag name and by nothing else: this rod never picks its
  // subjects by the edge it is about to judge them on.
  const sectionEls = main === null ? [] : [...main.querySelectorAll('h1, h2')].filter((h) => visible(h) && norm(h.textContent) !== '');
  const headings = sectionEls.map((h, index) => {
    const r = h.getBoundingClientRect();
    const cs = getComputedStyle(h);
    const boxLeft = round1(r.left + parseFloat(cs.borderLeftWidth || '0') + parseFloat(cs.paddingLeft || '0'));
    let band = null;
    for (let el = h.parentElement; el !== null && el !== document.documentElement; el = el.parentElement) {
      const c = bgOf(el);
      if (!isTransparent(c) && c !== pageBackground) { band = { tag: tagOf(el), className: classOf(el), color: String(c) }; break; }
    }
    return { index, level: tagOf(h), text: norm(h.textContent).slice(0, 44), boxLeft, top: round1(r.top), bottom: round1(r.bottom), band };
  });

  // --- heading to plate pairs, formed WITHOUT looking at the gap -----------
  //
  // A pair is (the nearest heading PRECEDING this image in document order whose
  // horizontal range overlaps the image's) and the image. Document order and
  // horizontal overlap are both independent of the vertical gap, so a heading
  // painted on top of its photograph yields a NEGATIVE gap here and is caught.
  // Filtering images by "sits below a heading" would have made every gap non
  // negative by construction, which is a gate selecting by the value it guards.
  // The horizontal overlap condition is what keeps a card in column one from
  // being paired with a card in column two of the same grid row.
  const headingAll = main === null ? [] : [...main.querySelectorAll('h1, h2, h3, h4')].filter((h) => visible(h) && norm(h.textContent) !== '');
  const pairs = [];
  const unpairedImages = [];
  for (const img of imgEls) {
    if (!visible(img)) continue;
    const ir = img.getBoundingClientRect();
    let best = null;
    for (const h of headingAll) {
      const rel = h.compareDocumentPosition(img);
      const follows = (rel & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;
      const contained = (rel & Node.DOCUMENT_POSITION_CONTAINED_BY) !== 0;
      if (!follows || contained) continue;
      const hr = h.getBoundingClientRect();
      const overlap = Math.min(hr.right, ir.right) - Math.max(hr.left, ir.left);
      if (overlap > 0) best = { heading: norm(h.textContent).slice(0, 44), level: tagOf(h), bottom: hr.bottom, overlap };
    }
    const src = String(img.currentSrc || img.getAttribute('src') || '(no source at all)').slice(-52);
    if (best === null) { unpairedImages.push(src); continue; }
    pairs.push({ heading: best.heading, level: best.level, src, gap: round1(ir.top - best.bottom), overlap: round1(best.overlap) });
  }

  // --- project cards ------------------------------------------------------
  //
  // A CARD is defined structurally, never by a class name this rod invented: it
  // is the smallest ancestor of a link to a published job that contains BOTH an
  // image AND a heading carrying text. That is what a reader recognises as a
  // card, and it is what an archive listing bare titles is NOT.
  // The site's own origin is passed in rather than read off window.location,
  // because a control rod is navigated to a data: url whose origin is not the
  // site's, and a card detector that only recognises same document links would
  // silently find no card in any fixture and report every control rod green.
  const siteOrigin = String(config.origin || '');
  const slugFrom = (href) => {
    let u = null;
    try { u = new URL(href, document.baseURI); } catch { return null; }
    if (u.origin !== siteOrigin && u.origin !== window.location.origin) return null;
    const m = u.pathname.match(/^\/projects\/([^/]+)\/?$/);
    return m === null ? null : m[1];
  };
  const anchors = main === null ? [] : [...main.querySelectorAll('a[href]')];
  const linkedSlugs = [];
  for (const a of anchors) {
    const s = slugFrom(a.getAttribute('href') || '');
    if (s !== null) linkedSlugs.push({ slug: s, text: norm(a.textContent).slice(0, 44) });
  }
  const containerOf = (a) => {
    for (let el = a.parentElement; el !== null && el !== document.body; el = el.parentElement) {
      // The whole main region is never a card. A listing whose job links sit
      // loose under <main> beside some other photograph would otherwise report
      // one enormous card and satisfy a count it should fail.
      if (el === main) return null;
      const hasImg = el.querySelector('img') !== null;
      const hasHeading = [...el.querySelectorAll('h1, h2, h3, h4, h5, h6')].some((h) => norm(h.textContent) !== '');
      if (hasImg && hasHeading) return el;
    }
    return null;
  };
  const readBox = (el, slug) => {
    const paragraphs = [...el.querySelectorAll('p')]
      .filter((p) => getComputedStyle(p).display !== 'none')
      .map((p) => ({ text: norm(p.textContent), tag: 'p' }));
    const lines = [...el.querySelectorAll('*')]
      .filter((n) => !['script', 'style', 'noscript', 'template'].includes(tagOf(n)))
      .filter((n) => ownText(n))
      .map((n) => ({ tag: tagOf(n), text: norm(n.textContent) }));
    const inner = [...el.querySelectorAll('a[href]')]
      .map((a) => slugFrom(a.getAttribute('href') || ''))
      .filter((s) => s !== null);
    const imgs = [...el.querySelectorAll('img')].map((img) => ({
      src: String(img.currentSrc || img.getAttribute('src') || '(no source at all)').slice(-72),
      naturalWidth: Number(img.naturalWidth) || 0,
      width: round1(img.getBoundingClientRect().width),
      height: round1(img.getBoundingClientRect().height),
    }));
    const headingText = (() => {
      const h = [...el.querySelectorAll('h1, h2, h3, h4, h5, h6')].find((x) => norm(x.textContent) !== '');
      return h ? norm(h.textContent).slice(0, 60) : '(no heading with text)';
    })();
    return {
      slug,
      tag: tagOf(el),
      className: classOf(el),
      headingText,
      paragraphTotal: paragraphs.length,
      emptyParagraphs: paragraphs.filter((p) => p.text === '').length,
      lines: lines.map((l) => l.text).filter((t) => t !== ''),
      linkedSlugs: [...new Set(inner)],
      images: imgs,
    };
  };

  const cards = [];
  const seenCards = [];
  const linksWithNoCard = [];
  for (const a of anchors) {
    const slug = slugFrom(a.getAttribute('href') || '');
    if (slug === null) continue;
    const el = containerOf(a);
    if (el === null) { linksWithNoCard.push({ slug, text: norm(a.textContent).slice(0, 44) }); continue; }
    if (seenCards.includes(el)) continue;
    seenCards.push(el);
    cards.push(readBox(el, slug));
  }

  // On a single job page there is no card: the whole main region IS the job's
  // surface, so the same reader is pointed at main and the same rules apply.
  const mainBox = main === null ? null : readBox(main, config.kind === 'single' ? config.slug : null);

  return {
    viewport: { innerWidth: window.innerWidth, innerHeight: window.innerHeight, scrollY: window.scrollY, documentHeight: document.documentElement.scrollHeight },
    mainPresent: main !== null,
    documentTitle: String(document.title || '').slice(0, 120),
    mainText: main === null ? '' : norm(main.innerText || main.textContent || '').slice(0, 4000),
    bodyText: norm(document.body ? (document.body.innerText || '') : '').slice(0, 6000),
    images,
    headings,
    pairs,
    unpairedImages,
    cards,
    mainBox,
    linkedSlugs,
    linksWithNoCard,
    paginationElements: document.querySelectorAll('.wp-block-query-pagination, nav.pagination, .nav-links').length,
    contrast,
  };
};

// ===========================================================================
// One door to every reading. Navigate, settle the images, snapshot, and refuse
// to return anything measured at a viewport nobody asked for. The returned
// viewport carries BOTH what was asked for and what the page reported, under
// names that cannot be confused, because a threshold derived from a value that
// did not survive the trip out of the page is a comparison against NaN, and a
// comparison against NaN is false in both directions: it cannot go red on a
// broken page and it cannot go green on a fixed one.
// ===========================================================================

async function snapshotAt(url, viewport, label, config = {}) {
  const browser = await browserOrFail();
  await browser.viewport(viewport.width, viewport.height);
  await browser.goto(url);
  const settle = await browser.evaluate(SETTLE_IMAGES);
  const snapshot = await browser.evaluate(GALLERY_SNAPSHOT, {
    kind: config.kind || 'page',
    slug: config.slug || null,
    origin: new URL(BASE_URL).origin,
  });
  const where = `${label} at ${vpLabel(viewport)}`;
  assertViewportMatches(snapshot.viewport, viewport, where);
  const reported = await browser.evaluate(REPORT_VIEWPORT);
  assertViewportMatches(reported, viewport, `${where}, re-read after the snapshot`);
  return {
    ...snapshot,
    settle,
    label,
    kind: config.kind || 'page',
    project: config.project || null,
    expectCards: config.expectCards || null,
    requested: { ...viewport },
    viewport: {
      width: viewport.width,
      height: viewport.height,
      innerWidth: reported.innerWidth,
      innerHeight: reported.innerHeight,
      scrollY: reported.scrollY,
      documentHeight: reported.documentHeight,
    },
  };
}

// A fixture page navigated to in the SAME real browser, so every control rod
// exercises real layout, real decoding and real computed styles rather than
// string matching.
const fixture = (html) => `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;

// The whole page set, at both viewports, read ONCE and shared by every LOOK
// contract below. Twenty two navigations is the price of stating a contract
// over a set instead of over one url, and it is the price this rung exists to
// pay.
let PAGE_SET_READINGS = null;

async function readPageSet() {
  if (PAGE_SET_READINGS !== null) return PAGE_SET_READINGS;
  const readings = [];
  for (const entry of PAGE_SET) {
    for (const viewport of VIEWPORTS) {
      readings.push(await snapshotAt(`${BASE_URL}${entry.path}`, viewport, `${entry.label} (${entry.path})`, {
        kind: entry.kind,
        slug: entry.project ? entry.project.slug : null,
        project: entry.project || null,
        expectCards: entry.expectCards || null,
      }));
    }
  }
  PAGE_SET_READINGS = readings;
  return readings;
}

// Every LOOK judgement takes the set through this door, so a set that quietly
// shrank is a failure and never a quieter green.
function assertSetShape(readings) {
  const paths = [...new Set(PAGE_SET.map((p) => p.path))];
  assert.equal(paths.length, PAGE_SET_SIZE, `CONTRACT: the page set this rung's look is stated over is exactly ${PAGE_SET_SIZE} distinct pages, the archive plus the six published jobs plus the four populated trade archives. WORLD: the set declares ${paths.length} distinct path(s): ${paths.join(', ')}. FAILURE: a look contract measured over a set that shrank prints the same green as one measured over the whole site.`);
  assert.equal(readings.length, PAGE_SET_SIZE * VIEWPORTS.length, `CONTRACT: every one of the ${PAGE_SET_SIZE} pages is read at both ${vpLabel(NARROW)} and ${vpLabel(WIDE)}, so ${PAGE_SET_SIZE * VIEWPORTS.length} readings exist. WORLD: ${readings.length} reading(s) were taken. FAILURE: a page or a viewport that was never read cannot fail, and an untaken measurement is not a passed one.`);
}

function viewportOf(reading) {
  const label = reading && reading.label ? reading.label : '(an unlabelled reading)';
  const vp = reading ? reading.viewport : null;
  const needed = ['innerWidth', 'innerHeight', 'documentHeight'];
  const unusable = needed.filter((k) => !vp || typeof vp[k] !== 'number' || !Number.isFinite(vp[k]) || vp[k] <= 0);
  if (unusable.length > 0) {
    const seen = needed.map((k) => `${k}=${vp ? String(vp[k]) : 'no viewport object at all'}`).join(', ');
    throw new Error(`instrument FAILED on ${label}: the reading carries no usable viewport, ${unusable.length} of ${needed.length} quantities are not a positive finite number (${seen}). Every threshold in this file is derived from the measured viewport, so this reading can only produce comparisons that are false whether the page is defective or fixed. No verdict is returned from it.`);
  }
  return vp;
}

// A diagnostic carrying the text "undefined" or "NaN" is a receipt proving the
// quantity the predicate beside it compared against was not a number, so the
// verdict next to it means nothing in either direction. It is refused rather
// than printed.
const POISONED_MESSAGE = /undefined|NaN/;

function sealed(name, judge) {
  return (...args) => {
    const verdict = judge(...args);
    if (verdict === null || typeof verdict !== 'object' || typeof verdict.ok !== 'boolean' || typeof verdict.message !== 'string') {
      throw new Error(`${name} returned something that is not a verdict, so there is no ok and no diagnostic to report: ${JSON.stringify(verdict)}`);
    }
    const hit = POISONED_MESSAGE.exec(verdict.message);
    if (hit !== null) {
      throw new Error(`diagnostic hygiene FAILED in ${name}: its message carries the text "${hit[0]}", which means a quantity this judgement compared against was not a number. The verdict it reported (ok=${verdict.ok}) is therefore worthless in both directions and is refused rather than printed. The message was: ${verdict.message}`);
    }
    return verdict;
  };
}

const at = (reading) => `${reading.label} at ${vpLabel(viewportOf(reading))}`;

// The scope a judgement actually examined, computed from the readings it was
// handed rather than from the set it was supposed to be handed. A judgement
// that prints the size of the intended set while measuring a smaller one is how
// a shrunken set stays invisible.
const scopeOf = (readings) => `${readings.length} reading(s) over ${new Set(readings.map((r) => r.label)).size} distinct page(s) at ${[...new Set(readings.map((r) => vpLabel(viewportOf(r))))].join(' and ')}`;

// ===========================================================================
// Pure judgements. Every one reports its own denominator, every one fails
// loudly when it examined nothing, and not one of them selects the things it
// examines by the value it is guarding.
// ===========================================================================

const PUBLISHED_SLUGS = PUBLISHED_PROJECTS.map((p) => p.slug);
const TOWN_BY_SLUG = new Map(PUBLISHED_PROJECTS.map((p) => [p.slug, p.town]));

// --- the card set on one listing page --------------------------------------

function judgeCardSetRaw(reading, expected, where) {
  const cards = Array.isArray(reading.cards) ? reading.cards : [];
  const links = Array.isArray(reading.linkedSlugs) ? reading.linkedSlugs : [];
  const bare = Array.isArray(reading.linksWithNoCard) ? reading.linksWithNoCard : [];
  const slugs = cards.map((c) => c.slug);
  const missing = expected.filter((s) => !slugs.includes(s));
  const extra = slugs.filter((s) => !expected.includes(s));
  const duplicated = expected.filter((s) => slugs.filter((x) => x === s).length > 1);
  const leaked = [...new Set(links.map((l) => l.slug))].filter((s) => WITHHELD_SLUGS.includes(s));
  const unknown = [...new Set(links.map((l) => l.slug))].filter((s) => !PUBLISHED_SLUGS.includes(s) && !WITHHELD_SLUGS.includes(s));
  const imageless = cards.filter((c) => c.images.length === 0).map((c) => c.slug);
  const mixed = cards.filter((c) => c.linkedSlugs.length > 1).map((c) => `${c.slug} (also links ${c.linkedSlugs.filter((s) => s !== c.slug).join(', ')})`);

  const denominator = `examined ${where}: ${links.length} link(s) to a job url, ${cards.length} card container(s) resolved from them, ${bare.length} job link(s) that resolve to no card at all, against ${expected.length} expected job(s)`;

  const failures = [];
  if (cards.length !== expected.length) failures.push(`${cards.length} card(s) render where ${expected.length} are expected`);
  if (missing.length > 0) failures.push(`${missing.length} expected job(s) render no card: ${missing.join(', ')}`);
  if (extra.length > 0) failures.push(`${extra.length} card(s) render for job(s) this page must not list: ${extra.join(', ')}`);
  if (duplicated.length > 0) failures.push(`${duplicated.length} job(s) render more than one card: ${duplicated.join(', ')}`);
  if (leaked.length > 0) failures.push(`${leaked.length} withheld job(s) are linked from this page: ${leaked.join(', ')}`);
  if (unknown.length > 0) failures.push(`${unknown.length} job url(s) point at a slug this rod does not know: ${unknown.join(', ')}`);
  if (bare.length > 0) failures.push(`${bare.length} job link(s) sit inside no element carrying both a photograph and a heading, so they render as a bare list rather than as cards: ${bare.map((b) => `"${b.slug}"`).join(', ')}`);
  if (imageless.length > 0) failures.push(`${imageless.length} card(s) carry no photograph: ${imageless.join(', ')}`);
  if (mixed.length > 0) failures.push(`${mixed.length} card container(s) link more than one job, so the card boundary is not a card: ${mixed.join(', ')}`);

  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: this listing renders exactly one card per expected job (${expected.join(', ')}), each carrying a photograph and a heading, and links no other job. WORLD: ${denominator}. FAILURE: ${failures.join('; ')}.` };
  }
  return { ok: true, message: `${denominator}: all ${expected.length} expected job(s) render exactly one card each, every card carries a photograph, and no other job is linked` };
}
const judgeCardSet = sealed('judgeCardSet', judgeCardSetRaw);

// --- L1: paint, not geometry ------------------------------------------------

function judgePaintRaw(readings) {
  if (readings.length === 0) return { ok: false, message: 'a paint check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  let pagesWithNoImage = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const images = Array.isArray(reading.images) ? reading.images : [];
    if (images.length === 0) {
      pagesWithNoImage += 1;
      failures.push(`${at(reading)} renders 0 image(s) under <main>, so there is no photograph on it to paint`);
      continue;
    }
    for (const img of images) {
      examined += 1;
      const laidOut = img.width > 0 && img.height > 0;
      const painted = img.naturalWidth > 0 && img.naturalHeight > 0;
      if (!painted) failures.push(`${at(reading)}: ${img.src} occupies a ${img.width}x${img.height} box and decoded 0 pixel(s) of image data (natural size ${img.naturalWidth}x${img.naturalHeight}, complete=${img.complete}), so the box is a hole rather than a photograph`);
      else if (!laidOut) failures.push(`${at(reading)}: ${img.src} decoded ${img.naturalWidth}x${img.naturalHeight} pixel(s) and renders in a ${img.width}x${img.height} box, so nothing of it reaches the reader`);
    }
    const undecoded = reading.settle && Array.isArray(reading.settle.undecoded) ? reading.settle.undecoded : [];
    for (const u of undecoded) failures.push(`${at(reading)}: the browser refused to decode ${u}`);
  }
  const denominator = `examined ${examined} image(s) under <main> across ${scopeOf(readings)}, ${pagesWithNoImage} of those reading(s) rendering no image at all`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every image on every page of the gallery set is PAINTED, not merely laid out: it decodes a non zero natural size and renders in a non zero box. Geometry is not paint, and a rect exists for an image that draws nothing. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.slice(0, 12).join('; ')}${failures.length > 12 ? `; and ${failures.length - 12} more` : ''}.` };
  }
  return { ok: true, message: `${denominator}: every one decoded a non zero natural size and renders in a non zero box` };
}
const judgePaint = sealed('judgePaint', judgePaintRaw);

// --- L2: the gap between a heading and the plate beneath it -----------------

function judgeGapRaw(readings) {
  if (readings.length === 0) return { ok: false, message: 'a gap check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let pairs = 0;
  let pagesWithNoPair = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const list = Array.isArray(reading.pairs) ? reading.pairs : [];
    if (list.length === 0) {
      pagesWithNoPair += 1;
      const stray = Array.isArray(reading.unpairedImages) ? reading.unpairedImages.length : 0;
      failures.push(`${at(reading)} yields 0 heading and photograph pair(s) (${stray} image(s) sit under no preceding heading sharing their horizontal band), so no gap on it was measured and an untaken measurement is not a passed one`);
      continue;
    }
    for (const p of list) {
      pairs += 1;
      if (!(p.gap > MIN_GAP_PX)) {
        failures.push(`${at(reading)}: the ${p.level} "${p.heading}" and the photograph ${p.src} beneath it are separated by ${p.gap}px, overlapping horizontally by ${p.overlap}px, so the heading sits flush on the plate`);
      }
    }
  }
  const denominator = `examined ${pairs} heading and photograph pair(s) across ${scopeOf(readings)}, ${pagesWithNoPair} of those reading(s) yielding no pair at all`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: on every page of the gallery set, the gap between a heading and the plate beneath it is greater than ${MIN_GAP_PX}px. Pairs are formed by document order and horizontal overlap, never by which image happens to sit below a heading, so a heading painted on its photograph measures a negative gap here. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.slice(0, 12).join('; ')}${failures.length > 12 ? `; and ${failures.length - 12} more` : ''}.` };
  }
  return { ok: true, message: `${denominator}: every pair is separated by more than ${MIN_GAP_PX}px` };
}
const judgeGap = sealed('judgeGap', judgeGapRaw);

// --- L3: one left edge, and the heading agrees with the plate ---------------

function clusterEdges(values, tolerance) {
  const sorted = [...values].sort((a, b) => a - b);
  const edges = [];
  for (const v of sorted) if (edges.length === 0 || v - edges[edges.length - 1] > tolerance) edges.push(v);
  return edges;
}

function judgeEdgesRaw(readings) {
  if (readings.length === 0) return { ok: false, message: 'an edge check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let spineJudged = 0;
  let spineHeadings = 0;
  let banded = 0;
  let primaryJudged = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const headings = Array.isArray(reading.headings) ? reading.headings : [];
    const free = headings.filter((h) => h.band === null);
    banded += headings.length - free.length;
    if (free.length >= 2) {
      spineJudged += 1;
      spineHeadings += free.length;
      const edges = clusterEdges(free.map((h) => h.boxLeft), EDGE_CLUSTER_PX);
      if (edges.length > 1) {
        const home = edges[0];
        const strays = free.filter((h) => Math.abs(h.boxLeft - home) > EDGE_CLUSTER_PX).map((h) => `"${h.text}" ${h.level} left edge ${h.boxLeft}px`);
        failures.push(`${at(reading)}: ${free.length} section heading(s) outside a band stand on ${edges.length} distinct left edge(s) (${edges.join('px, ')}px), with ${strays.join(', ')} away from the ${home}px spine`);
      }
    }

    const h1 = headings.find((h) => h.level === 'h1');
    const plate = (Array.isArray(reading.images) ? reading.images : []).find((i) => i.width > 0 && i.height > 0);
    if (h1 === undefined) {
      failures.push(`${at(reading)} renders no h1 under <main>, so the page has no primary heading to hold an edge with`);
    } else if (plate === undefined) {
      failures.push(`${at(reading)} renders no photograph with a box under <main>, so the primary heading has no plate to agree with`);
    } else {
      primaryJudged += 1;
      const drift = Math.round(Math.abs(h1.boxLeft - plate.left) * 10) / 10;
      if (drift > EDGE_TOLERANCE_PX) {
        failures.push(`${at(reading)}: the h1 "${h1.text}" sits at x=${h1.boxLeft} and the primary photograph ${plate.src} sits at x=${plate.left}, ${drift}px apart, which is two left edges on one page`);
      }
    }
  }
  const denominator = `examined ${scopeOf(readings)}: the spine limb concluded on ${spineJudged} of them over ${spineHeadings} heading(s) outside a band, exempting ${banded} heading(s) that sit inside a block painting its own background colour, and the primary pair limb concluded on ${primaryJudged} of them`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: on every page of the gallery set the section headings stand on one left edge, and the primary heading and the primary photograph agree on that edge within ${EDGE_TOLERANCE_PX}px. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.slice(0, 12).join('; ')}${failures.length > 12 ? `; and ${failures.length - 12} more` : ''}.` };
  }
  if (primaryJudged !== readings.length) {
    return { ok: false, message: `CONTRACT: the primary pair limb concludes on every page of the gallery set. WORLD: ${denominator}. FAILURE: it concluded on ${primaryJudged} of ${readings.length} reading(s), and a page it could not conclude on is a page this contract did not cover.` };
  }
  return { ok: true, message: `${denominator}: every page holds one spine and every primary heading agrees with its photograph within ${EDGE_TOLERANCE_PX}px` };
}
const judgeEdges = sealed('judgeEdges', judgeEdgesRaw);

// --- L4: the bound line, positively ----------------------------------------
//
// THE WHOLE POINT OF THIS JUDGEMENT. A core/post-meta binding over a registered
// key whose value is the empty string renders the EMPTY STRING, not the literal
// sitting in the block. So "the placeholder never renders" is green over a site
// where every card carries a blank line. Every subject below is therefore
// checked POSITIVELY: a line equal to the town this job is recorded in must be
// there, no paragraph in the card may render as whitespace only, and no line
// may equal one of the placeholder literals.

function subjectsOf(reading) {
  const subjects = [];
  if (reading.kind === 'single') {
    const project = reading.project;
    if (project) subjects.push({ slug: project.slug, town: project.town, box: reading.mainBox, area: 'the job page main region' });
    return subjects;
  }
  const expected = Array.isArray(reading.expectCards) ? reading.expectCards : [];
  const cards = Array.isArray(reading.cards) ? reading.cards : [];
  for (const slug of expected) {
    subjects.push({ slug, town: TOWN_BY_SLUG.get(slug) || '', box: cards.find((c) => c.slug === slug) || null, area: 'the card' });
  }
  return subjects;
}

function judgeBoundLineRaw(readings) {
  if (readings.length === 0) return { ok: false, message: 'a bound line check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  let expectedSubjects = 0;
  let paragraphsSeen = 0;
  for (const reading of readings) {
    const subjects = subjectsOf(reading);
    expectedSubjects += subjects.length;
    if (subjects.length === 0) {
      failures.push(`${at(reading)} offers 0 subject(s) to check a bound line on, so this page contributed no measurement`);
      continue;
    }
    for (const s of subjects) {
      if (s.box === null || s.box === undefined) {
        failures.push(`${at(reading)}: ${s.area} for "${s.slug}" does not render at all, so its bound line could not be read`);
        continue;
      }
      examined += 1;
      paragraphsSeen += s.box.paragraphTotal;
      const lines = Array.isArray(s.box.lines) ? s.box.lines : [];
      const town = s.town;
      if (town === '') {
        failures.push(`${at(reading)}: no town is recorded for "${s.slug}" in this rod, so its bound line has nothing to be compared against`);
        continue;
      }
      if (!lines.includes(town)) {
        const shown = lines.length === 0 ? 'no line of text at all' : `${lines.length} line(s) of text, none equal to it: ${lines.slice(0, 8).map((l) => JSON.stringify(l)).join(', ')}`;
        failures.push(`${at(reading)}: ${s.area} for "${s.slug}" renders ${shown}, where the town recorded for that job is ${JSON.stringify(town)}`);
      }
      if (s.box.emptyParagraphs > 0) {
        failures.push(`${at(reading)}: ${s.area} for "${s.slug}" renders ${s.box.emptyParagraphs} of its ${s.box.paragraphTotal} paragraph(s) as whitespace only, which is what a binding over a key we hold no value for looks like to a reader`);
      }
      const placeholders = lines.filter((l) => PLACEHOLDER_LITERALS.includes(l));
      if (placeholders.length > 0) {
        failures.push(`${at(reading)}: ${s.area} for "${s.slug}" renders the placeholder literal(s) ${placeholders.map((p) => JSON.stringify(p)).join(', ')}, which reads as an unresolved binding whether it is one or a label`);
      }
    }
  }
  const denominator = `examined ${examined} of ${expectedSubjects} expected bound line subject(s) across ${scopeOf(readings)}, over ${paragraphsSeen} rendered paragraph(s) inside them`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every card and every job page renders a bound line that is NON EMPTY, equal to the town recorded for that job, is not one of the placeholder literals (${PLACEHOLDER_LITERALS.map((p) => JSON.stringify(p)).join(', ')}), and leaves no paragraph rendering whitespace only. This project holds no dimension and no year for any job and will not invent either, so an empty bound block must not ship at all. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.slice(0, 12).join('; ')}${failures.length > 12 ? `; and ${failures.length - 12} more` : ''}.` };
  }
  if (examined !== expectedSubjects || examined === 0) {
    return { ok: false, message: `CONTRACT: every expected bound line subject is examined. WORLD: ${denominator}. FAILURE: a subject that was never read cannot fail, and an untaken measurement is not a passed one.` };
  }
  return { ok: true, message: `${denominator}: every one renders its recorded town, carries no whitespace only paragraph and carries no placeholder literal` };
}
const judgeBoundLine = sealed('judgeBoundLine', judgeBoundLineRaw);

// --- L5: contrast of what the page actually PAINTS --------------------------
//
// The WCAG rod that already existed on this project graded the palette's
// DECLARED pairs and missed a heading rendering cream on cream at 1:1. This one
// asks every rendered run of text what colour it is painted in and what colour
// it is painted on, and grades that pair.

function judgeContrastRaw(readings) {
  if (readings.length === 0) return { ok: false, message: 'a contrast check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let graded = 0;
  let unresolved = 0;
  const unresolvedSamples = [];
  for (const reading of readings) {
    viewportOf(reading);
    const entries = Array.isArray(reading.contrast) ? reading.contrast : [];
    const resolved = entries.filter((e) => e.resolved === true);
    if (resolved.length === 0) {
      failures.push(`${at(reading)} yielded 0 run(s) of text whose painted colours could both be resolved out of ${entries.length} rendered run(s), so no contrast on it was graded`);
    }
    for (const e of entries) {
      if (e.resolved !== true) {
        unresolved += 1;
        if (unresolvedSamples.length < 6) unresolvedSamples.push(`${at(reading)} <${e.tag}> ${JSON.stringify(e.sample)} has ${e.why}`);
        continue;
      }
      graded += 1;
      const large = e.px >= LARGE_PX || (e.px >= LARGE_BOLD_PX && e.weight >= 700);
      const floor = large ? AA_LARGE : AA_NORMAL;
      if (e.ratio < floor) {
        failures.push(`${at(reading)}: <${e.tag}> ${JSON.stringify(e.sample)} renders ${e.fg} on ${e.bg} at ${e.ratio}:1, below the ${floor}:1 this ${large ? 'large' : 'normal'} text at ${e.px}px weight ${e.weight} owes a reader`);
      }
    }
  }
  const denominator = `graded ${graded} rendered run(s) of text across ${scopeOf(readings)}, and could not resolve the painted pair for ${unresolved} further run(s)${unresolvedSamples.length === 0 ? '' : ` (for example ${unresolvedSamples.join('; ')})`}`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every run of text the gallery set actually paints meets WCAG AA against the colour it is actually painted on, ${AA_NORMAL}:1 for normal text and ${AA_LARGE}:1 for large. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${failures.slice(0, 12).join('; ')}${failures.length > 12 ? `; and ${failures.length - 12} more` : ''}.` };
  }
  if (graded === 0) {
    return { ok: false, message: `CONTRACT: a contrast grade is taken over real rendered text. WORLD: ${denominator}. FAILURE: nothing was graded, and a contrast contract over no text is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every graded run meets its floor` };
}
const judgeContrast = sealed('judgeContrast', judgeContrastRaw);

const SEALED_JUDGEMENTS = [
  ['judgeCardSet', judgeCardSet],
  ['judgePaint', judgePaint],
  ['judgeGap', judgeGap],
  ['judgeEdges', judgeEdges],
  ['judgeBoundLine', judgeBoundLine],
  ['judgeContrast', judgeContrast],
];

// ===========================================================================
// The contracts. Structure first, over HTTP and over the rendered DOM; then
// look, browser measured, at both viewports, ACROSS THE WHOLE PAGE SET.
// ===========================================================================

const readingFor = (readings, path, viewport) => readings.find((r) => r.label.includes(`(${path})`) && r.viewport.width === viewport.width);

test('gallery structure: the project archive renders exactly six project cards, one per published job, and an impossible project slug still 404s with a response that differs from a real one', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const archive = readingFor(readings, ARCHIVE_PATH, NARROW);
  assert.ok(archive !== undefined, `CONTRACT: ${ARCHIVE_PATH} is read at ${vpLabel(NARROW)} as part of the page set. WORLD: no reading of it was taken across ${readings.length} reading(s). FAILURE: the page this contract is about was never measured.`);
  assert.ok(archive.mainPresent, `CONTRACT: ${ARCHIVE_PATH} renders a <main> region to count cards inside. WORLD: the rendered document at ${at(archive)} carries no <main> at all, document title ${JSON.stringify(archive.documentTitle)}. FAILURE: a count over a page with no main region is a count over the header and the footer.`);

  const verdict = judgeCardSet(archive, PUBLISHED_SLUGS, `${at(archive)}`);
  assert.ok(verdict.ok, verdict.message);

  // The must-not-exist control. Without it, "six cards render" is compatible
  // with a server that answers every url with the same page.
  const impossible = await fetchOrFail(singlePath(MUST_NOT_EXIST_PROJECT));
  const real = await fetchOrFail(singlePath(PUBLISHED_SLUGS[0]));
  assert.equal(impossible.status, 404, `CONTRACT: a job slug that cannot exist is refused. WORLD: ${singlePath(MUST_NOT_EXIST_PROJECT)} answered ${describeResponse(impossible)}. FAILURE: if the site answers a slug no record carries, then every "this job page resolves" measurement in this file is satisfied by a server that answers anything.`);
  assert.notEqual(impossible.body, real.body, `CONTRACT: the refusal of an impossible job differs from a real job page. WORLD: ${singlePath(MUST_NOT_EXIST_PROJECT)} answered ${describeResponse(impossible)} and ${singlePath(PUBLISHED_SLUGS[0])} answered ${describeResponse(real)} with byte identical bodies. FAILURE: two identical bodies mean the routing distinction this control proves does not exist.`);
});

test('gallery structure: each of the four populated trade archives renders cards for exactly its own jobs named by slug and for no others, and an impossible trade slug still 404s', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdicts = [];
  for (const trade of POPULATED_TRADES) {
    const reading = readingFor(readings, tradePath(trade.slug), NARROW);
    assert.ok(reading !== undefined, `CONTRACT: ${tradePath(trade.slug)} is read at ${vpLabel(NARROW)} as part of the page set. WORLD: no reading of it was taken across ${readings.length} reading(s). FAILURE: the page this contract is about was never measured.`);
    verdicts.push({ trade, verdict: judgeCardSet(reading, trade.projects, `${at(reading)}`) });
  }
  const bad = verdicts.filter((v) => !v.verdict.ok);
  assert.equal(bad.length, 0, `CONTRACT: each of the ${POPULATED_TRADES.length} populated trade archives lists exactly its own jobs, named by slug and not merely counted, because two wrong jobs also make a count of two: ${POPULATED_TRADES.map((t) => `${t.slug} (${t.projects.length})`).join(', ')}. WORLD: ${verdicts.length - bad.length} of ${verdicts.length} trade archive(s) hold. FAILURE: ${bad.map((b) => `[${b.trade.slug}] ${b.verdict.message}`).join(' || ')}`);

  const impossible = await fetchOrFail(tradePath(MUST_NOT_EXIST_TRADE));
  const realTrade = await fetchOrFail(tradePath(POPULATED_TRADES[0].slug));
  assert.equal(impossible.status, 404, `CONTRACT: a trade slug that cannot exist is refused. WORLD: ${tradePath(MUST_NOT_EXIST_TRADE)} answered ${describeResponse(impossible)}. FAILURE: a site that answers any trade url makes every trade archive assertion above satisfiable for the wrong reason.`);
  assert.notEqual(impossible.body, realTrade.body, `CONTRACT: the refusal of an impossible trade differs from a real trade archive. WORLD: ${tradePath(MUST_NOT_EXIST_TRADE)} answered ${describeResponse(impossible)} and ${tradePath(POPULATED_TRADES[0].slug)} answered ${describeResponse(realTrade)} with byte identical bodies. FAILURE: identical bodies mean the trade routing being measured does not exist.`);
});

test('gallery structure: the foundations and grading trade archives answer 200 and render a designed empty state naming the trade, with no card and without the generic index no-results copy', async () => {
  const failures = [];
  for (const trade of EMPTY_TRADES) {
    const res = await fetchOrFail(tradePath(trade.slug));
    if (res.status !== 200) failures.push(`${tradePath(trade.slug)} answered ${describeResponse(res)} rather than 200, so a trade the client sells reads as a broken link`);
    const reading = await snapshotAt(`${BASE_URL}${tradePath(trade.slug)}`, NARROW, `the "${trade.slug}" trade archive (${tradePath(trade.slug)})`, { kind: 'trade' });
    if (!reading.mainPresent) failures.push(`${at(reading)} renders no <main> region at all`);
    if (!reading.mainText.includes(trade.name)) failures.push(`${at(reading)} renders ${reading.mainText.length} character(s) of main text and none of them name the trade ${JSON.stringify(trade.name)}, so a reader cannot tell which trade they are looking at: ${JSON.stringify(reading.mainText.slice(0, 200))}`);
    if (reading.mainText.includes(INDEX_FALLBACK_MARK)) failures.push(`${at(reading)} renders the generic index fallback sentence ${JSON.stringify(INDEX_FALLBACK_MARK)}, so this page fell through to templates/index.html rather than being designed`);
    if (reading.cards.length !== 0) failures.push(`${at(reading)} renders ${reading.cards.length} card(s) on a trade that carries no work`);
    if (reading.linkedSlugs.length !== 0) failures.push(`${at(reading)} links ${reading.linkedSlugs.length} job(s) (${reading.linkedSlugs.map((l) => l.slug).join(', ')}) on a trade that carries no work`);
  }
  const impossible = await fetchOrFail(tradePath(MUST_NOT_EXIST_TRADE));
  if (impossible.status !== 404) failures.push(`the must-not-exist control ${tradePath(MUST_NOT_EXIST_TRADE)} answered ${describeResponse(impossible)} rather than 404, so "an empty trade answers 200" is satisfied by a server that answers 200 to everything`);

  assert.equal(failures.length, 0, `CONTRACT: the ${EMPTY_TRADES.length} empty trade archives (${EMPTY_TRADES.map((t) => t.slug).join(', ')}) answer 200 and render an honest, designed empty state that names the trade and carries no card, and are neither a 404 nor the generic index fallback. foundations is empty because its only photograph is withheld pending the client's approval of a crew member's likeness, and grading is empty because no grading photograph exists, so both are real client visible states. WORLD: checked ${EMPTY_TRADES.length} empty trade archive(s) and 1 must-not-exist control, ${failures.length} problem(s) found. FAILURE: ${failures.join('; ')}`);
});

test('gallery structure: every published job answers 200 at its own url with no redirect and no Location header, and renders its stamped town line and its own painted photograph', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const failures = [];
  const sources = [];
  for (const project of PUBLISHED_PROJECTS) {
    const res = await fetchOrFail(singlePath(project.slug));
    if (res.status !== 200) failures.push(`${singlePath(project.slug)} answered ${describeResponse(res)} rather than 200 directly`);
    if (res.location !== null) failures.push(`${singlePath(project.slug)} answered ${describeResponse(res)}: a redirect here reads to a human exactly like a working link, and a missing rewrite rule on this site 301s to a page of the same name rather than refusing`);

    const reading = readingFor(readings, singlePath(project.slug), NARROW);
    if (reading === undefined) { failures.push(`${singlePath(project.slug)} was never read at ${vpLabel(NARROW)}`); continue; }
    const box = reading.mainBox;
    if (box === null) { failures.push(`${at(reading)} renders no <main> region, so it carries neither a spec row nor a photograph`); continue; }
    if (!box.lines.includes(project.town)) failures.push(`${at(reading)} renders ${box.lines.length} line(s) of text under <main> and none of them is the stamped town ${JSON.stringify(project.town)}: ${box.lines.slice(0, 8).map((l) => JSON.stringify(l)).join(', ')}`);
    const painted = box.images.filter((i) => i.naturalWidth > 0 && i.width > 0 && i.height > 0);
    if (painted.length === 0) failures.push(`${at(reading)} renders ${box.images.length} image(s) under <main> and not one of them decoded a non zero natural size in a non zero box`);
    else sources.push({ slug: project.slug, src: painted[0].src });
  }
  const distinct = new Set(sources.map((s) => s.src));
  if (sources.length > 0 && distinct.size !== sources.length) {
    failures.push(`the ${sources.length} job page(s) that painted a photograph resolve to only ${distinct.size} distinct source(s), so at least two jobs show the same frame: ${sources.map((s) => `${s.slug} -> ${s.src}`).join(', ')}`);
  }
  assert.equal(failures.length, 0, `CONTRACT: each of the ${PUBLISHED_PROJECTS.length} published jobs answers 200 at ${singlePath('{slug}')} with no 3xx and no Location header, and renders its own stamped town line and its own painted photograph, distinct from every other job's. WORLD: checked ${PUBLISHED_PROJECTS.length} job url(s) over raw single hop HTTP and ${sources.length} of them painted a photograph, ${failures.length} problem(s) found. FAILURE: ${failures.join('; ')}`);
});

test('gallery structure: all six published jobs render on one archive page, the archive template declares a query pagination block, and no pagination can be observed rendering while six jobs do not fill a page', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const archive = readingFor(readings, ARCHIVE_PATH, NARROW);
  assert.ok(archive !== undefined, `CONTRACT: ${ARCHIVE_PATH} is part of the page set. WORLD: it was not read. FAILURE: the page this contract is about was never measured.`);

  const slugs = archive.cards.map((c) => c.slug);
  const missing = PUBLISHED_SLUGS.filter((s) => !slugs.includes(s));
  assert.equal(missing.length, 0, `CONTRACT: all ${PUBLISHED_SLUGS.length} published jobs render on ONE archive page, with no second page a reader has to find. WORLD: ${at(archive)} renders ${slugs.length} card(s) covering ${PUBLISHED_SLUGS.length - missing.length} of ${PUBLISHED_SLUGS.length} published job(s). FAILURE: ${missing.length} job(s) are on no page a reader reached: ${missing.join(', ')}.`);
  assert.equal(archive.paginationElements, 0, `CONTRACT: no pagination renders today, because six jobs do not fill a page. WORLD: ${at(archive)} renders ${archive.paginationElements} pagination element(s). FAILURE: a pagination control that renders over a single page of results is a control that goes nowhere.`);

  // THIS LIMB GRADES A DECLARATION, ON PURPOSE, AND SAYS SO. Everywhere else in
  // this file the contract is what RENDERS. Pagination cannot render today and
  // must not be made to render by shrinking the page size, because contorting
  // the design to satisfy a rod is the defect and not the fix. So the template
  // is read as a file, and the reason is stated here rather than left implied.
  const templatePath = resolve(fileURLToPath(new URL('../themes/groves/templates/archive-project.html', import.meta.url)));
  let source = null;
  let readFailure = null;
  try {
    source = fs.readFileSync(templatePath, 'utf8');
  } catch (err) {
    readFailure = err;
  }
  assert.ok(source !== null, `CONTRACT: the archive template exists at ${templatePath}. WORLD: it could not be read: ${readFailure ? readFailure.message : 'no reason given'}. FAILURE: a grid with no template is not a grid.`);
  assert.ok(source.includes('wp:query-pagination'), `CONTRACT: the archive template declares a query pagination block so the grid keeps working when the client adds enough jobs to need a second page. WORLD: ${templatePath} is ${source.length} byte(s) and names no query pagination block. FAILURE: the first job past the page size would silently stop being reachable, and no reader would see an error.`);
  const perPage = source.match(/"perPage"\s*:\s*"?(\d+)/);
  assert.ok(perPage === null || Number(perPage[1]) >= PUBLISHED_SLUGS.length, `CONTRACT: the page size is not shrunk below the ${PUBLISHED_SLUGS.length} published jobs to manufacture a second page for a rod to observe. WORLD: ${templatePath} declares perPage ${perPage === null ? 'nothing' : perPage[1]}. FAILURE: contorting the design so a contract can watch itself pass is the defect this project is trying to stop shipping.`);
});

test('gallery look: every image across the eleven page set is painted and not merely laid out, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgePaint(readings);
  assert.ok(verdict.ok, verdict.message);
});

test('gallery look: every heading across the eleven page set stands clear of the plate beneath it by more than 0px, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeGap(readings);
  assert.ok(verdict.ok, verdict.message);
});

test('gallery look: section headings across the eleven page set stand on one left edge and each primary heading agrees with its primary photograph within 4px, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeEdges(readings);
  assert.ok(verdict.ok, verdict.message);
});

test('gallery look: every card and every job page across the eleven page set renders its bound town line non empty, exact, free of placeholder literals and with no whitespace only paragraph', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeBoundLine(readings);
  assert.ok(verdict.ok, verdict.message);
});

test('gallery look: every run of text the eleven page set actually paints meets WCAG AA against the colour it is actually painted on, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeContrast(readings);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// Control rods. Every judgement above is driven over fixture pages in the SAME
// real browser, proving it catches the defect shape and passes the fixed shape.
// A guard that has never been seen to fire is not a guard.
// ===========================================================================

// A one pixel gif that really decodes, and a source that cannot.
const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const BROKEN = 'data:image/gif;base64,bm90LWFuLWltYWdlLWF0LWFsbA==';
const page = (body, style = 'background:#ffffff;margin:0;color:#000000') => fixture(`<body style="${style}"><main>${body}</main>`);

const readFixture = (html, viewport, label, config = {}) => snapshotAt(html, viewport, label, config);

test('control rod: the paint check catches an image holding a 200x150 box that decodes nothing, passes a real one pixel gif, and refuses a page carrying no image at all', async () => {
  const painted = await readFixture(page(`<h1>Recent work</h1><figure style="margin:24px 0"><img src="${GIF}" style="width:200px;height:150px"></figure>`), NARROW, 'painted-image fixture');
  const rPainted = judgePaint([painted]);
  assert.equal(rPainted.ok, true, `an image that really decodes must pass: ${rPainted.message}`);
  assert.match(rPainted.message, /examined 1 image\(s\)/, 'the passing message must report its own denominator');

  const hollow = await readFixture(page(`<h1>Recent work</h1><figure style="margin:24px 0"><img src="${BROKEN}" style="width:200px;height:150px"></figure>`), NARROW, 'hollow-image fixture');
  const rHollow = judgePaint([hollow]);
  assert.equal(rHollow.ok, false, `THE TRAP THIS ROD EXISTS FOR: a 200x150 box that decodes nothing satisfies every geometric contract and is a hole in the page. It must be caught: ${rHollow.message}`);
  assert.match(rHollow.message, /decoded 0 pixel\(s\) of image data/, 'the failure must say the box painted nothing rather than reporting a layout problem');
  assert.match(rHollow.message, /200x150 box/, 'the failure must name the box the hole occupies, so a reader can find it');

  const none = await readFixture(page('<h1>Recent work</h1><p>no photograph at all</p>'), NARROW, 'no-image fixture');
  const rNone = judgePaint([none]);
  assert.equal(rNone.ok, false, 'a page carrying no image measures no paint and must fail rather than pass on an empty check');
  assert.match(rNone.message, /renders 0 image\(s\) under <main>/, 'the empty failure must report its own denominator');

  assert.equal(judgePaint([]).ok, false, 'a paint check handed zero readings must fail rather than pass quietly');
});

test('control rod: the gap check catches a heading flush on a photograph at 0px, passes a 24px gap, and refuses a page it could pair nothing on', async () => {
  const flush = await readFixture(page(`<h1 style="margin:0;padding:0">Northwood</h1><img src="${GIF}" style="display:block;width:600px;height:300px">`), NARROW, 'flush-heading fixture');
  const rFlush = judgeGap([flush]);
  assert.equal(rFlush.ok, false, `the exact shape that shipped, a heading flush on a photograph at a measured gap of 0px, must be caught: ${rFlush.message}`);
  assert.match(rFlush.message, /separated by 0px/, 'the failure must name the measured gap');
  assert.match(rFlush.message, /sits flush on the plate/, 'the failure must say what the reader sees');

  const clear = await readFixture(page(`<h1 style="margin:0 0 24px 0;padding:0">Northwood</h1><img src="${GIF}" style="display:block;width:600px;height:300px">`), NARROW, 'clear-heading fixture');
  const rClear = judgeGap([clear]);
  assert.equal(rClear.ok, true, `a 24px gap between the same heading and the same photograph must pass, so this contract is about the gap and not about the page: ${rClear.message}`);
  assert.match(rClear.message, /examined 1 heading and photograph pair\(s\)/, 'the passing message must report its own denominator');

  // The gap is measured, not selected: a heading painted ON TOP of its plate
  // yields a NEGATIVE gap here, which is only possible because pairs are formed
  // by document order and horizontal overlap rather than by which image sits
  // below a heading.
  const overlaid = await readFixture(page(`<div style="position:relative"><h1 style="position:absolute;top:120px;left:0;margin:0">Northwood</h1><img src="${GIF}" style="display:block;width:600px;height:300px"></div>`), NARROW, 'overlaid-heading fixture');
  const rOverlaid = judgeGap([overlaid]);
  assert.equal(rOverlaid.ok, false, `a heading painted on top of its photograph must measure a negative gap and be caught, which proves this judgement does not select its pairs by the value it guards: ${rOverlaid.message}`);
  assert.match(rOverlaid.message, /separated by -/, 'the overlaid failure must report a negative gap, or the pairing silently filtered out the very shape it exists to catch');

  const none = await readFixture(page('<h1>Recent work</h1><p>no photograph at all</p>'), NARROW, 'no-pair fixture');
  const rNone = judgeGap([none]);
  assert.equal(rNone.ok, false, 'a page yielding no heading and photograph pair must fail rather than pass on an empty comparison');
  assert.match(rNone.message, /yields 0 heading and photograph pair\(s\)/, 'the empty failure must report its own denominator');

  assert.equal(judgeGap([]).ok, false, 'a gap check handed zero readings must fail rather than pass quietly');
});

test('control rod: the edge check catches a heading at 416px over a photograph at 112px, passes a shared edge, exempts a heading inside a band and refuses a page with no primary pair', async () => {
  const drifted = await readFixture(page(`<h1 style="margin:0 0 24px 416px">Projects</h1><img src="${GIF}" style="display:block;margin-left:112px;width:1000px;height:300px"><h2 style="margin-left:416px">Recent work</h2>`), NARROW, 'drifted-edge fixture');
  const rDrifted = judgeEdges([drifted]);
  assert.equal(rDrifted.ok, false, `the exact shape that shipped, an h1 at x=416 over a photograph at x=112, must be caught: ${rDrifted.message}`);
  assert.match(rDrifted.message, /which is two left edges on one page/, 'the failure must say what a reader sees rather than only printing coordinates');
  assert.match(rDrifted.message, /304px apart/, 'the failure must name the measured drift');

  const agreed = await readFixture(page(`<h1 style="margin:0 0 24px 112px">Projects</h1><img src="${GIF}" style="display:block;margin-left:112px;width:1000px;height:300px"><h2 style="margin-left:112px">Recent work</h2>`), NARROW, 'agreed-edge fixture');
  const rAgreed = judgeEdges([agreed]);
  assert.equal(rAgreed.ok, true, `the same page with both edges at 112px must pass, so this contract is about the edge and not about the markup: ${rAgreed.message}`);
  assert.match(rAgreed.message, /the primary pair limb concluded on 1 of them/, 'the passing message must report how many pages it actually concluded the primary limb on');

  const banded = await readFixture(page(`<h1 style="margin:0 0 24px 112px">Projects</h1><img src="${GIF}" style="display:block;margin-left:112px;width:1000px;height:300px"><div style="background:#eeeeee;padding:24px 0"><h2 style="margin-left:40px">Recent work</h2></div>`), NARROW, 'banded-edge fixture');
  const rBanded = judgeEdges([banded]);
  assert.equal(rBanded.ok, true, `a heading on its own edge inside a block painting its own background colour is a deliberate band and must pass; this rod forbids the unexplained edge, never the designed one: ${rBanded.message}`);
  assert.match(rBanded.message, /exempting 1 heading\(s\) that sit inside a block painting its own background colour/, 'the exemption must be counted out loud, because a silent exemption is a hole');

  const headless = await readFixture(page(`<p>no primary heading here</p><img src="${GIF}" style="display:block;width:600px;height:300px">`), NARROW, 'no-h1 fixture');
  const rHeadless = judgeEdges([headless]);
  assert.equal(rHeadless.ok, false, 'a page with no h1 has no primary heading to hold an edge and must fail rather than pass on an empty comparison');
  assert.match(rHeadless.message, /renders no h1 under <main>/, 'the empty failure must say which half of the pair was missing');

  const plateless = await readFixture(page('<h1>Projects</h1><p>no photograph at all</p>'), NARROW, 'no-plate fixture');
  assert.equal(judgeEdges([plateless]).ok, false, 'a page with no photograph has nothing for its heading to agree with and must fail rather than pass');

  assert.equal(judgeEdges([]).ok, false, 'an edge check handed zero readings must fail rather than pass quietly');
});

// The card fixture. One card, one job, one photograph, one heading, and
// whatever spec area the individual control is about. Everything except the
// spec area is identical across the fixtures below, so any difference in
// verdict comes from the spec area and from nothing else.
const CARD_JOB = 'adu-occidental';
const CARD_TOWN = 'Occidental';
const cardFixture = (specArea) => page(`<h1 style="margin:0 0 24px 0">Projects</h1><ul style="list-style:none;margin:0;padding:0"><li><a href="${BASE_URL}/projects/${CARD_JOB}/"><img src="${GIF}" style="display:block;width:200px;height:150px"></a><h2 style="margin:8px 0 0 0"><a href="${BASE_URL}/projects/${CARD_JOB}/">A second unit in Occidental</a></h2>${specArea}</li></ul>`);
const CARD_CONFIG = { kind: 'archive', expectCards: [CARD_JOB] };

test('control rod: the bound line check catches a card whose bound paragraph renders empty, catches the placeholder literals, catches a missing town, passes a card carrying its recorded town, and refuses a page with no card at all', async () => {
  const good = await readFixture(cardFixture(`<p>${CARD_TOWN}</p>`), NARROW, 'sound-card fixture', CARD_CONFIG);
  const rGood = judgeBoundLine([good]);
  assert.equal(rGood.ok, true, `a card whose bound line renders the town recorded for that job must pass: ${rGood.message}`);
  assert.match(rGood.message, /examined 1 of 1 expected bound line subject\(s\)/, 'the passing message must report its own denominator');

  // THE DEFECT THIS CONTRACT WAS WRITTEN FOR. A binding over a registered key
  // holding the empty string renders an EMPTY LINE. The card below carries a
  // correct town AND a blank spec paragraph, which is exactly what a card bound
  // to groves_project_spec would ship as, and it is invisible to any contract
  // phrased only as "the placeholder never renders".
  const blank = await readFixture(cardFixture(`<p>${CARD_TOWN}</p><p></p>`), NARROW, 'blank-bound-line fixture', CARD_CONFIG);
  const rBlank = judgeBoundLine([blank]);
  assert.equal(rBlank.ok, false, `a card carrying a correct town and a blank bound paragraph must be caught, because that is what an empty binding looks like on a real page: ${rBlank.message}`);
  assert.match(rBlank.message, /renders 1 of its 2 paragraph\(s\) as whitespace only/, 'the failure must report how many paragraphs rendered empty out of how many, or a card full of blank lines could hide behind one that is not');

  const spaces = await readFixture(cardFixture(`<p>${CARD_TOWN}</p><p>   </p>`), NARROW, 'whitespace-bound-line fixture', CARD_CONFIG);
  assert.equal(judgeBoundLine([spaces]).ok, false, 'a bound paragraph carrying only whitespace renders exactly as an empty one does and must be caught the same way');

  const placeheld = await readFixture(cardFixture(`<p>${CARD_TOWN}</p><p>${PLACEHOLDER_LITERALS[0]}</p>`), NARROW, 'placeholder-literal fixture', CARD_CONFIG);
  const rPlaceheld = judgeBoundLine([placeheld]);
  assert.equal(rPlaceheld.ok, false, `a card rendering the design bundle's own placeholder literal must be caught: ${rPlaceheld.message}`);
  assert.match(rPlaceheld.message, /renders the placeholder literal\(s\) "Town, dimension, stage"/, 'the failure must name the literal it found');

  const wrongTown = await readFixture(cardFixture('<p>Sebastopol</p>'), NARROW, 'wrong-town fixture', CARD_CONFIG);
  const rWrong = judgeBoundLine([wrongTown]);
  assert.equal(rWrong.ok, false, `a card whose bound line names a town this job is not recorded in must be caught, because a near miss on a real customer's home is a false statement about it: ${rWrong.message}`);
  assert.match(rWrong.message, /where the town recorded for that job is "Occidental"/, 'the failure must name the town of record so a reader can settle it without opening the database');

  const noCard = await readFixture(page('<h1>Projects</h1><p>no card at all</p>'), NARROW, 'no-card fixture', CARD_CONFIG);
  const rNoCard = judgeBoundLine([noCard]);
  assert.equal(rNoCard.ok, false, 'a page rendering no card must fail rather than pass on an empty check, because today every one of these pages renders no card');
  assert.match(rNoCard.message, /does not render at all, so its bound line could not be read/, 'the empty failure must say the subject was absent rather than reporting it as sound');

  assert.equal(judgeBoundLine([]).ok, false, 'a bound line check handed zero readings must fail rather than pass quietly');
});

test('control rod: the contrast check catches text painted on its own colour at 1:1, catches 4.48:1 as a near miss, passes 4.54:1, and refuses a page carrying no graded text', async () => {
  const invisible = await readFixture(page('<p style="color:#cccccc;background:#cccccc;margin:0">A heading nobody can see</p>'), NARROW, 'same-colour fixture');
  const rInvisible = judgeContrast([invisible]);
  assert.equal(rInvisible.ok, false, `THE DEFECT THE PREVIOUS WCAG ROD MISSED: text rendering on its own colour, invisible on the page, while the palette's declared pairs all pass. It must be caught: ${rInvisible.message}`);
  assert.match(rInvisible.message, /at 1:1/, 'the failure must report the measured ratio of the pair the page actually painted');

  const nearMiss = await readFixture(page('<p style="color:#777777;margin:0">Body copy that just misses</p>'), NARROW, 'near-miss fixture');
  const rNear = judgeContrast([nearMiss]);
  assert.equal(rNear.ok, false, `4.48:1 is below AA and must be caught, or the floor is decorative: ${rNear.message}`);
  assert.match(rNear.message, /at 4.48:1, below the 4.5:1/, 'the near miss failure must print both the measured ratio and the floor it missed');

  const justPasses = await readFixture(page('<p style="color:#767676;margin:0">Body copy that just holds</p>'), NARROW, 'just-passes fixture');
  const rPasses = judgeContrast([justPasses]);
  assert.equal(rPasses.ok, true, `4.54:1 is at or above AA and must pass, so this contract discriminates rather than condemning every grey: ${rPasses.message}`);
  assert.match(rPasses.message, /graded 1 rendered run\(s\) of text/, 'the passing message must report its own denominator');

  const large = await readFixture(page('<p style="color:#949494;font-size:32px;margin:0">A large heading at 3.1 to 1</p>'), NARROW, 'large-text fixture');
  const rLarge = judgeContrast([large]);
  assert.equal(rLarge.ok, true, `large text is held to ${AA_LARGE}:1 rather than ${AA_NORMAL}:1, which is what WCAG AA says, and a rod that gets that wrong prints a false red: ${rLarge.message}`);

  const wordless = await readFixture(page(`<img src="${GIF}" style="display:block;width:200px;height:150px">`), NARROW, 'no-text fixture');
  const rWordless = judgeContrast([wordless]);
  assert.equal(rWordless.ok, false, 'a page rendering no text grades nothing and must fail rather than pass on an empty check');
  assert.match(rWordless.message, /yielded 0 run\(s\) of text/, 'the empty failure must report its own denominator');

  assert.equal(judgeContrast([]).ok, false, 'a contrast check handed zero readings must fail rather than pass quietly');
});

test('control rod: the page set is exactly eleven distinct pages, covers the archive, all six published jobs and all four populated trade archives, and names no withheld job', () => {
  const paths = PAGE_SET.map((p) => p.path);
  const distinct = [...new Set(paths)];
  assert.equal(distinct.length, PAGE_SET_SIZE, `CONTRACT: the set every look contract in this file iterates is exactly ${PAGE_SET_SIZE} distinct pages. WORLD: it declares ${paths.length} entr(ies) resolving to ${distinct.length} distinct path(s): ${distinct.join(', ')}. FAILURE: a look contract stated over one url is a contract about one url, which is precisely the defect that shipped six service pages with a heading flush on a photograph.`);
  for (const project of PUBLISHED_PROJECTS) {
    assert.ok(distinct.includes(singlePath(project.slug)), `CONTRACT: every published job's own page is in the set. WORLD: ${singlePath(project.slug)} is not among the ${distinct.length} path(s) in it. FAILURE: a page outside the set inherits none of the contracts below it.`);
  }
  for (const trade of POPULATED_TRADES) {
    assert.ok(distinct.includes(tradePath(trade.slug)), `CONTRACT: every populated trade archive is in the set. WORLD: ${tradePath(trade.slug)} is not among the ${distinct.length} path(s) in it. FAILURE: a page outside the set inherits none of the contracts below it.`);
  }
  assert.ok(distinct.includes(ARCHIVE_PATH), `CONTRACT: the project archive is in the set. WORLD: ${ARCHIVE_PATH} is not among the ${distinct.length} path(s) in it. FAILURE: the grid this rung builds would be measured nowhere.`);
  const leaked = WITHHELD_SLUGS.filter((slug) => distinct.includes(singlePath(slug)));
  assert.deepEqual(leaked, [], `CONTRACT: neither withheld job appears in the set this rod visits, because both are withheld pending the client's approval of a crew member's likeness in a public repo. WORLD: ${leaked.length} of ${WITHHELD_SLUGS.length} withheld slug(s) are in the set: ${leaked.join(', ')}. FAILURE: a rod that visits a withheld job asserts it should render.`);
  const emptyInSet = EMPTY_TRADES.filter((t) => distinct.includes(tradePath(t.slug)));
  assert.deepEqual(emptyInSet.map((t) => t.slug), [], `CONTRACT: the two empty trade archives are NOT in the look set, because they carry no photograph and every look contract in it is about photographs. WORLD: ${emptyInSet.length} of ${EMPTY_TRADES.length} empty trade(s) are in the set. FAILURE: an empty trade dragged into a paint contract would make that contract red for the one reason the empty state is correct.`);
});

test('control rod: every judgement in this file is published through the seal that refuses a diagnostic carrying an unresolved quantity', () => {
  const poisoned = sealed('a deliberately poisoned judgement', () => ({ ok: true, message: 'the header is 544px against a budget of NaN' }));
  assert.throws(() => poisoned(), /diagnostic hygiene FAILED/, 'a verdict whose message proves it compared against a non number must be refused rather than printed, whichever way it points');
  const shapeless = sealed('a shapeless judgement', () => 'not a verdict at all');
  assert.throws(() => shapeless(), /is not a verdict/, 'a judgement returning something with no ok and no message must be refused rather than read as a pass');
  assert.equal(SEALED_JUDGEMENTS.length, 6, `CONTRACT: all six judgements in this file are published through the seal. WORLD: ${SEALED_JUDGEMENTS.length} are listed. FAILURE: a guard applied to five of six judgements is not a guard.`);
  for (const [name, judge] of SEALED_JUDGEMENTS) {
    assert.equal(typeof judge, 'function', `CONTRACT: ${name} is a sealed judgement this control rod can exercise. WORLD: it is a ${typeof judge}. FAILURE: an unsealed judgement can print a diagnostic that proves it decided nothing.`);
  }
});

test('control rod: this file contains no skip construct anywhere in its own source, and says out loud that an unmeasured gallery is a failed measurement', () => {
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
  assert.deepEqual(found.map((c) => c.label), [], `checked ${SKIP_CONSTRUCTS.length} skip construct(s) against ${ownSource.length} bytes of this file's own source: a live rod that skips when the stack or the browser is down records no measurement and prints beside a pass; found: ${found.map((c) => c.label).join(', ')}`);
  assert.ok(ownSource.includes('This rod does not skip'), `checked this file's own source (${ownSource.length} bytes) for the loud unreachable message: it must state, in the failure the reader actually sees, that an unmeasured gallery is a failed measurement`);
  assert.ok(ownSource.includes('GROVES_BASE_URL'), `checked this file's own source (${ownSource.length} bytes): every failure must be able to name the base url it measured, because a green run against the wrong stack is worse than no run at all`);
});
