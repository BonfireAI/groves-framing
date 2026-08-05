// LIVE rod (RED) for the LOOK rung: measured in a REAL BROWSER, at stated
// viewports, against a RUNNING stack.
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
// every test file in this repo imports only from node: builtins.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, or Chrome will not
// launch, every assertion here FAILS LOUDLY. A skip records no measurement
// and prints next to a pass. An assertion at the bottom reads this file's own
// source and proves no skip construct was smuggled in.
//
// AND IT NEVER JUDGES AGAINST A NON-NUMBER. The measurements are taken in the
// browser and the thresholds are applied in node, so the viewport has to
// survive the trip between them. When it did not, every limit came out NaN,
// and a comparison against NaN is false in BOTH directions: the header
// contract could never go red (a 544px header passed a 15 percent budget of
// NaN) and the above-the-fold contracts could never go green (nothing is ever
// above a fold of undefined). Two guards below make that structural rather
// than a thing somebody checked by eye: viewportOf refuses a reading with no
// measured viewport, and every judgement is published through a seal that
// refuses any diagnostic carrying the text undefined or NaN, because such a
// diagnostic is a receipt proving the predicate beside it decided nothing.
//
// WHY THIS ROD EXISTS. Two rungs shipped roughly 190 green assertions over
// this site: served bytes, magic bytes, DOM shape, routing distinctness,
// provisioner idempotence, srcset honesty, contrast ratios. All true. The
// client opened the result and called it horrible inside four seconds. Not
// one of those assertions measured whether the page LOOKS like a designed
// thing, and tests/theme-layout.test.mjs says so in its own honesty check:
// static markup cannot prove how a page renders. This rod closes that gap. It
// measures rendered outcomes, in a browser, at a stated viewport. Nothing
// here reads a template, a stylesheet or a theme declaration.
//
// THE ERROR CLASS THIS ROD WAS ALMOST BUILT ON. An earlier draft of the type
// contract said "h1 at least 2x body, and no two adjacent levels within 15
// percent". It was implemented correctly and came back GREEN against the
// defective page, because the rendered scale is 32/48/64/96: perfectly
// proportioned AND uniformly enormous. Ratios describe a scale's shape and
// say nothing about where it sits. Every contract below therefore names the
// number today's page actually measures, and is written so that number fails.
//
// AND IT MEASURES LINES, NOT FRAGMENTS. The line-length contract counted the
// client rects a Range hands back, on the belief that a Range yields one rect
// per rendered line. It does not: it yields one per inline FRAGMENT, so a
// line of prose carrying an anchor counts as three. The error is invisible on
// enormous type, where the paragraph is mostly wrapping anyway, and shows up
// the moment the type gets right: a column correctly set to 65 characters per
// line was reported at 28 and the contract went red on a page that was
// already fixed. The rects are now clustered by their top coordinate and the
// clusters are counted. A false red costs as much as a false green, because
// both teach the reader to stop believing the number.
//
// WHAT THIS ROD STILL CANNOT SETTLE. It measures geometry, not taste. A page
// can satisfy every contract here and still be ugly. These are floors under
// a design, not a substitute for the client looking at it. It also measures
// alignment as a spine and a set of bands, so a page can hold its edges
// perfectly and still be badly composed inside them.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome';

const HOME = `${BASE_URL}/`;
const HOME_LABEL = `the served homepage at ${BASE_URL}`;

// The two viewports every contract is stated at. The wide one matters because
// the client views this site on a wide monitor.
const NARROW = { width: 1440, height: 900 };
const WIDE = { width: 1920, height: 1080 };
const vpLabel = (v) => `${v.width}x${v.height}`;

// The client's own spelling, including the British double L in Remodelling.
// These names are frozen by another rod; this file contracts that they become
// LINKS, never that they are renamed, and it asserts nothing about spelling.
const SERVICES = ['Framing', 'Rough Carpentry', 'Remodelling', 'Foundations', 'Grading', 'Siding'];

const COMPANY_NAME = 'Groves Residential Framing';

// A slug chosen so no real page can answer it. If the server answers it 200,
// then "the service link resolves 200" is vacuous and must not read as a pass.
const MUST_NOT_EXIST_PATH = '/zzz-this-page-cannot-exist-4471/';

// Contract numbers, in one place, so a reader can see every threshold at once
// and nothing below can quietly soften one.
const MIN_CPL = 60;               // characters per line, lower bound
const MAX_CPL = 75;               // characters per line, upper bound
const MEASURE_INCLUSION = 0.9;    // a paragraph box at least this share of the widest one is main-column prose
const MIN_PHOTO_WIDTH = 300;      // rendered css pixels
const MIN_PHOTO_AREA_SHARE = 0.12;// share of viewport area
const MAX_HEADER_SHARE = 0.15;    // share of viewport height
const MAX_NAME_OCCURRENCES = 2;   // rendered occurrences of the company name
const MIN_BODY_PX = 16;
const MAX_BODY_PX = 19;
const SMALL_TIER_RATIO = 0.875;   // a used tier must sit at or below this times body
const MIN_H1_RATIO = 2;           // h1 at least 2x body
const MIN_TIER_SEPARATION = 1.15; // adjacent rendered tiers at least 15 percent apart
const MAX_NAV_ROWS = 2;
const ROW_TOLERANCE_PX = 8;       // two link tops closer than this are the same row
const MIN_WIDE_PHOTO_SHARE = 0.4; // first photograph's width as a share of a 1920px viewport
const LINE_TOP_TOLERANCE_PX = 2;  // two client rects whose tops are closer than this are the same line box
const EDGE_TOLERANCE_PX = 2;      // two heading left edges closer than this are the same edge

// Families a browser can render without the site serving anything: the CSS
// generics plus faces that ship with an operating system. Anything else has
// to appear in document.fonts as a loaded face.
const SYSTEM_FAMILIES = new Set([
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'math', 'emoji', 'fangsong',
  'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded',
  '-apple-system', 'blinkmacsystemfont', 'segoe ui', 'segoe ui emoji', 'apple color emoji',
  'helvetica', 'helvetica neue', 'arial', 'arial narrow', 'georgia', 'times', 'times new roman',
  'courier', 'courier new', 'menlo', 'monaco', 'consolas', 'sfmono-regular', 'sf mono',
  'impact', 'verdana', 'tahoma', 'trebuchet ms', 'lucida grande', 'liberation sans',
  'dejavu sans', 'noto sans', 'cantarell', 'ubuntu', 'roboto',
]);

// ===========================================================================
// The instrument: headless Chrome over the Chrome DevTools Protocol.
// ===========================================================================

async function launchChrome() {
  const profile = await mkdtemp(join(tmpdir(), 'groves-look-'));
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
    assert.fail(`could not launch headless Chrome at ${CHROME}: ${failure.message}. This rod does not skip: a look that was never rendered is a failed measurement, not an excused one. Install Chrome or point CHROME_BIN at a binary, then run this file again.`);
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

// --- guarantee one: the viewport self-check --------------------------------
//
// Measured on this box: a window-manager level resize silently no-opped and
// returned confident numbers from a 1896x810 viewport while the caller
// believed it had 1440x900. Every reading below therefore carries the page's
// own window.innerWidth and window.innerHeight, and this guard throws rather
// than hand back a reading taken at a viewport nobody asked for. It also
// refuses a reading taken at a scrolled document, because every above-the-
// fold contract in this file is stated at the top of the page.

function assertViewportMatches(seen, want, where) {
  const got = `${seen.innerWidth}x${seen.innerHeight}`;
  const asked = `${want.width}x${want.height}`;
  if (seen.innerWidth !== want.width || seen.innerHeight !== want.height) {
    throw new Error(`viewport self-check FAILED at ${where}: asked the browser for ${asked} and the page reports ${got}. A measurement tool that cannot fail loudly hands back a false world, so no reading is returned from this navigation.`);
  }
  if (seen.scrollY !== 0) {
    throw new Error(`viewport self-check FAILED at ${where}: the viewport is ${got} as asked, but the document is scrolled to y=${seen.scrollY}, so every above-the-fold coordinate in this reading would be measured from the wrong origin.`);
  }
  return `${where} measured at ${got} as requested, document at the top`;
}

// --- guarantee two: lazy images are in view and decoded before measuring ----
//
// Several images on this site carry loading="lazy". An image that has never
// entered the viewport has not loaded, and where the markup does not reserve
// its box it renders as a zero-height slot, which looks exactly like a broken
// layout and is not one. So every navigation walks the whole document, waits
// for every image to decode, and returns to the top before anything is read.
// Nothing in this file reads naturalWidth: image file correctness belongs to
// tests-live/served-imagery.test.mjs, and naturalWidth is density corrected,
// so it tells you about the slot rather than about the file.

const SETTLE_IMAGES = async () => {
  const incompleteBefore = [...document.images].filter((i) => !i.complete).length;
  const height = document.documentElement.scrollHeight;
  const step = Math.max(200, window.innerHeight - 100);
  for (let y = 0; y < height; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => r()));
  }
  window.scrollTo(0, height);
  await new Promise((r) => setTimeout(r, 200));
  const images = [...document.images];
  const undecoded = [];
  for (const img of images) {
    try {
      await img.decode();
    } catch (err) {
      undecoded.push(`${String(img.currentSrc || img.src || '(no src)').slice(-60)} (${err.name})`);
    }
  }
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

// --- the single reading taken from a rendered page -------------------------
//
// One function, serialized into the page, returning every quantity the ten
// contracts judge. It computes nothing and decides nothing: every threshold
// lives in a pure function on the node side, so each control rod can drive
// the same judgement over a fixture page in the same real browser.

const PAGE_SNAPSHOT = (serviceNames, companyName, rowTolerance, lineTolerance) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  const visible = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && norm(n.nodeValue) !== '');
  const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Cluster a set of client rects into the LINE BOXES they sit on, by their
  // top coordinate. Rects on one line share a top; the tolerance absorbs the
  // sub-pixel drift between fragments set in slightly different metrics.
  const clusterTops = (rects, tolerance) => {
    const tops = rects.map((r) => r.top).sort((a, b) => a - b);
    const lines = [];
    for (const t of tops) if (lines.length === 0 || t - lines[lines.length - 1] > tolerance) lines.push(t);
    return lines;
  };

  // Paragraph measure, over REAL line boxes.
  //
  // THE MEASUREMENT BUG THIS CODE EXISTS TO NOT HAVE. Range.getClientRects()
  // returns one rect per inline FRAGMENT, not one per rendered line. A line of
  // prose carrying an inline <a> yields three rects: the text before the
  // anchor, the anchor, and the text after it. Counting rects therefore counts
  // anchors, not wrapping, and the count is inflated by however much link text
  // the paragraph contains. The damage is a false RED: a paragraph correctly
  // set to 65 characters per line was reported at 28, because its 14 real
  // lines were counted as 32 fragments. Measured on the live site: 905
  // characters, 14 line boxes, 32 rects.
  //
  // So the rects are clustered by their top coordinate and the CLUSTERS are
  // counted. Everything else about this measure is unchanged: same window,
  // same element selection, same exclusion of narrow columns. Both numbers are
  // reported, because a control rod has to be able to prove that the old
  // method over-counted the very same paragraph the new one gets right.
  //
  // canvas measureText only estimates, and an estimate produced a wrong figure
  // earlier in this burn. The box a paragraph is set in is its own content
  // box, which is what separates main-column prose from copy inside a narrow
  // card or column.
  const paragraphs = [...document.querySelectorAll('main p')].map((p, index) => {
    const text = norm(p.textContent);
    const cs = getComputedStyle(p);
    const contentWidth = round1(p.clientWidth - parseFloat(cs.paddingLeft || '0') - parseFloat(cs.paddingRight || '0'));
    const range = document.createRange();
    range.selectNodeContents(p);
    const rects = [...range.getClientRects()].filter((r) => r.height > 1);
    const lineBoxes = clusterTops(rects, lineTolerance).length;
    return { index, chars: text.length, contentWidth, lineBoxes, fragmentRects: rects.length, inlineElements: p.getElementsByTagName('*').length, fontSize: round1(parseFloat(cs.fontSize)), sample: text.slice(0, 48) };
  });

  // Photographs. An img inside anything matching .photo-plate, measured with
  // the document at the top so a rect top IS the distance from the top of the
  // page.
  const plates = [...document.querySelectorAll('.photo-plate img, img.photo-plate')].map((img, index) => {
    const r = img.getBoundingClientRect();
    return {
      index,
      top: round1(r.top),
      width: round1(r.width),
      height: round1(r.height),
      areaShare: (r.width * r.height) / (vw * vh),
      src: String(img.getAttribute('src') || '').slice(-56),
    };
  });

  // Headers, with their nesting recorded. A block theme routinely wraps the
  // site header in a template-part <header>, so the document carries TWO
  // nested <header> elements of the same height where the reader sees one
  // band. Every one of them is reported and every one is judged on its own,
  // so a tall banner cannot hide inside a short wrapper, and the nesting is
  // stated in the denominator so nobody reads two rows as two headers.
  const headerEls = [...document.querySelectorAll('header')];
  const headers = headerEls.map((h, index) => {
    const r = h.getBoundingClientRect();
    const container = headerEls.findIndex((other) => other !== h && other.contains(h));
    return {
      index,
      height: round1(r.height),
      top: round1(r.top),
      nestedInside: container,
      outermost: container === -1,
      className: String(h.className || '').slice(0, 48),
    };
  });

  // Service entries. An anchor under <main> and outside any <nav> whose text
  // names one of the six. The company name is excluded explicitly because it
  // ENDS in the word Framing, and an h1 wrapped in a home link would
  // otherwise satisfy the Framing service on its own.
  const mainRoot = document.querySelector('main') || document.body;
  const mainAnchors = [...mainRoot.querySelectorAll('a[href]')].filter((a) => a.closest('nav') === null);
  const companyRe = new RegExp(escapeRe(companyName), 'i');
  const services = serviceNames.map((name) => {
    const re = new RegExp(`(^|[^a-zA-Z])${escapeRe(name)}([^a-zA-Z]|$)`, 'i');
    const matches = mainAnchors
      .filter((a) => { const t = norm(a.textContent); return re.test(t) && !companyRe.test(t); })
      .map((a) => ({ text: norm(a.textContent).slice(0, 48), href: String(a.getAttribute('href') || '') }));
    return { name, matches };
  });

  // Section headings under <main>, and the left edge each one is set on.
  //
  // WHAT COUNTS AS A SECTION HEADING, argued rather than assumed: h1 and h2.
  // Those are the elements that START a section, so their left edge is the
  // page's spine and a reader reads them as a column. h3 and below sit INSIDE
  // a section's own content, in a card, a list item or a figure, where the
  // left edge is a property of that component and not of the page. Selection
  // is by tag name and by nothing else: this rod never picks its subjects by
  // the edge it is about to judge them on.
  //
  // The edge measured is the left of the heading's own CONTENT box, which is
  // the left of the column it is set in. That is the honest edge for a
  // centred heading too, whose glyphs start wherever the sentence length puts
  // them while the column it belongs to has not moved. The glyph left is
  // recorded beside it for the reader of a failure.
  //
  // THE BAND EXCEPTION. A heading on a different edge is legitimate when it
  // sits inside a deliberate visual band, so every heading records the nearest
  // ancestor that paints a background colour of its own, different from the
  // page background. Nothing else counts as a band: an ancestor that merely
  // sits at a different width is exactly the defect this contract is about.
  const bgOf = (el) => getComputedStyle(el).backgroundColor;
  const isTransparent = (c) => { const s = String(c).replace(/\s+/g, ''); return s === 'transparent' || s === 'rgba(0,0,0,0)'; };
  let pageBackground = 'rgba(0, 0, 0, 0)';
  for (const root of [document.body, document.documentElement]) {
    if (root === null) continue;
    const c = bgOf(root);
    if (!isTransparent(c)) { pageBackground = c; break; }
  }
  const headingRoot = document.querySelector('main');
  const headings = (headingRoot === null ? [] : [...headingRoot.querySelectorAll('h1, h2')])
    .filter((h) => visible(h) && norm(h.textContent) !== '')
    .map((h, index) => {
      const r = h.getBoundingClientRect();
      const cs = getComputedStyle(h);
      const boxLeft = round1(r.left + parseFloat(cs.borderLeftWidth || '0') + parseFloat(cs.paddingLeft || '0'));
      const range = document.createRange();
      range.selectNodeContents(h);
      const glyphRects = [...range.getClientRects()].filter((rc) => rc.height > 1);
      const glyphLeft = glyphRects.length > 0 ? round1(Math.min(...glyphRects.map((rc) => rc.left))) : boxLeft;
      let band = null;
      for (let el = h.parentElement; el !== null && el !== document.documentElement; el = el.parentElement) {
        const c = bgOf(el);
        if (!isTransparent(c) && c !== pageBackground) {
          band = { tag: String(el.tagName || '').toLowerCase(), className: String(el.className || '').slice(0, 40), color: String(c) };
          break;
        }
      }
      return {
        index,
        level: String(h.tagName || '').toLowerCase(),
        text: norm(h.textContent).slice(0, 40),
        boxLeft,
        glyphLeft,
        textAlign: String(cs.textAlign || ''),
        band,
      };
    });

  const bodyText = document.body ? String(document.body.innerText || '') : '';
  const nameOccurrences = (bodyText.match(new RegExp(escapeRe(companyName), 'g')) || []).length;

  // Typefaces and the rendered type scale, over every element that actually
  // renders text of its own. Declared tiers that appear nowhere on the page
  // are deliberately invisible here: this measures what renders.
  const textElements = [...document.querySelectorAll('body *')].filter((el) => ownText(el) && visible(el));
  const familyCounts = new Map();
  const sizeCounts = new Map();
  for (const el of textElements) {
    const cs = getComputedStyle(el);
    const family = cs.fontFamily.split(',')[0].replace(/^["']|["']$/g, '').trim();
    familyCounts.set(family, (familyCounts.get(family) || 0) + 1);
    const px = round1(parseFloat(cs.fontSize));
    sizeCounts.set(px, (sizeCounts.get(px) || 0) + 1);
  }
  const loadedFamilies = [];
  const declaredFaces = [];
  document.fonts.forEach((face) => {
    const family = String(face.family || '').replace(/^["']|["']$/g, '').trim();
    declaredFaces.push(`${family} (${face.status})`);
    if (face.status === 'loaded') loadedFamilies.push(family);
  });

  // Body copy is the size most of the main-column prose is actually SET in,
  // weighted by characters rather than by element count, so one short caption
  // paragraph cannot masquerade as the body tier.
  const bodyWeights = new Map();
  for (const p of document.querySelectorAll('main p')) {
    const text = norm(p.textContent);
    if (text === '' || !visible(p)) continue;
    const px = round1(parseFloat(getComputedStyle(p).fontSize));
    bodyWeights.set(px, (bodyWeights.get(px) || 0) + text.length);
  }
  let bodyPx = null;
  let bodyChars = 0;
  for (const [px, chars] of bodyWeights) if (chars > bodyChars) { bodyPx = px; bodyChars = chars; }
  const h1Sizes = [...document.querySelectorAll('h1')]
    .filter((el) => visible(el) && norm(el.textContent) !== '')
    .map((el) => round1(parseFloat(getComputedStyle(el).fontSize)));

  // Navigation. The primary navigation is the nav inside the header; a footer
  // link column is a different animal and this contract is not about it.
  const headerNavs = [...document.querySelectorAll('header nav')];
  const navRoots = headerNavs.length > 0 ? headerNavs : [...document.querySelectorAll('nav')];
  const navRegions = navRoots.map((nav, index) => {
    const links = [...nav.querySelectorAll('a[href]')].filter(visible);
    const tops = links.map((a) => Math.round(a.getBoundingClientRect().top)).sort((a, b) => a - b);
    const rows = [];
    for (const t of tops) if (rows.length === 0 || t - rows[rows.length - 1] > rowTolerance) rows.push(t);
    return { index, source: headerNavs.length > 0 ? 'header nav' : 'nav', links: links.length, rows: rows.length, rowTops: rows };
  });

  // Something actionable. A phone number counts wherever it sits, because for
  // a framing contractor the phone number IS the conversion. A contact call
  // to action counts only outside the navigation: a nav item is a way to
  // browse, not an invitation to act.
  const anchors = [...document.querySelectorAll('a[href]')].filter(visible);
  const describe = (a, kind) => {
    const r = a.getBoundingClientRect();
    return { kind, top: round1(r.top), height: round1(r.height), text: norm(a.textContent).slice(0, 40), href: String(a.getAttribute('href') || '').slice(0, 60) };
  };
  const telLinks = anchors.filter((a) => /^tel:/i.test(a.getAttribute('href') || '')).map((a) => describe(a, 'tel'));
  const ctaLinks = anchors
    .filter((a) => a.closest('nav') === null)
    .filter((a) => {
      const href = String(a.getAttribute('href') || '');
      const text = norm(a.textContent);
      return /^mailto:/i.test(href)
        || /\/contact\/?($|[?#])/.test(href)
        || /(get in touch|contact us|call us|request a (bid|quote|estimate)|get a (bid|quote|estimate)|free estimate|start a project)/i.test(text);
    })
    .map((a) => describe(a, 'cta'));

  return {
    viewport: { innerWidth: vw, innerHeight: vh, scrollY: window.scrollY, documentHeight: document.documentElement.scrollHeight },
    paragraphs,
    plates,
    headers,
    headings,
    headingScope: { mainPresent: headingRoot !== null, pageBackground, candidates: headingRoot === null ? 0 : headingRoot.querySelectorAll('h1, h2').length },
    services,
    mainAnchorCount: mainAnchors.length,
    name: { occurrences: nameOccurrences, textLength: bodyText.length },
    fonts: { size: document.fonts.size, loadedFamilies, declaredFaces, usedFamilies: [...familyCounts], textElementCount: textElements.length },
    type: { bodyPx, bodyChars, bodyWeights: [...bodyWeights], sizes: [...sizeCounts].sort((a, b) => a[0] - b[0]), h1Sizes, textElementCount: textElements.length },
    navRegions,
    actionables: { tel: telLinks, cta: ctaLinks, anchorCount: anchors.length },
  };
};

// The viewport as the PAGE sees it. This is the only source of the numbers
// every threshold below is derived from: the object the caller passed to
// browser.viewport() records what was ASKED for, and asking is not measuring.
const REPORT_VIEWPORT = () => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  scrollY: window.scrollY,
  documentHeight: document.documentElement.scrollHeight,
});

// One door to every reading: navigate, settle the lazy images, snapshot, and
// refuse to return anything measured at a viewport nobody asked for.
// The label, not the url, is what every message below prints: a fixture's url
// is an entire encoded document and would bury the reading in noise.
//
// THE VIEWPORT MUST SURVIVE THE TRIP OUT OF THE PAGE. The measurement code
// runs inside the browser, where window.innerWidth and window.innerHeight
// exist. Every threshold is applied on the node side, where they do not. An
// earlier cut of this file spread the REQUESTED {width, height} over the
// MEASURED {innerWidth, innerHeight, documentHeight} on the way out, and the
// judgements silently received undefined for all three. The damage is not a
// bad number, it is a dead predicate: a limit of NaN flags nothing, so a
// 544px header in a 900px viewport passed a 15 percent budget, and a fold at
// undefined contains nothing, so no page could ever put an action above it.
// The returned viewport therefore carries both, under names that cannot be
// confused: width and height are what was asked for, innerWidth, innerHeight
// and documentHeight are what the page reported.
async function snapshotAt(url, viewport, label) {
  const browser = await browserOrFail();
  await browser.viewport(viewport.width, viewport.height);
  await browser.goto(url);
  const settle = await browser.evaluate(SETTLE_IMAGES);
  const snapshot = await browser.evaluate(PAGE_SNAPSHOT, SERVICES, COMPANY_NAME, ROW_TOLERANCE_PX, LINE_TOP_TOLERANCE_PX);
  const where = `${label} at ${vpLabel(viewport)}`;
  assertViewportMatches(snapshot.viewport, viewport, where);
  const reported = await browser.evaluate(REPORT_VIEWPORT);
  assertViewportMatches(reported, viewport, `${where}, re-read after the snapshot`);
  const measured = {
    width: viewport.width,
    height: viewport.height,
    innerWidth: reported.innerWidth,
    innerHeight: reported.innerHeight,
    scrollY: reported.scrollY,
    documentHeight: reported.documentHeight,
  };
  return { ...snapshot, settle, label, requested: { ...viewport }, viewport: measured };
}

// A fixture page, navigated to in the SAME real browser, so a control rod
// exercises real layout rather than string matching.
const fixture = (html) => `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;

// ===========================================================================
// HTTP, for the one contract that has to leave the browser: a service link
// has to resolve to a page, and a page is a thing the server answers.
// ===========================================================================

const REQUEST_TIMEOUT_MS = 15000;

function requestOnce(target) {
  return new Promise((resolve, reject) => {
    const url = new URL(target, BASE_URL);
    const req = http.get({
      hostname: url.hostname,
      port: url.port || 80,
      path: `${url.pathname}${url.search}`,
      headers: { 'user-agent': 'groves-live-look-rod' },
    }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf8');
        resolve({ status: res.statusCode, location: res.headers.location || null, body, bytes: Buffer.byteLength(body) });
      });
      res.on('error', reject);
    });
    req.setTimeout(REQUEST_TIMEOUT_MS, () => { req.destroy(new Error(`no response from ${BASE_URL} within ${REQUEST_TIMEOUT_MS}ms`)); });
    req.on('error', reject);
  });
}

async function fetchOrFail(target) {
  const chain = [];
  let current = target;
  for (let hop = 0; hop <= 3; hop += 1) {
    let res = null;
    let failure = null;
    try {
      res = await requestOnce(current);
    } catch (err) {
      failure = err;
    }
    if (failure !== null) {
      assert.fail(`the stack at ${BASE_URL} did not answer ${target}: ${failure.message}. This rod does not skip: an unmeasured site is a failed measurement, not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
    }
    chain.push(`${current} -> ${res.status}`);
    if (res.status >= 300 && res.status < 400 && res.location) { current = res.location; continue; }
    return { ...res, path: target, chain };
  }
  return { status: 508, location: null, body: '', bytes: 0, path: target, chain };
}

// ===========================================================================
// Pure judgements. Every one reports its own denominator, every one fails
// loudly when it examined nothing, and not one of them selects the elements
// it examines by the value it is guarding.
// ===========================================================================

// --- guarantee three: no threshold is derived from a non-number ------------
//
// Every judgement that needs the viewport takes it through this door. A
// threshold derived from undefined is NaN, and a comparison against NaN is
// false, which is the worst failure mode a rod can have because it is false
// in BOTH directions and each direction hides a different thing:
//   - "is this header too tall" becomes "is 544 > NaN", which is false, so a
//     header covering 60 percent of the screen PASSES a 15 percent budget and
//     the contract greens forever while measuring nothing;
//   - "is this link above the fold" becomes "is 16 < NaN", which is also
//     false, so nothing is ever above the fold and the contract REDS forever,
//     including on a page that is perfectly fixed.
// A rod that cannot fail and a rod that cannot pass are the same defect. So a
// reading with no usable viewport yields no verdict at all: it throws.

function viewportOf(snapshot) {
  const label = snapshot && snapshot.label ? snapshot.label : '(an unlabelled reading)';
  const vp = snapshot ? snapshot.viewport : null;
  const needed = ['innerWidth', 'innerHeight', 'documentHeight'];
  const unusable = needed.filter((k) => !vp || typeof vp[k] !== 'number' || !Number.isFinite(vp[k]) || vp[k] <= 0);
  if (unusable.length > 0) {
    const seen = needed.map((k) => `${k}=${vp ? String(vp[k]) : 'no viewport object at all'}`).join(', ');
    throw new Error(`instrument FAILED on ${label}: the reading carries no usable viewport, ${unusable.length} of ${needed.length} quantit(ies) are not a positive finite number (${seen}). Every threshold in this file is derived from the measured viewport, so this reading can only produce comparisons against NaN, which are false whether the page is defective or fixed. No verdict is returned from it.`);
  }
  return vp;
}

// Every judgement in this file is published through this seal. A diagnostic
// that prints "undefined" or "NaN" is not a cosmetic blemish: it is a receipt
// proving that the quantity the predicate beside it compared against was not
// a number, so the verdict next to it means nothing regardless of which way
// it points. A poisoned message is therefore refused rather than reported.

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

// --- line length -----------------------------------------------------------

function judgeLineLengthRaw(snapshot) {
  const where = `at ${vpLabel(snapshot.viewport)} on ${snapshot.label}`;
  const withText = snapshot.paragraphs.filter((p) => p.chars > 0);
  if (withText.length === 0) {
    return { ok: false, message: `${where}: examined 0 paragraph(s) carrying text under <main> - a line-length measurement over nothing is not a pass` };
  }
  const widest = Math.max(...withText.map((p) => p.contentWidth));
  if (!(widest > 0)) {
    return { ok: false, message: `${where}: examined ${withText.length} paragraph(s) under <main> and the widest paragraph box is ${widest}px, so no box was laid out and there is nothing to measure` };
  }
  const included = withText.filter((p) => p.contentWidth >= widest * MEASURE_INCLUSION);
  const excluded = withText.filter((p) => p.contentWidth < widest * MEASURE_INCLUSION);
  const wrapped = included.filter((p) => p.lineBoxes >= 2);
  const single = included.filter((p) => p.lineBoxes === 1);
  const denominator = `${where}: examined ${withText.length} paragraph(s) carrying text under <main>; the widest paragraph box is ${widest}px, ${included.length} paragraph(s) sit in a box at least ${Math.round(MEASURE_INCLUSION * 100)} percent of that width and ${excluded.length} narrower one(s) were excluded as card or column copy (widths ${excluded.map((p) => `${p.contentWidth}px`).join(', ') || 'none'}); of the ${included.length} included, ${wrapped.length} wrap to two or more line boxes and ${single.length} fit on a single line`;
  if (included.length === 0) {
    return { ok: false, message: `${denominator} - nothing was included, so nothing was measured and this must not read as a pass` };
  }
  if (wrapped.length === 0) {
    return { ok: false, message: `${denominator} - not one included paragraph wraps, so the column measure was never exercised; characters per line on an unwrapped paragraph is a property of the sentence and this must not read as a pass` };
  }
  const problems = [];
  for (const p of wrapped) {
    const cpl = p.chars / p.lineBoxes;
    if (cpl < MIN_CPL || cpl > MAX_CPL) {
      problems.push(`paragraph #${p.index} ("${p.sample}") sets ${cpl.toFixed(1)} characters per line: ${p.chars} characters over ${p.lineBoxes} real line boxes in a ${p.contentWidth}px box at ${p.fontSize}px`);
    }
  }
  // A single-line paragraph cannot be too SHORT a measure, but it can prove
  // one that is far too wide, so the upper bound still applies to it.
  for (const p of single) {
    if (p.chars > MAX_CPL) {
      problems.push(`paragraph #${p.index} ("${p.sample}") fits ${p.chars} characters on one line in a ${p.contentWidth}px box at ${p.fontSize}px, so the measure is at least ${p.chars} characters wide`);
    }
  }
  if (problems.length > 0) {
    return { ok: false, message: `${denominator}; ${wrapped.length + single.length - problems.length} of ${wrapped.length + single.length} included paragraph(s) set between ${MIN_CPL} and ${MAX_CPL} characters per line; failures: ${problems.join('; ')}` };
  }
  return { ok: true, message: `${denominator}; every included paragraph sets between ${MIN_CPL} and ${MAX_CPL} characters per line` };
}

const judgeLineLength = sealed('judgeLineLength', judgeLineLengthRaw);

// --- a photograph above the fold, at a size worth looking at ---------------

function judgePhotoAboveFoldRaw(snapshots) {
  if (snapshots.length === 0) return { ok: false, message: 'measured 0 viewport(s) - a photograph check over nothing is not a pass' };
  const parts = [];
  let failed = false;
  for (const snap of snapshots) {
    const vp = viewportOf(snap);
    const vh = vp.innerHeight;
    const vw = vp.innerWidth;
    const plates = snap.plates;
    if (plates.length === 0) {
      failed = true;
      parts.push(`at ${vpLabel(snap.viewport)}: examined 0 image(s) inside .photo-plate on ${snap.label} - a site for a builder that renders no photograph at all is not a passing state, and a check over zero images measures nothing`);
      continue;
    }
    const qualifying = plates.filter((p) => p.top < vh && p.top + p.height > 0 && p.width >= MIN_PHOTO_WIDTH && p.areaShare >= MIN_PHOTO_AREA_SHARE);
    const detail = plates.map((p) => `#${p.index} top ${p.top}px, ${p.width}x${p.height} (${(p.areaShare * 100).toFixed(1)} percent of the viewport, ...${p.src})`).join('; ');
    if (qualifying.length === 0) {
      failed = true;
      parts.push(`at ${vpLabel(snap.viewport)}: examined ${plates.length} image(s) inside .photo-plate, 0 of ${plates.length} are visible without scrolling at ${MIN_PHOTO_WIDTH}px or wider covering at least ${Math.round(MIN_PHOTO_AREA_SHARE * 100)} percent of the ${vw}x${vh} viewport area: ${detail}`);
    } else {
      parts.push(`at ${vpLabel(snap.viewport)}: examined ${plates.length} image(s) inside .photo-plate, ${qualifying.length} of ${plates.length} qualify: ${detail}`);
    }
  }
  return { ok: !failed, message: parts.join(' | ') };
}

const judgePhotoAboveFold = sealed('judgePhotoAboveFold', judgePhotoAboveFoldRaw);

// --- header restraint ------------------------------------------------------
//
// Nesting is the trap here. A block theme wraps the site header in a
// template-part <header>, so the document holds two <header> elements of the
// same height where the reader sees one band. Every element is judged on its
// own height, so a violating banner cannot hide inside a wrapper that happens
// to be within budget, and the denominator states how many of the elements
// counted are nested inside another, so two rows are never read as two bands.

function judgeHeaderHeightRaw(snapshot) {
  const vh = viewportOf(snapshot).innerHeight;
  const budget = vh * MAX_HEADER_SHARE;
  const headers = snapshot.headers;
  const limit = Math.round(MAX_HEADER_SHARE * 100);
  const where = `at ${vpLabel(snapshot.viewport)} on ${snapshot.label}`;
  if (headers.length === 0) {
    return { ok: false, message: `${where}: examined 0 <header> element(s) - there is no header to measure, and measuring nothing is not a pass` };
  }
  const outermost = headers.filter((h) => h.outermost);
  const nested = headers.filter((h) => !h.outermost);
  const detail = headers.map((h) => `#${h.index} (class "${h.className}", ${h.outermost ? 'outermost' : `nested inside #${h.nestedInside}`}) is ${h.height}px, ${((h.height / vh) * 100).toFixed(1)} percent of the ${vh}px viewport`).join('; ');
  const denominator = `${where}: examined ${headers.length} <header> element(s) in the document, ${outermost.length} outermost and ${nested.length} nested inside another header, against a budget of ${limit} percent of viewport height (${budget.toFixed(0)}px of ${vh}px)`;
  const over = headers.filter((h) => h.height > budget);
  if (over.length > 0) {
    return { ok: false, message: `${denominator}; ${headers.length - over.length} of ${headers.length} are within it and ${over.length} exceed it, each judged on its own height so a tall banner cannot hide inside a wrapper that fits: ${detail}` };
  }
  return { ok: true, message: `${denominator}; all ${headers.length} are within it: ${detail}` };
}

const judgeHeaderHeight = sealed('judgeHeaderHeight', judgeHeaderHeightRaw);

// --- the services are links ------------------------------------------------

function judgeServiceLinksRaw(snapshot) {
  const services = snapshot.services;
  const where = `at ${vpLabel(snapshot.viewport)} on ${snapshot.label}`;
  if (services.length !== SERVICES.length) {
    return { ok: false, message: `${where}: the reading carries ${services.length} service entr(ies) where ${SERVICES.length} were asked for, so the denominator is wrong and nothing can be concluded` };
  }
  const linked = services.filter((s) => s.matches.length > 0);
  const missing = services.filter((s) => s.matches.length === 0);
  const hrefs = linked.map((s) => s.matches[0].href);
  const detail = services.map((s) => `${s.name}: ${s.matches.length} anchor(s)${s.matches.length > 0 ? ` -> ${s.matches.map((m) => m.href).join(', ')}` : ''}`).join('; ');
  const denominator = `${where}: examined ${snapshot.mainAnchorCount} anchor(s) under <main> and outside any <nav>, looking for each of the ${SERVICES.length} service names; ${linked.length} of ${SERVICES.length} are carried by at least one anchor`;
  if (missing.length > 0) {
    return { ok: false, message: `${denominator}; not linked: ${missing.map((s) => s.name).join(', ')} (${detail})` };
  }
  const distinct = new Set(hrefs.map((h) => h.replace(/\/$/, '')));
  if (distinct.size !== SERVICES.length) {
    return { ok: false, message: `${denominator}, but those ${SERVICES.length} anchors point at only ${distinct.size} distinct target(s), so at least two services share a page rather than each having its own: ${detail}` };
  }
  return { ok: true, message: `${denominator}, each pointing at its own distinct target: ${detail}`, hrefs };
}

const judgeServiceLinks = sealed('judgeServiceLinks', judgeServiceLinksRaw);

function judgeServiceRoutesRaw(results, control) {
  if (results.length === 0) {
    return { ok: false, message: 'requested 0 service url(s) - a routing check over nothing is not a pass' };
  }
  if (!control || control.status === 200) {
    return { ok: false, message: `the must-not-exist control ${control ? control.path : '(none)'} answered HTTP ${control ? control.status : 'nothing'}, so this server answers 200 to a slug that cannot exist and "the service link resolves 200" proves nothing about the ${results.length} service url(s) below` };
  }
  const bad = results.filter((r) => r.status !== 200);
  const denominator = `requested all ${results.length} service url(s) taken from the anchors on the homepage, against a must-not-exist control ${control.path} that answered HTTP ${control.status}`;
  if (bad.length > 0) {
    return { ok: false, message: `${denominator}: ${results.length - bad.length} of ${results.length} answered HTTP 200; failures: ${bad.map((r) => `${r.path} answered HTTP ${r.status} over chain ${r.chain.join(' | ')}`).join('; ')}` };
  }
  const sameAsControl = results.filter((r) => r.body === control.body);
  if (sameAsControl.length > 0) {
    return { ok: false, message: `${denominator}: all ${results.length} answered HTTP 200, but ${sameAsControl.length} of them returned exactly the control's bytes (${sameAsControl.map((r) => r.path).join(', ')}), so those urls are not pages of their own` };
  }
  return { ok: true, message: `${denominator}: all ${results.length} answered HTTP 200 with content of their own` };
}

const judgeServiceRoutes = sealed('judgeServiceRoutes', judgeServiceRoutesRaw);

// --- the name is not repeated ----------------------------------------------

function judgeNameRepetitionRaw(snapshot) {
  const { occurrences, textLength } = snapshot.name;
  const where = `at ${vpLabel(snapshot.viewport)} on ${snapshot.label}`;
  if (textLength === 0) {
    return { ok: false, message: `${where}: the rendered document text is 0 characters long, so nothing was read and a count of ${occurrences} means nothing` };
  }
  if (occurrences === 0) {
    return { ok: false, message: `${where}: read ${textLength} character(s) of rendered document text and found the name "${COMPANY_NAME}" 0 times - the reader cannot see whose site this is` };
  }
  if (occurrences > MAX_NAME_OCCURRENCES) {
    return { ok: false, message: `${where}: read ${textLength} character(s) of rendered document text and found the name "${COMPANY_NAME}" ${occurrences} time(s), where at most ${MAX_NAME_OCCURRENCES} belong; saying it in the header lockup, again as the headline and again in the footer reads as filler rather than as identity` };
  }
  return { ok: true, message: `${where}: read ${textLength} character(s) of rendered document text and found the name "${COMPANY_NAME}" ${occurrences} time(s), within the limit of ${MAX_NAME_OCCURRENCES}` };
}

const judgeNameRepetition = sealed('judgeNameRepetition', judgeNameRepetitionRaw);

// --- the declared typefaces actually render --------------------------------

function judgeTypefacesRaw(reading, where) {
  const { size, loadedFamilies, usedFamilies, textElementCount, declaredFaces } = reading;
  if (textElementCount === 0 || usedFamilies.length === 0) {
    return { ok: false, message: `${where}: examined ${textElementCount} element(s) rendering text of their own in ${usedFamilies.length} distinct first-choice famil(ies) - a typeface check over nothing is not a pass` };
  }
  const loaded = new Set(loadedFamilies.map((f) => f.toLowerCase()));
  const unserved = [];
  for (const [family, count] of usedFamilies) {
    const key = family.toLowerCase();
    if (SYSTEM_FAMILIES.has(key) || loaded.has(key)) continue;
    unserved.push(`"${family}" (first choice on ${count} element(s))`);
  }
  const denominator = `${where}: examined ${textElementCount} element(s) rendering text of their own, in ${usedFamilies.length} distinct first-choice famil(ies) (${usedFamilies.map(([f, n]) => `"${f}" x${n}`).join(', ')}); document.fonts carries ${size} face(s) (${declaredFaces && declaredFaces.length > 0 ? declaredFaces.join(', ') : 'none'}), ${loaded.size} of them loaded`;
  if (unserved.length > 0) {
    return { ok: false, message: `${denominator}; ${usedFamilies.length - unserved.length} of ${usedFamilies.length} famil(ies) are either a generic or system stack or have a loaded face; the page asks the browser for ${unserved.join(', ')} and nothing serves them, so the reader sees a fallback the designer never chose` };
  }
  return { ok: true, message: `${denominator}; every one of the ${usedFamilies.length} famil(ies) is either a generic or system stack or has a loaded face` };
}

const judgeTypefaces = sealed('judgeTypefaces', judgeTypefacesRaw);

// --- the type scale has a floor, not just a shape --------------------------

function judgeTypeScaleRaw(reading, where) {
  const { bodyPx, bodyChars, sizes, h1Sizes, textElementCount } = reading;
  if (textElementCount === 0 || sizes.length === 0) {
    return { ok: false, message: `${where}: examined ${textElementCount} element(s) rendering text of their own across ${sizes.length} distinct rendered size(s) - a type-scale check over nothing is not a pass` };
  }
  if (bodyPx === null) {
    return { ok: false, message: `${where}: found no paragraph carrying text under <main>, so there is no body tier to measure the rest of the scale against` };
  }
  const tiers = sizes.map(([px]) => px);
  const denominator = `${where}: examined ${textElementCount} element(s) rendering text of their own; the rendered scale is ${sizes.map(([px, n]) => `${px}px x${n}`).join(', ')}; body copy is ${bodyPx}px (the size ${bodyChars} character(s) of main-column prose are set in); h1 renders at ${h1Sizes.length > 0 ? h1Sizes.map((s) => `${s}px`).join(', ') : 'no h1 at all'}`;
  const problems = [];

  if (bodyPx < MIN_BODY_PX || bodyPx > MAX_BODY_PX) {
    problems.push(`body copy computes to ${bodyPx}px, outside ${MIN_BODY_PX} to ${MAX_BODY_PX}px inclusive`);
  }
  const smallest = Math.min(...tiers);
  if (smallest > bodyPx * SMALL_TIER_RATIO) {
    problems.push(`the smallest tier that actually renders anywhere on the page is ${smallest}px, above ${SMALL_TIER_RATIO} times body (${(bodyPx * SMALL_TIER_RATIO).toFixed(2)}px), so there is no caption or meta tier in use; a tier declared in the theme but rendered nowhere does not count`);
  }
  if (h1Sizes.length === 0) {
    problems.push('no h1 renders text on this page, so the headline tier cannot be measured');
  } else {
    const smallestH1 = Math.min(...h1Sizes);
    if (smallestH1 < bodyPx * MIN_H1_RATIO) {
      problems.push(`h1 renders at ${smallestH1}px, below ${MIN_H1_RATIO} times body (${(bodyPx * MIN_H1_RATIO).toFixed(1)}px)`);
    }
  }
  const collisions = [];
  for (let i = 1; i < tiers.length; i += 1) {
    if (tiers[i] < tiers[i - 1] * MIN_TIER_SEPARATION) collisions.push(`${tiers[i - 1]}px and ${tiers[i]}px are ${(((tiers[i] / tiers[i - 1]) - 1) * 100).toFixed(1)} percent apart`);
  }
  if (collisions.length > 0) {
    problems.push(`adjacent rendered tiers sit closer than ${Math.round((MIN_TIER_SEPARATION - 1) * 100)} percent: ${collisions.join('; ')}`);
  }

  if (problems.length > 0) {
    return { ok: false, message: `${denominator}; ${4 - problems.length} of 4 limbs hold; failures: ${problems.join(' | ')}` };
  }
  return { ok: true, message: `${denominator}; all 4 limbs hold: body inside ${MIN_BODY_PX} to ${MAX_BODY_PX}px, a used tier at or below ${SMALL_TIER_RATIO} times body, h1 at least ${MIN_H1_RATIO}x body, and no two adjacent tiers within ${Math.round((MIN_TIER_SEPARATION - 1) * 100)} percent` };
}

const judgeTypeScale = sealed('judgeTypeScale', judgeTypeScaleRaw);

// --- the nav is a nav, not an index ----------------------------------------

function judgeNavRowsRaw(snapshot) {
  const regions = snapshot.navRegions;
  const where = `at ${vpLabel(snapshot.viewport)} on ${snapshot.label}`;
  if (regions.length === 0) {
    return { ok: false, message: `${where}: examined 0 navigation region(s) - there is no navigation to measure, and measuring nothing is not a pass` };
  }
  const empty = regions.filter((r) => r.links === 0);
  if (empty.length === regions.length) {
    return { ok: false, message: `${where}: examined ${regions.length} navigation region(s) carrying 0 visible link(s) in total, so no row can be counted and this must not read as a pass` };
  }
  const detail = regions.map((r) => `${r.source} #${r.index + 1} carries ${r.links} visible link(s) across ${r.rows} row(s) (tops ${r.rowTops.join(', ')})`).join('; ');
  const over = regions.filter((r) => r.rows > MAX_NAV_ROWS);
  if (over.length > 0) {
    return { ok: false, message: `${where}: examined ${regions.length} navigation region(s) against a budget of ${MAX_NAV_ROWS} row(s), ${regions.length - over.length} of ${regions.length} are within it: ${detail} - a navigation that wraps into a block of rows has stopped being a navigation and become an index of the site` };
  }
  return { ok: true, message: `${where}: examined ${regions.length} navigation region(s), all ${regions.length} wrap to at most ${MAX_NAV_ROWS} row(s): ${detail}` };
}

const judgeNavRows = sealed('judgeNavRows', judgeNavRowsRaw);

// --- the layout uses the width ---------------------------------------------
//
// The primary photo band is defined as the WIDEST image inside .photo-plate
// rendered on the homepage. It is the band the reader's eye lands on, and it
// is the one thing on this page whose width is a design decision rather than
// a consequence of a sentence.

function judgeWidthUseRaw(narrow, wide) {
  const nvp = viewportOf(narrow);
  const wvp = viewportOf(wide);
  const where = `${narrow.label} measured at ${vpLabel(narrow.viewport)} and ${vpLabel(wide.viewport)}`;
  if (narrow.plates.length === 0 || wide.plates.length === 0) {
    return { ok: false, message: `${where}: examined ${narrow.plates.length} image(s) inside .photo-plate at the narrow viewport and ${wide.plates.length} at the wide one - a width comparison over zero images measures nothing` };
  }
  const widestNarrow = Math.max(...narrow.plates.map((p) => p.width));
  const widestWide = Math.max(...wide.plates.map((p) => p.width));
  const firstWide = wide.plates[0];
  const share = firstWide.width / wvp.innerWidth;
  const denominator = `${where}: examined ${narrow.plates.length} and ${wide.plates.length} image(s) inside .photo-plate; the widest band renders ${widestNarrow}px at ${vpLabel(narrow.viewport)} and ${widestWide}px at ${vpLabel(wide.viewport)}; the document is ${nvp.documentHeight}px and ${wvp.documentHeight}px tall respectively; the first photograph renders ${firstWide.width}px wide at ${vpLabel(wide.viewport)}, ${(share * 100).toFixed(1)} percent of the ${wvp.innerWidth}px viewport`;
  const problems = [];
  if (!(widestWide > widestNarrow)) {
    problems.push(`the primary photo band is ${widestWide}px at ${vpLabel(wide.viewport)} against ${widestNarrow}px at ${vpLabel(narrow.viewport)}, so the extra ${wvp.innerWidth - nvp.innerWidth}px of viewport is discarded rather than used`);
  }
  if (share < MIN_WIDE_PHOTO_SHARE) {
    problems.push(`the first photograph takes ${(share * 100).toFixed(1)} percent of the wide viewport, below ${Math.round(MIN_WIDE_PHOTO_SHARE * 100)} percent`);
  }
  if (problems.length > 0) {
    return { ok: false, message: `${denominator}; ${2 - problems.length} of 2 limbs hold; failures: ${problems.join(' | ')}` };
  }
  return { ok: true, message: `${denominator}; both limbs hold` };
}

const judgeWidthUse = sealed('judgeWidthUse', judgeWidthUseRaw);

// --- something actionable above the fold -----------------------------------

function judgeActionAboveFoldRaw(snapshots) {
  if (snapshots.length === 0) return { ok: false, message: 'measured 0 viewport(s) - an above-the-fold check over nothing is not a pass' };
  const parts = [];
  let failed = false;
  for (const snap of snapshots) {
    const vp = viewportOf(snap);
    const vh = vp.innerHeight;
    const candidates = [...snap.actionables.tel, ...snap.actionables.cta];
    if (candidates.length === 0) {
      failed = true;
      parts.push(`at ${vpLabel(snap.viewport)}: examined ${snap.actionables.anchorCount} visible anchor(s) on ${snap.label} and found 0 phone link(s) and 0 contact call(s) to action anywhere in the document - there is nothing for the reader to act on at all`);
      continue;
    }
    const above = candidates.filter((c) => c.top < vh && c.top + c.height > 0);
    const detail = candidates.map((c) => `${c.kind} "${c.text}" (${c.href}) at y=${c.top}`).join('; ');
    if (above.length === 0) {
      failed = true;
      parts.push(`at ${vpLabel(snap.viewport)}: examined ${snap.actionables.anchorCount} visible anchor(s), of which ${candidates.length} are a phone link or a contact call to action, and 0 of those ${candidates.length} sit above the ${vh}px fold in a ${vp.documentHeight}px document: ${detail} - this is a framing contractor, and the phone number is the conversion`);
    } else {
      parts.push(`at ${vpLabel(snap.viewport)}: examined ${snap.actionables.anchorCount} visible anchor(s), of which ${candidates.length} are a phone link or a contact call to action and ${above.length} of those sit above the ${vh}px fold: ${detail}`);
    }
  }
  return { ok: !failed, message: parts.join(' | ') };
}

const judgeActionAboveFold = sealed('judgeActionAboveFold', judgeActionAboveFoldRaw);

// --- the section headings sit on one edge ----------------------------------
//
// WHY THIS CONTRACT EXISTS. Nine of the contracts above passed on the
// redesigned page and a hostile human read still found this in four seconds:
// three sibling section headings, two different left margins, and the odd one
// out standing on nothing that explains it. Measured on the live site, the
// headings under <main> sit at 112px and 416px at 1440x900 and at 352px and
// 656px at 1920x1080. Nothing about the wider one reads as a decision, so it
// reads as a mistake, and a misalignment is the class of thing a client reacts
// to before reading a word.
//
// AND WHY IT IS NOT A BAN ON FULL BLEED BANDS. Running a section wider than
// the reading column is ordinary, good design when the reader can SEE that it
// is a band: the band paints itself. So a heading on a different edge is
// permitted whenever an ancestor of it paints a background colour of its own,
// different from the page background. The rod forbids the unexplained edge,
// not the deliberate one, and the control rods below drive exactly that pair
// of pages, identical but for the background colour.
//
// The comparison is made over the headings that are NOT inside a band. Its
// subjects are chosen by tag name and by background colour, never by the edge
// being judged, and a page offering fewer than two comparable headings yields
// no verdict at all rather than a free pass.

function clusterEdges(values, tolerance) {
  const sorted = [...values].sort((a, b) => a - b);
  const groups = [];
  for (const v of sorted) {
    const last = groups.length === 0 ? null : groups[groups.length - 1];
    if (last === null || v - last.seed > tolerance) groups.push({ seed: v, members: [v] });
    else last.members.push(v);
  }
  return groups;
}

function judgeHeadingAlignmentRaw(snapshots) {
  if (snapshots.length === 0) return { ok: false, message: 'measured 0 viewport(s) - a heading alignment check over nothing is not a pass' };
  const parts = [];
  let failed = false;
  for (const snap of snapshots) {
    viewportOf(snap);
    const where = `at ${vpLabel(snap.viewport)} on ${snap.label}`;
    const scope = snap.headingScope;
    const headings = snap.headings;
    if (headings.length === 0) {
      failed = true;
      parts.push(`${where}: examined 0 section heading(s), h1 or h2 rendering text, under <main> (a <main> element is ${scope.mainPresent ? 'present and carries' : 'absent, so the document offers'} ${scope.candidates} h1 or h2 element(s)) - a page with no section heading has no spine to measure and this must not read as a pass`);
      continue;
    }
    const banded = headings.filter((h) => h.band !== null);
    const spine = headings.filter((h) => h.band === null);
    const describe = (h) => `#${h.index} <${h.level}> "${h.text}" left edge ${h.boxLeft}px (glyphs at ${h.glyphLeft}px, text-align ${h.textAlign})${h.band === null ? '' : `, inside <${h.band.tag} class "${h.band.className}"> painting ${h.band.color}`}`;
    const groups = clusterEdges(spine.map((h) => h.boxLeft), EDGE_TOLERANCE_PX);
    const denominator = `${where}: examined ${headings.length} section heading(s), h1 or h2 rendering text, under <main>, against a tolerance of ${EDGE_TOLERANCE_PX}px; the page background is ${scope.pageBackground}; ${banded.length} of ${headings.length} sit inside an ancestor painting a background colour of its own and are exempt as a deliberate band, leaving ${spine.length} to compare across ${groups.length} distinct left edge(s) (${groups.map((g) => `${g.seed}px x${g.members.length}`).join(', ') || 'none'}); every heading: ${headings.map(describe).join('; ')}`;
    if (spine.length < 2) {
      failed = true;
      parts.push(`${denominator} - fewer than two headings are outside a band, so no two edges were ever compared and this must not read as a pass`);
      continue;
    }
    if (groups.length > 1) {
      failed = true;
      const largest = groups.reduce((a, b) => (b.members.length > a.members.length ? b : a));
      const strays = spine.filter((h) => Math.abs(h.boxLeft - largest.seed) > EDGE_TOLERANCE_PX);
      parts.push(`${denominator} - ${spine.length - strays.length} of ${spine.length} share the ${largest.seed}px edge and ${strays.length} stand somewhere else on no band that explains it: ${strays.map(describe).join('; ')}`);
      continue;
    }
    parts.push(`${denominator} - all ${spine.length} share the ${groups[0].seed}px edge`);
  }
  return { ok: !failed, message: parts.join(' | ') };
}

const judgeHeadingAlignment = sealed('judgeHeadingAlignment', judgeHeadingAlignmentRaw);

// Every judgement this file publishes, in one list, so the hygiene control rod
// below can prove the seal is on all of them rather than on the ones somebody
// remembered. A guard applied to nine of ten judgements is not a guard.
const SEALED_JUDGEMENTS = [
  ['judgeLineLength', judgeLineLength],
  ['judgePhotoAboveFold', judgePhotoAboveFold],
  ['judgeHeaderHeight', judgeHeaderHeight],
  ['judgeServiceLinks', judgeServiceLinks],
  ['judgeServiceRoutes', judgeServiceRoutes],
  ['judgeNameRepetition', judgeNameRepetition],
  ['judgeTypefaces', judgeTypefaces],
  ['judgeTypeScale', judgeTypeScale],
  ['judgeNavRows', judgeNavRows],
  ['judgeWidthUse', judgeWidthUse],
  ['judgeActionAboveFold', judgeActionAboveFold],
  ['judgeHeadingAlignment', judgeHeadingAlignment],
];

// ===========================================================================
// The eleven contracts, measured on the rendered site.
// ===========================================================================

test('design look: body prose in the main content column sets 60 to 75 characters per line, measured over real line boxes at 1440x900', async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeLineLength(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: a photograph is visible without scrolling and is not a thumbnail, at 1440x900 and at 1920x1080', async () => {
  const narrow = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const wide = await snapshotAt(HOME, WIDE, HOME_LABEL);
  const verdict = judgePhotoAboveFold([narrow, wide]);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: the header occupies no more than 15 percent of viewport height at 1440x900', async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeaderHeight(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: every one of the six services on the homepage is a link to its own page, and the site still refuses a slug that cannot exist', async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const links = judgeServiceLinks(snap);
  assert.ok(links.ok, links.message);

  const control = await fetchOrFail(MUST_NOT_EXIST_PATH);
  const origin = new URL(BASE_URL).origin;
  const results = [];
  for (const href of links.hrefs) {
    let parsed = null;
    let parseError = null;
    try {
      parsed = new URL(href, BASE_URL);
    } catch (err) {
      parseError = err;
    }
    assert.ok(parsed !== null, `checked ${links.hrefs.length} service link(s): ${href} is not a url this rod can resolve against ${BASE_URL}: ${parseError ? parseError.message : 'no reason given'}`);
    assert.equal(parsed.origin, origin, `checked ${links.hrefs.length} service link(s): ${href} points at ${parsed.origin} rather than ${origin}, so this builder's own service page would live on somebody else's server`);
    results.push(await fetchOrFail(`${parsed.pathname}${parsed.search}`));
  }
  const routes = judgeServiceRoutes(results, { ...control, path: MUST_NOT_EXIST_PATH });
  assert.ok(routes.ok, `${links.message}; ${routes.message}`);
});

test('design look: the company name appears at most twice in the rendered homepage text at 1440x900', async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeNameRepetition(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: every typeface the homepage renders text in is either a system stack or a face the site actually serves', async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeTypefaces(snap.fonts, `at ${vpLabel(snap.viewport)} on ${snap.label}`);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: the rendered type scale has a floor and a tier in use below body copy, not only a well-proportioned shape', async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeTypeScale(snap.type, `at ${vpLabel(snap.viewport)} on ${snap.label}`);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: the primary navigation wraps to no more than two rows at 1440x900', async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeNavRows(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: the layout uses the extra width, so the primary photo band renders wider at 1920x1080 than at 1440x900 and fills at least 40 percent of the wide viewport', async () => {
  const narrow = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const wide = await snapshotAt(HOME, WIDE, HOME_LABEL);
  const verdict = judgeWidthUse(narrow, wide);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: something actionable is above the fold at 1440x900 and at 1920x1080', async () => {
  const narrow = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const wide = await snapshotAt(HOME, WIDE, HOME_LABEL);
  const verdict = judgeActionAboveFold([narrow, wide]);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: every section heading under <main> stands on one left edge at 1440x900 and at 1920x1080, unless it sits inside a band painting its own background colour', async () => {
  const narrow = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const wide = await snapshotAt(HOME, WIDE, HOME_LABEL);
  const verdict = judgeHeadingAlignment([narrow, wide]);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// Control rods. Every judgement above is driven over a fixture page in the
// SAME real browser, proving it catches the defect shape and passes the fixed
// shape. A guard that has never been seen to fire is not a guard.
// ===========================================================================

const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const PROSE = 'The crew set the walls and the roof on this job in a week and the owner came by each day to look at the work as it went up over the slab and the deck. '.repeat(6);

// The same prose, with an inline anchor in the middle of it. Character for
// character it is the paragraph above, so any difference in the measured
// characters per line comes from the anchor and from nothing else. This is the
// shape that produced the false red on the live site.
const ANCHORED_PROSE = 'The crew set the walls and the roof on this job in a week and the owner came by each day to look at the <a href="/projects/">work</a> as it went up over the slab and the deck. '.repeat(6);

// A paragraph whose line count is arithmetic rather than opinion. In a
// monospace face every glyph is one ch wide, so a 32ch column holds six four
// letter words and their five spaces (29ch) and cannot hold seven (34ch).
// Eighteen words is therefore three lines, exactly, at any font size. The
// ninth word is an anchor, which puts it in the MIDDLE of the second line and
// splits that line into a fragment before it, the anchor, and a fragment
// after it, which is precisely the shape that inflates a rect count.
const LINE_BOX_WORDS = 18;
const LINE_BOX_ANCHOR_INDEX = 8;
const LINE_BOX_EXPECTED_LINES = 3;
const lineBoxFixtureHtml = () => {
  const words = Array.from({ length: LINE_BOX_WORDS }, (unused, i) => (i === LINE_BOX_ANCHOR_INDEX ? '<a href="/projects/">link</a>' : 'abcd'));
  return `<main style="margin:0"><div style="width:32ch;font:16px/2 monospace"><p style="margin:0">${words.join(' ')}</p></div></main>`;
};
const NAV_LABELS = ['Home', 'Framing', 'Rough Carpentry', 'Remodelling', 'Foundations', 'Grading', 'Siding', 'Projects', 'Merch', 'The Crew', 'Work With Us', 'Contact', 'Licence and Terms'];
const navFixture = (width) => `<header><nav style="width:${width}px">${NAV_LABELS.map((l, i) => `<a href="/p${i}/">${l}</a>`).join(' ')}</nav></header>`;

test('control rod: the viewport self-check fires when the page reports a viewport other than the one requested, stays quiet when it matches, and refuses a reading taken on a scrolled document', async () => {
  const browser = await browserOrFail();
  await browser.viewport(NARROW.width, NARROW.height);
  await browser.goto(fixture('<main><p>a page whose only job is to report its own viewport</p></main>'));
  const seen = await browser.evaluate(REPORT_VIEWPORT);
  assert.deepEqual(
    { innerWidth: seen.innerWidth, innerHeight: seen.innerHeight },
    { innerWidth: NARROW.width, innerHeight: NARROW.height },
    `the fixture must actually report the viewport that was requested, otherwise the two checks below prove nothing: asked ${vpLabel(NARROW)}, got ${seen.innerWidth}x${seen.innerHeight}`,
  );

  assert.doesNotThrow(() => assertViewportMatches(seen, NARROW, 'fixture'), 'the guard must stay quiet when the page reports exactly the viewport that was requested');

  // Tamper with the expectation, which is the same thing as the browser
  // silently handing back a different viewport.
  assert.throws(
    () => assertViewportMatches(seen, { width: 1896, height: 810 }, 'fixture'),
    /viewport self-check FAILED/,
    'the guard must throw rather than return a reading when the page reports a viewport other than the one asked for; this is the 1896x810 shape measured on this box',
  );
  assert.throws(
    () => assertViewportMatches({ ...seen, scrollY: 1200 }, NARROW, 'fixture'),
    /document is scrolled to y=1200/,
    'the guard must throw when the document is scrolled, because every above-the-fold coordinate would then be measured from the wrong origin',
  );
});

test('control rod: the measured viewport survives the trip out of the page into the judgements, every judgement is published through the diagnostic seal, and a verdict whose message carries undefined or NaN is refused rather than reported', async () => {
  const snap = await snapshotAt(fixture('<header style="height:544px;background:#eee">band</header><main><p>copy</p></main>'), NARROW, 'viewport carry fixture');
  assert.deepEqual(
    { innerWidth: snap.viewport.innerWidth, innerHeight: snap.viewport.innerHeight },
    { innerWidth: NARROW.width, innerHeight: NARROW.height },
    `the reading handed to a judgement must carry the viewport the PAGE measured and not merely the one the caller asked for; this one carries innerWidth=${String(snap.viewport.innerWidth)} and innerHeight=${String(snap.viewport.innerHeight)}. The measurement code runs in the browser where these exist and every threshold is applied here where they do not, so when they arrive undefined each threshold is NaN, and a comparison against NaN is false on a defective page and on a fixed one alike.`,
  );
  assert.ok(snap.viewport.documentHeight > 0, `the reading must also carry the rendered document height, because two contracts state how far down the page something sits; it carries ${String(snap.viewport.documentHeight)}`);
  assert.equal(viewportOf(snap).innerHeight, NARROW.height, 'the viewport door must hand back the measured viewport of a real reading rather than refuse it');

  // The exact defect this control exists for: a reading carrying only what was
  // ASKED for. Asking a browser for a size is not measuring one.
  assert.throws(
    () => viewportOf({ label: 'a reading carrying only the requested viewport', viewport: { width: 1440, height: 900 } }),
    /instrument FAILED/,
    'a reading whose viewport carries only width and height must yield no verdict at all rather than a comparison against NaN, because NaN can neither catch a 544px header in a 900px viewport nor let a fixed page put an action above the fold',
  );
  assert.throws(() => viewportOf({ label: 'a reading with no viewport at all', viewport: null }), /instrument FAILED/, 'a reading with no viewport object must yield no verdict either');

  // The seal, driven in both directions. A poisoned message beside ok=true is
  // a contract that can never go red; beside ok=false it is one that can never
  // go green. Both are refused.
  const poisoned = [
    ['a budget that came out NaN, printed beside a verdict of ok=true', { ok: true, message: 'examined 1 <header> element(s), all 1 are within 15 percent of viewport height (NaNpx)' }],
    ['a fold printed as undefined, beside a verdict of ok=false', { ok: false, message: '0 of those 1 sit above the undefinedpx fold in a undefinedpx document' }],
  ];
  for (const [why, verdict] of poisoned) {
    assert.throws(
      () => sealed('probe', () => verdict)(),
      /diagnostic hygiene FAILED/,
      `${why} must be refused rather than reported: the text is a receipt proving the predicate beside it compared against something that is not a number, so the verdict means nothing whichever way it points`,
    );
  }
  assert.doesNotThrow(
    () => sealed('probe', () => ({ ok: false, message: 'examined 2 <header> element(s) against a budget of 135px of 900px' }))(),
    'the seal must stay quiet on a message whose every quantity is a real number, otherwise it would refuse every honest failure in this file',
  );

  // And the seal must be on ALL of them. A guard applied to nine judgements
  // out of ten is not a guard, so this reads the file's own source rather than
  // trusting the list.
  const ownSource = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  const declared = [...ownSource.matchAll(/\nfunction (judge[A-Za-z]+)Raw\s*\(/g)].map((m) => m[1]);
  assert.ok(declared.length > 0, `read ${ownSource.length} byte(s) of this file's own source and found 0 judgement(s) declared, so this control examined nothing and must not read as a pass`);
  const unsealed = declared.filter((name) => !ownSource.includes(`const ${name} = sealed('${name}', ${name}Raw);`));
  assert.deepEqual(unsealed, [], `read ${ownSource.length} byte(s) of this file's own source and found ${declared.length} judgement(s) (${declared.join(', ')}); ${declared.length - unsealed.length} of ${declared.length} are published through the seal; not sealed: ${unsealed.join(', ')}`);
  assert.deepEqual(
    SEALED_JUDGEMENTS.map(([name]) => name).sort(),
    [...declared].sort(),
    `the published list carries ${SEALED_JUDGEMENTS.length} judgement(s) and this file declares ${declared.length}; they must be the same set, otherwise a judgement could be added to the file and never published through the seal`,
  );
});

test('control rod: lazy images are scrolled into view and decoded before anything is measured, and the document is returned to the top afterwards', async () => {
  const browser = await browserOrFail();
  await browser.viewport(NARROW.width, NARROW.height);
  await browser.goto(HOME);
  const settle = await browser.evaluate(SETTLE_IMAGES);
  assert.ok(settle.total > 0, `the homepage carries ${settle.total} image(s), so there is nothing to settle and this control proves nothing; a builder's site with no image at all is its own defect`);
  assert.equal(settle.stillIncomplete, 0, `settled ${settle.total} image(s) on the homepage, ${settle.incompleteBefore} of which had not loaded before the walk; ${settle.stillIncomplete} are still incomplete afterwards. An image that never entered the viewport reports nothing and reads exactly like a broken one.`);
  assert.deepEqual(settle.undecoded, [], `settled ${settle.total} image(s) on the homepage and ${settle.undecoded.length} failed to decode: ${settle.undecoded.join(', ')}`);
  assert.equal(settle.scrollY, 0, `after settling ${settle.total} image(s) the document must be back at the top, and it is at y=${settle.scrollY}; every above-the-fold contract in this file is stated at the top of the page`);
});

test('control rod: the line-length check catches a 36 character measure, passes a 65 character one, excludes narrow card columns from the measure, and fails when no included paragraph wraps', async () => {
  const defect = await snapshotAt(fixture(`<main style="font:32px/1.6 monospace"><div style="width:736px;margin:0 auto"><p>${PROSE}</p></div></main>`), NARROW, 'line-length defect fixture');
  const rDefect = judgeLineLength(defect);
  assert.equal(rDefect.ok, false, `todays real shape - prose at 32px in a 736px column, which measures about 36 characters per line - must be caught: ${rDefect.message}`);
  assert.match(rDefect.message, /characters per line/, 'the failure must report the characters per line it actually measured');
  assert.match(rDefect.message, /examined \d+ paragraph\(s\) carrying text under <main>/, 'the failure must report its own denominator');

  const fixed = await snapshotAt(fixture(`<main style="font:17px/1.6 monospace"><div style="width:68ch;margin:0 auto"><p>${PROSE}</p><p>${PROSE}</p></div></main>`), NARROW, 'line-length fixed fixture');
  const rFixed = judgeLineLength(fixed);
  assert.equal(rFixed.ok, true, `a column set at about 65 characters per line must pass: ${rFixed.message}`);

  const withCard = await snapshotAt(fixture(`<main style="font:17px/1.6 monospace"><div style="width:68ch;margin:0 auto"><p>${PROSE}</p><div style="width:12ch"><p>${PROSE}</p></div></div></main>`), NARROW, 'narrow-card fixture');
  const rCard = judgeLineLength(withCard);
  assert.equal(rCard.ok, true, `a narrow card column, which cannot reach ${MIN_CPL} characters at any sane type size, must be excluded rather than reported: ${rCard.message}`);
  assert.match(rCard.message, /1 narrower one\(s\) were excluded/, 'the passing message must say how many paragraphs it excluded, so the reader can see the denominator it judged');

  const noWrap = await snapshotAt(fixture('<main style="font:17px/1.6 monospace"><div style="width:68ch;margin:0 auto"><p>Short line.</p></div></main>'), NARROW, 'no-wrap fixture');
  const rNoWrap = judgeLineLength(noWrap);
  assert.equal(rNoWrap.ok, false, `a page where no included paragraph wraps never exercises the column measure and must fail rather than pass quietly: ${rNoWrap.message}`);
  assert.match(rNoWrap.message, /not one included paragraph wraps/, 'the vacuous-measurement failure must say why it could not conclude anything');

  const empty = await snapshotAt(fixture('<main><div>no paragraph here at all</div></main>'), NARROW, 'no-paragraph fixture');
  const rEmpty = judgeLineLength(empty);
  assert.equal(rEmpty.ok, false, 'a page with no paragraph under main must fail rather than pass on an empty measurement');
  assert.match(rEmpty.message, /examined 0 paragraph\(s\)/, 'the zero-paragraph failure must report its own denominator');
});

test('control rod: the line-length measure counts distinct line boxes and not inline fragments, so a three line paragraph carrying an anchor mid-line counts as three lines, the rect count that the old method used over-counts the same paragraph, and a genuinely narrow measure is still caught', async () => {
  // Limb one: a paragraph whose line count is known by arithmetic.
  const known = await snapshotAt(fixture(lineBoxFixtureHtml()), NARROW, 'inline-anchor line-box fixture');
  assert.equal(known.paragraphs.length, 1, `this control rod measures one paragraph and the fixture rendered ${known.paragraphs.length}; a rod that examined a different number of things than it believes has proved nothing`);
  const p = known.paragraphs[0];
  assert.equal(p.inlineElements, 1, `the fixture must really carry the inline anchor that causes the fragmentation, and it carries ${p.inlineElements} inline element(s); without it this control rod would exercise the defect shape not at all`);
  assert.equal(
    p.lineBoxes,
    LINE_BOX_EXPECTED_LINES,
    `${LINE_BOX_WORDS} four-letter words in a 32ch monospace column occupy exactly ${LINE_BOX_EXPECTED_LINES} lines, six words to a line; the measure reports ${p.lineBoxes} line box(es) from ${p.fragmentRects} client rect(s) over ${p.chars} character(s) in a ${p.contentWidth}px box at ${p.fontSize}px`,
  );
  assert.ok(
    p.fragmentRects > p.lineBoxes,
    `the OLD method counted client rects, and on this fixture it must over-count: it sees ${p.fragmentRects} rect(s) where there are ${p.lineBoxes} real line box(es). If those two numbers were equal the fixture would not carry the defect shape and every limb below would prove nothing.`,
  );

  // Limb two: the live false red, reproduced and cured. Two paragraphs set
  // correctly to about 65 characters per line, each carrying six inline
  // anchors. The rect count reports a measure far under the floor; the line
  // box count reports the truth and the contract passes.
  const anchored = await snapshotAt(fixture(`<main style="font:17px/1.6 monospace"><div style="width:68ch;margin:0 auto"><p>${ANCHORED_PROSE}</p><p>${ANCHORED_PROSE}</p></div></main>`), NARROW, 'anchored-column fixture');
  assert.equal(anchored.paragraphs.length, 2, `the anchored fixture must render 2 paragraph(s) and rendered ${anchored.paragraphs.length}`);
  for (const q of anchored.paragraphs) {
    const byLineBox = q.chars / q.lineBoxes;
    const byRect = q.chars / q.fragmentRects;
    assert.ok(
      byLineBox >= MIN_CPL && byLineBox <= MAX_CPL,
      `paragraph #${q.index}: ${q.chars} character(s) over ${q.lineBoxes} real line box(es) is ${byLineBox.toFixed(1)} characters per line, which must sit inside the ${MIN_CPL} to ${MAX_CPL} window this column was built to`,
    );
    assert.ok(
      byRect < MIN_CPL,
      `paragraph #${q.index}: the old method would divide the same ${q.chars} character(s) by ${q.fragmentRects} client rect(s) and report ${byRect.toFixed(1)} characters per line, under the floor of ${MIN_CPL}. This is the false red the live site printed, and if this number were already inside the window the correction below would be unverifiable.`,
    );
  }
  const rAnchored = judgeLineLength(anchored);
  assert.equal(rAnchored.ok, true, `a column correctly set to about 65 characters per line must pass whether or not its prose carries links: ${rAnchored.message}`);

  // Limb three: and the correction is not a softening. The same prose, the
  // same anchors, set at 32px in a 736px box, is a genuinely broken measure
  // and must still be caught.
  const stillBroken = await snapshotAt(fixture(`<main style="font:32px/1.6 monospace"><div style="width:736px;margin:0 auto"><p>${ANCHORED_PROSE}</p></div></main>`), NARROW, 'anchored narrow-measure fixture');
  const rBroken = judgeLineLength(stillBroken);
  assert.equal(rBroken.ok, false, `prose at 32px in a 736px column measures about 38 characters per line whether or not it carries anchors, and counting real line boxes must not excuse it: ${rBroken.message}`);
  assert.match(rBroken.message, /characters per line/, 'the failure must still report the characters per line it measured');

  // Limb four: where a paragraph carries no inline element at all, clustering
  // changes nothing, so the correction cannot have moved any number on the
  // pages that were already measured correctly.
  const plain = await snapshotAt(fixture(`<main style="font:17px/1.6 monospace"><div style="width:68ch;margin:0 auto"><p>${PROSE}</p><p>${PROSE}</p></div></main>`), NARROW, 'unanchored-column fixture');
  assert.equal(plain.paragraphs.length, 2, `the unanchored fixture must render 2 paragraph(s) and rendered ${plain.paragraphs.length}`);
  const drifted = plain.paragraphs.filter((q) => q.fragmentRects !== q.lineBoxes);
  assert.deepEqual(
    drifted.map((q) => `#${q.index}: ${q.fragmentRects} rect(s) against ${q.lineBoxes} line box(es)`),
    [],
    `examined ${plain.paragraphs.length} paragraph(s) carrying ${plain.paragraphs.map((q) => q.inlineElements).join(' and ')} inline element(s); on prose with nothing inline in it the two counts must agree exactly, otherwise clustering is doing something to pages the old method already read correctly`,
  );
});

test('control rod: the above-the-fold photograph check catches a below-fold thumbnail at both viewports and passes a large photograph in the first screenful', async () => {
  const defectHtml = `<main><div style="height:1200px"></div><figure class="photo-plate"><img src="${GIF}" style="width:352px;height:264px"></figure></main>`;
  const dNarrow = await snapshotAt(fixture(defectHtml), NARROW, 'photo defect fixture');
  const dWide = await snapshotAt(fixture(defectHtml), WIDE, 'photo defect fixture');
  const rDefect = judgePhotoAboveFold([dNarrow, dWide]);
  assert.equal(rDefect.ok, false, `todays real shape - a 352x264 photograph 1200px down the page - must be caught at both viewports: ${rDefect.message}`);
  assert.match(rDefect.message, /0 of 1 are visible without scrolling/, 'the failure must report how many of the images it examined qualified');
  assert.match(rDefect.message, /1440x900/, 'the failure must name the viewport it measured at');
  assert.match(rDefect.message, /1920x1080/, 'the failure must report the wide viewport too, because the client views on a wide monitor');

  const fixedHtml = `<main><figure class="photo-plate"><img src="${GIF}" style="width:60vw;height:40vw"></figure></main>`;
  const fNarrow = await snapshotAt(fixture(fixedHtml), NARROW, 'photo fixed fixture');
  const fWide = await snapshotAt(fixture(fixedHtml), WIDE, 'photo fixed fixture');
  const rFixed = judgePhotoAboveFold([fNarrow, fWide]);
  assert.equal(rFixed.ok, true, `a photograph in the first screenful at 60 percent of the viewport width must pass at both viewports: ${rFixed.message}`);

  const none = await snapshotAt(fixture('<main><p>no photograph at all</p></main>'), NARROW, 'no-photo fixture');
  const rNone = judgePhotoAboveFold([none]);
  assert.equal(rNone.ok, false, 'a page carrying no photo-plate image must fail rather than pass on an empty check');
  assert.match(rNone.message, /examined 0 image\(s\)/, 'the zero-image failure must report its own denominator');

  const stamp = await snapshotAt(fixture(`<main><figure class="photo-plate"><img src="${GIF}" style="width:120px;height:90px"></figure></main>`), NARROW, 'postage-stamp fixture');
  const rStamp = judgePhotoAboveFold([stamp]);
  assert.equal(rStamp.ok, false, 'a postage stamp at the top of the page satisfies "visible without scrolling" and must still be caught by the size limbs');
});

test('control rod: the header-height check catches a 544px header against a 900px viewport, catches the two nested headers a block theme really ships, refuses to let a tall banner hide inside a short wrapper, and passes a 100px one', async () => {
  const defect = await snapshotAt(fixture('<header style="height:544px;background:#eee">a header taller than half the screen</header><main><p>copy</p></main>'), NARROW, 'header defect fixture');
  const rDefect = judgeHeaderHeight(defect);
  assert.equal(rDefect.ok, false, `todays real shape - a 544px header in a 900px viewport, 60 percent of the screen - must be caught: ${rDefect.message}`);
  assert.match(rDefect.message, /544px, 60\.4 percent of the 900px viewport/, 'the failure must report the height it measured AND the viewport it measured against, in real numbers; a budget or a share printed as NaN or undefined is proof the predicate beside it compared against nothing');
  assert.match(rDefect.message, /examined 1 <header> element\(s\) in the document, 1 outermost and 0 nested/, 'the failure must report its own denominator, split by nesting');

  // The shape the live site actually serves: a template-part <header> wrapping
  // the site <header>, both 544px, one band to the reader and two elements to
  // the DOM. The denominator must say so rather than quietly count one or two.
  const nested = await snapshotAt(fixture('<header style="height:544px;background:#eee"><header style="height:544px">the site header inside its template part</header></header><main><p>copy</p></main>'), NARROW, 'nested-header fixture');
  const rNested = judgeHeaderHeight(nested);
  assert.equal(rNested.ok, false, `two nested 544px headers in a 900px viewport must be caught: ${rNested.message}`);
  assert.match(rNested.message, /examined 2 <header> element\(s\) in the document, 1 outermost and 1 nested inside another header/, 'the denominator must state how many of the elements it counted are nested inside another, so two rows in the report are never read as two bands');
  assert.match(rNested.message, /nested inside #0/, 'the detail must say which element each nested header sits inside');

  // Nesting must not become a hiding place: a wrapper within budget that
  // contains a banner far over it is still a header the reader sees.
  const hidden = await snapshotAt(fixture('<header style="height:100px;background:#eee"><header style="height:544px">a tall banner overflowing a short wrapper</header></header><main><p>copy</p></main>'), NARROW, 'hidden-header fixture');
  const rHidden = judgeHeaderHeight(hidden);
  assert.equal(rHidden.ok, false, `a 544px header nested inside a 100px wrapper must still be caught, otherwise the contract could be satisfied by wrapping the banner in something short: ${rHidden.message}`);
  assert.match(rHidden.message, /1 of 2 are within it and 1 exceed it/, 'the failure must report how many of the headers it examined were within budget and how many were not');

  const fixed = await snapshotAt(fixture('<header style="height:100px;background:#eee">a header</header><main><p>copy</p></main>'), NARROW, 'header fixed fixture');
  assert.equal(judgeHeaderHeight(fixed).ok, true, `a 100px header in a 900px viewport must pass: ${judgeHeaderHeight(fixed).message}`);

  const fixedNested = await snapshotAt(fixture('<header style="height:100px;background:#eee"><header style="height:100px">a header inside its template part</header></header><main><p>copy</p></main>'), NARROW, 'fixed-nested-header fixture');
  const rFixedNested = judgeHeaderHeight(fixedNested);
  assert.equal(rFixedNested.ok, true, `two nested headers of 100px are one restrained band and must pass, so this contract is about height and not about how a theme nests its markup: ${rFixedNested.message}`);
  assert.match(rFixedNested.message, /all 2 are within it/, 'the passing message must report the denominator it judged');

  const none = await snapshotAt(fixture('<main><p>a page with no header element at all</p></main>'), NARROW, 'no-header fixture');
  const rNone = judgeHeaderHeight(none);
  assert.equal(rNone.ok, false, 'a page with no header element must fail rather than pass on an empty measurement');
  assert.match(rNone.message, /examined 0 <header> element\(s\)/, 'the zero-header failure must report its own denominator');
});

test('control rod: the service-link check catches six plain list items, passes six anchors, refuses to read the company name as the Framing service, and catches six links that all point at one page; and the route check catches a server that answers 200 to everything', async () => {
  const defect = await snapshotAt(fixture(`<main><h1><a href="/">${COMPANY_NAME}</a></h1><ul>${SERVICES.map((s) => `<li>${s}</li>`).join('')}</ul></main>`), NARROW, 'service defect fixture');
  const rDefect = judgeServiceLinks(defect);
  assert.equal(rDefect.ok, false, `todays real shape - six services as plain list items under a home link carrying the company name - must be caught: ${rDefect.message}`);
  assert.match(rDefect.message, /not linked: Framing, Rough Carpentry, Remodelling, Foundations, Grading, Siding/, 'the failure must name every service that is not a link, and it must NOT count the company name (which ends in the word Framing) as the Framing service');
  assert.match(rDefect.message, /0 of 6 are carried by at least one anchor/, 'the failure must report its own denominator');

  const fixed = await snapshotAt(fixture(`<main><ul>${SERVICES.map((s) => `<li><a href="/${s.toLowerCase().replace(/ /g, '-')}/">${s}</a></li>`).join('')}</ul></main>`), NARROW, 'service fixed fixture');
  const rFixed = judgeServiceLinks(fixed);
  assert.equal(rFixed.ok, true, `six services, each an anchor pointing at its own page, must pass: ${rFixed.message}`);
  assert.equal(rFixed.hrefs.length, SERVICES.length, `the passing verdict must hand back one href per service, got ${rFixed.hrefs.length}`);

  const sameTarget = await snapshotAt(fixture(`<main><ul>${SERVICES.map((s) => `<li><a href="/services/">${s}</a></li>`).join('')}</ul></main>`), NARROW, 'shared-target fixture');
  const rSame = judgeServiceLinks(sameTarget);
  assert.equal(rSame.ok, false, 'six links that all point at one page are not six services with their own pages and must be caught');
  assert.match(rSame.message, /only 1 distinct target/, 'the failure must say how many distinct targets it actually found');

  // The routing limb, driven over responses rather than over a browser: a
  // server that answers 200 to a slug that cannot exist makes every 200 below
  // meaningless, which is the exact shape this site shipped on day one.
  const ok200 = SERVICES.map((s, i) => ({ path: `/${i}/`, status: 200, body: `page ${i}`, chain: [`/${i}/ -> 200`] }));
  const answersEverything = { path: MUST_NOT_EXIST_PATH, status: 200, body: 'the homepage', chain: [`${MUST_NOT_EXIST_PATH} -> 200`] };
  const rVacuous = judgeServiceRoutes(ok200, answersEverything);
  assert.equal(rVacuous.ok, false, 'a server that answers 200 to a slug that cannot exist must not be able to green this contract with six more 200s');
  assert.match(rVacuous.message, /proves nothing about the 6 service url\(s\)/, 'the failure must say why the six 200s could not be trusted');

  const realControl = { path: MUST_NOT_EXIST_PATH, status: 404, body: 'not found', chain: [`${MUST_NOT_EXIST_PATH} -> 404`] };
  assert.equal(judgeServiceRoutes(ok200, realControl).ok, true, `six service urls answering 200 against a control that 404s must pass: ${judgeServiceRoutes(ok200, realControl).message}`);
  const oneBroken = [...ok200.slice(0, 5), { path: '/5/', status: 404, body: '', chain: ['/5/ -> 404'] }];
  assert.equal(judgeServiceRoutes(oneBroken, realControl).ok, false, 'a service url answering 404 must be caught');
  const allControlBytes = ok200.map((r) => ({ ...r, body: realControl.body }));
  assert.equal(judgeServiceRoutes(allControlBytes, realControl).ok, false, 'service urls answering 200 with exactly the control bytes are not pages of their own and must be caught');
  assert.equal(judgeServiceRoutes([], realControl).ok, false, 'zero service urls requested must fail rather than pass quietly');
});

test('control rod: the repeated-name check catches three occurrences, passes two, and refuses a document with no rendered text', async () => {
  const defect = await snapshotAt(fixture(`<header><p>${COMPANY_NAME}</p></header><main><h1>${COMPANY_NAME}</h1></main><footer><p>${COMPANY_NAME}</p></footer>`), NARROW, 'name defect fixture');
  const rDefect = judgeNameRepetition(defect);
  assert.equal(rDefect.ok, false, `todays real shape - the name in the header lockup, again as the headline and again in the footer - must be caught: ${rDefect.message}`);
  assert.match(rDefect.message, /3 time\(s\)/, 'the failure must report the count it measured');
  assert.match(rDefect.message, /read \d+ character\(s\) of rendered document text/, 'the failure must report its own denominator');

  const fixed = await snapshotAt(fixture(`<header><p>${COMPANY_NAME}</p></header><main><h1>Framing that holds the line</h1></main><footer><p>${COMPANY_NAME}</p></footer>`), NARROW, 'name fixed fixture');
  assert.equal(judgeNameRepetition(fixed).ok, true, `the name twice must pass: ${judgeNameRepetition(fixed).message}`);

  const absent = await snapshotAt(fixture('<main><h1>Framing that holds the line</h1></main>'), NARROW, 'nameless fixture');
  const rAbsent = judgeNameRepetition(absent);
  assert.equal(rAbsent.ok, false, 'a page that never names the business must fail too, so this contract cannot be satisfied by deleting the name');
  assert.match(rAbsent.message, /0 times/, 'the failure must report the count it measured');

  const blank = await snapshotAt(fixture('<main></main>'), NARROW, 'blank fixture');
  assert.equal(judgeNameRepetition(blank).ok, false, 'a document with no rendered text at all measures nothing and must fail rather than pass on a count of zero');
});

test('control rod: the typeface check catches a declared family no face is served for, passes a system stack, passes a family with a loaded face, and refuses a page with no rendered text', async () => {
  const defect = await snapshotAt(fixture('<body style="font-family:\'Oswald\', sans-serif"><main><p>prose in a family nobody serves</p></main>'), NARROW, 'typeface defect fixture');
  const rDefect = judgeTypefaces(defect.fonts, 'typeface defect fixture');
  assert.equal(rDefect.ok, false, `todays real shape - a family declared first in the stack with no @font-face anywhere and document.fonts empty - must be caught: ${rDefect.message}`);
  assert.match(rDefect.message, /"Oswald"/, 'the failure must name the family the page asked for and nothing served');
  assert.match(rDefect.message, /document\.fonts carries 0 face\(s\)/, 'the failure must report the served-face denominator it measured');

  const fixed = await snapshotAt(fixture('<body style="font-family:system-ui, sans-serif"><main><p>prose in a system stack</p></main>'), NARROW, 'typeface fixed fixture');
  assert.equal(judgeTypefaces(fixed.fonts, 'typeface fixed fixture').ok, true, `a system stack renders from a face every browser already has and must pass: ${judgeTypefaces(fixed.fonts, 'typeface fixed fixture').message}`);

  // The second fixed shape, a served webfont, cannot be built as a fixture
  // without shipping font bytes into a test file, so this limb drives the
  // judgement over the reading such a page produces.
  const served = { size: 2, loadedFamilies: ['Oswald'], declaredFaces: ['Oswald (loaded)', 'Oswald (unloaded)'], usedFamilies: [['Oswald', 9]], textElementCount: 9 };
  assert.equal(judgeTypefaces(served, 'served-face reading').ok, true, `a family the site actually serves, present in document.fonts as a loaded face, must pass: ${judgeTypefaces(served, 'served-face reading').message}`);

  const nothing = { size: 0, loadedFamilies: [], declaredFaces: [], usedFamilies: [], textElementCount: 0 };
  const rNothing = judgeTypefaces(nothing, 'empty reading');
  assert.equal(rNothing.ok, false, 'a page rendering no text at all measures no typeface and must fail rather than pass quietly');
  assert.match(rNothing.message, /examined 0 element\(s\)/, 'the empty failure must report its own denominator');
});

test('control rod: the type-scale check catches a uniformly enormous but perfectly proportioned scale, and passes a scale with a floor and a tier in use below body', async () => {
  const bodyProse = 'The crew framed the whole house in eleven working days and the owner walked the deck each morning to see the walls go up over the slab. ';
  const defect = await snapshotAt(fixture(`<body style="font:32px/1.6 sans-serif"><main><h1 style="font-size:96px">Groves</h1><p>${bodyProse}</p><h2 style="font-size:64px">Recent work</h2><h3 style="font-size:48px">A home in Mark West</h3></main>`), NARROW, 'type defect fixture');
  const rDefect = judgeTypeScale(defect.type, 'type defect fixture');
  assert.equal(rDefect.ok, false, `todays real shape - 32/48/64/96, a perfectly proportioned scale that is uniformly enormous - must be caught. This is the exact shape that greened the earlier ratio-only contract: ${rDefect.message}`);
  assert.match(rDefect.message, /body copy computes to 32px/, 'the failure must name the body size it measured, because that is the limb ratios cannot see');
  assert.match(rDefect.message, /smallest tier that actually renders/, 'the failure must say that no tier in use sits below body, not merely that some tier is declared');
  assert.match(rDefect.message, /2 of 4 limbs hold/, 'the failure must report how many of the four limbs held, so a reader can see the ratio limbs passing on a defective page');

  const fixed = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif"><main><h1 style="font-size:40px">Groves</h1><p>${bodyProse}</p><figure><img src="${GIF}" style="width:200px;height:120px"><figcaption style="font-size:13px">Mark West, 2024</figcaption></figure><h2 style="font-size:24px">Recent work</h2></main>`), NARROW, 'type fixed fixture');
  const rFixed = judgeTypeScale(fixed.type, 'type fixed fixture');
  assert.equal(rFixed.ok, true, `a scale of 13/17/24/40 with body at 17px and a caption that really renders must pass all four limbs: ${rFixed.message}`);

  const declaredOnly = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif"><style>.caption{font-size:13px}</style><main><h1 style="font-size:40px">Groves</h1><p>${bodyProse}</p><h2 style="font-size:24px">Recent work</h2></main>`), NARROW, 'declared-only fixture');
  const rDeclared = judgeTypeScale(declaredOnly.type, 'declared-only fixture');
  assert.equal(rDeclared.ok, false, 'a small tier that exists only in a stylesheet and renders nowhere on the page must NOT satisfy the floor limb');

  const crowded = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif"><main><h1 style="font-size:40px">Groves</h1><p>${bodyProse}</p><p style="font-size:18px">${bodyProse}</p><figcaption style="font-size:13px">Mark West</figcaption><h2 style="font-size:24px">Recent work</h2></main>`), NARROW, 'crowded-scale fixture');
  const rCrowded = judgeTypeScale(crowded.type, 'crowded-scale fixture');
  assert.equal(rCrowded.ok, false, '17px and 18px are 6 percent apart and must be caught as two tiers that do nothing to tell each other apart');
  assert.match(rCrowded.message, /adjacent rendered tiers sit closer than 15 percent/, 'the failure must name the separation limb it broke');

  const nothing = { bodyPx: null, bodyChars: 0, sizes: [], h1Sizes: [], textElementCount: 0 };
  assert.equal(judgeTypeScale(nothing, 'empty reading').ok, false, 'a page rendering no text at all must fail rather than pass on an empty scale');
});

test('control rod: the nav-row check catches thirteen links across more than two rows, passes the same thirteen links on one row, and refuses a nav with no links', async () => {
  const defect = await snapshotAt(fixture(navFixture(400)), NARROW, 'nav defect fixture');
  const rDefect = judgeNavRows(defect);
  assert.equal(rDefect.ok, false, `todays real shape - thirteen navigation links wrapping into a block of rows - must be caught: ${rDefect.message}`);
  assert.match(rDefect.message, /carries 13 visible link\(s\) across \d+ row\(s\)/, 'the failure must report the link denominator alongside the row count');

  const fixed = await snapshotAt(fixture(navFixture(1400)), NARROW, 'nav fixed fixture');
  const rFixed = judgeNavRows(fixed);
  assert.equal(rFixed.ok, true, `the same thirteen links on one row must pass, so this contract is about rows and not about how many pages the site has: ${rFixed.message}`);

  const empty = await snapshotAt(fixture('<header><nav></nav></header><main><p>copy</p></main>'), NARROW, 'empty-nav fixture');
  const rEmpty = judgeNavRows(empty);
  assert.equal(rEmpty.ok, false, 'a navigation carrying no links measures no rows and must fail rather than pass quietly');
  assert.match(rEmpty.message, /carrying 0 visible link\(s\) in total/, 'the zero-link failure must report its own denominator');

  const none = await snapshotAt(fixture('<header><p>a header with no navigation at all</p></header>'), NARROW, 'no-nav fixture');
  assert.equal(judgeNavRows(none).ok, false, 'a page with no navigation region at all must fail rather than pass on an empty measurement');
});

test('control rod: the width-use check catches a fixed 352px band that is identical at both viewports and passes a band that grows with the viewport', async () => {
  const defectHtml = `<main><figure class="photo-plate"><img src="${GIF}" style="width:352px;height:264px"></figure></main>`;
  const dNarrow = await snapshotAt(fixture(defectHtml), NARROW, 'width defect fixture');
  const dWide = await snapshotAt(fixture(defectHtml), WIDE, 'width defect fixture');
  const rDefect = judgeWidthUse(dNarrow, dWide);
  assert.equal(rDefect.ok, false, `todays real shape - the same 352px image at 1440 and at 1920, so the extra width is simply discarded - must be caught: ${rDefect.message}`);
  assert.match(rDefect.message, /discarded rather than used/, 'the failure must say the extra viewport width went unused');
  assert.match(rDefect.message, /0 of 2 limbs hold/, 'the failure must report how many limbs held');

  const fixedHtml = `<main><figure class="photo-plate"><img src="${GIF}" style="width:60vw;height:40vw"></figure></main>`;
  const fNarrow = await snapshotAt(fixture(fixedHtml), NARROW, 'width fixed fixture');
  const fWide = await snapshotAt(fixture(fixedHtml), WIDE, 'width fixed fixture');
  const rFixed = judgeWidthUse(fNarrow, fWide);
  assert.equal(rFixed.ok, true, `a band at 60 percent of the viewport width grows from 864px to 1152px and must pass both limbs: ${rFixed.message}`);

  const grownButNarrowHtml = `<main><figure class="photo-plate"><img src="${GIF}" style="width:30vw;height:20vw"></figure></main>`;
  const gNarrow = await snapshotAt(fixture(grownButNarrowHtml), NARROW, 'grown-but-narrow fixture');
  const gWide = await snapshotAt(fixture(grownButNarrowHtml), WIDE, 'grown-but-narrow fixture');
  const rGrown = judgeWidthUse(gNarrow, gWide);
  assert.equal(rGrown.ok, false, 'a band that grows with the viewport but still fills under 40 percent of a wide monitor must be caught by the second limb');

  const none = await snapshotAt(fixture('<main><p>no photograph at all</p></main>'), NARROW, 'no-photo fixture');
  assert.equal(judgeWidthUse(none, none).ok, false, 'a page carrying no photo-plate image must fail rather than pass on an empty width comparison');
});

test('control rod: the above-the-fold action check catches a phone number at the foot of the document, passes one near the top, and does not count a navigation link as a call to action', async () => {
  const defectHtml = '<header><nav><a href="/contact/">Contact</a></nav></header><main><div style="height:3000px"></div></main><footer><p>Call <a href="tel:+17072950069">(707) 295-0069</a>.</p></footer>';
  const dNarrow = await snapshotAt(fixture(defectHtml), NARROW, 'action defect fixture');
  const dWide = await snapshotAt(fixture(defectHtml), WIDE, 'action defect fixture');
  const rDefect = judgeActionAboveFold([dNarrow, dWide]);
  assert.equal(rDefect.ok, false, `todays real shape - the only phone links at 95 percent scroll depth, with nothing but a nav item above the fold - must be caught: ${rDefect.message}`);
  assert.match(rDefect.message, /0 of those 1 sit above the 900px fold/, 'the failure must report how many actionable links it found and how many were above the fold, and it must NOT count the navigation Contact item as a call to action');

  const fixedHtml = '<header><nav><a href="/contact/">Contact</a></nav><p>Call <a href="tel:+17072950069">(707) 295-0069</a> for a bid.</p></header><main><div style="height:3000px"></div></main>';
  const fNarrow = await snapshotAt(fixture(fixedHtml), NARROW, 'action fixed fixture');
  const fWide = await snapshotAt(fixture(fixedHtml), WIDE, 'action fixed fixture');
  const rFixed = judgeActionAboveFold([fNarrow, fWide]);
  assert.equal(rFixed.ok, true, `a phone number in the header, above the fold at both viewports, must pass: ${rFixed.message}`);

  const ctaHtml = '<main><p><a class="wp-block-button__link" href="/contact/">Get in touch</a></p><div style="height:3000px"></div></main>';
  const cNarrow = await snapshotAt(fixture(ctaHtml), NARROW, 'cta fixture');
  assert.equal(judgeActionAboveFold([cNarrow]).ok, true, `a contact call to action above the fold, outside the navigation, must also satisfy this contract: ${judgeActionAboveFold([cNarrow]).message}`);

  const none = await snapshotAt(fixture('<main><p>nothing to act on here</p></main>'), NARROW, 'no-action fixture');
  const rNone = judgeActionAboveFold([none]);
  assert.equal(rNone.ok, false, 'a page with no phone link and no contact call to action anywhere must fail rather than pass on an empty check');
  assert.match(rNone.message, /found 0 phone link\(s\) and 0 contact call\(s\) to action/, 'the empty failure must report its own denominator');
});

// The three heading pages below are identical except where they must differ.
// The stray page and the banded page carry the SAME heading at the SAME 40px
// edge; the only difference between them is a background colour on the block
// that holds it. That is what makes this rod a discrimination rather than an
// opinion: it must catch one and pass the other.
const HEADING_COLUMN = '<div style="width:600px;margin-left:200px"><h1>Groves Residential Framing</h1><h2>Service area</h2></div>';
const headingPage = (rest) => `<body style="background:#ffffff;margin:0"><main>${rest}</main>`;
const HEADINGS_ALIGNED = headingPage('<div style="width:600px;margin-left:200px"><h1>Groves Residential Framing</h1><h2>Service area</h2><h2>Recent work</h2></div>');
const HEADINGS_STRAY = headingPage(`${HEADING_COLUMN}<div style="width:1000px;margin-left:40px"><h2>Services</h2></div>`);
const HEADINGS_BANDED = headingPage(`${HEADING_COLUMN}<div style="width:1000px;margin-left:40px;background:#eeeeee;padding:24px 0"><h2>Services</h2></div>`);

test('control rod: the heading-alignment check passes a page whose section headings share an edge, catches one heading standing on a stray edge, passes that same stray heading once it sits inside a band with its own background colour, and refuses a page it could not compare two headings on', async () => {
  const aNarrow = await snapshotAt(fixture(HEADINGS_ALIGNED), NARROW, 'aligned-headings fixture');
  const aWide = await snapshotAt(fixture(HEADINGS_ALIGNED), WIDE, 'aligned-headings fixture');
  const rAligned = judgeHeadingAlignment([aNarrow, aWide]);
  assert.equal(rAligned.ok, true, `three section headings set in one column share one left edge and must pass at both viewports: ${rAligned.message}`);
  assert.match(rAligned.message, /examined 3 section heading\(s\)/, 'the passing message must report how many headings it examined');
  assert.match(rAligned.message, /all 3 share the 200px edge/, 'the passing message must name the edge they share');
  assert.match(rAligned.message, /1440x900/, 'the verdict must name the narrow viewport it measured at');
  assert.match(rAligned.message, /1920x1080/, 'the verdict must cover the wide viewport too, because the client reads this site on a wide monitor');

  const stray = await snapshotAt(fixture(HEADINGS_STRAY), NARROW, 'stray-edge fixture');
  const rStray = judgeHeadingAlignment([stray]);
  assert.equal(rStray.ok, false, `todays real shape - a sibling section heading pulled out to a wider band with nothing to show it is a band - must be caught: ${rStray.message}`);
  assert.match(rStray.message, /leaving 3 to compare across 2 distinct left edge\(s\)/, 'the failure must report its own denominator: how many headings it compared and how many distinct edges it found');
  assert.match(rStray.message, /"Services" left edge 40px/, 'the failure must name the heading that stands somewhere else and the edge it stands on');

  const banded = await snapshotAt(fixture(HEADINGS_BANDED), NARROW, 'banded-edge fixture');
  const rBanded = judgeHeadingAlignment([banded]);
  assert.equal(rBanded.ok, true, `the same heading on the same 40px edge, inside a block painting its own background, is a deliberate band and must pass; this rod forbids the unexplained edge, never the designed one: ${rBanded.message}`);
  assert.match(rBanded.message, /1 of 3 sit inside an ancestor painting a background colour of its own/, 'the passing message must say how many headings it exempted as banded, so an exemption can never be silent');
  assert.match(rBanded.message, /painting rgb\(238, 238, 238\)/, 'the exemption must name the colour it saw, so a reader can tell a real band from a rod that excused everything');

  // The pair above is the whole argument, so it is worth saying out loud: the
  // two pages differ in one background declaration and in nothing else.
  assert.equal(
    HEADINGS_BANDED.replace(';background:#eeeeee;padding:24px 0', ''),
    HEADINGS_STRAY,
    'sanity: strike the background declaration out of the banded page and the two pages must be byte-identical, or the caught page and the passed page differ in something this rod did not name',
  );

  const none = await snapshotAt(fixture(headingPage('<p>a page with no section heading at all</p>')), NARROW, 'no-heading fixture');
  const rNone = judgeHeadingAlignment([none]);
  assert.equal(rNone.ok, false, 'a page carrying no section heading under main measures no edge and must fail rather than pass on an empty comparison');
  assert.match(rNone.message, /examined 0 section heading\(s\)/, 'the zero-heading failure must report its own denominator');

  const lonely = await snapshotAt(fixture(headingPage('<div style="margin-left:200px"><h1>Groves Residential Framing</h1></div>')), NARROW, 'single-heading fixture');
  const rLonely = judgeHeadingAlignment([lonely]);
  assert.equal(rLonely.ok, false, 'one heading shares an edge with nothing, so a page offering only one must yield no verdict rather than a free pass');
  assert.match(rLonely.message, /fewer than two headings are outside a band/, 'the vacuous-comparison failure must say why it could not conclude anything');

  assert.equal(judgeHeadingAlignment([]).ok, false, 'a heading-alignment check handed zero readings must fail rather than pass quietly');
});

test('control rod: this file contains no skip construct anywhere in its own source, and says out loud that an unmeasured look is a failed measurement', () => {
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
  assert.ok(ownSource.includes('This rod does not skip'), `checked this file's own source (${ownSource.length} bytes) for the loud unreachable message: it must state, in the failure the reader actually sees, that an unmeasured site is a failed measurement`);
});
