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

// --- the look pass's own thresholds ----------------------------------------
//
// Each one names the number TODAY'S page measures, so that number fails. A
// contract phrased only as a shape ("well proportioned", "condensed on
// scroll") is satisfied by the defective page, and this file has already been
// bitten once by exactly that: an earlier type contract was correct,
// measurable and GREEN against a page the client called horrible, because a
// ratio describes a scale's shape and says nothing about where it sits.
const MIN_H1_TO_BODY_RATIO = 6.0;   // today the homepage measures 56/17 = 3.3
const MAX_H1_LEADING_RATIO = 0.95;  // today h1 line-height / font-size = 1.15
const MAX_NAV_TOP_LEVEL = 5;        // today the primary nav renders 13 top-level items
const MIN_SCROLLABLE_PX = 200;      // below this the document cannot be scrolled and nothing is proven

// ---------------------------------------------------------------------------
// RE-CUT, header lock. THE OLD CONSTANT, quoted verbatim so the exchange is on
// the record rather than left to be inferred from a diff:
//
//   const CONDENSE_SCROLL_PX = 400;     // how far down the page the condense probe scrolls
//
// SUPERSEDED BY the sweep declared below, because the header condense is gone
// and because ONE scroll position is the instrument that produced the wrong
// reading about it. A reader measured this header at a settled scrollY of
// 1200, saw no condensed class and a computed position of relative, and
// reported that the header never condenses. The operator, who was scrolling
// rather than resting, saw the whole bar flicker. Both readings were taken of
// the same page and only one of them was true: a single sample of an
// oscillating system is indistinguishable from a steady state. So the
// replacement never takes one sample. It sweeps, it samples each position
// twice, and a difference between any two samples is a FAILURE rather than an
// event nobody was looking when it happened.
// ---------------------------------------------------------------------------

// Where the deleted condense used to fire. assets/header-condense.js resolved
// its threshold from --wp--custom--header--rest, the bar's own declared rest
// height, which theme.json sets to 7rem = 112px, and toggled once scrollY went
// PAST it. The oscillation therefore lived in the handful of pixels either
// side of that line -- applying the class dropped the utility strip, which
// shortened the document, which moved scrollY back under the threshold, which
// removed the class again -- so the sweep samples on the line and on both
// sides of it rather than politely stepping over the one place the defect
// lived. The number is written down here rather than resolved from the token
// at run time on purpose: it is a HISTORICAL fact about the feature this rung
// deletes, not a live reading of a theme value, and a rod that re-derived it
// from the token would go quiet the day the token moved.
const OLD_CONDENSE_THRESHOLD_PX = 112;
const HEADER_SWEEP_NEAR_THRESHOLD_PX = [OLD_CONDENSE_THRESHOLD_PX - 24, OLD_CONDENSE_THRESHOLD_PX, OLD_CONDENSE_THRESHOLD_PX + 24];

// Each position is read this many times, resting in place between reads. One
// read per position would catch a header that settles into a different shape
// and MISS one that will not settle at all, which is exactly the reported
// defect.
const HEADER_SAMPLES_PER_POSITION = 2;

// Two rendered lengths closer than this are the same length. Sub-pixel drift
// between two rects of one unmoved element is a property of the rasteriser;
// the defect this rod is about moves a whole row of the masthead, 19 to 24
// rendered pixels of it, so half a pixel separates the two without softening
// anything.
const HEADER_LOCK_TOLERANCE_PX = 0.5;

// ---------------------------------------------------------------------------
// RE-CUT, header lock. THE OLD COMMENT AND CONSTANT, quoted verbatim:
//
//   // A condensed state is recognised by a class token carrying "condens" on the
//   // header, the body or the document element. Matching the CONCEPT rather than
//   // one hard-coded class name keeps this rod from pinning an implementation
//   // detail: any of is-condensed, header--condensed or site-header-condensed
//   // satisfies it, and none of them is required.
//   const CONDENSED_CLASS_PATTERN = 'condens';
//
// KEPT, AND TURNED AROUND. The constant survives this re-cut and its reasoning
// survives with it: matching the CONCEPT rather than one class name is still
// what stops this rod pinning an implementation detail. What changed is the
// direction. The old rod REQUIRED a class matching this pattern to appear
// after a scroll. The new one requires it to appear NOWHERE, at any position
// in the sweep, because the feature it named has been deleted rather than
// retuned. A header that still carries a condense marker at every sample would
// satisfy the "nothing changes" limb perfectly and would mean the deletion
// never happened, so this limb is what keeps the class-stability limb from
// being satisfied by a feature that simply got stuck on.
// ---------------------------------------------------------------------------
const CONDENSED_CLASS_PATTERN = 'condens';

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
  // WHAT COUNTS AS VISIBLE, AND WHY A BOX IS NOT ENOUGH.
  //
  // THE MEASUREMENT BUG THIS CODE EXISTS TO NOT HAVE, stated before the code.
  // This predicate used to be the rect alone:
  //
  //     const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0;
  //
  // A rect is a statement about LAYOUT and says nothing about PAINT. WordPress
  // closes a navigation submenu with visibility:hidden and opacity:0 while
  // keeping the container absolutely positioned at a real size, so every link
  // in a closed dropdown hands back a full sized box. Under the old predicate
  // the primary navigation of five items carrying three submenus measured 14
  // "visible" links on 8 rows, and the row contract went RED against a
  // navigation a reader sees on one row. It had never fired wrongly before
  // because the menu it was written against was FLAT: no submenu existed to
  // miscount, so the defect shape had never once been put in front of it.
  //
  // A false red costs as much as a false green: both teach the reader to stop
  // believing the number.
  //
  // So both quantities are kept and both are reported, exactly as the
  // paragraph measure above keeps lineBoxes beside fragmentRects: a control rod
  // has to be able to prove that the old method over-counted the very same nav
  // the new one gets right, on one fixture, in one browser.
  //
  //   laidOut  - the OLD predicate. The element occupies a box.
  //   visible  - the box, AND the browser paints it where a reader can see it.
  //
  // The two CSS properties, and their two different rules, said out loud
  // because they are not symmetrical:
  //
  //   visibility INHERITS. A child of a visibility:hidden container computes to
  //   hidden itself, so reading the element's OWN computed value is the whole
  //   test, and a child that sets visibility:visible back on itself computes to
  //   visible and IS counted. That is the correct reading of the cascade and
  //   not a special case: such a child really is on screen.
  //
  //   opacity does NOT inherit, but its effect composites down the subtree: an
  //   ancestor at opacity 0 paints nothing regardless of what the child
  //   declares, and no descendant can undo it. So opacity is walked UP the
  //   ancestor chain and any zero anywhere on it hides the element.
  //
  // WHAT IS DELIBERATELY NOT CHANGED. An element scrolled out of view, or
  // sitting below the fold, is STILL visible here: it is painted, the reader
  // reaches it by scrolling, and the above-the-fold contracts in this file are
  // the ones that judge position. display:none continues to be caught by the
  // rect, exactly as before, because a display:none element has no box at all.
  const laidOut = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const opaqueChain = (el) => {
    for (let n = el; n !== null && n.nodeType === 1; n = n.parentElement) {
      if (parseFloat(getComputedStyle(n).opacity) === 0) return false;
    }
    return true;
  };
  const visible = (el) => laidOut(el) && getComputedStyle(el).visibility === 'visible' && opaqueChain(el);
  // Why an element the repaired predicate rejects was rejected, in words a
  // reader of a failure can act on. Never "undefined": an element that is
  // simply not laid out says so.
  const whyHidden = (el) => {
    if (!laidOut(el)) return 'no box at all';
    if (getComputedStyle(el).visibility !== 'visible') return `visibility:${getComputedStyle(el).visibility}`;
    if (!opaqueChain(el)) return 'opacity:0 on it or on an ancestor';
    return 'visible';
  };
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
  const headingCandidates = (headingRoot === null ? [] : [...headingRoot.querySelectorAll('h1, h2')])
    .filter((h) => norm(h.textContent) !== '');
  const hiddenHeadings = headingCandidates.filter((h) => !visible(h));
  const headings = headingCandidates
    .filter((h) => visible(h))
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
  // Elements rendering text of their own that the page LAYS OUT but does not
  // PAINT are excluded here and counted, so the exclusion is reported in the
  // denominator of every judgement built on this census rather than taken
  // silently. Text inside a closed dropdown is text no reader is being shown.
  const textCandidates = [...document.querySelectorAll('body *')].filter((el) => ownText(el) && laidOut(el));
  const textElements = textCandidates.filter((el) => visible(el));
  const hiddenTextElements = textCandidates.length - textElements.length;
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
  const h1Candidates = [...document.querySelectorAll('h1')].filter((el) => norm(el.textContent) !== '');
  const h1Elements = h1Candidates.filter((el) => visible(el));
  const hiddenH1s = h1Candidates.length - h1Elements.length;
  const h1Sizes = h1Elements.map((el) => round1(parseFloat(getComputedStyle(el).fontSize)));

  // The headline treatment, as the browser resolves it. line-height computes
  // to the keyword "normal" when nothing sets it, which is a real state and
  // NOT a number: it is reported as null and named in words on the node side,
  // never turned into a ratio nobody can read.
  const h1Treatments = h1Elements.map((el, index) => {
    const cs = getComputedStyle(el);
    const fontSize = round1(parseFloat(cs.fontSize));
    const rawLeading = String(cs.lineHeight || '');
    const leadingPx = parseFloat(rawLeading);
    const leadingIsNumber = Number.isFinite(leadingPx) && leadingPx > 0;
    return {
      index,
      text: norm(el.textContent).slice(0, 40),
      fontSize,
      textTransform: String(cs.textTransform || ''),
      letterSpacing: String(cs.letterSpacing || ''),
      leadingRaw: rawLeading,
      leadingPx: leadingIsNumber ? round1(leadingPx) : null,
      leadingRatio: leadingIsNumber && fontSize > 0 ? Math.round((leadingPx / fontSize) * 1000) / 1000 : null,
    };
  });

  // Navigation. The primary navigation is the nav inside the header; a footer
  // link column is a different animal and this contract is not about it.
  const headerNavs = [...document.querySelectorAll('header nav')];
  const navRoots = headerNavs.length > 0 ? headerNavs : [...document.querySelectorAll('nav')];
  const navRegions = navRoots.map((nav, index) => {
    // BOTH MEASURES, over one set of anchors, so a control rod can prove the
    // two disagree on one fixture. `laidOutLinks` is what the old rect-only
    // predicate counted: it includes every link in a closed submenu, because a
    // closed submenu is positioned at a real size. `links` is what a reader is
    // actually shown.
    const allLinks = [...nav.querySelectorAll('a[href]')];
    const laidOutLinks = allLinks.filter(laidOut);
    const links = laidOutLinks.filter(visible);
    const hidden = laidOutLinks.filter((a) => !visible(a));
    const rowsOf = (els) => {
      const tops = els.map((a) => Math.round(a.getBoundingClientRect().top)).sort((a, b) => a - b);
      const out = [];
      for (const t of tops) if (out.length === 0 || t - out[out.length - 1] > rowTolerance) out.push(t);
      return out;
    };
    const rows = rowsOf(links);
    const rowsLaidOut = rowsOf(laidOutLinks);

    // TOP-LEVEL ITEMS, which is a different quantity from links and is the
    // one a reader counts. A navigation is a list of lists: an item inside a
    // submenu is a child of another item, not a sibling of it, so an item is
    // top level exactly when no OTHER list item contains it. Counted over the
    // DOM rather than over what is currently visible, because an item folded
    // behind a toggle is still an item the reader can reach, and counting
    // only the visible ones would let a nav buy its budget with display:none.
    const items = [...nav.querySelectorAll('li')];
    const topLevelItems = items.filter((li) => li.parentElement === null || li.parentElement.closest('li') === null);
    // A navigation built from bare anchors with no list at all still has to
    // be counted, so the anchors themselves are the items in that case.
    const usedListItems = items.length > 0;
    const topLevel = usedListItems ? topLevelItems : links;
    return {
      index,
      source: headerNavs.length > 0 ? 'header nav' : 'nav',
      links: links.length,
      rows: rows.length,
      rowTops: rows,
      // The old measure, kept beside the new one and never judged on. It is
      // here so a control rod can show the two disagreeing on one fixture.
      linksLaidOut: laidOutLinks.length,
      rowsLaidOut: rowsLaidOut.length,
      rowTopsLaidOut: rowsLaidOut,
      hiddenLinks: hidden.length,
      hiddenWhy: hidden.length === 0 ? 'none' : hidden.slice(0, 6).map((a) => `"${norm(a.textContent).slice(0, 20)}" (${whyHidden(a)})`).join(', '),
      items: items.length,
      countedAs: usedListItems ? 'list items' : 'bare anchors',
      topLevel: topLevel.length,
      topLevelVisible: usedListItems ? topLevelItems.filter(visible).length : links.length,
      topLevelText: topLevel.slice(0, 20).map((el) => norm(el.textContent).slice(0, 24)),
    };
  });

  // Something actionable. A phone number counts wherever it sits, because for
  // a framing contractor the phone number IS the conversion. A contact call
  // to action counts only outside the navigation: a nav item is a way to
  // browse, not an invitation to act.
  const anchorsLaidOut = [...document.querySelectorAll('a[href]')].filter(laidOut);
  const anchors = anchorsLaidOut.filter(visible);
  const hiddenAnchors = anchorsLaidOut.length - anchors.length;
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
    headingScope: { mainPresent: headingRoot !== null, pageBackground, candidates: headingRoot === null ? 0 : headingRoot.querySelectorAll('h1, h2').length, hidden: hiddenHeadings.length },
    services,
    mainAnchorCount: mainAnchors.length,
    name: { occurrences: nameOccurrences, textLength: bodyText.length },
    fonts: { size: document.fonts.size, loadedFamilies, declaredFaces, usedFamilies: [...familyCounts], textElementCount: textElements.length, hiddenTextElements },
    type: { bodyPx, bodyChars, bodyWeights: [...bodyWeights], sizes: [...sizeCounts].sort((a, b) => a[0] - b[0]), h1Sizes, h1Treatments, textElementCount: textElements.length, hiddenTextElements, hiddenH1s },
    navRegions,
    actionables: { tel: telLinks, cta: ctaLinks, anchorCount: anchors.length, hiddenAnchors },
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

// --- the header lock probe: a reading taken over a SWEEP, not at a point ----
//
// ---------------------------------------------------------------------------
// RE-CUT, header lock. THE OLD PROBE'S CONTRACT, quoted verbatim from the
// comment that stood above it:
//
//   "// --- the condense probe: a reading taken in THREE document states ----------
//    //
//    // Every other reading in this file is taken with the document at the top,
//    // because every other contract is stated at the top. The header condense is
//    // the one contract that is ABOUT the difference between two states, so it
//    // needs its own probe: rest, scrolled, and back at rest again.
//    //
//    // WHY BOTH DIRECTIONS, said before the code rather than after it. A rod
//    // that only checks "after scrolling, the header is condensed" FAILS OPEN: it
//    // passes on a header that is condensed permanently, which is not a condense
//    // at all, it is a short header with a class name on it. It also passes on a
//    // header that condenses and never comes back, which is worse than not
//    // condensing: the reader scrolls to the top and the masthead has vanished.
//    // So the rest state is asserted explicitly, the scrolled state is asserted
//    // explicitly, the return to rest is asserted explicitly, and the failure says
//    // which of the three missed."
//
// SUPERSEDED BY THIS PROBE, and the reason is the operator's, not a taste
// call: "There is a bug in the header when you scroll the page down there top
// row scrolls and there are instances where flicker happens in the whole
// header if you stop scrolling at a certain threshold. I think is easier just
// to lock the whole header instead of triggering this double scroll effect."
//
// THE MECHANISM, so the replacement is aimed at the defect and not at the
// symptom. The old feature toggled a class at a scroll threshold; applying it
// dropped the utility strip, which REDUCED the header's own height, which
// shortened the document, which moved scrollY back under the threshold, which
// removed the class, which restored the height. Nothing in that loop settles
// while the reader rests near the boundary. That is the flicker, and the
// "double scroll" is its other half: the utility strip scrolling out from
// under a bar that stays put.
//
// WHAT IS NOT LOST IN THE EXCHANGE. The old probe's whole argument was that a
// state contract measured in ONE state fails open, and that argument is
// stronger here rather than weaker. The old probe took three readings and
// compared them pairwise; this one takes two readings at each of six scroll
// positions and requires ALL TWELVE to agree. The old probe could only catch a
// header that ended up in the wrong state; this one catches a header that
// cannot decide which state it is in, which is the defect that was actually
// shipped and which the old probe, sampling three settled points, would have
// printed green over.
// ---------------------------------------------------------------------------
//
// The probe computes nothing and decides nothing. Every threshold lives in a
// pure function on the node side, exactly as the rest of this file does it, so
// each control rod can drive the same judgement over a fixture page in the
// same real browser.

const HEADER_LOCK_PROBE = async (nearThreshold, samplesPerPosition, pattern) => {
  const round1 = (n) => Math.round(n * 10) / 10;
  const re = new RegExp(pattern, 'i');
  const settle = async () => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
    await new Promise((r) => setTimeout(r, 150));
  };
  // className is a string on an HTML element and an SVGAnimatedString on an
  // SVG one, and this header draws its mark in SVG. The attribute is read
  // instead, because String(svg.className) is the text "[object
  // SVGAnimatedString]" and a rod that compared that across samples would
  // compare a constant to itself and never fire.
  const classOf = (el) => (el === null || typeof el.getAttribute !== 'function' ? '' : String(el.getAttribute('class') || ''));
  const headerEls = [...document.querySelectorAll('header')];
  const outermost = headerEls.filter((h) => !headerEls.some((o) => o !== h && o.contains(h)));
  const target = outermost.length > 0 ? outermost[0] : (headerEls.length > 0 ? headerEls[0] : null);
  const carriers = () => [document.documentElement, document.body, ...headerEls].filter((n) => n !== null);

  // Every descendant's box, stated RELATIVE TO THE HEADER'S OWN BOX. That is
  // the whole trick of this measurement: absolute viewport coordinates move
  // when the page scrolls and would need a tolerance nobody could defend,
  // while an offset from the header is a statement about the inside of the
  // masthead alone. A row that leaves, a row that slides up under the one
  // above it, a bar that squeezes: all of them move at least one of these
  // numbers, and a genuinely locked header moves none of them.
  const readDescendants = () => {
    if (target === null) return [];
    const hr = target.getBoundingClientRect();
    return [...target.querySelectorAll('*')].map((el, i) => {
      const r = el.getBoundingClientRect();
      return {
        index: i,
        tag: String(el.tagName || '').toLowerCase(),
        cls: classOf(el).slice(0, 40),
        dx: round1(r.left - hr.left),
        dy: round1(r.top - hr.top),
        w: round1(r.width),
        h: round1(r.height),
      };
    });
  };

  const read = (position, pass) => {
    const hr = target === null ? null : target.getBoundingClientRect();
    return {
      position,
      pass,
      scrollY: round1(window.scrollY),
      headerTop: hr === null ? null : round1(hr.top),
      headerHeight: hr === null ? null : round1(hr.height),
      headerClass: classOf(target),
      rootClass: classOf(document.documentElement),
      bodyClass: classOf(document.body),
      condenseMarked: carriers()
        .filter((n) => re.test(classOf(n)))
        .map((n) => `${String(n.tagName || '').toLowerCase()}[class="${classOf(n).slice(0, 60)}"]`),
      descendants: readDescendants(),
    };
  };

  const scrollable = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const positions = [];
  const add = (label, y) => positions.push({ label, asked: Math.max(0, Math.round(y)) });
  add('the top of the page', 0);
  for (const px of nearThreshold) add(`resting where the old condense threshold used to fire (asked for y=${px})`, px);
  add('mid-document', scrollable * 0.5);
  add('deep in the document', scrollable * 0.95);

  const samples = [];
  for (const p of positions) {
    window.scrollTo(0, p.asked);
    window.dispatchEvent(new Event('scroll'));
    await settle();
    // Read, then REST IN PLACE and read again. No second scroll happens
    // between the two: the reader has stopped, and the question this asks is
    // whether the page has. A header that oscillates answers differently the
    // second time, and that difference is the flicker, measured.
    for (let pass = 1; pass <= samplesPerPosition; pass += 1) {
      samples.push(read(p.label, pass));
      if (pass < samplesPerPosition) await settle();
    }
  }

  window.scrollTo(0, 0);
  await settle();

  return {
    samples,
    positions: positions.map((p) => `${p.label} -> asked for y=${p.asked}`),
    positionCount: positions.length,
    samplesPerPosition,
    headerCount: headerEls.length,
    outermostCount: outermost.length,
    descendantCount: target === null ? 0 : target.querySelectorAll('*').length,
    innerHeight: window.innerHeight,
    documentHeight: document.documentElement.scrollHeight,
    scrollable,
  };
};

// `install` is for control rods only: a fixture page served from a data: url
// gets its scroll behaviour installed from here rather than from an inline
// script tag, because whether an inline script runs in a data: document is a
// property of the browser's navigation rules and not of anything this rod is
// trying to measure. The production reading passes nothing, so the real site
// is measured exactly as it ships, through whatever it ships.
async function headerLockReadingAt(url, viewport, label, install = null) {
  const browser = await browserOrFail();
  await browser.viewport(viewport.width, viewport.height);
  await browser.goto(url);
  await browser.evaluate(SETTLE_IMAGES);
  if (install !== null) {
    const installed = await browser.evaluate(install.fn, ...(install.args || []));
    assert.equal(installed && installed.installed, true, `the control fixture "${label}" could not have its scroll behaviour installed, so nothing below it measures anything: ${JSON.stringify(installed)}`);
  }
  const reported = await browser.evaluate(REPORT_VIEWPORT);
  const where = `${label} at ${vpLabel(viewport)}`;
  assertViewportMatches(reported, viewport, `${where}, before the header lock sweep`);
  const reading = await browser.evaluate(HEADER_LOCK_PROBE, HEADER_SWEEP_NEAR_THRESHOLD_PX, HEADER_SAMPLES_PER_POSITION, CONDENSED_CLASS_PATTERN);
  return { ...reading, label: where };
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

// --- guarantee four: what the visibility predicate excluded is never silent -
//
// The visible() predicate inside PAGE_SNAPSHOT filters six different censuses
// in this file, and the look-pass repair made it stricter: an element the page
// lays out but does not paint where a reader can see it (visibility:hidden, or
// opacity 0 on it or on any ancestor) is no longer counted. A stricter filter
// shrinks a denominator, and a denominator that shrinks without saying so is
// the shape of every silent exemption this project has shipped. So every
// judgement built on one of those censuses prints how many things were left
// out of it.
//
// A reading assembled by hand inside a control rod carries no such count. A
// missing count is reported as zero rather than as the text "undefined", which
// the seal below would refuse and rightly: an unresolved quantity in a
// diagnostic proves the predicate beside it decided nothing.
function excluded(n, what) {
  const count = Number.isFinite(n) && n > 0 ? n : 0;
  return `${count} further ${what} laid out but NOT painted where a reader can see them (visibility:hidden, or opacity 0 on them or on an ancestor) were excluded from this census`;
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
  const denominator = `${where}: examined ${textElementCount} element(s) rendering text of their own, in ${usedFamilies.length} distinct first-choice famil(ies) (${usedFamilies.map(([f, n]) => `"${f}" x${n}`).join(', ')}); ${excluded(reading.hiddenTextElements, 'text element(s)')}; document.fonts carries ${size} face(s) (${declaredFaces && declaredFaces.length > 0 ? declaredFaces.join(', ') : 'none'}), ${loaded.size} of them loaded`;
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
  const denominator = `${where}: examined ${textElementCount} element(s) rendering text of their own; ${excluded(reading.hiddenTextElements, 'text element(s)')}, so a tier or a family that renders ONLY inside a closed dropdown is not counted as a rendered tier; the rendered scale is ${sizes.map(([px, n]) => `${px}px x${n}`).join(', ')}; body copy is ${bodyPx}px (the size ${bodyChars} character(s) of main-column prose are set in); h1 renders at ${h1Sizes.length > 0 ? h1Sizes.map((s) => `${s}px`).join(', ') : 'no h1 at all'}`;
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
  // The reading prints BOTH measures. `links` and `rows` are what a reader is
  // shown and are the only numbers judged. `linksLaidOut` and `rowsLaidOut` are
  // what the old rect-only predicate counted, and they are printed beside them
  // so a reader of a failure can see at once whether a wrap is real or whether
  // a closed dropdown was being counted as rows on the page.
  const detail = regions.map((r) => `${r.source} #${r.index + 1} carries ${r.links} visible link(s) across ${r.rows} row(s) (tops ${r.rowTops.join(', ')}); the same region lays out ${Number.isFinite(r.linksLaidOut) ? r.linksLaidOut : r.links} link box(es) across ${Number.isFinite(r.rowsLaidOut) ? r.rowsLaidOut : r.rows} row(s), so ${Number.isFinite(r.hiddenLinks) ? r.hiddenLinks : 0} link(s) were excluded as laid out but not painted where a reader can see them: ${typeof r.hiddenWhy === 'string' && r.hiddenWhy !== '' ? r.hiddenWhy : 'none'}`).join('; ');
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
      parts.push(`at ${vpLabel(snap.viewport)}: examined ${snap.actionables.anchorCount} visible anchor(s) on ${snap.label} (${excluded(snap.actionables.hiddenAnchors, 'anchor(s)')}) and found 0 phone link(s) and 0 contact call(s) to action anywhere in the document - there is nothing for the reader to act on at all`);
      continue;
    }
    const above = candidates.filter((c) => c.top < vh && c.top + c.height > 0);
    const detail = candidates.map((c) => `${c.kind} "${c.text}" (${c.href}) at y=${c.top}`).join('; ');
    if (above.length === 0) {
      failed = true;
      parts.push(`at ${vpLabel(snap.viewport)}: examined ${snap.actionables.anchorCount} visible anchor(s) (${excluded(snap.actionables.hiddenAnchors, 'anchor(s)')}), of which ${candidates.length} are a phone link or a contact call to action, and 0 of those ${candidates.length} sit above the ${vh}px fold in a ${vp.documentHeight}px document: ${detail} - this is a framing contractor, and the phone number is the conversion`);
    } else {
      parts.push(`at ${vpLabel(snap.viewport)}: examined ${snap.actionables.anchorCount} visible anchor(s) (${excluded(snap.actionables.hiddenAnchors, 'anchor(s)')}), of which ${candidates.length} are a phone link or a contact call to action and ${above.length} of those sit above the ${vh}px fold: ${detail}`);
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
    const denominator = `${where}: examined ${headings.length} section heading(s), h1 or h2 rendering text, under <main>, against a tolerance of ${EDGE_TOLERANCE_PX}px (${excluded(scope.hidden, 'heading(s) carrying text')}, because a heading nobody is shown stands on no edge a reader can read); the page background is ${scope.pageBackground}; ${banded.length} of ${headings.length} sit inside an ancestor painting a background colour of its own and are exempt as a deliberate band, leaving ${spine.length} to compare across ${groups.length} distinct left edge(s) (${groups.map((g) => `${g.seed}px x${g.members.length}`).join(', ') || 'none'}); every heading: ${headings.map(describe).join('; ')}`;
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

// --- the headline is a HEADLINE, not a bigger paragraph --------------------
//
// THE ERROR CLASS THIS ROD IS THE ANSWER TO, restated because it is the same
// one that already bit this file once. A contract phrased as a shape passes
// the defective page. "h1 at least 2x body" was correct and green while the
// client called the page horrible. So this contract names a number the
// current page fails: 56/17 = 3.3 today, against 6.0 owed. Six is not a
// house style, it is the point at which a headline stops reading as a large
// paragraph and starts reading as a masthead, which is the whole complaint.
//
// The smallest h1 on the page is judged, not the largest, so a page carrying
// one enormous hero and one ordinary h1 cannot average its way through.

function judgeHeadlineScaleRaw(reading, where) {
  const { bodyPx, bodyChars, h1Sizes, sizes, textElementCount } = reading;
  if (textElementCount === 0 || sizes.length === 0) {
    return { ok: false, message: `${where}: examined ${textElementCount} element(s) rendering text of their own across ${sizes.length} distinct rendered size(s) - a headline scale check over nothing is not a pass` };
  }
  if (bodyPx === null) {
    return { ok: false, message: `${where}: found no paragraph carrying text under <main>, so there is no body tier to measure the headline against and no ratio can be formed` };
  }
  if (h1Sizes.length === 0) {
    return { ok: false, message: `${where}: body copy is ${bodyPx}px and the page renders no visible h1 carrying text at all, so the headline tier does not exist to be measured; a page with no headline has no scale` };
  }
  const smallest = Math.min(...h1Sizes);
  const ratio = smallest / bodyPx;
  const denominator = `${where}: body copy is ${bodyPx}px (the size ${bodyChars} character(s) of main-column prose are set in) and the page renders ${h1Sizes.length} visible h1 at ${h1Sizes.map((s) => `${s}px`).join(', ')} (${excluded(reading.hiddenH1s, 'h1 carrying text')}); the smallest of them is ${smallest}px, a ratio of ${ratio.toFixed(2)} against a floor of ${MIN_H1_TO_BODY_RATIO.toFixed(1)}`;
  if (ratio < MIN_H1_TO_BODY_RATIO) {
    return { ok: false, message: `CONTRACT: the headline sits at least ${MIN_H1_TO_BODY_RATIO.toFixed(1)} times body copy, so the page opens with a masthead rather than with a larger paragraph. WORLD: ${denominator}. FAILURE: the headline is ${(MIN_H1_TO_BODY_RATIO - ratio).toFixed(2)} of a ratio short. A proportion this tight reads as a document, and a well proportioned document is exactly what a client calls horrible in four seconds: nothing on the page is asserting itself.` };
  }
  return { ok: true, message: `${denominator}: the headline carries the page` };
}

const judgeHeadlineScale = sealed('judgeHeadlineScale', judgeHeadlineScaleRaw);

// --- the headline is SET, not merely large ---------------------------------
//
// Size alone gives an enormous sentence. What makes a display line read as
// drawn rather than typed is the treatment: caps, and leading pulled tight
// enough that a two line headline reads as one block instead of as two
// stacked sentences. Today: no transform at all, and 1.15 leading, which is
// body-copy leading applied to 56px type.
//
// Leading is judged as a RATIO of the rendered font size, not in pixels,
// because a threshold in pixels would be a different contract at every step
// of the ramp. A line-height that computes to the keyword "normal" is a real
// state and is reported in words: it is not a number and is never turned into
// one.

function judgeHeadlineTreatmentRaw(reading, where) {
  const treatments = Array.isArray(reading.h1Treatments) ? reading.h1Treatments : [];
  if (treatments.length === 0) {
    return { ok: false, message: `${where}: examined 0 visible h1 carrying text, so there is no headline to inspect and inspecting nothing is not a pass` };
  }
  const describe = (t) => `h1 #${t.index} ("${t.text}") renders at ${t.fontSize}px, text-transform ${t.textTransform === '' ? 'not resolved at all' : t.textTransform}, line-height ${t.leadingRaw === '' ? 'not resolved at all' : t.leadingRaw}${t.leadingRatio === null ? ' (the keyword form, which is not a number this rod can ratio)' : ` (${t.leadingRatio.toFixed(2)} of its font size)`}`;
  const denominator = `${where}: examined all ${treatments.length} visible h1 carrying text against a contract of uppercase and leading at or below ${MAX_H1_LEADING_RATIO.toFixed(2)} of the font size: ${treatments.map(describe).join('; ')}`;
  const problems = [];
  const notUpper = treatments.filter((t) => t.textTransform !== 'uppercase');
  if (notUpper.length > 0) {
    problems.push(`${notUpper.length} of ${treatments.length} h1 do not render in uppercase (${notUpper.map((t) => `#${t.index} is ${t.textTransform === '' ? 'not resolved at all' : t.textTransform}`).join(', ')}); sentence case at display size reads as a sentence that happens to be big`);
  }
  const unmeasurable = treatments.filter((t) => t.leadingRatio === null);
  if (unmeasurable.length > 0) {
    problems.push(`${unmeasurable.length} of ${treatments.length} h1 resolve line-height to a keyword rather than a length (${unmeasurable.map((t) => `#${t.index} is ${t.leadingRaw === '' ? 'not resolved at all' : t.leadingRaw}`).join(', ')}), which means nothing sets the leading; the browser's own leading is body-copy leading and at display size it opens the headline into two stacked sentences`);
  }
  const loose = treatments.filter((t) => t.leadingRatio !== null && t.leadingRatio > MAX_H1_LEADING_RATIO);
  if (loose.length > 0) {
    problems.push(`${loose.length} of ${treatments.length} h1 are set with leading above ${MAX_H1_LEADING_RATIO.toFixed(2)} (${loose.map((t) => `#${t.index} at ${t.leadingRatio.toFixed(2)}`).join(', ')}); a display line wants its lines to lock together, and body leading at display size leaves a gap a reader reads as a paragraph break`);
  }
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: every rendered h1 is SET as a display line: uppercase, with leading at or below ${MAX_H1_LEADING_RATIO.toFixed(2)} of its own font size. Size alone produces an enormous sentence; the treatment is what makes it read as drawn. WORLD: ${denominator}. FAILURE: ${3 - problems.length} of 3 limbs hold; ${problems.join(' | ')}.` };
  }
  return { ok: true, message: `${denominator}; all 3 limbs hold` };
}

const judgeHeadlineTreatment = sealed('judgeHeadlineTreatment', judgeHeadlineTreatmentRaw);

// --- the navigation is a decision, not a table of contents ------------------
//
// The existing nav contract counts ROWS, which is a contract about wrapping.
// This one counts TOP-LEVEL ITEMS, which is a contract about editing. Thirteen
// items on one row is still thirteen decisions handed to the reader at the
// door, and it is what this site ships today.
//
// A submenu item is NOT a top-level item and is not counted here: a nested
// list is how a navigation of five carries a site of twenty, and forbidding
// it would forbid the fix. The denominator is taken from the rendered nav.

function judgeNavTopLevelRaw(snapshot) {
  const regions = snapshot.navRegions;
  const where = `at ${vpLabel(snapshot.viewport)} on ${snapshot.label}`;
  if (regions.length === 0) {
    return { ok: false, message: `${where}: examined 0 navigation region(s) - there is no navigation to count, and counting nothing is not a pass` };
  }
  const empty = regions.filter((r) => r.topLevel === 0);
  if (empty.length === regions.length) {
    return { ok: false, message: `${where}: examined ${regions.length} navigation region(s) and every one carries 0 top-level item(s), so there is nothing to count and this must not read as a pass` };
  }
  const detail = regions.map((r) => `${r.source} #${r.index + 1} carries ${r.topLevel} top-level item(s) counted as ${r.countedAs} (${r.topLevelVisible} of them visible) out of ${r.items} list item(s) and ${r.links} visible link(s) in total: ${r.topLevelText.join(' / ')}`).join('; ');
  const denominator = `${where}: examined ${regions.length} navigation region(s) against a budget of ${MAX_NAV_TOP_LEVEL} top-level item(s), counting an item as top level exactly when no other list item contains it, so a submenu entry is not counted: ${detail}`;
  const over = regions.filter((r) => r.topLevel > MAX_NAV_TOP_LEVEL);
  if (over.length > 0) {
    return { ok: false, message: `CONTRACT: the primary navigation offers at most ${MAX_NAV_TOP_LEVEL} top-level items, because a navigation is a set of decisions somebody made on the reader's behalf and a list of everything is the absence of that decision. Nesting is allowed and is the intended fix: a submenu entry is not a top-level item. WORLD: ${denominator}. FAILURE: ${regions.length - over.length} of ${regions.length} region(s) are within the budget and ${over.length} exceed it (${over.map((r) => `${r.source} #${r.index + 1} at ${r.topLevel}`).join(', ')}). A door with thirteen handles on it is not a door.` };
  }
  return { ok: true, message: `${denominator}; all ${regions.length} are within it` };
}

const judgeNavTopLevel = sealed('judgeNavTopLevel', judgeNavTopLevelRaw);

// --- the header is LOCKED --------------------------------------------------
//
// ---------------------------------------------------------------------------
// RE-CUT, header lock. THE OLD JUDGEMENT'S CONTRACT SENTENCE, quoted verbatim
// out of the failure it used to print:
//
//   "CONTRACT: the header proves BOTH states. At the top of the page it is NOT
//    condensed: no element carries a condensed class and the bar stands at its
//    declared rest min-height. After a scroll it IS condensed: the class
//    appears AND both the declared min-height and the rendered height shrink.
//    And it returns when the reader comes back to the top."
//
// SUPERSEDED BY TWO judgements, because the old one bundled a claim about
// WHERE the header sits with a claim about what happens INSIDE it, and the two
// fail for different reasons and are fixed by different code:
//
//   judgeHeaderTopEdge - the header's top edge is at viewport 0 at every
//     sampled position. This is the stick, and the site already has it.
//   judgeHeaderLock    - nothing inside the header moves relative to the
//     header, and no class on the header, the body or the document element
//     changes, across the whole sweep. This is the lock, and the site does not
//     have it: today the utility strip leaves and the document element gains a
//     class.
//
// Splitting them is not a softening. Every limb the old judgement carried is
// answered by one of the two or was made meaningless by the deletion, and the
// mapping is written out rather than left to be trusted:
//
//   "at the top of the page it is NOT condensed"        -> the marker limb, now
//        required at EVERY sample rather than at one.
//   "after a scroll it IS condensed ... the class
//    appears"                                           -> DELIBERATELY
//        REVERSED. The feature is deleted, so requiring the class would require
//        the defect.
//   "both the declared min-height and the rendered
//    height shrink"                                     -> DELIBERATELY
//        REVERSED, and now much harder to satisfy: the height may not move at
//        all, and neither may any box inside it.
//   "it returns when the reader comes back to the top"  -> absorbed whole by
//        the class-stability and descendant-stability limbs, which compare
//        every sample against the first and so cover the return trip by
//        construction rather than by a third named state.
//
// WHAT THE OLD JUDGEMENT COULD NOT SEE, and this is the point of the exchange:
// it read three SETTLED states. The reported defect is that the header does
// not settle. Three settled reads of an oscillating header can come back
// perfectly consistent and perfectly wrong, which is how one reader concluded
// the header never condenses while the operator was watching it flicker.
// ---------------------------------------------------------------------------

// The guards both judgements share. A reading that cannot answer the question
// must yield no verdict rather than a satisfied one, and every one of these
// returns a FAILURE rather than a pass, because an unprovable contract that
// prints green is the whole species of defect this file was built against.
function headerSweepGuard(reading) {
  const where = reading.label;
  if (reading.headerCount === 0) {
    return { ok: false, message: `${where}: found 0 <header> element(s) in the document, so there is no header to hold still and measuring nothing is not a pass` };
  }
  if (reading.scrollable < MIN_SCROLLABLE_PX) {
    return { ok: false, message: `${where}: the document is ${reading.documentHeight}px tall in a ${reading.innerHeight}px viewport, leaving ${reading.scrollable}px of scroll against the ${MIN_SCROLLABLE_PX}px this sweep needs. FAILURE: a contract about what a header does WHILE THE READER SCROLLS, measured on a page that cannot be scrolled, proves nothing in either direction, and an unprovable contract must not read as a satisfied one.` };
  }
  if (reading.positionCount < 3 || reading.samples.length < 2) {
    return { ok: false, message: `${where}: the sweep visited ${reading.positionCount} scroll position(s) and returned ${reading.samples.length} sample(s), against the 3 position(s) and 2 sample(s) this contract needs at minimum. FAILURE: a single sample of an oscillating header is indistinguishable from a settled one, which is exactly the misreading this rod was re-cut to make impossible.` };
  }
  if (reading.descendantCount === 0) {
    return { ok: false, message: `${where}: the outermost <header> carries 0 descendant element(s), so the limb that forbids anything inside the header from moving has nothing to hold still. FAILURE: a masthead with no elements in it is its own defect, and a stability check over an empty set is not a pass.` };
  }
  const reached = reading.samples.map((s) => s.scrollY);
  const top = reached.filter((y) => y <= HEADER_LOCK_TOLERANCE_PX).length;
  const deep = reached.filter((y) => y >= MIN_SCROLLABLE_PX).length;
  if (top === 0 || deep === 0) {
    return { ok: false, message: `${where}: the sweep reached scrollY ${reached.join(', ')} over ${reading.samples.length} sample(s); ${top} of them sit at the top of the page and ${deep} of them sit at least ${MIN_SCROLLABLE_PX}px down it. FAILURE: this contract compares the top of the page against a scrolled one, so a sweep that never visited both ends measured a difference it had no way to see.` };
  }
  return null;
}

// One sample, named the way a reader of a failure can act on: which position,
// which of the reads taken there, and the scroll position it really reached.
const sweepAt = (reading, s) => `${s.position}, read ${s.pass} of ${reading.samplesPerPosition} taken there, at scrollY=${s.scrollY}`;

const sweepDenominator = (reading) => `${reading.label}: found ${reading.headerCount} <header> element(s), ${reading.outermostCount} of them outermost, carrying ${reading.descendantCount} descendant element(s), in a ${reading.documentHeight}px document with ${reading.scrollable}px of scroll available in a ${reading.innerHeight}px viewport; swept ${reading.positionCount} scroll position(s) (${reading.positions.join('; ')}) taking ${reading.samplesPerPosition} read(s) at each, ${reading.samples.length} sample(s) in total, reaching scrollY ${reading.samples.map((s) => s.scrollY).join(', ')}`;

// --- limb A: the header's top edge never leaves the top of the viewport -----

function judgeHeaderTopEdgeRaw(reading) {
  const guard = headerSweepGuard(reading);
  if (guard !== null) return guard;
  const samples = reading.samples;
  const denominator = sweepDenominator(reading);
  const adrift = samples.filter((s) => s.headerTop === null || Math.abs(s.headerTop) > HEADER_LOCK_TOLERANCE_PX);
  if (adrift.length > 0) {
    const detail = adrift.slice(0, 8).map((s) => `${sweepAt(reading, s)} the header's top edge is at ${s.headerTop === null ? 'a box that could not be measured at all' : `${s.headerTop}px`}`).join(' | ');
    return { ok: false, message: `CONTRACT: the header is one locked unit and it is always there. Its top edge sits at viewport 0 at every position in the sweep, within ${HEADER_LOCK_TOLERANCE_PX}px, so a reader anywhere on the page still has the licence line, the lockup, both telephone numbers and the menu in front of them. WORLD: ${denominator}. FAILURE: ${samples.length - adrift.length} of ${samples.length} sample(s) hold the top edge at 0 and ${adrift.length} do not: ${detail}${adrift.length > 8 ? ` and ${adrift.length - 8} more` : ''}.` };
  }
  return { ok: true, message: `${denominator}; all ${samples.length} sample(s) hold the header's top edge at viewport 0 within ${HEADER_LOCK_TOLERANCE_PX}px` };
}

const judgeHeaderTopEdge = sealed('judgeHeaderTopEdge', judgeHeaderTopEdgeRaw);

// --- limbs B, C and D: nothing inside the header moves, and no class flips --

function judgeHeaderLockRaw(reading) {
  const guard = headerSweepGuard(reading);
  if (guard !== null) return guard;
  const samples = reading.samples;
  const base = samples[0];
  const denominator = sweepDenominator(reading);
  const problems = [];

  // LIMB B, and it is the one that actually forbids the double scroll. Each
  // descendant's box is compared against the SAME descendant's box in the
  // first sample, stated as an offset from the header's own box, so a row that
  // leaves and a row that slides up under it are both caught by the same
  // arithmetic and neither can hide behind the header having moved.
  const moved = [];
  const countMismatch = [];
  let compared = 0;
  for (const s of samples.slice(1)) {
    if (s.descendants.length !== base.descendants.length) {
      countMismatch.push(`${sweepAt(reading, s)} the header holds ${s.descendants.length} descendant element(s) where the first sample held ${base.descendants.length}`);
      continue;
    }
    for (let i = 0; i < s.descendants.length; i += 1) {
      const a = base.descendants[i];
      const b = s.descendants[i];
      compared += 1;
      const shifted = Math.abs(a.dx - b.dx) > HEADER_LOCK_TOLERANCE_PX
        || Math.abs(a.dy - b.dy) > HEADER_LOCK_TOLERANCE_PX
        || Math.abs(a.w - b.w) > HEADER_LOCK_TOLERANCE_PX
        || Math.abs(a.h - b.h) > HEADER_LOCK_TOLERANCE_PX;
      if (shifted) {
        moved.push(`descendant #${i} <${b.tag} class="${b.cls}"> sits ${a.dx},${a.dy} from the header's own corner measuring ${a.w}x${a.h} at ${sweepAt(reading, base)}, and ${b.dx},${b.dy} measuring ${b.w}x${b.h} at ${sweepAt(reading, s)}`);
      }
    }
  }
  if (countMismatch.length > 0) {
    problems.push(`the header GAINS OR LOSES elements as the page scrolls, in ${countMismatch.length} of ${samples.length - 1} compared sample(s): ${countMismatch.slice(0, 4).join(' | ')}`);
  }
  // The denominator of limb B, stated as a condition rather than trusted. Every
  // comparison being skipped is not the same thing as every comparison holding,
  // and the difference between those two is the entire subject of this file.
  if (compared === 0) {
    problems.push(`limb B compared 0 descendant reading(s) across ${samples.length} sample(s) over a header the sweep counted ${reading.descendantCount} descendant element(s) in, so nothing inside the header was actually held to anything and this limb decided nothing`);
  }
  if (moved.length > 0) {
    problems.push(`${moved.length} descendant reading(s) out of ${compared} compared MOVE relative to the header: ${moved.slice(0, 6).join(' | ')}${moved.length > 6 ? ` and ${moved.length - 6} more` : ''}`);
  }

  // LIMB C. The old feature carried its class on the DOCUMENT ELEMENT rather
  // than on the bar, which is why watching the header alone would have watched
  // the one carrier the defect never touched. All three carriers are read.
  const carriers = [
    ['the header element', 'headerClass'],
    ['the document element', 'rootClass'],
    ['the body element', 'bodyClass'],
  ];
  for (const [name, key] of carriers) {
    const seen = [...new Set(samples.map((s) => s[key]))];
    if (seen.length > 1) {
      const first = samples.find((s) => s[key] !== base[key]);
      problems.push(`the class list on ${name} takes ${seen.length} distinct value(s) across the ${samples.length} sample(s) (${seen.map((v) => (v === '' ? 'no class at all' : `"${v}"`)).join(' then ')}); it first differs at ${sweepAt(reading, first)}, where it reads ${first[key] === '' ? 'no class at all' : `"${first[key]}"`} against ${base[key] === '' ? 'no class at all' : `"${base[key]}"`} at ${sweepAt(reading, base)}`);
    }
  }

  // LIMB D. A class list that never changes is satisfied by a condense that
  // got permanently stuck ON, which would mean the deletion never happened. So
  // the marker must be absent everywhere, not merely constant.
  const marked = samples.filter((s) => s.condenseMarked.length > 0);
  if (marked.length > 0) {
    problems.push(`${marked.length} of ${samples.length} sample(s) still carry a class matching "${CONDENSED_CLASS_PATTERN}", which this rung deletes rather than retunes: at ${sweepAt(reading, marked[0])} the carriers are ${marked[0].condenseMarked.join(', ')}`);
  }

  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: the header is ONE LOCKED UNIT. Across the whole sweep, no descendant of the header changes its offset or its size relative to the header, no class on the header, the body or the document element changes, and no condense marker survives anywhere. The reason is the operator's: a header that condenses at a threshold shortens the document, which moves the scroll position, which crosses the threshold back, which restores the height, and it will do that for as long as a reader rests near the boundary. Locking the whole bar is not a smaller feature, it is the removal of a loop that cannot settle. WORLD: ${denominator}. FAILURE: ${problems.length} limb(s) missed: ${problems.join(' | ')}.` };
  }
  return { ok: true, message: `${denominator}; across all ${samples.length} sample(s) the ${compared} descendant reading(s) compared hold their offset and size relative to the header within ${HEADER_LOCK_TOLERANCE_PX}px, the class list on the header, the body and the document element never changes, and no sample carries a class matching "${CONDENSED_CLASS_PATTERN}"` };
}

const judgeHeaderLock = sealed('judgeHeaderLock', judgeHeaderLockRaw);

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
  ['judgeNavTopLevel', judgeNavTopLevel],
  ['judgeHeadlineScale', judgeHeadlineScale],
  ['judgeHeadlineTreatment', judgeHeadlineTreatment],
  ['judgeHeaderTopEdge', judgeHeaderTopEdge],
  ['judgeHeaderLock', judgeHeaderLock],
  ['judgeWidthUse', judgeWidthUse],
  ['judgeActionAboveFold', judgeActionAboveFold],
  ['judgeHeadingAlignment', judgeHeadingAlignment],
];

// ===========================================================================
// The contracts, measured on the rendered site. Eleven were here before the
// look pass; it adds four more, and each of the four names the number the
// page measures TODAY so that number fails.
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

test(`design look: the rendered headline sits at least ${MIN_H1_TO_BODY_RATIO.toFixed(1)} times body copy at 1440x900, so the page opens with a masthead rather than a larger paragraph`, async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeadlineScale(snap.type, `at ${vpLabel(snap.viewport)} on ${snap.label}`);
  assert.ok(verdict.ok, verdict.message);
});

test(`design look: every rendered h1 is SET as a display line at 1440x900, uppercase and with leading at or below ${MAX_H1_LEADING_RATIO.toFixed(2)} of its own font size`, async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeadlineTreatment(snap.type, `at ${vpLabel(snap.viewport)} on ${snap.label}`);
  assert.ok(verdict.ok, verdict.message);
});

test(`design look: the primary navigation offers at most ${MAX_NAV_TOP_LEVEL} top-level items at 1440x900, counted over the rendered nav with submenu entries excluded`, async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeNavTopLevel(snap);
  assert.ok(verdict.ok, verdict.message);
});

// ---------------------------------------------------------------------------
// RE-CUT, header lock. THE OLD ROD, its contract sentence quoted verbatim from
// the name it printed in the runner:
//
//   test('design look: the header proves BOTH states at 1440x900 - full and
//   unmarked at the top of the page, condensed in class AND in height after a
//   scroll, and full again on returning to the top', ...)
//
// SUPERSEDED BY the two rods below. The old rod required the condense; the
// operator has ruled the condense out of the theme, so a rod that still
// required it would require the defect. It is re-cut rather than deleted
// because deleting the only rod that ever looked at this header while the page
// moved would hand the header back its silence, and the reported bug lived in
// exactly the interval no other rod in this file measures.
//
// The two rods take their OWN readings rather than sharing one. Each sweep is
// six positions read twice, so sharing would save perhaps three seconds and
// would cost the thing that matters: two rods that fail independently tell a
// reader whether the bar came unstuck or whether something inside it moved,
// and those are different repairs in different files.
// ---------------------------------------------------------------------------

test('design look: the header is LOCKED at 1440x900 - across a sweep of six scroll positions read twice each, no descendant of the header moves or resizes relative to it, no class on the header, the body or the document element changes, and no condense marker survives anywhere', async () => {
  const reading = await headerLockReadingAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeaderLock(reading);
  assert.ok(verdict.ok, verdict.message);
});

test('design look: the header top edge stays at viewport 0 at 1440x900 across the same six-position sweep, including the positions where the deleted condense used to fire', async () => {
  const reading = await headerLockReadingAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeaderTopEdge(reading);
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

// ---------------------------------------------------------------------------
// THE SUBMENU FIXTURES: a navigation in the shape WordPress really ships.
//
// Five top-level items on one row, the first three carrying a submenu whose
// container is ABSOLUTELY POSITIONED AT A REAL SIZE, exactly as core's
// navigation/style.min.css positions it. The four states below differ from
// each other in the two properties that close a dropdown and in NOTHING else,
// which is what makes the rod below a discrimination rather than an opinion.
//
//   closed          visibility:hidden AND opacity:0 - what core ships
//   hiddenOnly      visibility:hidden alone
//   transparentOnly opacity:0 alone
//   open            the same container, on screen
//
// The arithmetic is fixed and stated here so the assertions below are counting
// rather than guessing: 5 top-level links plus 3 submenus of 4 is 17 anchors.
// Every one of the 17 has a real box. A reader of the closed page sees 5.
const SUBMENU_STATES = {
  closed: 'visibility:hidden;opacity:0',
  hiddenOnly: 'visibility:hidden',
  transparentOnly: 'opacity:0',
  open: 'visibility:visible;opacity:1',
};
const SUBMENU_TOP_LEVEL = 5;
const SUBMENU_CARRIERS = 3;
const SUBMENU_PER_MENU = 4;
const SUBMENU_TOTAL_LINKS = SUBMENU_TOP_LEVEL + (SUBMENU_CARRIERS * SUBMENU_PER_MENU);

const submenuNavFixture = (state, options = {}) => {
  const rebelIndex = Number.isInteger(options.rebelIndex) ? options.rebelIndex : -1;
  const zeroSizeTop = options.zeroSizeTop === true;
  const offsetPx = Number.isInteger(options.offsetPx) ? options.offsetPx : 0;
  const items = Array.from({ length: SUBMENU_TOP_LEVEL }, (unused, i) => {
    const sub = i < SUBMENU_CARRIERS
      ? `<ul style="position:absolute;top:100%;left:0;width:220px;margin:0;padding:0;list-style:none;${SUBMENU_STATES[state]}">${Array.from({ length: SUBMENU_PER_MENU }, (u2, j) => {
        const rebel = i === 0 && j === rebelIndex ? 'visibility:visible;' : '';
        return `<li style="display:block;list-style:none"><a href="/p${i}-${j}/" style="display:block;height:24px;${rebel}">${NAV_LABELS[(i + j) % NAV_LABELS.length]}</a></li>`;
      }).join('')}</ul>`
      : '';
    const anchorStyle = zeroSizeTop && i === SUBMENU_TOP_LEVEL - 1
      ? 'display:inline-block;width:0;height:0;overflow:hidden'
      : 'display:inline-block;height:24px';
    return `<li style="position:relative;flex:0 0 auto;white-space:nowrap;list-style:none"><a href="/p${i}/" style="${anchorStyle}">${NAV_LABELS[i]}</a>${sub}</li>`;
  }).join('');
  return `<body style="margin:0"><header style="margin-top:${offsetPx}px"><nav style="width:1400px"><ul style="${NAV_ROW_STYLE}">${items}</ul></nav></header><main><p>copy</p></main>`;
};

test('control rod: the visibility predicate reads a closed dropdown as hidden, so a nav of five items carrying three submenus counts five links on one row where the rect-only predicate counted seventeen across five, while a nav that genuinely wraps, a dropdown that is really open, and a link scrolled below the fold are all still counted exactly as before', async () => {
  // ONE. THE DEFECT THIS REPAIR EXISTS FOR, driven end to end.
  //
  // Measured on the served site before this repair: "header nav #1 carries 14
  // visible link(s) across 8 row(s)". The navigation was correct. The predicate
  // was not: it asked the rect whether an element had a box and called that
  // visible, so every link in a closed dropdown counted as a row on the page.
  // The fixture below is that shape, and BOTH measures are taken from it, so
  // the disagreement between them is the proof rather than a claim.
  const closed = await snapshotAt(fixture(submenuNavFixture('closed')), NARROW, 'closed-submenu nav fixture');
  assert.equal(closed.navRegions.length, 1, `this control rod measures ONE navigation region and the fixture rendered ${closed.navRegions.length}; a rod that examined a different number of things than it believes has proved nothing`);
  const region = closed.navRegions[0];

  assert.equal(region.linksLaidOut, SUBMENU_TOTAL_LINKS, `the fixture must really lay out all ${SUBMENU_TOTAL_LINKS} anchors with real boxes, closed dropdown included, or it does not carry the defect shape at all; it laid out ${region.linksLaidOut}`);
  assert.ok(region.rowsLaidOut > MAX_NAV_ROWS, `THE OLD PREDICATE ON THIS VERY FIXTURE: counting every laid-out box, this nav reads as ${region.rowsLaidOut} row(s), over the budget of ${MAX_NAV_ROWS}. That is the false red the served site printed as "14 visible link(s) across 8 row(s)". If this stops being over budget the fixture has stopped carrying the defect and every assertion below it proves nothing.`);

  assert.equal(region.links, SUBMENU_TOP_LEVEL, `THE ASSERTION THAT FAILS AGAINST THE OLD HELPER, and the whole proof that this repair is real rather than decorative: a reader of this page sees ${SUBMENU_TOP_LEVEL} links, and the repaired predicate counts ${region.links}. Under the rect-only predicate this number was ${region.linksLaidOut}.`);
  assert.equal(region.rows, 1, `and those ${SUBMENU_TOP_LEVEL} links sit on ONE row; the reading says ${region.rows} row(s) at tops ${region.rowTops.join(', ')}`);
  assert.equal(region.hiddenLinks, SUBMENU_TOTAL_LINKS - SUBMENU_TOP_LEVEL, `and the ${SUBMENU_TOTAL_LINKS - SUBMENU_TOP_LEVEL} submenu links must be counted as excluded rather than silently dropped; the reading excluded ${region.hiddenLinks}`);

  const rClosed = judgeNavRows(closed);
  assert.equal(rClosed.ok, true, `a navigation of ${SUBMENU_TOP_LEVEL} items whose dropdowns are closed occupies one row and must PASS: ${rClosed.message}`);
  assert.match(rClosed.message, /carries 5 visible link\(s\) across 1 row\(s\)/, 'the passing message must report what a reader is shown');
  assert.match(rClosed.message, /lays out 17 link box\(es\) across \d+ row\(s\)/, 'and it must print the old measure beside it, so a reader can tell a real wrap from a closed dropdown being counted');
  assert.match(rClosed.message, /12 link\(s\) were excluded as laid out but not painted/, 'and the exclusion must be counted out loud: an exemption that shrinks a denominator invisibly is the defect this file exists to catch');
  assert.match(rClosed.message, /visibility:hidden/, 'and it must name WHY each excluded link was excluded, in the words of the property that hid it');

  // The row rod and the top-level rod must still disagree about what they
  // measure. A nav of five with three real submenus is edited, not an index.
  assert.equal(judgeNavTopLevel(closed).ok, true, `and the TOP-LEVEL contract must pass on this same fixture: nesting is the intended fix and ${SUBMENU_TOP_LEVEL} top-level items are within the budget of ${MAX_NAV_TOP_LEVEL}: ${judgeNavTopLevel(closed).message}`);

  // TWO. THE ROD MUST STILL CATCH A REAL WRAP. Built from plainly visible
  // links, nothing hidden anywhere, at the width that makes them wrap. If this
  // ever stops failing the repair has blinded the rod and must be reverted.
  const wrapped = await snapshotAt(fixture(navFixture(400)), NARROW, 'genuinely wrapping nav fixture');
  const rWrapped = judgeNavRows(wrapped);
  assert.equal(rWrapped.ok, false, `THE ROD MUST STILL FIRE: thirteen plainly visible links wrapping into a block of rows is the defect this contract was written for, and no visibility repair may excuse it: ${rWrapped.message}`);
  assert.equal(wrapped.navRegions[0].hiddenLinks, 0, `and not one of those thirteen links may be excused as hidden, or the fixture is proving something else; ${wrapped.navRegions[0].hiddenLinks} were excluded`);
  assert.equal(wrapped.navRegions[0].links, wrapped.navRegions[0].linksLaidOut, 'on a nav with nothing hidden the two measures must agree exactly, which is what shows the repair changed nothing about an ordinary navigation');

  // THREE. EACH PROPERTY ON ITS OWN. visibility:hidden and opacity:0 are two
  // different mechanisms with two different inheritance rules, and a predicate
  // that caught only one of them would pass half of what WordPress ships.
  const hiddenOnly = await snapshotAt(fixture(submenuNavFixture('hiddenOnly')), NARROW, 'visibility-hidden submenu fixture');
  assert.equal(hiddenOnly.navRegions[0].links, SUBMENU_TOP_LEVEL, `visibility:hidden alone must hide a submenu; ${hiddenOnly.navRegions[0].links} link(s) were counted`);
  assert.equal(hiddenOnly.navRegions[0].linksLaidOut, SUBMENU_TOTAL_LINKS, 'and the hidden links must still have had real boxes, or this state is not the one being tested');

  const transparentOnly = await snapshotAt(fixture(submenuNavFixture('transparentOnly')), NARROW, 'opacity-zero submenu fixture');
  assert.equal(transparentOnly.navRegions[0].links, SUBMENU_TOP_LEVEL, `opacity:0 on the container must hide every link inside it even though opacity does NOT inherit, because its effect composites down the subtree and no descendant can undo it; ${transparentOnly.navRegions[0].links} link(s) were counted`);
  assert.equal(transparentOnly.navRegions[0].linksLaidOut, SUBMENU_TOTAL_LINKS, 'and those links must still have had real boxes');

  // And the inheritance rule stated the other way round: visibility DOES
  // inherit, and a child that sets it back to visible on itself really is on
  // screen and must be counted. A predicate that walked ancestors for
  // visibility instead of reading the computed value would get this wrong.
  const rebel = await snapshotAt(fixture(submenuNavFixture('hiddenOnly', { rebelIndex: 2 })), NARROW, 'visibility-visible child fixture');
  assert.equal(rebel.navRegions[0].links, SUBMENU_TOP_LEVEL + 1, `a submenu link that sets visibility:visible on itself inside a hidden container IS painted and must be counted: expected ${SUBMENU_TOP_LEVEL + 1}, the reading counted ${rebel.navRegions[0].links}`);

  // FOUR. A DROPDOWN THAT IS REALLY OPEN IS REALLY COUNTED. The repair must
  // not make the rod blind to what is on the screen.
  const open = await snapshotAt(fixture(submenuNavFixture('open')), NARROW, 'open-submenu nav fixture');
  assert.equal(open.navRegions[0].links, SUBMENU_TOTAL_LINKS, `every one of the ${SUBMENU_TOTAL_LINKS} links of an OPEN navigation must be counted; ${open.navRegions[0].links} were`);
  assert.equal(open.navRegions[0].hiddenLinks, 0, 'and nothing may be excused as hidden on a navigation that is entirely on screen');
  assert.equal(judgeNavRows(open).ok, false, 'a navigation standing permanently open across five rows of the page IS a navigation that has become an index, and must be caught');

  // FIVE. WHAT THE REPAIR DELIBERATELY DID NOT CHANGE.
  //
  // A zero sized link has no box and was excluded before this repair for that
  // reason; it still is, and for the same reason.
  const zeroSize = await snapshotAt(fixture(submenuNavFixture('closed', { zeroSizeTop: true })), NARROW, 'zero-size link fixture');
  assert.equal(zeroSize.navRegions[0].links, SUBMENU_TOP_LEVEL - 1, `a link with no box at all must be excluded exactly as it was before this repair: expected ${SUBMENU_TOP_LEVEL - 1}, counted ${zeroSize.navRegions[0].links}`);
  assert.equal(zeroSize.navRegions[0].linksLaidOut, SUBMENU_TOTAL_LINKS - 1, 'and it must be absent from the OLD measure too, which is what shows this exclusion predates the repair rather than arriving with it');

  // A link scrolled out of view is painted, the reader reaches it by
  // scrolling, and it is counted exactly as before. Position is judged by the
  // above-the-fold contracts in this file and never by this predicate.
  const belowFold = await snapshotAt(fixture(`<body style="margin:0"><div style="height:2000px"></div><header><nav style="width:400px">${NAV_LABELS.map((l, i) => `<a href="/p${i}/">${l}</a>`).join(' ')}</nav></header><main><p>copy</p></main>`), NARROW, 'below-the-fold nav fixture');
  assert.equal(belowFold.navRegions[0].links, NAV_LABELS.length, `a navigation sitting 2000px down the document is painted and must still be counted in full: expected ${NAV_LABELS.length}, counted ${belowFold.navRegions[0].links}`);
  assert.equal(belowFold.navRegions[0].hiddenLinks, 0, 'and none of it may be excused as hidden merely for being out of view');
  assert.equal(judgeNavRows(belowFold).ok, false, 'and it must still be caught for wrapping, wherever on the page it sits');
});

test('control rod: every census the visibility predicate filters reports what it excluded, so a stricter predicate can never shrink a denominator in silence', async () => {
  // The same page twice, identical but for the two properties that hide the
  // second copy of everything. Each pair of readings is what proves the count
  // moved AND that the movement is stated in the diagnostic a reader sees.
  const shown = '<h1 style="font-size:115px;line-height:0.9;text-transform:uppercase">Groves</h1><h2>Service area</h2><p>The crew framed the whole house in eleven working days and the owner walked the deck each morning.</p><p><a href="tel:+17072950069">(707) 295-0069</a></p>';
  const hiddenTwin = '<div style="visibility:hidden"><h1 style="font-size:40px">Hidden headline</h1><h2>Hidden section</h2><p>Hidden prose nobody is being shown at all.</p><p><a href="tel:+17075550000">(707) 555-0000</a></p></div>';

  const plain = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif;margin:0"><main>${shown}</main>`), NARROW, 'visible-census fixture');
  const twinned = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif;margin:0"><main>${shown}${hiddenTwin}</main>`), NARROW, 'hidden-twin census fixture');

  assert.ok(twinned.type.hiddenTextElements > 0, `the hidden twin must really have been laid out and really have been excluded, or this rod is measuring nothing; ${twinned.type.hiddenTextElements} text element(s) were excluded`);
  assert.equal(plain.type.hiddenTextElements, 0, 'and the page without the twin must exclude nothing, which is what shows the count tracks the page rather than a constant');
  assert.equal(twinned.type.textElementCount, plain.type.textElementCount, 'the hidden twin must add NOTHING to the counted census, which is the repair; if this ever differs the predicate has stopped honouring visibility');
  assert.equal(twinned.type.hiddenH1s, 1, `the hidden 40px h1 must be excluded and counted as excluded; ${twinned.type.hiddenH1s} were`);
  assert.equal(twinned.headingScope.hidden, 2, `and both hidden section headings must be excluded from the spine and counted; ${twinned.headingScope.hidden} were`);
  assert.equal(twinned.actionables.hiddenAnchors, 1, `and the hidden phone link must be excluded from what a reader can act on and counted; ${twinned.actionables.hiddenAnchors} were`);

  // THE DIRECTION THIS MOVES EACH ROD, proven rather than argued. The hidden
  // 40px h1 is SMALLER than the visible one, so under the old predicate it
  // would have been the h1 the headline-scale contract judged - the rod judges
  // the smallest - and it would have printed a ratio of 40/17 = 2.35 against a
  // floor of 6.0 over a page whose real headline is 115px.
  const rScale = judgeHeadlineScale(twinned.type, 'hidden-twin census fixture');
  assert.equal(rScale.ok, true, `the headline this page really shows is 115px over 17px and must PASS; a hidden 40px h1 is not a headline anybody is reading: ${rScale.message}`);
  assert.match(rScale.message, /1 further h1 carrying text laid out but NOT painted/, 'and the h1 it did not judge must be reported, or the exemption is silent');

  const rAction = judgeActionAboveFold([twinned]);
  assert.equal(rAction.ok, true, `the visible phone link is above the fold and must pass: ${rAction.message}`);
  assert.match(rAction.message, /1 further anchor\(s\) laid out but NOT painted/, 'and the hidden phone link must be reported as excluded rather than counted as something the reader can act on');

  const rAlign = judgeHeadingAlignment([twinned]);
  assert.match(rAlign.message, /2 further heading\(s\) carrying text laid out but NOT painted/, 'and the heading spine must report the headings it did not compare');

  const rFaces = judgeTypefaces(twinned.fonts, 'hidden-twin census fixture');
  assert.match(rFaces.message, /further text element\(s\) laid out but NOT painted/, 'and the typeface census must report the elements it did not read a family from');

  const rTiers = judgeTypeScale(twinned.type, 'hidden-twin census fixture');
  assert.match(rTiers.message, /a tier or a family that renders ONLY inside a closed dropdown is not counted as a rendered tier/, 'and the type scale must say out loud that its census is what a reader is shown, because that is the one place this repair can make a rod more permissive rather than less');

  // A reading assembled by hand carries no exclusion count at all. It must
  // print zero rather than the word the seal refuses, or every control rod in
  // this file that hands a judgement a literal would start throwing.
  const byHand = judgeHeadlineScale({ bodyPx: 17, bodyChars: 400, sizes: [[17, 4], [115, 1]], h1Sizes: [115], textElementCount: 5 }, 'a hand-built reading');
  assert.equal(byHand.ok, true, `a hand-built reading with no exclusion count must still produce a verdict: ${byHand.message}`);
  assert.match(byHand.message, /0 further h1 carrying text laid out but NOT painted/, 'and a missing count must read as zero, never as an unresolved quantity the seal would refuse');
});

// Fixtures for the look pass's own rods. The nav ones are built as real
// nested lists, because "top level" is a statement about nesting and a flat
// row of anchors cannot exercise it.
// A real nested list, laid out on one row, so the difference between "links",
// "rows" and "top-level items" can be exercised independently of each other.
const NAV_ROW_STYLE = 'display:flex;flex-wrap:nowrap;gap:8px;list-style:none;margin:0;padding:0';
const navListFixture = (topLevel, submenuPer) => {
  const items = Array.from({ length: topLevel }, (unused, i) => {
    const sub = submenuPer === 0 ? '' : `<ul style="${NAV_ROW_STYLE}">${Array.from({ length: submenuPer }, (u2, j) => `<li><a href="/p${i}-${j}/">${NAV_LABELS[(i + j) % NAV_LABELS.length]}</a></li>`).join('')}</ul>`;
    return `<li style="flex:0 0 auto;white-space:nowrap"><a href="/p${i}/">${NAV_LABELS[i % NAV_LABELS.length]}</a>${sub}</li>`;
  }).join('');
  return `<header><nav style="width:1400px"><ul style="${NAV_ROW_STYLE}">${items}</ul></nav></header><main><p>copy</p></main>`;
};

// ---------------------------------------------------------------------------
// RE-CUT, header lock. THE OLD FIXTURES, quoted verbatim so what they used to
// stand up is on the record:
//
//   // A scrollable page carrying a header with a declared rest height and a
//   // declared condensed height. `classOnly` deliberately declares no condensed
//   // height at all, so the class can toggle while nothing moves.
//   const condenseFixture = (mode) => { ... 'header{min-height:96px} header.is-condensed{min-height:60px}' ... };
//
//   // The scroll behaviour, installed into the fixture from here. Shaped like the
//   // listener a theme ships: one class, toggled from a scroll event.
//   const CONDENSE_INSTALL = (mode) => { ... 'working' | 'stuck' | 'oneway' | 'classOnly' ... };
//
// SUPERSEDED BY the fixtures below. The old five stood up the ways a CONDENSE
// could be wrong. The new ones stand up the ways a LOCK can be wrong, and one
// of them is the old 'working' fixture with its label changed: a header that
// really toggles, which was the old rod's only PASS, is now the defect shape
// this rod must catch. That inversion is the whole exchange, and it is why the
// `descendantShift` fixture below is shaped exactly like the theme that ships
// today -- a strip that leaves at a threshold -- rather than like a generic
// moving box.
// ---------------------------------------------------------------------------

// A scrollable page whose header is genuinely locked: the stick is on a
// WRAPPER rather than on the bar, exactly as the theme does it, because a
// sticky element whose parent is exactly its own height has nowhere to travel.
// Two rows inside it, so "nothing inside the header moves" has something to
// hold still and the limb is not vacuous.
const lockFixture = (extraCss, headerClass) => [
  `<style>body{margin:0} .outer{position:sticky;top:0;z-index:20} header{box-sizing:border-box;min-height:112px;background:#ffffff} .strip{min-height:24px} ${extraCss || ''}</style>`,
  `<div class="outer"><header class="${headerClass || 'site-header'}"><div class="strip"><p style="margin:0">Licence and counties</p></div><div class="bar"><p style="margin:0">Groves Residential Framing</p></div></header></div>`,
  '<main style="height:3000px"><p>copy</p></main>',
].join('');

// The scroll behaviours, installed from here for the same reason the old ones
// were: whether an inline script runs in a data: document is a property of the
// browser's navigation rules and not of anything this rod measures.
//
// Each one is a SINGLE defect, isolated, so a failure of the judgement can be
// attributed to one limb rather than to a fixture that broke three things at
// once:
//
//   descendantShift - the shipped defect. A row inside the header leaves at a
//     threshold. No class anywhere changes: the strip is hidden through its
//     own inline style, precisely so this fixture cannot be caught by the
//     class limb and must be caught by the descendant limb or not at all.
//   headerClassFlip - a class toggles on the BAR and declares nothing, so
//     every box in the header stays exactly where it was. Only the class limb
//     can see it.
//   rootClassFlip   - the same, on the DOCUMENT ELEMENT, which is where the
//     deleted feature actually carried its class. A rod watching the header
//     alone would have watched the one carrier the defect never touched.
const HEADER_LOCK_INSTALL = (mode, threshold) => {
  const header = document.querySelector('header');
  const strip = document.querySelector('.strip');
  if (header === null || strip === null) return { installed: false, why: 'the fixture carries no header element or no strip inside it' };
  // An unrecognised mode is REFUSED rather than quietly installing nothing.
  // A fixture that carries no defect passes every limb, and a control rod
  // whose defect fixture silently became a good page prints a confident green
  // over a predicate it never exercised. The caller asserts on installed.
  const known = ['descendantShift', 'headerClassFlip', 'rootClassFlip'];
  if (known.indexOf(mode) === -1) {
    return { installed: false, why: `unrecognised mode "${mode}", so this fixture would carry no defect at all; the modes this install knows are ${known.join(', ')}` };
  }
  const apply = () => {
    const past = window.scrollY > threshold;
    if (mode === 'descendantShift') strip.style.display = past ? 'none' : '';
    else if (mode === 'headerClassFlip') header.classList.toggle('is-working', past);
    else document.documentElement.classList.toggle('is-scrolled', past);
  };
  window.addEventListener('scroll', apply);
  apply();
  return { installed: true, mode, threshold };
};

const lockBehaviour = (mode) => ({ fn: HEADER_LOCK_INSTALL, args: [mode, OLD_CONDENSE_THRESHOLD_PX] });

test(`control rod: the headline-scale check catches today's 3.3 ratio, passes a ${MIN_H1_TO_BODY_RATIO.toFixed(1)} one, and refuses a page with no headline or no body prose`, async () => {
  const prose = 'The crew framed the whole house in eleven working days and the owner walked the deck each morning. ';
  const defect = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif"><main><h1 style="font-size:56px">Groves</h1><p>${prose}</p></main>`), NARROW, 'headline defect fixture');
  const rDefect = judgeHeadlineScale(defect.type, 'headline defect fixture');
  assert.equal(rDefect.ok, false, `TODAY'S REAL SHAPE, 56px over 17px: a ratio of 3.3 that every shape-only type contract in this file passes. It must be caught here: ${rDefect.message}`);
  assert.match(rDefect.message, /a ratio of 3\.29 against a floor of 6\.0/, 'the failure must print the ratio it measured and the floor it measured against, both, or a reader cannot tell how far off the page is');

  const fixed = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif"><main><h1 style="font-size:115px">Groves</h1><p>${prose}</p></main>`), NARROW, 'headline fixed fixture');
  const rFixed = judgeHeadlineScale(fixed.type, 'headline fixed fixture');
  assert.equal(rFixed.ok, true, `115px over 17px is 6.76 and must PASS, or this rod can only ever print red: ${rFixed.message}`);

  // The smallest h1 is judged, so a page cannot average its way through on
  // one enormous hero.
  const mixed = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif"><main><h1 style="font-size:160px">Groves</h1><p>${prose}</p><h1 style="font-size:40px">Also a headline</h1></main>`), NARROW, 'headline mixed fixture');
  assert.equal(judgeHeadlineScale(mixed.type, 'headline mixed fixture').ok, false, 'one enormous hero beside an ordinary h1 must NOT satisfy this contract: the smallest headline is the one judged');

  const noH1 = await snapshotAt(fixture(`<body style="font:17px/1.6 sans-serif"><main><h2 style="font-size:115px">Groves</h2><p>${prose}</p></main>`), NARROW, 'headline-less fixture');
  const rNone = judgeHeadlineScale(noH1.type, 'headline-less fixture');
  assert.equal(rNone.ok, false, 'a page with no h1 at all must fail rather than pass on a ratio it could not form');
  assert.match(rNone.message, /renders no visible h1 carrying text at all/, 'the failure must say the headline is missing rather than reporting a ratio problem');

  assert.equal(judgeHeadlineScale({ bodyPx: null, bodyChars: 0, sizes: [[56, 1]], h1Sizes: [56], textElementCount: 1 }, 'no-prose reading').ok, false, 'a page with no main-column prose has no body tier and must fail rather than pass on a ratio against nothing');
  assert.equal(judgeHeadlineScale({ bodyPx: null, bodyChars: 0, sizes: [], h1Sizes: [], textElementCount: 0 }, 'empty reading').ok, false, 'a page rendering no text at all must fail rather than pass on an empty scale');
});

test(`control rod: the headline-treatment check catches sentence case, catches 1.15 leading, catches an unset line-height, and passes a display line set in caps at ${MAX_H1_LEADING_RATIO.toFixed(2)} leading`, async () => {
  const defect = await snapshotAt(fixture('<main><h1 style="font-size:56px;line-height:1.15">Groves Residential Framing</h1><p>copy</p></main>'), NARROW, 'treatment defect fixture');
  const rDefect = judgeHeadlineTreatment(defect.type, 'treatment defect fixture');
  assert.equal(rDefect.ok, false, `TODAY'S REAL SHAPE: no transform at all and body-copy leading of 1.15 applied to 56px type: ${rDefect.message}`);
  assert.match(rDefect.message, /do not render in uppercase/, 'the failure must name the case limb');
  assert.match(rDefect.message, /set with leading above 0\.95/, 'the failure must name the leading limb');
  assert.match(rDefect.message, /1 of 3 limbs hold/, 'the failure must report how many of the three limbs held');

  const capsOnly = await snapshotAt(fixture('<main><h1 style="font-size:56px;line-height:1.15;text-transform:uppercase">Groves Residential Framing</h1><p>copy</p></main>'), NARROW, 'caps-only fixture');
  const rCaps = judgeHeadlineTreatment(capsOnly.type, 'caps-only fixture');
  assert.equal(rCaps.ok, false, 'caps alone must not close this contract: an enormous line of capitals set at body leading still opens into two stacked sentences');
  assert.match(rCaps.message, /2 of 3 limbs hold/, 'and the partial pass must be reported as a partial pass');

  const leadingOnly = await snapshotAt(fixture('<main><h1 style="font-size:56px;line-height:0.9">Groves Residential Framing</h1><p>copy</p></main>'), NARROW, 'leading-only fixture');
  assert.equal(judgeHeadlineTreatment(leadingOnly.type, 'leading-only fixture').ok, false, 'and tight leading alone must not close it either');

  const unset = await snapshotAt(fixture('<main><h1 style="font-size:56px;text-transform:uppercase">Groves Residential Framing</h1><p>copy</p></main>'), NARROW, 'unset-leading fixture');
  const rUnset = judgeHeadlineTreatment(unset.type, 'unset-leading fixture');
  assert.equal(rUnset.ok, false, 'an h1 whose leading nothing sets must be caught rather than silently skipped: the browser keyword is body leading in disguise');
  assert.match(rUnset.message, /resolve line-height to a keyword rather than a length/, 'the keyword state must be reported in words and never turned into a ratio');

  const fixed = await snapshotAt(fixture('<main><h1 style="font-size:115px;line-height:0.9;text-transform:uppercase">Groves Residential Framing</h1><p>copy</p></main>'), NARROW, 'treatment fixed fixture');
  const rFixed = judgeHeadlineTreatment(fixed.type, 'treatment fixed fixture');
  assert.equal(rFixed.ok, true, `a display line set in caps at 0.9 leading must PASS, or this rod can only ever print red: ${rFixed.message}`);
  assert.match(rFixed.message, /all 3 limbs hold/, 'the passing message must report the denominator it held over');

  // Every h1 on the page is judged, so one correct hero cannot cover a second
  // headline set as body copy.
  const mixed = await snapshotAt(fixture('<main><h1 style="font-size:115px;line-height:0.9;text-transform:uppercase">Groves</h1><p>copy</p><h1 style="font-size:56px;line-height:1.4">Recent work</h1></main>'), NARROW, 'treatment mixed fixture');
  assert.equal(judgeHeadlineTreatment(mixed.type, 'treatment mixed fixture').ok, false, 'a second h1 left at body leading must be caught: this contract is over ALL of them, and its denominator says so');

  assert.equal(judgeHeadlineTreatment({ h1Treatments: [] }, 'empty reading').ok, false, 'a page with no h1 at all must fail rather than pass on an inspection of nothing');
});

test(`control rod: the nav top-level check catches today's thirteen items on ONE row, passes ${MAX_NAV_TOP_LEVEL} top-level items carrying a deep submenu, and refuses a nav with nothing in it`, async () => {
  const defect = await snapshotAt(fixture(navListFixture(13, 0)), NARROW, 'nav top-level defect fixture');
  const rDefect = judgeNavTopLevel(defect);
  assert.equal(rDefect.ok, false, `THE DEFECT THE ROW CONTRACT CANNOT SEE: thirteen items laid out comfortably on one row. The row rod passes it; a reader still gets thirteen decisions at the door: ${rDefect.message}`);
  assert.match(rDefect.message, /carries 13 top-level item\(s\)/, 'the failure must report the count it took from the rendered nav');
  assert.equal(judgeNavRows(defect).ok, true, 'and the ROW contract must PASS on this same fixture, which is the whole reason this second contract exists: the two measure different things');

  const nested = await snapshotAt(fixture(navListFixture(4, 6)), NARROW, 'nav nested fixture');
  const rNested = judgeNavTopLevel(nested);
  assert.equal(rNested.ok, true, `four top-level items carrying six submenu entries each is 28 links and must PASS: nesting is the intended fix and this rod must not forbid it: ${rNested.message}`);
  assert.match(rNested.message, /carries 4 top-level item\(s\)/, 'and the passing message must show that the 24 submenu entries were excluded rather than silently counted');

  const atBudget = await snapshotAt(fixture(navListFixture(MAX_NAV_TOP_LEVEL, 0)), NARROW, 'nav at-budget fixture');
  assert.equal(judgeNavTopLevel(atBudget).ok, true, `exactly ${MAX_NAV_TOP_LEVEL} top-level items must pass, because the budget is stated as at most and a boundary that fails at its own value is a different contract`);
  const overBudget = await snapshotAt(fixture(navListFixture(MAX_NAV_TOP_LEVEL + 1, 0)), NARROW, 'nav over-budget fixture');
  assert.equal(judgeNavTopLevel(overBudget).ok, false, `and one more than ${MAX_NAV_TOP_LEVEL} must fail, which is what proves the boundary sits where this contract says it does`);

  // A nav that hides its overflow behind display:none must not buy the budget.
  const hidden = await snapshotAt(fixture(`<header><nav style="width:1400px"><ul>${Array.from({ length: 13 }, (unused, i) => `<li style="${i > 3 ? 'display:none' : ''}"><a href="/p${i}/">${NAV_LABELS[i]}</a></li>`).join('')}</ul></nav></header><main><p>copy</p></main>`), NARROW, 'nav hidden-overflow fixture');
  const rHidden = judgeNavTopLevel(hidden);
  assert.equal(rHidden.ok, false, 'hiding nine of thirteen items with display:none must NOT close this contract: they are still items, and a budget bought with a stylesheet is not an editing decision');
  assert.match(rHidden.message, /4 of them visible/, 'and the visible count must be reported beside the counted one, so the exemption a reader might expect is visibly not being taken');

  const flat = await snapshotAt(fixture(navFixture(1400)), NARROW, 'nav flat-anchor fixture');
  assert.equal(judgeNavTopLevel(flat).ok, false, 'a navigation built from bare anchors with no list at all must still be counted, at thirteen, rather than fall through a list-shaped hole');

  const empty = await snapshotAt(fixture('<header><nav></nav></header><main><p>copy</p></main>'), NARROW, 'nav empty fixture');
  const rEmpty = judgeNavTopLevel(empty);
  assert.equal(rEmpty.ok, false, 'a navigation carrying nothing must fail rather than pass on a count of zero');
  assert.match(rEmpty.message, /every one carries 0 top-level item\(s\)/, 'the zero failure must say the count was zero rather than reporting the nav as edited');

  const none = await snapshotAt(fixture('<header><p>a header with no navigation at all</p></header><main><p>copy</p></main>'), NARROW, 'nav absent fixture');
  assert.equal(judgeNavTopLevel(none).ok, false, 'and a page with no navigation region at all must fail rather than pass on an empty measurement');
});

// ---------------------------------------------------------------------------
// RE-CUT, header lock. THE OLD CONTROL ROD, its contract sentence quoted
// verbatim from the name it printed in the runner:
//
//   test('control rod: the header-condense check proves BOTH directions - it
//   catches a header stuck condensed at the top, catches one that never
//   condenses, catches one that condenses and never returns, catches a class
//   that moves no height, and passes a header that really toggles', ...)
//
// SUPERSEDED BY the control rod below, which proves the SAME property about a
// different predicate: it fires on every shape of the defect and it passes a
// genuinely good header, so it can neither print an unfalsifiable green nor an
// unclosable red. Nothing about "both directions" was traded away. What
// changed is which direction is which: "a header that really toggles" was the
// old rod's only PASS and is the new rod's headline CATCH.
// ---------------------------------------------------------------------------

test('control rod: the header-lock check proves BOTH directions - it catches a header that scrolls away with the page, catches a descendant that shifts relative to the header between samples, catches a class flip on the header, catches a class flip on the document element, catches a surviving condense marker, refuses a page it could not sweep, and passes a genuinely locked header', async () => {
  // The PASS first, because a rod that can never pass looks exactly like a
  // healthy red, and everything below is worth nothing until this line holds.
  const locked = await headerLockReadingAt(fixture(lockFixture()), NARROW, 'locked header fixture');
  const rLocked = judgeHeaderLock(locked);
  assert.equal(rLocked.ok, true, `a header that holds every box inside it still and flips no class anywhere must PASS, or this rod can only ever print red: ${rLocked.message}`);
  const rLockedTop = judgeHeaderTopEdge(locked);
  assert.equal(rLockedTop.ok, true, `and the same fixture must satisfy the top-edge contract, because a sticky wrapper at top:0 is exactly what the theme ships: ${rLockedTop.message}`);
  assert.match(rLocked.message, /swept 6 scroll position\(s\)/, 'the passing message must report how many positions it swept, or a reader cannot tell a sweep from a single sample');
  assert.match(rLocked.message, /2 read\(s\) at each, 12 sample\(s\) in total/, 'and it must report how many reads it took at each position and how many samples that came to, which is the whole denominator of every limb below');
  assert.match(rLocked.message, /descendant reading\(s\) compared hold their offset/, 'the passing message must report how many descendant readings it actually compared, so a stability check over an empty set can never read as a pass');

  // THE SHIPPED DEFECT, stood up on its own. A row inside the header leaves at
  // a threshold. No class changes anywhere on this page, deliberately: it is
  // hidden through its own inline style, so this fixture is caught by the
  // descendant limb or it is not caught at all.
  const shifted = await headerLockReadingAt(fixture(lockFixture()), NARROW, 'descendant-shift fixture', lockBehaviour('descendantShift'));
  const rShifted = judgeHeaderLock(shifted);
  assert.equal(rShifted.ok, false, `TODAY'S REAL SHAPE: the utility strip leaves the bar at a scroll threshold, which is the double scroll the operator reported. It must be caught: ${rShifted.message}`);
  assert.match(rShifted.message, /descendant reading\(s\) out of \d+ compared MOVE relative to the header/, 'the failure must name the descendant limb and report the denominator it compared over');
  assert.match(rShifted.message, /class="strip"/, 'and it must name the element that moved, because "something inside the header moved" is not a repair a reader can act on');
  assert.equal(judgeHeaderTopEdge(shifted).ok, true, 'and the TOP EDGE contract must PASS on this same fixture, which is the whole reason the two are separate judgements: the bar never came unstuck, something inside it moved');

  // A header that scrolls away with the page. Same fixture, one declaration
  // different: the stick is taken off the wrapper.
  const away = await headerLockReadingAt(fixture(lockFixture('.outer{position:static}')), NARROW, 'header-scrolls-away fixture');
  const rAway = judgeHeaderTopEdge(away);
  assert.equal(rAway.ok, false, `a header that scrolls away with the page must be caught: a locked header the reader cannot see is not locked, it is gone: ${rAway.message}`);
  assert.match(rAway.message, /sample\(s\) hold the top edge at 0 and \d+ do not/, 'the failure must report how many of its samples held and how many did not');
  assert.equal(judgeHeaderLock(away).ok, true, 'and the LOCK contract must PASS on it, because nothing inside that header moved relative to the header: the two judgements measure different things and this is what proves it');

  // The pair above is the whole argument for the split, so it is said out
  // loud: the two fixtures differ in one declaration and in nothing else.
  assert.equal(
    lockFixture('.outer{position:static}').replace('.outer{position:static}', ''),
    lockFixture(),
    'sanity: strike the one overriding declaration out of the scrolls-away page and it must be byte-identical to the locked page, or the caught page and the passed page differ in something this rod did not name',
  );

  // A class that flips on the BAR while every box stays exactly where it was.
  // Only the class limb can see this one.
  const headerFlip = await headerLockReadingAt(fixture(lockFixture()), NARROW, 'header-class-flip fixture', lockBehaviour('headerClassFlip'));
  const rHeaderFlip = judgeHeaderLock(headerFlip);
  assert.equal(rHeaderFlip.ok, false, `a class list that changes as the reader scrolls must be caught even when it moves nothing: a class that paints nothing today is a class that paints something after the next stylesheet edit, and the contract is that the header is one unchanging unit: ${rHeaderFlip.message}`);
  assert.match(rHeaderFlip.message, /the class list on the header element takes 2 distinct value\(s\)/, 'the failure must name the header as the carrier that changed and count the distinct values it took');
  assert.match(rHeaderFlip.message, /is-working/, 'and it must quote the class it saw, so a reader can find the code that sets it');

  // The same defect on the DOCUMENT ELEMENT, which is where the deleted
  // feature actually carried its class. A rod watching only the bar would have
  // watched the one carrier the shipped defect never touched.
  const rootFlip = await headerLockReadingAt(fixture(lockFixture()), NARROW, 'root-class-flip fixture', lockBehaviour('rootClassFlip'));
  const rRootFlip = judgeHeaderLock(rootFlip);
  assert.equal(rRootFlip.ok, false, `THE SHAPE THE DELETED FEATURE HAD: a class toggled on the document element, nowhere near the header. It must be caught: ${rRootFlip.message}`);
  assert.match(rRootFlip.message, /the class list on the document element takes 2 distinct value\(s\)/, 'the failure must name the DOCUMENT ELEMENT as the carrier, or this rod is watching the wrong element and would have missed the bug it was written for');
  assert.match(rRootFlip.message, /is-scrolled/, 'and it must quote the class it saw there');

  // A condense marker that never changes. It satisfies the class-stability
  // limb perfectly and means the deletion never happened.
  const stuckMarker = await headerLockReadingAt(fixture(lockFixture('', 'site-header is-condensed')), NARROW, 'stuck-condense-marker fixture');
  const rStuckMarker = judgeHeaderLock(stuckMarker);
  assert.equal(rStuckMarker.ok, false, `a condense marker frozen ON from the first paint changes nothing across the sweep and so satisfies the stability limbs exactly: it must still be caught, or this rung could be closed by disabling the listener and leaving the class behind: ${rStuckMarker.message}`);
  assert.match(rStuckMarker.message, /sample\(s\) still carry a class matching "condens"/, 'the failure must name the surviving marker and report how many samples carried it');

  // And the guards. A page that cannot be swept proves nothing in either
  // direction, and both judgements must say so rather than pass.
  const unscrollable = await headerLockReadingAt(fixture('<style>body{margin:0}header{min-height:112px}</style><header><div><p>Groves</p></div></header><main><p>a short page</p></main>'), NARROW, 'unscrollable fixture');
  const rUnscrollable = judgeHeaderLock(unscrollable);
  assert.equal(rUnscrollable.ok, false, 'a document with no scroll in it must fail rather than pass on a lock that could never have been tested');
  assert.match(rUnscrollable.message, /of scroll against the 200px this sweep needs/, 'the unprovable failure must say the sweep could not run rather than reporting the header as broken');
  assert.equal(judgeHeaderTopEdge(unscrollable).ok, false, 'and the top-edge judgement must refuse the same unsweepable page, because a sticky bar on a page that cannot scroll has never been asked to stick');

  const headerless = await headerLockReadingAt(fixture('<main style="height:3000px"><p>a page with no header element at all</p></main>'), NARROW, 'headerless fixture');
  assert.equal(judgeHeaderLock(headerless).ok, false, 'a document with no header at all must fail rather than pass on a measurement of nothing');
  assert.match(judgeHeaderLock(headerless).message, /found 0 <header> element\(s\)/, 'and the failure must report the zero it counted');
  assert.equal(judgeHeaderTopEdge(headerless).ok, false, 'and so must the top-edge judgement: there is no edge to hold at zero');

  // A header with nothing inside it. The descendant limb would hold over an
  // empty set, which is a denominator collapse and not a pass.
  const empty = await headerLockReadingAt(fixture('<style>body{margin:0}.outer{position:sticky;top:0}header{min-height:112px}</style><div class="outer"><header>Groves</header></div><main style="height:3000px"><p>copy</p></main>'), NARROW, 'empty-header fixture');
  const rEmpty = judgeHeaderLock(empty);
  assert.equal(rEmpty.ok, false, 'a header carrying no element at all gives the descendant limb nothing to hold still, and a stability check over an empty set must fail rather than pass quietly');
  assert.match(rEmpty.message, /carries 0 descendant element\(s\)/, 'the collapsed-denominator failure must say the set was empty rather than reporting the header as stable');

  // The sweep itself, proved rather than assumed. A rod that believes it swept
  // six positions and swept one would print all of the above and mean none of
  // it.
  assert.equal(locked.positionCount, 6, `the sweep must visit 6 scroll position(s) and visited ${locked.positionCount}: one settled sample of an oscillating header reads exactly like a settled header, which is the misreading this whole re-cut exists to make impossible`);
  assert.equal(locked.samples.length, 6 * HEADER_SAMPLES_PER_POSITION, `and it must return ${6 * HEADER_SAMPLES_PER_POSITION} sample(s), ${HEADER_SAMPLES_PER_POSITION} at each position, and returned ${locked.samples.length}`);
  const nearThreshold = locked.samples.filter((s) => HEADER_SWEEP_NEAR_THRESHOLD_PX.some((px) => Math.abs(s.scrollY - px) <= 1));
  assert.ok(
    nearThreshold.length >= HEADER_SWEEP_NEAR_THRESHOLD_PX.length,
    `the sweep must actually REST at the ${HEADER_SWEEP_NEAR_THRESHOLD_PX.length} position(s) either side of the old ${OLD_CONDENSE_THRESHOLD_PX}px condense threshold, and ${nearThreshold.length} of its ${locked.samples.length} sample(s) came to rest within 1px of one of ${HEADER_SWEEP_NEAR_THRESHOLD_PX.join(', ')}. That interval is where the oscillation lived; a sweep that stepped over it would be measuring everywhere except the one place the bug was reported.`,
  );
  const distinctPositions = [...new Set(locked.samples.map((s) => s.position))];
  assert.equal(distinctPositions.length, 6, `the 6 position(s) must be distinct and ${distinctPositions.length} were: ${distinctPositions.join(' / ')}`);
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
