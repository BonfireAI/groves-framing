// LIVE rod (RED) for the RESPONSIVE rung: measured in a REAL BROWSER, at
// 390x844 and at 1440x900, against a RUNNING stack.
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
// every test file in this repo imports only from node: builtins, and
// tests-live/design-look.test.mjs says so in its own opening comment.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, or Chrome will not
// launch, every assertion here FAILS LOUDLY. A skip records no measurement
// and prints next to a pass. An assertion at the bottom reads this file's own
// source and proves no skip construct was smuggled in.
//
// AND IT NEVER JUDGES AGAINST A NON-NUMBER. Every measurement is taken in the
// browser and every threshold is applied in node, so the viewport has to
// survive the trip between them. Two guards make that structural rather than
// something somebody checked by eye: viewportOf refuses a reading with no
// measured viewport, and every judgement is published through a seal that
// refuses any diagnostic carrying the text undefined or NaN, because such a
// diagnostic is a receipt proving the predicate beside it decided nothing.
//
// ===========================================================================
// THE SCOPE OF THIS ROD CAME FROM A MEASUREMENT, NOT FROM A WISHLIST.
// ===========================================================================
//
// A recon measured 25 routes derived from the served sitemap at two
// viewports, 50 readings in all, before a line of this file was written. FOUR
// defects the brief for this rung expected DO NOT EXIST, and no rod here
// assumes them:
//
//   - horizontal overflow at 390. There is NONE: scrollWidth <= innerWidth on
//     all 25 routes at both viewports. It is PINNED below, as a pin, because
//     behaviour that works and was never pinned is worth pinning and is not
//     worth dressing up as a red.
//   - the trust band's four cells breaking at 390. They do not: four columns
//     at 1440, zero multi-column bands at 390. Also pinned, also as a pin.
//   - a ~200px header at 390. It measures 170px, 20.1 percent of an 844px
//     viewport.
//   - an unlabelled hamburger. It has an accessible name, "Open menu". What
//     is wrong with it is its SIZE, 24 by 24, and that is what is contracted.
//
// THE SIX DEFECTS THAT ARE REAL, with the numbers the recon measured, are
// what the six driving contracts below are stated against. Each names the
// number today's page measures so that number fails, because a contract
// phrased only as a shape ("comfortable targets", "a tight masthead") is
// satisfied by the defective page. This repo has been bitten by exactly that
// once already: a type-scale contract was correct, measurable and GREEN
// against the page the client called horrible, because a ratio describes a
// scale's shape and says nothing about where it sits.
//
//   1. Both telephone links in the masthead are 118 by 18 at 390. This is the
//      most commercially serious one on the list. Theme law 9 says there is no
//      form and no cart: the telephone is the only way in, so on a framing job
//      those two links ARE the conversion path, and 18px is under half of any
//      published tap minimum.
//   2. The menu button is 24 by 24.
//   3. The lockup link is 157 by 32.
//   4. The counties line wraps to two lines at 390: 38px tall against 19px at
//      1440.
//   5. A 48px dead band sits between the masthead and the first content band
//      on every one of the 25 routes, at BOTH viewports. It survived the
//      header lock: the hero now sits at top 160px, which is a 112px header
//      plus 48px of nothing.
//   6. ONE PARAGRAPH EATS HALF THE TELEPHONE. On /grading/ the h1 behaves: it
//      is a viewport-clamped tier and it goes 115.2px on the desk to 56px on
//      the telephone, 104px tall to 50px tall. The lede directly under it does
//      not move at all. It is a fixed 28px at BOTH sizes, so the same sentence
//      that costs 90px of a 900px desk screen costs 403px of an 844px
//      telephone screen, 47.8 percent of the reader's viewport, and it is
//      drawn by patterns/service-page.php, which is one file for six sheets.
//      Every rod that could have caught this was looking somewhere else: the
//      type census below pins a FLOOR and has no ceiling at all, and the
//      type-scale rods in design-look.test.mjs measure the RATIO between
//      tiers, which is unchanged. The ramp is proportionally fine and still
//      ruins the telephone.
//
// THE OPERATOR'S RULING ON THE MASTHEAD, asked with those numbers in front of
// him, is "strip stays, tightened": the licence line AND the counties sentence
// both stay visible at all times, the counties line stops wrapping, and the
// row padding tightens. Target about 135px at 390, down from 170. His reason
// is on the record and it is not a taste call: it keeps the regulated CSLB
// credential above the fold on every page, which is what a licensed
// contractor has to carry in advertising. So no rod here shortens the bar by
// hiding a row, and the counties contract below exists precisely so the bar
// can get shorter WITHOUT anything leaving it.
//
// ===========================================================================
// TWO INSTRUMENT TRAPS, WRITTEN DOWN BEFORE THE CODE THAT AVOIDS THEM.
// ===========================================================================
//
// Both were found in the recon, and either one would have made a plausible
// rod measure nothing at all while printing a confident number.
//
// TRAP 1: A NAIVE MINIMUM-TYPE-SIZE CENSUS REPORTS 8px, AND NO READER EVER
// SEES 8px. The smallest font-size on the page belongs to an SVG <text> run:
// the mark's subline carries font-size="8" inside a viewBox of 0 0 236 48,
// and style.css draws the lockup at a height of 2rem. getComputedStyle
// reports the SPECIFIED number, 8px, because font-size on an svg text element
// is a presentation attribute that computes to a CSS length; what the reader
// actually sees is 8 scaled by 32/48, about 5.3px. patterns/mark.php
// documents this illusion at length and warns whoever swaps the mark that
// they inherit it. So the census below EXCLUDES SVG text runs by shape, says
// so in its own message, counts how many it excluded, AND resolves each one's
// true rendered size through the viewBox scale so the excluded number is
// printed rather than merely dropped. A rod that pinned "no text under N px"
// off the naive 8 would be pinning a number nobody sees, and would go green
// while the subline shrank to three.
//
// TRAP 2: getClientRects().length RETURNS 1 FOR A BLOCK ELEMENT HOWEVER MANY
// TIMES ITS TEXT WRAPS. The counties line reports exactly one client rect at
// BOTH 1440 and 390 while its height goes 19px to 38px. A wrap assertion
// built on the block's own rect count is therefore vacuous in the precise
// sense this project keeps shipping: it can never fire. The counties contract
// below counts LINE BOXES by taking a Range over the element's text nodes,
// collecting the rects that Range hands back and clustering them by their top
// coordinate, and it cross-checks the cluster count against the element's own
// height divided by its computed line-height. It also RECORDS the naive rect
// count in its own diagnostic, so a reader can see the two numbers disagree,
// and a control rod below drives a fixture that wraps to three lines and
// proves the naive count still says one.
//
// ===========================================================================
// WHAT THIS ROD STILL CANNOT SETTLE.
// ===========================================================================
//
// It measures geometry on a phone-sized viewport. It does not measure touch,
// it does not measure a real device's pixel ratio, and it does not measure
// taste. A page can satisfy every contract here and still be unpleasant to
// use with a thumb. These are floors under a small-screen layout, not a
// substitute for somebody holding a telephone.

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

// The sweep's stated viewport, and the desk viewport every "does it reflow"
// contract needs a before-picture from. 390x844 is the logical viewport of the
// phone size band this client's readers arrive on; 1440x900 is the size the
// rest of the live rods in this repo are stated at, so a reading taken here
// can be set beside one taken there without an argument about which is which.
const PHONE = { width: 390, height: 844 };
const DESK = { width: 1440, height: 900 };
const vpLabel = (v) => `${v.width}x${v.height}`;

// ---------------------------------------------------------------------------
// THE THRESHOLDS, IN ONE PLACE, EACH WITH THE NUMBER TODAY'S PAGE MEASURES.
// ---------------------------------------------------------------------------

// THE TAP MINIMUM, STATED AND JUSTIFIED, because a minimum nobody argues for
// is a number somebody can move.
//
// 44 CSS px on the shorter side. Three independent publications land on it or
// above it: WCAG 2.1 success criterion 2.5.5 Target Size (Enhanced) asks for
// 44 by 44; Apple's Human Interface Guidelines have asked for 44 by 44 points
// since the first iPhone; Material asks for 48 by 48 dp, which is larger.
//
// WHY NOT 24. WCAG 2.2 success criterion 2.5.8 Target Size (Minimum), the AA
// one, asks for 24 by 24. The menu button on this site measures EXACTLY 24 by
// 24, so a rod stated at 24 would print green over defect number 2 on the
// list above on the day it was written. A threshold that today's page already
// satisfies is not a contract, it is a description. 44 is the smallest
// published number that is not already met, and it is met by nothing in this
// masthead: the telephone links are 18 on their shorter side, the menu button
// 24, the lockup 32.
//
// WHY IT IS AFFORDABLE, since a rod that cannot be satisfied alongside the
// masthead budget below would be a rod that forces one of the two to be
// softened, and the arithmetic is owed here rather than discovered later. At
// 390 a bar of: the utility strip on one row (19px), the lockup and the menu
// button sharing a row (44px), both telephone numbers sharing a row (44px),
// two row gaps at the hairline step (16px) and 8px of padding top and bottom
// (16px) comes to 139px, inside the 140px budget stated below with the
// hairline to spare. There is at least one layout that satisfies both
// contracts, and it is the ordinary phone masthead: mark on the left, menu on
// the right, numbers under them.
const MIN_TAP_PX = 44;

// THE MASTHEAD BUDGET AT 390. The operator ruled about 135px, down from the
// 170px measured today, with every row still present. 140 is that ruling plus
// 5px, which covers the hairline border, sub-pixel font metrics and the
// difference between one browser's idea of a line box and another's. It is
// 30px under today's reading, so it cannot go quietly vacuous, and it is a
// number the arithmetic above reaches rather than an aspiration.
const MAX_HEADER_PX_AT_PHONE = 140;

// THE DEAD BAND. A band that meets the masthead is what front-page.html says
// this site is composed of: "the bands meet edge to edge the way a printed
// sheet does". 8px is the theme's smallest spacing step, the hairline, and it
// is allowed here so a rounding difference or a collapsed margin of one step
// does not read as the defect. Today the gap is 48px on every route at both
// viewports, six times the allowance, which is the root block gap standing
// between .wp-site-blocks children and belonging to neither of them.
//
// WHAT THE ALLOWANCE DOES NOT FORBID: air under the masthead. A band that
// states its own padding still starts flush and pushes its CONTENT down, and
// that padding is the band's, paints the band's ground, and moves when the
// band moves. The 48px this rod is about paints the page ground, belongs to no
// section, and is what the reader sees as the page having come loose.
const MAX_DEAD_BAND_PX = 8;

// THE TYPE FLOOR. theme.json's smallest declared tier is Micro at 0.75rem,
// which is 12px, and mark.php records the rendered scale as 12, 14, 17, 28, 40
// and 56 plus a clamped sheet tier. So 12 is the floor the theme already sets
// and this pins it. SVG text runs are excluded from the census by shape and
// counted; see TRAP 1 above.
const MIN_RENDERED_TYPE_PX = 12;

// THE PROSE CEILING AT 390, STATED AS A SHARE OF THE SCREEN AND DELIBERATELY
// NOT AS A FONT SIZE.
//
// The floor above has no ceiling beside it, and that is the gap defect 6 walked
// through. A floor says nothing a reader has to read is too small. Nothing in
// this file, and nothing in design-look.test.mjs, has ever said that one
// paragraph may not swallow the screen.
//
// WHY THIS IS NOT KEYED OFF font-size, which is the shape a hurried rod would
// take. "No paragraph over N px of type" pins a NUMBER rather than the HARM,
// and it prints green over a 20px paragraph that still runs to 600px in a
// narrow column while failing a 40px paragraph two lines long that costs the
// reader nothing. What a reader meets is the SHARE OF THE SCREEN one paragraph
// eats, so that is what is measured: the rendered height of the box against the
// viewport height the page itself reports. Stated that way the contract is also
// blind to HOW it gets satisfied, which is correct, because clamping the tier,
// tightening the leading and shortening the measure are all real repairs and
// this rod is not entitled to choose between them. Two limbs of the control rod
// below drive exactly that pair: a big-type paragraph that is short PASSES and
// a small-type paragraph that runs down the whole screen is CAUGHT.
//
// WHY 30 PERCENT, WHICH IS 253px OF THE 844px VIEWPORT. It is stated against
// what this site's own words actually produce rather than against a feeling.
// Body copy here is the Medium tier, 17px, on the root leading of 1.6, so a
// line costs 27.2px and 253px is NINE LINES of body copy. The longest paragraph
// anywhere in this theme's markup runs 202 characters; on the content measure a
// 390px screen gives it about six lines, roughly 163px, a fifth of the screen,
// and even set inside the narrowest banded column this theme draws it reaches
// about eight lines and 218px. So the ceiling stands above every paragraph the
// client's own words can produce at body size, and the only thing that can
// breach it is a paragraph set at a display size. That is exactly the defect
// and exactly nothing else, which is what a threshold has to be: today's page
// measures 47.8 percent, so it cannot go quietly vacuous, and the arithmetic
// above reaches the number rather than aspiring to it.
//
// FOR SCALE: the h1 on that same sheet clamps to 50px tall at 390, which is 5.9
// percent of the viewport. Today's lede costs eight times its own headline.
const MAX_PARAGRAPH_VIEWPORT_SHARE = 0.3;

// DENOMINATOR FLOORS. Every one of these exists because a census that
// collapsed to nothing would otherwise pass: no interactive element is not
// "every interactive element is big enough", it is a page nobody measured.
const MIN_DERIVED_ROUTES = 10;      // the recon derived 25 from the served sitemap
const MIN_INTERACTIVE_CENSUS = 10;  // the recon found 26 on / at 390
const MIN_HEADER_ROUTE_SAMPLE = 2;  // "several routes" is not one route

// The prose census has two floors rather than one, because it can collapse in
// two different ways and only one of them looks like a collapse. Six paragraphs
// is the whole-sweep floor: the site carries 81 paragraphs in its own markup
// before a single project body is counted, so a sweep of 25 routes reporting
// five of them did not measure this site. Two ROUTES is the other, and it is
// the one that matters: the lede this contract is about is drawn by ONE pattern
// shared by six pages, so prose measured on a single route is prose measured on
// a single template, and a sweep where every other route went silent is a sweep
// whose denominator quietly emptied itself.
const MIN_PROSE_CENSUS = 6;
const MIN_PROSE_ROUTES_WITH_PROSE = 2;

// How many derived routes the masthead and dead-band contracts are measured
// on. Every route would be honest and slow; one route would be a hard-coded
// list wearing a derivation's clothes. Six, chosen by spreading evenly across
// the sorted derived list, samples the front page, the interior pages and the
// record without this file naming a single slug.
const ROUTE_SAMPLE_SIZE = 6;

// Two rects whose tops are closer than this are the same line box; two child
// boxes whose left edges are closer than this stand on the same edge. Both are
// the rasteriser's sub-pixel noise, not a layout difference: the defects here
// move 19 rendered pixels and 48 rendered pixels respectively.
const LINE_TOP_TOLERANCE_PX = 2;
const EDGE_TOLERANCE_PX = 2;

// A band spans the sheet. A container narrower than this share of the viewport
// is a column of prose, a pagination pair or a caption row, not a band, and
// asking a pagination pair to stack on a telephone would be asking for a worse
// page. The share is measured against the viewport rather than against a
// parent so the number means the same thing at both viewports.
const BAND_WIDTH_SHARE = 0.8;

// Image settling. THE RACE IS NOT OPTIONAL. A lazy image below the fold that
// never enters a decodable state leaves an unraced img.decode() pending
// forever, and an unraced decode cost this project a 600 second hang on a run
// that would otherwise have taken 90 seconds. Every decode below is raced
// against a per-image timeout, and the whole settle is bounded by a budget, so
// the worst case is a reading that says what never settled rather than a run
// that never ends.
const DECODE_TIMEOUT_MS = 2000;
const SETTLE_BUDGET_MS = 12000;

// The served sitemap is the only place the route list comes from. A typed list
// is a denominator this file chose rather than the site's, and it stops
// covering the site the day somebody publishes a page.
const SITEMAP_PATH = '/wp-sitemap.xml';

// The users section of a WordPress sitemap indexes author archives, which are
// not pages of this site's making and which the record deliberately does not
// surface. It is dropped BY NAME OF SECTION and the count of what was dropped
// is printed, because a filter that shrinks a denominator in silence is the
// shape of every quiet exemption this project has shipped.
const USERS_SECTION = /wp-sitemap-users/i;

// ===========================================================================
// The instrument: headless Chrome over the Chrome DevTools Protocol.
// ===========================================================================

async function launchChrome() {
  const profile = await mkdtemp(join(tmpdir(), 'groves-responsive-'));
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
    assert.fail(`could not launch headless Chrome at ${CHROME}: ${failure.message}. This rod does not skip: an unmeasured viewport is a failed measurement, not an excused one. Install Chrome or point CHROME_BIN at a binary, then run this file again.`);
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
// A window-manager level resize can silently no-op and hand back confident
// numbers from a viewport nobody asked for. Every reading below therefore
// carries the page's own window.innerWidth and window.innerHeight, and this
// guard throws rather than return a reading taken somewhere else. It also
// refuses a reading taken on a scrolled document, because every contract in
// this file is stated with the document at the top: a sticky masthead measured
// mid-scroll and a masthead measured at rest are different measurements.

function assertViewportMatches(seen, want, where) {
  const got = `${seen.innerWidth}x${seen.innerHeight}`;
  const asked = `${want.width}x${want.height}`;
  if (seen.innerWidth !== want.width || seen.innerHeight !== want.height) {
    throw new Error(`viewport self-check FAILED at ${where}: asked the browser for ${asked} and the page reports ${got}. A measurement tool that cannot fail loudly hands back a false world, so no reading is returned from this navigation.`);
  }
  if (seen.scrollY !== 0) {
    throw new Error(`viewport self-check FAILED at ${where}: the viewport is ${got} as asked, but the document is scrolled to y=${seen.scrollY}, so every coordinate in this reading would be measured from the wrong origin.`);
  }
  return `${where} measured at ${got} as requested, document at the top`;
}

// --- guarantee two: lazy images settle, and the settle cannot hang ---------
//
// Several images on this site carry loading="lazy". An image that has never
// entered the viewport has not loaded, and where the markup does not reserve
// its box it renders as a zero-height slot, which looks exactly like a broken
// layout and is not one. So every navigation walks the whole document and
// waits for the images before anything is read.
//
// EVERY DECODE IS RACED. img.decode() on an image that will never reach a
// decodable state returns a promise that is never settled, and awaiting it
// inside a loop stops the whole run with no output and no timeout. The race
// below turns that into a recorded fact, "timed out", and the walk itself is
// bounded by a budget so a document full of such images cannot spend the run
// either.

const SETTLE_IMAGES = async (perImageMs, budgetMs) => {
  const started = Date.now();
  const height = document.documentElement.scrollHeight;
  const step = Math.max(200, window.innerHeight - 100);
  for (let y = 0; y < height; y += step) {
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => r()));
    if (Date.now() - started > budgetMs) break;
  }
  window.scrollTo(0, height);
  await new Promise((r) => setTimeout(r, 120));
  const images = [...document.images];
  const unsettled = [];
  const raced = [];
  for (const img of images) {
    const tag = String(img.currentSrc || img.src || '(no source at all)').slice(-60);
    if (Date.now() - started > budgetMs) { unsettled.push(`${tag} (the settle budget was spent before this image was reached)`); continue; }
    let outcome = 'decoded';
    try {
      outcome = await Promise.race([
        img.decode().then(() => 'decoded', (err) => `rejected ${err.name}`),
        new Promise((r) => setTimeout(() => r('raced out'), perImageMs)),
      ]);
    } catch (err) {
      outcome = `threw ${err.name}`;
    }
    if (outcome === 'raced out') raced.push(tag);
    else if (outcome !== 'decoded') unsettled.push(`${tag} (${outcome})`);
  }
  window.scrollTo(0, 0);
  await new Promise((r) => requestAnimationFrame(() => r()));
  return {
    total: images.length,
    unsettled,
    raced,
    elapsedMs: Date.now() - started,
    budgetMs,
    perImageMs,
    scrollY: window.scrollY,
  };
};

// The viewport as the PAGE sees it. This is the only source of the numbers
// every threshold is derived from: the object the caller passed to
// browser.viewport() records what was ASKED for, and asking is not measuring.
const REPORT_VIEWPORT = () => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  scrollY: window.scrollY,
  documentHeight: document.documentElement.scrollHeight,
  documentWidth: document.documentElement.scrollWidth,
});

// ===========================================================================
// The probes. Each one is serialized into the page, computes nothing and
// decides nothing: every threshold lives in a pure function on the node side,
// so each control rod can drive the same judgement over a fixture page in the
// same real browser. Each probe carries its own copies of the small DOM
// helpers because a function handed to Runtime.evaluate cannot close over
// anything in this module.
// ===========================================================================

// --- overflow --------------------------------------------------------------

const PROBE_OVERFLOW = () => {
  window.scrollTo(0, 0);
  const de = document.documentElement;
  const vw = window.innerWidth;
  const painted = (el) => {
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      if (parseFloat(cs.opacity) === 0) return false;
      n = n.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const desc = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.className && typeof el.className === 'string' ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}` : ''}`;
  const wide = [];
  for (const el of document.querySelectorAll('body *')) {
    if (!painted(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.right > vw + 1) wide.push(`${desc(el)} right edge at ${Math.round(r.right)}px (${Math.round(r.width)}px wide)`);
    if (wide.length >= 8) break;
  }
  return {
    scrollWidth: de.scrollWidth,
    clientWidth: de.clientWidth,
    bodyScrollWidth: document.body ? document.body.scrollWidth : 0,
    elementsExamined: document.querySelectorAll('body *').length,
    pastTheEdge: wide,
  };
};

// --- the masthead, the counties line and the dead band ---------------------
//
// One probe for all three because all three are read from the same navigation
// at the same viewport, and three navigations of one url at one size would
// cost three times as long to learn the same thing.
//
// THE COUNTIES LINE IS FOUND BY WHAT IT SAYS, NOT BY HOW TALL IT IS. Selecting
// it by a class would pin an implementation detail; selecting it by its height
// or its line count would be a gate selecting by the value it guards, which is
// how a gate goes vacuous. So the probe looks inside the outermost <header>
// for the innermost painted elements whose rendered text names a county, and
// returns every one it found so the judgement can state its own denominator.
//
// LINE BOXES ARE COUNTED OVER A RANGE, NOT OVER THE BLOCK'S CLIENT RECTS. See
// TRAP 2 in this file's opening comment. Both numbers are returned so the
// diagnostic can print the disagreement rather than assert one and hide the
// other.

const PROBE_CHROME = (lineTol) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  const painted = (el) => {
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      if (parseFloat(cs.opacity) === 0) return false;
      n = n.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const desc = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.className && typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}` : ''}`;

  const allHeaders = [...document.querySelectorAll('header')];
  const headers = allHeaders.filter(painted).map((h, i) => {
    const r = h.getBoundingClientRect();
    const inside = allHeaders.findIndex((o) => o !== h && o.contains(h));
    return {
      index: i,
      description: desc(h),
      height: round1(r.height),
      top: round1(r.top),
      bottom: round1(r.bottom),
      outermost: inside === -1,
      nestedInside: inside === -1 ? -1 : inside,
    };
  });
  const notPaintedHeaders = allHeaders.length - headers.length;

  // The counties run, measured with a Range over its own text nodes.
  const outer = allHeaders.filter(painted).find((h) => !allHeaders.some((o) => o !== h && o.contains(h))) || null;
  const countyRuns = [];
  let countyCandidates = 0;
  if (outer !== null) {
    const naming = [...outer.querySelectorAll('*')].filter((el) => painted(el) && /\bcount(y|ies)\b/i.test(norm(el.textContent)));
    countyCandidates = naming.length;
    const innermost = naming.filter((el) => !naming.some((o) => o !== el && el.contains(o)));
    for (const el of innermost) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const lh = parseFloat(cs.lineHeight);
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((q) => q.width > 0 && q.height > 0);
      const tops = [];
      for (const q of rects) {
        if (!tops.some((t) => Math.abs(t - q.top) < lineTol)) tops.push(q.top);
      }
      countyRuns.push({
        description: desc(el),
        text: norm(el.textContent).slice(0, 90),
        height: round1(r.height),
        width: round1(r.width),
        fontSize: round1(parseFloat(cs.fontSize)),
        lineHeightResolved: Number.isFinite(lh) && lh > 0,
        lineHeight: Number.isFinite(lh) && lh > 0 ? round1(lh) : 0,
        rangeRects: rects.length,
        lineBoxes: tops.length,
        // TRAP 2, recorded rather than trusted: this is what the block's own
        // client-rect count says, and it says one however many times the text
        // wraps.
        naiveClientRects: el.getClientRects().length,
      });
    }
  }

  // The dead band: the gap between the masthead's bottom edge and the top of
  // the first painted child of <main>.
  const main = document.querySelector('main');
  let deadBand = { mainFound: false, headerFound: outer !== null, childFound: false, gap: 0, headerBottom: 0, childTop: 0, childDescription: '(no main element in the document)', mainChildren: 0, notPaintedChildren: 0 };
  if (main !== null) {
    const kids = [...main.children];
    const paintedKids = kids.filter(painted);
    if (outer !== null && paintedKids.length > 0) {
      const hb = outer.getBoundingClientRect().bottom;
      const ct = paintedKids[0].getBoundingClientRect().top;
      deadBand = {
        mainFound: true,
        headerFound: true,
        childFound: true,
        gap: round1(ct - hb),
        headerBottom: round1(hb),
        childTop: round1(ct),
        childDescription: desc(paintedKids[0]),
        mainChildren: kids.length,
        notPaintedChildren: kids.length - paintedKids.length,
      };
    } else {
      deadBand = {
        mainFound: true,
        headerFound: outer !== null,
        childFound: paintedKids.length > 0,
        gap: 0,
        headerBottom: 0,
        childTop: 0,
        childDescription: paintedKids.length > 0 ? desc(paintedKids[0]) : '(no painted child of main)',
        mainChildren: kids.length,
        notPaintedChildren: kids.length - paintedKids.length,
      };
    }
  }

  return { headers, headerElements: allHeaders.length, notPaintedHeaders, countyRuns, countyCandidates, deadBand };
};

// --- interactive targets ---------------------------------------------------
//
// TWO EXCLUSIONS, BOTH BY SHAPE, BOTH COUNTED, AND NEITHER OF THEM BY SIZE.
// This is the part of the file most at risk of becoming the gate that selects
// by the value it guards: a tap-size census that drops "the small ones" proves
// nothing at all. So neither exclusion looks at the box.
//
//   THE VISUALLY HIDDEN IDIOM. "Skip to content" measures 1 by 1 on this site
//   and that is CORRECT: it is the block theme's skip link, taken out of the
//   flow and clipped away until a keyboard reader focuses it. It is excluded
//   because it is CLIPPED and OUT OF FLOW - a clip-path or a legacy clip
//   declaration on an absolutely or fixed positioned element - which is the
//   idiom itself and is a property no ordinary control has. A 1 by 1 button
//   that is not clipped is still counted, and a control rod below proves it.
//
//   THE INLINE EXCEPTION, WHICH IS WCAG'S OWN. SC 2.5.8 exempts a target "in a
//   sentence or its size is otherwise constrained by the line-height of
//   non-target text", because a link inside a paragraph cannot be 44px tall
//   without breaking the paragraph. The colophon on this site says "Call
//   (707) 295-0069 or (707) 696-5582." with both numbers as inline anchors in
//   one sentence, and that is the shape the exception was written for. The
//   masthead numbers are NOT that shape: each sits alone in its own paragraph
//   with no other text in it, so neither is excused, and the two of them are
//   defect number 1 on the list at the top of this file.
//
// The exception is applied only to elements whose own display is inline and
// non-atomic, and only when the nearest block-level ancestor carries
// non-whitespace text that is not inside ANY interactive element. A row of
// links with nothing else in it is a row of controls, not a sentence.

const INTERACTIVE_SELECTOR = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';

const PROBE_INTERACTIVE = (selector) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  const painted = (el) => {
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      if (parseFloat(cs.opacity) === 0) return false;
      n = n.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const desc = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.className && typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : ''}`;
  const nameOf = (el) => {
    const explicit = norm(el.getAttribute('aria-label'));
    if (explicit) return explicit;
    const own = norm(el.textContent);
    if (own) return own.slice(0, 40);
    const svg = el.querySelector('svg[aria-label]');
    if (svg) return norm(svg.getAttribute('aria-label')).slice(0, 40);
    const img = el.querySelector('img[alt]');
    if (img) return norm(img.getAttribute('alt')).slice(0, 40);
    const title = norm(el.getAttribute('title'));
    if (title) return title.slice(0, 40);
    return '(no accessible name this probe could resolve)';
  };
  const blockAncestor = (el) => {
    let n = el.parentElement;
    while (n && n !== document.body) {
      const d = getComputedStyle(n).display;
      if (!d.startsWith('inline') || d === 'inline-block' || d === 'inline-flex' || d === 'inline-grid' || d === 'inline-flow-root') return n;
      n = n.parentElement;
    }
    return n || document.body;
  };
  const hasNonTargetText = (block, el) => {
    if (!block) return false;
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      if (norm(node.nodeValue) !== '') {
        let inTarget = false;
        let p = node.parentElement;
        while (p && p !== block) {
          if (p.matches(selector)) { inTarget = true; break; }
          p = p.parentElement;
        }
        if (!inTarget && !el.contains(node)) return true;
      }
      node = walker.nextNode();
    }
    return false;
  };

  const all = [...document.querySelectorAll(selector)];
  const notPainted = [];
  const visuallyHidden = [];
  const inlineConstrained = [];
  const judged = [];
  for (const el of all) {
    const entry = { description: desc(el), name: nameOf(el), href: el.tagName === 'A' ? String(el.getAttribute('href') || '') : '' };
    if (!painted(el)) { notPainted.push(entry.description); continue; }
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    entry.width = round1(r.width);
    entry.height = round1(r.height);
    entry.shorter = round1(Math.min(r.width, r.height));
    entry.isTelephone = el.tagName === 'A' && /^tel:/i.test(entry.href);
    const clipped = (cs.clipPath && cs.clipPath !== 'none') || (cs.clip && cs.clip !== 'auto');
    const outOfFlow = cs.position === 'absolute' || cs.position === 'fixed';
    if (clipped && outOfFlow) {
      visuallyHidden.push(`${entry.description} "${entry.name}" (${entry.width}x${entry.height}, position ${cs.position}, clip-path ${cs.clipPath}, clip ${cs.clip})`);
      continue;
    }
    const d = cs.display;
    const inlineLevel = d.startsWith('inline') && d !== 'inline-block' && d !== 'inline-flex' && d !== 'inline-grid' && d !== 'inline-flow-root';
    if (inlineLevel && hasNonTargetText(blockAncestor(el), el)) {
      inlineConstrained.push(`${entry.description} "${entry.name}"${entry.href ? ` -> ${entry.href}` : ''} (${entry.width}x${entry.height}, set inside "${norm(blockAncestor(el).textContent).slice(0, 60)}")`);
      continue;
    }
    judged.push(entry);
  }
  return {
    selector,
    matched: all.length,
    notPainted,
    visuallyHidden,
    inlineConstrained,
    judged,
  };
};

// --- bands and their columns ----------------------------------------------
//
// A COLUMN IS COUNTED, NEVER NAMED. Nothing here reads a class: the column
// count is the number of distinct left edges among the container's IN-FLOW
// painted children THAT SHARE A ROW. Three details in that sentence are load
// bearing and each of them was put there by a shape on this actual site.
//
//   IN-FLOW. core/cover paints its ground with an absolutely positioned span
//   that fills the container, so a cover has a child whose left edge is the
//   container's and another whose left edge is inset by the padding. Counting
//   out-of-flow children would read every cover on the site as two columns, at
//   every viewport, forever.
//
//   SHARING A ROW. <main> is a constrained group whose alignfull children
//   start at the viewport edge and whose constrained children start at the
//   content inset. Those left edges differ and always will, at both
//   viewports, but the children are STACKED: nobody has ever seen them as
//   columns. Only children whose vertical extents overlap can be columns of
//   one another.
//
//   DISTINCT. Two cards in a grid track that happen to start at the same x are
//   one column with two rows in it, which is what a reader sees.

const PROBE_BANDS = (edgeTol) => {
  window.scrollTo(0, 0);
  const round1 = (n) => Math.round(n * 10) / 10;
  const painted = (el) => {
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      if (parseFloat(cs.opacity) === 0) return false;
      n = n.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const desc = (el) => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.className && typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}` : ''}`;
  const pathOf = (el) => {
    const parts = [];
    let n = el;
    while (n && n.nodeType === 1 && n !== document.documentElement) {
      const p = n.parentElement;
      const i = p ? [...p.children].indexOf(n) : 0;
      parts.unshift(`${n.tagName.toLowerCase()}[${i}]`);
      n = p;
    }
    return parts.join('>');
  };

  const main = document.querySelector('main');
  if (main === null) {
    return { mainFound: false, viewportWidth: window.innerWidth, examined: 0, containers: [] };
  }
  const vw = window.innerWidth;
  const candidates = [main, ...main.querySelectorAll('*')].filter(painted);
  const containers = [];
  for (const c of candidates) {
    // The guard is on the number of CHILDREN, not on the number that survive
    // the in-flow filter. A cover has two children of which one is the
    // absolutely positioned ground, and a container reported with one in-flow
    // child and a column count of 1 is a reading a control rod can check;
    // a container that was never reported at all is a reading nobody can.
    if (c.children.length < 2) continue;
    const kids = [...c.children].filter((k) => {
      if (!painted(k)) return false;
      const cs = getComputedStyle(k);
      if (cs.position === 'absolute' || cs.position === 'fixed') return false;
      if (k.getAttribute('aria-hidden') === 'true') return false;
      return true;
    });
    const boxes = kids.map((k) => {
      const r = k.getBoundingClientRect();
      return { left: r.left, top: r.top, bottom: r.bottom, description: desc(k) };
    });
    let columns = 1;
    let widest = [];
    for (const a of boxes) {
      const row = boxes.filter((b) => b.top < a.bottom - 1 && b.bottom > a.top + 1);
      const lefts = [];
      for (const b of row) {
        if (!lefts.some((l) => Math.abs(l - b.left) < edgeTol)) lefts.push(b.left);
      }
      if (lefts.length > columns) { columns = lefts.length; widest = row.map((b) => `${b.description}@${Math.round(b.left)}`); }
    }
    const r = c.getBoundingClientRect();
    containers.push({
      path: pathOf(c),
      description: desc(c),
      width: round1(r.width),
      widthShare: round1((r.width / vw) * 1000) / 1000,
      inFlowChildren: kids.length,
      allChildren: c.children.length,
      columns,
      rowSample: widest.slice(0, 6),
    });
  }
  return { mainFound: true, viewportWidth: vw, examined: candidates.length, containers };
};

// --- the rendered type floor, with the SVG illusion resolved ---------------
//
// See TRAP 1 at the top of this file. Every element that renders text of its
// own is measured; an element inside an <svg> is EXCLUDED from the census that
// the threshold is applied to, and its true rendered size is resolved through
// the drawing's own viewBox scale and returned so the diagnostic can print it.
// Excluding without printing would be the same silent exemption in a different
// coat.

const PROBE_TYPE = () => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  const painted = (el) => {
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      if (parseFloat(cs.opacity) === 0) return false;
      n = n.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const desc = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : ''}`;
  const ownsText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && norm(n.nodeValue) !== '');

  const html = [];
  const svg = [];
  let notPainted = 0;
  for (const el of document.querySelectorAll('*')) {
    if (!ownsText(el)) continue;
    if (!painted(el)) { notPainted += 1; continue; }
    const specified = parseFloat(getComputedStyle(el).fontSize);
    const owner = el.closest ? el.closest('svg') : null;
    if (owner) {
      const vb = owner.viewBox && owner.viewBox.baseVal ? owner.viewBox.baseVal : null;
      const box = owner.getBoundingClientRect();
      const scalable = vb !== null && vb.width > 0 && box.width > 0;
      svg.push({
        description: desc(el),
        sample: norm(el.textContent).slice(0, 34),
        specified: Number.isFinite(specified) ? round1(specified) : 0,
        specifiedResolved: Number.isFinite(specified),
        scalable,
        scale: scalable ? Math.round((box.width / vb.width) * 1000) / 1000 : 0,
        rendered: scalable && Number.isFinite(specified) ? round1(specified * (box.width / vb.width)) : 0,
      });
      continue;
    }
    if (!Number.isFinite(specified)) continue;
    html.push({ description: desc(el), sample: norm(el.textContent).slice(0, 34), px: round1(specified) });
  }
  return { htmlRuns: html, svgRuns: svg, notPainted, elementsWalked: document.querySelectorAll('*').length };
};

// --- body prose, and what one paragraph of it costs the screen -------------
//
// THE CENSUS IS SELECTED BY TAG AND BY NOTHING ELSE. Every <p> standing under
// <main> is a candidate, whatever class the implementer put on it. That is the
// whole population: no class, no attribute and no selector anybody chose is
// read here, because a ceiling that skips "the lede" by its class is a ceiling
// the next lede walks straight past.
//
// HEADINGS ARE NOT IN IT, and that is a decision rather than an oversight. A
// tall h1 on a telephone can be legitimate: on this site it is the one tier
// that already clamps with the viewport, going 115.2px to 56px, and it is
// SUPPOSED to be the largest thing on the sheet. The defect is a BODY
// PARAGRAPH set at a display size, so the population is paragraphs.
//
// THREE EXCLUSIONS, ALL THREE BY SHAPE, ALL THREE COUNTED, AND NOT ONE OF THEM
// BY HEIGHT. A prose ceiling that dropped "the tall ones" would be the gate
// selecting by the value it guards, which is how every vacuous gate this
// project has shipped was built. So nothing here looks at the box:
//
//   NOT PAINTED. A paragraph a reader cannot see costs the reader no screen.
//
//   NO TEXT AT ALL. An empty <p> is a spacer somebody left behind, not prose,
//   and it has no share of the screen worth arguing about either way.
//
//   CARRYING A PICTURE. A paragraph holding an img, svg, video, iframe,
//   canvas, object, embed or picture element is as tall as the picture in it.
//   That is a photograph's height and not prose's, and it is another rod's
//   business. The exclusion is the PRESENCE of a replaced element, which is a
//   shape; it is counted; and a control rod below drives a paragraph carrying
//   a full-screen drawing past the ceiling and proves it is excluded and
//   printed rather than dropped in silence.
//
// The probe decides nothing. It returns the rendered height, the width, the
// computed size and the character count of every surviving paragraph, and the
// ceiling is applied in node against the viewport the page itself reported.

const PROSE_PICTURE_SELECTOR = 'img, svg, video, iframe, canvas, object, embed, picture';

const PROBE_PROSE = (pictureSelector) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  const painted = (el) => {
    let n = el;
    while (n && n.nodeType === 1) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
      if (parseFloat(cs.opacity) === 0) return false;
      n = n.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  };
  const desc = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' && el.className.trim() ? `.${el.className.trim().split(/\s+/).slice(0, 3).join('.')}` : ''}`;

  const main = document.querySelector('main');
  if (main === null) {
    return { mainFound: false, paragraphsInMain: 0, notPainted: [], wordless: [], illustrated: [], judged: [] };
  }
  const all = [...main.querySelectorAll('p')];
  const notPainted = [];
  const wordless = [];
  const illustrated = [];
  const judged = [];
  for (const p of all) {
    const text = norm(p.textContent);
    const label = desc(p);
    if (!painted(p)) { notPainted.push(label); continue; }
    if (text === '') { wordless.push(label); continue; }
    if (p.querySelector(pictureSelector) !== null) {
      illustrated.push(`${label} ("${text.slice(0, 40)}") holds a ${p.querySelector(pictureSelector).tagName.toLowerCase()} and stands ${round1(p.getBoundingClientRect().height)}px tall`);
      continue;
    }
    const r = p.getBoundingClientRect();
    const cs = getComputedStyle(p);
    const size = parseFloat(cs.fontSize);
    const lh = parseFloat(cs.lineHeight);
    judged.push({
      description: label,
      sample: text.slice(0, 56),
      characters: text.length,
      height: round1(r.height),
      width: round1(r.width),
      fontSize: Number.isFinite(size) ? round1(size) : 0,
      fontSizeResolved: Number.isFinite(size),
      lineHeight: Number.isFinite(lh) && lh > 0 ? round1(lh) : 0,
      lineHeightResolved: Number.isFinite(lh) && lh > 0,
    });
  }
  return { mainFound: true, paragraphsInMain: all.length, notPainted, wordless, illustrated, judged };
};

// ===========================================================================
// One door to every reading: navigate, settle, self-check, probe, self-check
// again. Readings are cached by url, viewport and probe name, because the
// masthead contract and the dead-band contract are stated over the same
// navigations and paying for them twice buys nothing.
// ===========================================================================

const READING_CACHE = new Map();

async function probeAt(url, viewport, label, probeName, probe, ...args) {
  const key = `${url}|${vpLabel(viewport)}|${probeName}`;
  if (READING_CACHE.has(key)) return READING_CACHE.get(key);
  const browser = await browserOrFail();
  await browser.viewport(viewport.width, viewport.height);
  await browser.goto(url);
  const settle = await browser.evaluate(SETTLE_IMAGES, DECODE_TIMEOUT_MS, SETTLE_BUDGET_MS);
  const where = `${label} at ${vpLabel(viewport)}`;
  const before = await browser.evaluate(REPORT_VIEWPORT);
  assertViewportMatches(before, viewport, `${where}, before the ${probeName} probe`);
  const reading = await browser.evaluate(probe, ...args);
  const reported = await browser.evaluate(REPORT_VIEWPORT);
  assertViewportMatches(reported, viewport, `${where}, re-read after the ${probeName} probe`);
  const out = {
    ...reading,
    settle,
    label,
    where,
    requested: { ...viewport },
    viewport: {
      width: viewport.width,
      height: viewport.height,
      innerWidth: reported.innerWidth,
      innerHeight: reported.innerHeight,
      scrollY: reported.scrollY,
      documentHeight: reported.documentHeight,
      documentWidth: reported.documentWidth,
    },
  };
  READING_CACHE.set(key, out);
  return out;
}

// A fixture page, navigated to in the SAME real browser, so a control rod
// exercises real layout rather than string matching. Fixtures are never
// cached: a control rod builds several of them at one viewport and they would
// collide on a key made of url and size alone.
const fixture = (html) => `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;

async function probeFixture(html, viewport, label, probeName, probe, ...args) {
  const browser = await browserOrFail();
  await browser.viewport(viewport.width, viewport.height);
  await browser.goto(fixture(html));
  await browser.evaluate(SETTLE_IMAGES, DECODE_TIMEOUT_MS, SETTLE_BUDGET_MS);
  const where = `${label} at ${vpLabel(viewport)}`;
  const before = await browser.evaluate(REPORT_VIEWPORT);
  assertViewportMatches(before, viewport, `${where}, before the ${probeName} probe`);
  const reading = await browser.evaluate(probe, ...args);
  const reported = await browser.evaluate(REPORT_VIEWPORT);
  assertViewportMatches(reported, viewport, `${where}, re-read after the ${probeName} probe`);
  return {
    ...reading,
    label,
    where,
    requested: { ...viewport },
    viewport: {
      width: viewport.width,
      height: viewport.height,
      innerWidth: reported.innerWidth,
      innerHeight: reported.innerHeight,
      scrollY: reported.scrollY,
      documentHeight: reported.documentHeight,
      documentWidth: reported.documentWidth,
    },
  };
}

// ===========================================================================
// HTTP, for the one thing that has to leave the browser: the route list.
// ===========================================================================

const REQUEST_TIMEOUT_MS = 15000;

function requestOnce(target) {
  return new Promise((resolve, reject) => {
    const url = new URL(target, BASE_URL);
    const req = http.get({
      hostname: url.hostname,
      port: url.port || 80,
      path: `${url.pathname}${url.search}`,
      headers: { 'user-agent': 'groves-live-responsive-rod' },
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
      assert.fail(`the stack at ${BASE_URL} did not answer ${target}: ${failure.message}. This rod does not skip: an unmeasured viewport is a failed measurement, not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
    }
    chain.push(`${current} -> ${res.status}`);
    if (res.status >= 300 && res.status < 400 && res.location) { current = res.location; continue; }
    return { ...res, path: target, chain };
  }
  return { status: 508, location: null, body: '', bytes: 0, path: target, chain };
}

// ===========================================================================
// The route derivation. Pure parsing, so a control rod can drive it over a
// synthetic sitemap and see it refuse.
// ===========================================================================

const decodeXml = (s) => String(s)
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&#0?39;/g, "'")
  .replace(/&apos;/g, "'")
  .replace(/&amp;/g, '&');

const blocksOf = (xml, tag) => [...String(xml == null ? '' : xml).matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'gi'))].map((m) => m[1]);
const locsIn = (chunk) => [...String(chunk).matchAll(/<loc>\s*([\s\S]*?)\s*<\/loc>/gi)].map((m) => decodeXml(m[1].trim()));

const parseSitemapIndex = (xml) => blocksOf(xml, 'sitemap').flatMap(locsIn);
const parseSitemapUrls = (xml) => blocksOf(xml, 'url').flatMap(locsIn);

function pathOfUrl(loc) {
  let parsed = null;
  try {
    parsed = new URL(loc, BASE_URL);
  } catch {
    return null;
  }
  return `${parsed.pathname}${parsed.search}`;
}

// Pure. Given what the index announced and what each kept sub-sitemap
// contained, decide whether a usable route list came out of it and say why.
function deriveRoutes(input) {
  const announced = input.announced || [];
  const dropped = input.dropped || [];
  const sections = input.sections || [];
  if (announced.length === 0) {
    return { ok: false, routes: [], reason: `the sitemap index at ${SITEMAP_PATH} announced 0 sub-sitemap(s), so there is nothing to derive a route list from and every sweep stated over it would be a sweep of nothing` };
  }
  const seen = new Set();
  for (const section of sections) {
    for (const path of section.paths) {
      if (typeof path === 'string' && path.startsWith('/')) seen.add(path);
    }
  }
  const routes = [...seen].sort();
  const perSection = sections.map((s) => `${s.sub} carried ${s.paths.length} url(s)`).join('; ');
  const base = `the sitemap index at ${SITEMAP_PATH} announced ${announced.length} sub-sitemap(s); ${dropped.length} were dropped as the users section (${dropped.join(', ') || 'none'}) because author archives are not pages of this site's making, and ${sections.length} were read (${perSection || 'none'}); they yield ${routes.length} distinct route(s)`;
  if (routes.length === 0) {
    return { ok: false, routes, reason: `${base} - a derivation that returns no route at all is a derivation that failed, not a site with no pages` };
  }
  if (routes.length < MIN_DERIVED_ROUTES) {
    return { ok: false, routes, reason: `${base}, fewer than the floor of ${MIN_DERIVED_ROUTES} this rod requires; the recon derived 25 from this same sitemap, so a handful means the sub-sitemaps were not read and every sweep below would cover a fraction of the site while printing a confident denominator` };
  }
  return { ok: true, routes, reason: base };
}

let ROUTES = null;

async function derivedRoutesOrFail() {
  if (ROUTES !== null) return ROUTES;
  const index = await fetchOrFail(SITEMAP_PATH);
  assert.equal(index.status, 200, `CONTRACT: the route list every sweep in this file is stated over comes from the served sitemap, never from a list typed here. WORLD: ${SITEMAP_PATH} answered HTTP ${index.status} over chain ${index.chain.join(' | ')}. FAILURE: with no sitemap there is no denominator, and a sweep with no denominator is a sweep of nothing.`);
  const announced = parseSitemapIndex(index.body).map((loc) => pathOfUrl(loc)).filter((p) => p !== null);
  const dropped = announced.filter((p) => USERS_SECTION.test(p));
  const kept = announced.filter((p) => !USERS_SECTION.test(p));
  const sections = [];
  for (const sub of kept) {
    const res = await fetchOrFail(sub);
    sections.push({ sub, status: res.status, paths: parseSitemapUrls(res.body).map((loc) => pathOfUrl(loc)).filter((p) => p !== null) });
  }
  ROUTES = deriveRoutes({ announced, dropped, sections });
  return ROUTES;
}

// Spread a sample evenly across the sorted derived list. Deterministic, and it
// names no slug: the sample moves when the site does.
function sampleRoutes(routes, size) {
  if (routes.length <= size) return [...routes];
  const out = [];
  for (let i = 0; i < size; i += 1) {
    const idx = Math.round((i * (routes.length - 1)) / (size - 1));
    if (!out.includes(routes[idx])) out.push(routes[idx]);
  }
  return out;
}

// ===========================================================================
// Pure judgements. Every one reports its own denominator, every one fails
// loudly when it examined nothing, and not one of them selects the elements it
// examines by the value it is guarding.
// ===========================================================================

// --- guarantee three: no threshold is derived from a non-number ------------
//
// A threshold derived from an absent viewport is NaN, and a comparison against
// NaN is false in BOTH directions, which is the worst failure a rod can have
// because each direction hides a different thing: "is this masthead too tall"
// becomes "is 170 > NaN", which is false, so a 170px bar passes a 140px budget
// forever; "is this target big enough" becomes "is 18 >= NaN", which is also
// false, so nothing ever passes, including a page that is perfectly fixed. A
// rod that cannot fail and a rod that cannot pass are the same defect. So a
// reading with no usable viewport yields no verdict at all: it throws.

function viewportOf(reading) {
  const label = reading && reading.where ? reading.where : '(an unlabelled reading)';
  const vp = reading ? reading.viewport : null;
  const needed = ['innerWidth', 'innerHeight'];
  const unusable = needed.filter((k) => !vp || typeof vp[k] !== 'number' || !Number.isFinite(vp[k]) || vp[k] <= 0);
  if (unusable.length > 0) {
    const seen = needed.map((k) => `${k}=${vp ? String(vp[k]) : 'no viewport object at all'}`).join(', ');
    throw new Error(`instrument FAILED on ${label}: the reading carries no usable viewport, ${unusable.length} of ${needed.length} quantit(ies) are not a positive finite number (${seen}). Every threshold in this file is derived from the measured viewport, so this reading can only produce comparisons against a non-number, which are false whether the page is defective or fixed. No verdict is returned from it.`);
  }
  return vp;
}

// Every judgement in this file is published through this seal. A diagnostic
// that prints "undefined" or "NaN" is not a cosmetic blemish: it is a receipt
// proving that a quantity the predicate beside it compared against was not a
// number, so the verdict next to it means nothing regardless of which way it
// points. A poisoned message is therefore refused rather than reported.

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

// Formatters that cannot poison a message. A quantity that did not resolve is
// printed as a sentence saying so, never as the word the seal refuses.
const px = (n) => (Number.isFinite(n) ? `${Math.round(n * 10) / 10}px` : 'a length that did not resolve to a number');
const count = (n) => (Number.isFinite(n) ? String(Math.round(n)) : 'a count that did not resolve to a number');
const cap = (list, n) => (list.length <= n ? list.join('; ') : `${list.slice(0, n).join('; ')} (and ${list.length - n} more)`);
const pct = (n) => (Number.isFinite(n) ? `${(n * 100).toFixed(1)} percent` : 'a share that did not resolve to a number');

// --- tap targets -----------------------------------------------------------

function judgeTapTargetsRaw(reading) {
  const vp = viewportOf(reading);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${reading.label}`;
  const judged = reading.judged;
  const denominator = `${where}: the census selector matched ${count(reading.matched)} element(s); ${count(reading.notPainted.length)} were not painted where a reader can see them and were dropped (${cap(reading.notPainted, 6) || 'none'}); ${count(reading.visuallyHidden.length)} were excluded as the visually-hidden idiom, clipped AND out of flow, which is a SHAPE and not a size (${cap(reading.visuallyHidden, 4) || 'none'}); ${count(reading.inlineConstrained.length)} were excluded under WCAG 2.5.8's own inline exception, an inline target inside a run of non-target text (${cap(reading.inlineConstrained, 4) || 'none'}); ${count(judged.length)} remain and are judged against a minimum of ${MIN_TAP_PX}px on the shorter side`;
  if (judged.length === 0) {
    return { ok: false, message: `${denominator} - nothing is left in the census, so nothing was measured and this must not read as a pass` };
  }
  if (judged.length < MIN_INTERACTIVE_CENSUS) {
    return { ok: false, message: `${denominator} - fewer than the floor of ${MIN_INTERACTIVE_CENSUS} this rod requires; the recon counted 26 interactive elements on the homepage at 390x844, so a census this small means the selector or an exclusion swallowed the page and the verdict beside it would mean nothing` };
  }
  const under = judged.filter((e) => e.shorter < MIN_TAP_PX);
  const detail = under.map((e) => `${e.description} "${e.name}"${e.isTelephone ? ' [telephone]' : ''} measures ${px(e.width)} by ${px(e.height)}, ${px(e.shorter)} on its shorter side`);
  if (under.length > 0) {
    return { ok: false, message: `${denominator}; ${count(judged.length - under.length)} of ${count(judged.length)} meet it and ${count(under.length)} do not: ${cap(detail, 14)}` };
  }
  return { ok: true, message: `${denominator}; all ${count(judged.length)} meet it, the smallest measuring ${px(Math.min(...judged.map((e) => e.shorter)))} on its shorter side` };
}

const judgeTapTargets = sealed('judgeTapTargets', judgeTapTargetsRaw);

// --- the telephone, which theme law 9 makes the only way in ---------------

function judgeTelephoneTargetsRaw(reading) {
  const vp = viewportOf(reading);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${reading.label}`;
  const phones = reading.judged.filter((e) => e.isTelephone);
  const excusedInline = reading.inlineConstrained.filter((s) => /tel:/i.test(s) || /\(\d{3}\)/.test(s)).length;
  const denominator = `${where}: of ${count(reading.matched)} interactive element(s) matched, ${count(phones.length)} are tel: link(s) standing on their own rather than inside a sentence, and ${count(excusedInline)} further telephone target(s) were excused under the inline exception because they are set inside a run of prose (the colophon says "Call X or Y."), judged against a minimum of ${MIN_TAP_PX}px on the shorter side`;
  if (phones.length === 0) {
    return { ok: false, message: `${denominator} - theme law 9 says there is no form and no cart on this site, so the telephone is the only way in; a page at this viewport offering no standalone telephone target at all is not a passing state and a check over zero of them measures nothing` };
  }
  const under = phones.filter((e) => e.shorter < MIN_TAP_PX);
  const detail = phones.map((e) => `${e.description} "${e.name}" -> ${e.href} measures ${px(e.width)} by ${px(e.height)}, ${px(e.shorter)} on its shorter side`);
  if (under.length > 0) {
    return { ok: false, message: `${denominator}; ${count(phones.length - under.length)} of ${count(phones.length)} meet it and ${count(under.length)} do not, which is the entire conversion path on a framing job sitting under half the enhanced target size: ${cap(detail, 8)}` };
  }
  return { ok: true, message: `${denominator}; all ${count(phones.length)} meet it: ${cap(detail, 8)}` };
}

const judgeTelephoneTargets = sealed('judgeTelephoneTargets', judgeTelephoneTargetsRaw);

// --- the masthead budget ---------------------------------------------------
//
// Nesting is the trap here, and it is the same one design-look.test.mjs
// records: a block theme wraps the site header in another element, and for one
// rung this theme really did render a <header> inside a <header>. Every header
// element is judged on its OWN height, so a tall bar cannot hide inside a
// wrapper that happens to fit, and the denominator states how many were nested
// so two elements are never read as two bands.

function judgeHeaderHeightRaw(readings) {
  if (readings.length === 0) {
    return { ok: false, message: `measured 0 route(s) - a masthead budget applied to nothing is not a pass. The route sample is drawn from the served sitemap and something upstream returned an empty one.` };
  }
  if (readings.length < MIN_HEADER_ROUTE_SAMPLE) {
    return { ok: false, message: `measured ${count(readings.length)} route(s), fewer than the floor of ${MIN_HEADER_ROUTE_SAMPLE} this rod requires; a masthead measured on one route is a masthead measured on one template, and this bar is rendered by every template on the site` };
  }
  const parts = [];
  let failed = false;
  let judgedHeaders = 0;
  for (const r of readings) {
    const vp = viewportOf(r);
    const headers = r.headers;
    if (headers.length === 0) {
      failed = true;
      parts.push(`on ${r.label}: examined 0 painted <header> element(s) of ${count(r.headerElements)} in the document - there is no masthead to measure here, and measuring nothing is not a pass`);
      continue;
    }
    judgedHeaders += headers.length;
    const nested = headers.filter((h) => !h.outermost).length;
    const detail = headers.map((h) => `${h.description} (${h.outermost ? 'outermost' : `nested inside header #${h.nestedInside}`}) is ${px(h.height)}, ${((h.height / vp.innerHeight) * 100).toFixed(1)} percent of the ${count(vp.innerHeight)}px viewport`).join('; ');
    const over = headers.filter((h) => h.height > MAX_HEADER_PX_AT_PHONE);
    if (over.length > 0) {
      failed = true;
      parts.push(`on ${r.label}: examined ${count(headers.length)} painted <header> element(s) (${count(nested)} nested inside another, ${count(r.notPaintedHeaders)} not painted and dropped), each judged on its own height so a tall bar cannot hide inside a wrapper that fits; ${count(headers.length - over.length)} of ${count(headers.length)} are within the ${MAX_HEADER_PX_AT_PHONE}px budget: ${detail}`);
    } else {
      parts.push(`on ${r.label}: examined ${count(headers.length)} painted <header> element(s) (${count(nested)} nested), all within the ${MAX_HEADER_PX_AT_PHONE}px budget: ${detail}`);
    }
  }
  const head = `measured ${count(readings.length)} route(s) sampled from the list derived off the served sitemap, ${count(judgedHeaders)} painted header element(s) in all, against the operator's ruling of about 135px with every row still present (licence line, counties, lockup, both numbers, menu) plus 5px for the hairline and font metrics`;
  return { ok: !failed, message: `${head}. ${parts.join(' | ')}` };
}

const judgeHeaderHeight = sealed('judgeHeaderHeight', judgeHeaderHeightRaw);

// --- the counties line, counted in LINE BOXES ------------------------------

function judgeCountiesLineRaw(reading) {
  const vp = viewportOf(reading);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${reading.label}`;
  const runs = reading.countyRuns;
  if (runs.length === 0) {
    return { ok: false, message: `${where}: found 0 innermost painted run(s) naming a county inside the outermost <header>, out of ${count(reading.countyCandidates)} element(s) in the masthead whose text mentions one. The operator's ruling keeps this sentence in the bar at all times, so its absence is a failure of this contract and not an exemption from it; a wrap check over nothing measures nothing.` };
  }
  const problems = [];
  const detail = [];
  for (const r of runs) {
    const byHeight = r.lineHeightResolved && r.lineHeight > 0 ? Math.max(1, Math.round(r.height / r.lineHeight)) : 0;
    const heightNote = r.lineHeightResolved ? `${px(r.height)} tall over a computed line-height of ${px(r.lineHeight)}, which is ${count(byHeight)} line(s)` : `${px(r.height)} tall over a line-height this browser reports as "normal" rather than as a length, so the height cross-check is not available on this run`;
    detail.push(`${r.description} ("${r.text}") measures ${px(r.width)} wide and ${heightNote}; a Range over its text nodes hands back ${count(r.rangeRects)} rect(s) clustering into ${count(r.lineBoxes)} line box(es) at a ${LINE_TOP_TOLERANCE_PX}px tolerance, while the block's own getClientRects() reports ${count(r.naiveClientRects)} - which is the instrument this contract refuses to use, because it says one however many times the text wraps`);
    if (r.lineBoxes === 0) {
      problems.push(`${r.description} yielded 0 line box(es), so nothing was measured on it`);
      continue;
    }
    if (r.lineBoxes > 1) {
      problems.push(`${r.description} renders on ${count(r.lineBoxes)} line box(es)`);
      continue;
    }
    if (r.lineHeightResolved && byHeight > 1) {
      problems.push(`${r.description} clusters into 1 line box but stands ${px(r.height)} tall against a ${px(r.lineHeight)} line-height, which is ${count(byHeight)} lines: the two instruments disagree and a measurement that disagrees with itself is not evidence of a single line`);
    }
  }
  const denominator = `${where}: examined ${count(runs.length)} innermost painted run(s) naming a county inside the outermost <header>, selected by what they SAY rather than by how tall they are, out of ${count(reading.countyCandidates)} candidate(s) in the masthead; ${detail.join(' | ')}`;
  if (problems.length > 0) {
    return { ok: false, message: `${denominator}. ${count(runs.length - problems.length)} of ${count(runs.length)} render on exactly one line box; failures: ${problems.join('; ')}` };
  }
  return { ok: true, message: `${denominator}. All ${count(runs.length)} render on exactly one line box, and the height cross-check agrees wherever the browser resolved a line-height.` };
}

const judgeCountiesLine = sealed('judgeCountiesLine', judgeCountiesLineRaw);

// --- the dead band ---------------------------------------------------------

function judgeDeadBandRaw(readings) {
  if (readings.length === 0) {
    return { ok: false, message: 'measured 0 reading(s) - a dead-band check over nothing is not a pass' };
  }
  const parts = [];
  let failed = false;
  for (const r of readings) {
    const vp = viewportOf(r);
    const b = r.deadBand;
    const at = `at ${vp.innerWidth}x${vp.innerHeight} on ${r.label}`;
    if (!b.headerFound) {
      failed = true;
      parts.push(`${at}: found no painted outermost <header>, so there is no bottom edge to measure the gap from and nothing was measured`);
      continue;
    }
    if (!b.mainFound) {
      failed = true;
      parts.push(`${at}: found no <main> element, so there is no first content band and nothing was measured`);
      continue;
    }
    if (!b.childFound) {
      failed = true;
      parts.push(`${at}: <main> carries ${count(b.mainChildren)} child element(s) and none of them is painted where a reader can see it (${count(b.notPaintedChildren)} were dropped as unpainted), so there is no band to measure the gap to`);
      continue;
    }
    const line = `${at}: the masthead's bottom edge sits at ${px(b.headerBottom)} and the first painted child of <main>, ${b.childDescription}, starts at ${px(b.childTop)}, a gap of ${px(b.gap)} against a maximum of ${MAX_DEAD_BAND_PX}px (<main> carries ${count(b.mainChildren)} child element(s), ${count(b.notPaintedChildren)} of them unpainted)`;
    if (b.gap > MAX_DEAD_BAND_PX) {
      failed = true;
      parts.push(`${line} - this strip paints the page ground, belongs to no section and moves with nothing; padding stated by the band itself would put the same air under the bar while keeping the band flush`);
    } else {
      parts.push(line);
    }
  }
  return { ok: !failed, message: `measured ${count(readings.length)} reading(s) across the sampled routes at both viewports. ${parts.join(' | ')}` };
}

const judgeDeadBand = sealed('judgeDeadBand', judgeDeadBandRaw);

// --- horizontal overflow ---------------------------------------------------

function judgeNoOverflowRaw(readings, derivedReason) {
  if (readings.length === 0) {
    return { ok: false, message: `swept 0 route(s) - an overflow sweep over nothing is not a pass. ${derivedReason}` };
  }
  if (readings.length < MIN_DERIVED_ROUTES) {
    return { ok: false, message: `swept ${count(readings.length)} route(s), fewer than the floor of ${MIN_DERIVED_ROUTES}; ${derivedReason}. A sweep this narrow would print a confident verdict over a fraction of the site.` };
  }
  const over = [];
  const detail = [];
  for (const r of readings) {
    const vp = viewportOf(r);
    const excess = r.scrollWidth - vp.innerWidth;
    detail.push(`${r.label}: scrollWidth ${count(r.scrollWidth)} against innerWidth ${count(vp.innerWidth)}`);
    if (excess > 0) {
      over.push(`${r.label} scrolls ${px(excess)} past the viewport (scrollWidth ${count(r.scrollWidth)} against innerWidth ${count(vp.innerWidth)}); ${count(r.elementsExamined)} element(s) were examined and the ones reaching past the edge are: ${cap(r.pastTheEdge, 5) || 'none this probe could isolate, so the overflow is on the document itself'}`);
    }
  }
  const denominator = `swept ${count(readings.length)} route(s) at 390x844, every one of them derived from the served sitemap rather than typed here (${derivedReason})`;
  if (over.length > 0) {
    return { ok: false, message: `${denominator}; ${count(readings.length - over.length)} of ${count(readings.length)} fit the viewport and ${count(over.length)} do not: ${cap(over, 6)}` };
  }
  return { ok: true, message: `${denominator}; all ${count(readings.length)} have a document scrollWidth at or under the viewport width: ${cap(detail, 8)}` };
}

const judgeNoOverflow = sealed('judgeNoOverflow', judgeNoOverflowRaw);

// --- bands reflow to one column -------------------------------------------

function judgeBandReflowRaw(desk, phone) {
  const dvp = viewportOf(desk);
  const pvp = viewportOf(phone);
  if (!desk.mainFound || !phone.mainFound) {
    return { ok: false, message: `looked for <main> on ${desk.label}: ${desk.mainFound ? 'found at ' : 'NOT found at '}${dvp.innerWidth}x${dvp.innerHeight}, ${phone.mainFound ? 'found at ' : 'NOT found at '}${pvp.innerWidth}x${pvp.innerHeight}. There is no band population without it and a reflow check over nothing is not a pass.` };
  }
  const population = desk.containers.filter((c) => c.widthShare >= BAND_WIDTH_SHARE && c.columns >= 2);
  const denominator = `at ${dvp.innerWidth}x${dvp.innerHeight} on ${desk.label}: walked ${count(desk.examined)} painted element(s) under <main> and found ${count(desk.containers.length)} container(s) with two or more in-flow painted children; ${count(population.length)} of those span at least ${Math.round(BAND_WIDTH_SHARE * 100)} percent of the viewport AND render two or more columns, counted as distinct left edges among children sharing a row, and those ${count(population.length)} are the bands this contract is stated over; at ${pvp.innerWidth}x${pvp.innerHeight} the same walk found ${count(phone.containers.length)} container(s) over ${count(phone.examined)} painted element(s)`;
  if (population.length === 0) {
    return { ok: false, message: `${denominator} - not one band renders multi-column on the wide viewport, so there is nothing whose reflow could be observed and this must not read as a pass` };
  }
  const problems = [];
  const detail = [];
  for (const band of population) {
    const narrow = phone.containers.find((c) => c.path === band.path) || null;
    if (narrow === null) {
      problems.push(`${band.description} renders ${count(band.columns)} column(s) at the wide viewport and could not be found at the narrow one to compare (path ${band.path}), so its reflow was never observed`);
      continue;
    }
    detail.push(`${band.description} (${px(band.width)} wide, ${count(band.inFlowChildren)} in-flow children): ${count(band.columns)} column(s) wide -> ${count(narrow.columns)} column(s) narrow`);
    if (narrow.columns !== 1) {
      problems.push(`${band.description} still renders ${count(narrow.columns)} column(s) at ${pvp.innerWidth}x${pvp.innerHeight} (row sample ${cap(narrow.rowSample, 6) || 'none recorded'})`);
    }
  }
  if (problems.length > 0) {
    return { ok: false, message: `${denominator}. ${count(population.length - problems.length)} of ${count(population.length)} collapse to a single column; failures: ${problems.join('; ')}. Observed: ${cap(detail, 8)}` };
  }
  return { ok: true, message: `${denominator}. All ${count(population.length)} collapse to a single column: ${cap(detail, 8)}` };
}

const judgeBandReflow = sealed('judgeBandReflow', judgeBandReflowRaw);

// --- the rendered type floor ----------------------------------------------

function judgeMinTypeRaw(reading) {
  const vp = viewportOf(reading);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${reading.label}`;
  const runs = reading.htmlRuns;
  const svgNote = reading.svgRuns.length === 0
    ? 'no SVG text run renders on this page, so nothing was excluded on that ground'
    : `${count(reading.svgRuns.length)} SVG text run(s) were EXCLUDED from this census by shape, because getComputedStyle reports an svg text element's SPECIFIED user-unit font-size and not the size a reader sees; their true rendered sizes, resolved through each drawing's own viewBox scale, are ${reading.svgRuns.map((s) => `${s.description} ("${s.sample}") specifies ${px(s.specified)} and, at a viewBox scale of ${s.scalable ? s.scale : 'a scale this probe could not resolve'}, reaches the reader at ${s.scalable ? px(s.rendered) : 'a size this probe could not resolve'}`).join('; ')}`;
  const denominator = `${where}: walked ${count(reading.elementsWalked)} element(s), found ${count(runs.length)} rendering HTML text of their own (${count(reading.notPainted)} further text-owning element(s) were dropped as not painted where a reader can see them), and judged those ${count(runs.length)} against a floor of ${MIN_RENDERED_TYPE_PX}px, which is theme.json's own smallest declared tier; ${svgNote}`;
  if (runs.length === 0) {
    return { ok: false, message: `${denominator} - a type-floor census over zero HTML runs measures nothing and must not read as a pass` };
  }
  const under = runs.filter((r) => r.px < MIN_RENDERED_TYPE_PX);
  if (under.length > 0) {
    return { ok: false, message: `${denominator}; ${count(runs.length - under.length)} of ${count(runs.length)} sit at or above the floor and ${count(under.length)} do not: ${cap(under.map((r) => `${r.description} ("${r.sample}") renders at ${px(r.px)}`), 10)}` };
  }
  return { ok: true, message: `${denominator}; all ${count(runs.length)} sit at or above it, the smallest rendering at ${px(Math.min(...runs.map((r) => r.px)))}` };
}

const judgeMinType = sealed('judgeMinType', judgeMinTypeRaw);

// --- the prose ceiling -----------------------------------------------------
//
// STATED OVER THE WHOLE DERIVED LIST RATHER THAN OVER A SPREAD OF IT, and the
// reason is arithmetic rather than thoroughness for its own sake. The defect is
// drawn by ONE pattern used by SIX of this site's twenty-five routes, and a
// six-reading spread across a twenty-five entry list can in principle step over
// all six of them, which would leave this rod green while every trade sheet on
// the site still ate half the telephone. A rod whose firing depends on where a
// sample happened to land is a rod nobody can read. The overflow contract above
// already walks every derived route at this same viewport, so the cost of a
// second full walk is one this file has already shown itself willing to pay for
// a denominator nobody has to argue about.
//
// A ROUTE THAT CARRIES NO PROSE IS RECORDED AND COUNTED, AND IT DOES NOT FAIL
// ON ITS OWN. A photographic index legitimately carries no paragraph, and
// failing it would be this rod ruling on what the client is allowed to publish.
// What must never happen is the census emptying itself quietly, so every silent
// route is named in the denominator and the two floors above refuse the sweep
// when too little of it is left.

function judgeProseHeightRaw(readings, derivedReason) {
  if (readings.length === 0) {
    return { ok: false, message: `swept 0 route(s) - a prose ceiling applied to nothing is not a pass. ${derivedReason}` };
  }
  if (readings.length < MIN_DERIVED_ROUTES) {
    return { ok: false, message: `swept ${count(readings.length)} route(s), fewer than the floor of ${MIN_DERIVED_ROUTES}; ${derivedReason}. This contract is stated over the whole derived list precisely because the defect sits on six routes out of twenty-five, and a sweep this narrow could step over every one of them while printing a confident verdict.` };
  }
  let paragraphsSeen = 0;
  let notPainted = 0;
  let wordless = 0;
  let illustrated = 0;
  let judged = 0;
  const illustratedDetail = [];
  const silentRoutes = [];
  const unmeasured = [];
  const over = [];
  let worst = null;
  for (const r of readings) {
    const vp = viewportOf(r);
    if (!r.mainFound) {
      silentRoutes.push(`${r.label} renders no <main> element at all, so there is no body of the page to measure prose inside`);
      continue;
    }
    paragraphsSeen += r.paragraphsInMain;
    notPainted += r.notPainted.length;
    wordless += r.wordless.length;
    illustrated += r.illustrated.length;
    judged += r.judged.length;
    for (const entry of r.illustrated) illustratedDetail.push(`${entry} on ${r.label}`);
    if (r.judged.length === 0) {
      silentRoutes.push(`${r.label} carries ${count(r.paragraphsInMain)} <p> element(s) under <main> and not one of them survived into the census`);
      continue;
    }
    for (const p of r.judged) {
      if (!Number.isFinite(p.height) || p.height <= 0) {
        unmeasured.push(`${p.description} ("${p.sample}") on ${r.label} handed back no usable rendered height, so its share of the screen could not be computed; that is a failed measurement and not a short paragraph`);
        continue;
      }
      const s = p.height / vp.innerHeight;
      const line = `${p.description} ("${p.sample}", ${count(p.characters)} characters) on ${r.label} stands ${px(p.height)} tall in a ${count(vp.innerHeight)}px viewport, ${pct(s)} of the screen, set at ${p.fontSizeResolved ? px(p.fontSize) : 'a size this probe could not resolve'} across ${px(p.width)} of measure`;
      if (worst === null || s > worst.share) worst = { share: s, line };
      if (s > MAX_PARAGRAPH_VIEWPORT_SHARE) over.push(line);
    }
  }
  const routesWithProse = readings.length - silentRoutes.length;
  const ceiling = `${Math.round(MAX_PARAGRAPH_VIEWPORT_SHARE * 100)} percent of the measured viewport height`;
  const denominator = `swept ${count(readings.length)} route(s) at 390x844, every one of them derived from the served sitemap rather than typed here (${derivedReason}); ${count(routesWithProse)} of those routes carry prose under <main> and ${count(silentRoutes.length)} carry none (${cap(silentRoutes, 4) || 'none'}); across them ${count(paragraphsSeen)} <p> element(s) stand under <main>, of which ${count(notPainted)} were dropped as not painted where a reader can see them, ${count(wordless)} as rendering no text at all, and ${count(illustrated)} were EXCLUDED by SHAPE as paragraphs carrying a picture, whose height is a photograph's height and not prose's (${cap(illustratedDetail, 4) || 'none'}); ${count(judged)} paragraph(s) of prose remain and are judged against a ceiling of ${ceiling}, measured as RENDERED HEIGHT and never as font-size`;
  if (judged === 0) {
    return { ok: false, message: `${denominator} - not one paragraph of prose survived into the census on any route, so nothing was measured and this must not read as a pass` };
  }
  if (judged < MIN_PROSE_CENSUS) {
    return { ok: false, message: `${denominator} - fewer than the floor of ${MIN_PROSE_CENSUS} this rod requires; this theme's own markup carries 81 paragraphs before a single project body is counted, so a census this small means the walk or an exclusion swallowed the site and the verdict beside it would mean nothing` };
  }
  if (routesWithProse < MIN_PROSE_ROUTES_WITH_PROSE) {
    return { ok: false, message: `${denominator} - prose was measured on only ${count(routesWithProse)} route(s), under the floor of ${MIN_PROSE_ROUTES_WITH_PROSE}; the lede this contract is about is drawn by ONE pattern shared by six pages, so a ceiling measured on one route is a ceiling measured on one template` };
  }
  if (unmeasured.length > 0) {
    return { ok: false, message: `${denominator}. ${count(judged - unmeasured.length)} of ${count(judged)} yielded a usable height and ${count(unmeasured.length)} did not: ${cap(unmeasured, 6)}` };
  }
  if (over.length > 0) {
    return { ok: false, message: `${denominator}; ${count(judged - over.length)} of ${count(judged)} stand inside it and ${count(over.length)} do not. The worst offender is ${worst.line}. All of them: ${cap(over, 8)}` };
  }
  return { ok: true, message: `${denominator}; all ${count(judged)} stand inside it, the tallest being ${worst.line}` };
}

const judgeProseHeight = sealed('judgeProseHeight', judgeProseHeightRaw);

// --- the route derivation, judged like anything else ----------------------

function judgeDerivationRaw(derived) {
  if (derived.ok) {
    return { ok: true, message: `${derived.reason}; the derivation stands and every sweep stated over it covers ${count(derived.routes.length)} route(s)` };
  }
  return { ok: false, message: derived.reason };
}

const judgeDerivation = sealed('judgeDerivation', judgeDerivationRaw);

// Every judgement this file publishes, in one list, so the hygiene control rod
// below can prove the seal is on all of them rather than on the ones somebody
// remembered. A guard applied to eight of nine judgements is not a guard.
const SEALED_JUDGEMENTS = [
  ['judgeTapTargets', judgeTapTargets],
  ['judgeTelephoneTargets', judgeTelephoneTargets],
  ['judgeHeaderHeight', judgeHeaderHeight],
  ['judgeCountiesLine', judgeCountiesLine],
  ['judgeDeadBand', judgeDeadBand],
  ['judgeNoOverflow', judgeNoOverflow],
  ['judgeBandReflow', judgeBandReflow],
  ['judgeMinType', judgeMinType],
  ['judgeProseHeight', judgeProseHeight],
  ['judgeDerivation', judgeDerivation],
];

// ===========================================================================
// THE CONTRACTS, measured on the rendered site.
//
// Six drive new behaviour and each one names the number the page measures
// today so that number fails. Three pin behaviour the recon found already
// correct, and they are labelled as pins rather than dressed up as reds.
// ===========================================================================

test('responsive 390: every interactive element on the homepage measures at least 44px on its shorter side, with visually-hidden and inline-constrained targets excluded BY SHAPE and counted', async () => {
  const reading = await probeAt(HOME, PHONE, HOME_LABEL, 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR);
  const verdict = judgeTapTargets(reading);
  assert.ok(verdict.ok, `CONTRACT: no control on a telephone-sized viewport is smaller than ${MIN_TAP_PX}px on its shorter side, the enhanced target size WCAG 2.5.5 and Apple's guidelines both publish; the visually-hidden skip link and WCAG 2.5.8's own inline exception are the only exclusions and both are counted. WORLD: ${verdict.message}. FAILURE: a control under the minimum is a control a thumb misses, and on this site the ones that miss are the way in.`);
});

test('responsive 390: both telephone links in the masthead meet the 44px tap minimum, because theme law 9 leaves the telephone as the only way in', async () => {
  const reading = await probeAt(HOME, PHONE, HOME_LABEL, 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR);
  const verdict = judgeTelephoneTargets(reading);
  assert.ok(verdict.ok, `CONTRACT: theme law 9 says no form and no cart, so the telephone is the entire conversion path on this site; every standalone telephone target therefore measures at least ${MIN_TAP_PX}px on its shorter side at 390x844. WORLD: ${verdict.message}. FAILURE: a reader who cannot land a thumb on the number cannot reach the crew, and there is no second door for them to try.`);
});

test('responsive 390: the masthead measures at or under 140px on every route in a sample derived from the served sitemap', async () => {
  const derived = await derivedRoutesOrFail();
  const derivation = judgeDerivation(derived);
  assert.ok(derivation.ok, `CONTRACT: the routes this contract is measured on come from the served sitemap, never from a list typed in this file. WORLD: ${derivation.message}. FAILURE: a typed route list is a denominator this rod chose rather than the site's, and it stops covering the site the day somebody publishes a page.`);

  const sample = sampleRoutes(derived.routes, ROUTE_SAMPLE_SIZE);
  const readings = [];
  for (const path of sample) {
    readings.push(await probeAt(`${BASE_URL}${path}`, PHONE, `the served route ${path}`, 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX));
  }
  const verdict = judgeHeaderHeight(readings);
  assert.ok(verdict.ok, `CONTRACT: at 390x844 the masthead stands at or under ${MAX_HEADER_PX_AT_PHONE}px with every row still present, which is the operator's "strip stays, tightened" ruling: the licence line and the counties sentence both stay visible so the regulated CSLB credential is above the fold on every page. WORLD: sampled ${sample.length} of ${derived.routes.length} derived route(s) (${sample.join(', ')}); ${verdict.message}. FAILURE: 170px of a 844px screen is a fifth of the reader's viewport spent before the page has said anything, and the fix is to tighten the bar rather than to drop a row a licensed contractor has to carry.`);
});

test('responsive 390: the counties line in the masthead renders on ONE line box, measured over Range rects clustered by top and cross-checked against its own height', async () => {
  const reading = await probeAt(HOME, PHONE, HOME_LABEL, 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX);
  const verdict = judgeCountiesLine(reading);
  assert.ok(verdict.ok, `CONTRACT: the counties sentence in the utility strip occupies exactly one line box at 390x844, so the strip costs one row rather than two and the masthead can reach the operator's budget without anything leaving it. WORLD: ${verdict.message}. FAILURE: the wrap is 19 of the 35 rendered pixels this bar has to give back, and a rod that counted the block's own client rects would have reported one line at both viewports and never fired.`);
});

test('responsive: the gap between the masthead and the first painted child of <main> is at or under 8px, at 1440x900 and at 390x844', async () => {
  const derived = await derivedRoutesOrFail();
  const derivation = judgeDerivation(derived);
  assert.ok(derivation.ok, `CONTRACT: the routes this contract is measured on come from the served sitemap, never from a list typed in this file. WORLD: ${derivation.message}. FAILURE: a typed route list stops covering the site the day somebody publishes a page.`);

  const sample = sampleRoutes(derived.routes, ROUTE_SAMPLE_SIZE);
  const readings = [];
  for (const path of sample) {
    for (const vp of [DESK, PHONE]) {
      readings.push(await probeAt(`${BASE_URL}${path}`, vp, `the served route ${path}`, 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX));
    }
  }
  const verdict = judgeDeadBand(readings);
  assert.ok(verdict.ok, `CONTRACT: the first band under the masthead starts within ${MAX_DEAD_BAND_PX}px of it, at both viewports and on every sampled route, because front-page.html says this site is composed of bands that "meet edge to edge the way a printed sheet does". WORLD: sampled ${sample.length} of ${derived.routes.length} derived route(s) (${sample.join(', ')}); ${verdict.message}. FAILURE: 48px of page ground belonging to no section survived the header lock and now stands between a locked 112px bar and a hero that starts at 160px, on all 25 routes at both sizes.`);
});

test('responsive 390: not one route derived from the served sitemap scrolls horizontally', async () => {
  const derived = await derivedRoutesOrFail();
  const derivation = judgeDerivation(derived);
  assert.ok(derivation.ok, `CONTRACT: the route list this sweep is stated over is derived from the served sitemap at run time, with the users section dropped and counted. WORLD: ${derivation.message}. FAILURE: a typed list is a denominator this rod chose rather than the site's.`);

  const readings = [];
  for (const path of derived.routes) {
    readings.push(await probeAt(`${BASE_URL}${path}`, PHONE, `the served route ${path}`, 'overflow', PROBE_OVERFLOW));
  }
  const verdict = judgeNoOverflow(readings, derived.reason);
  assert.ok(verdict.ok, `CONTRACT: no route on this site scrolls sideways at 390x844. This is a PIN: the recon measured scrollWidth at or under innerWidth on all 25 routes at both viewports, so it passes today and that is correct. WORLD: ${verdict.message}. FAILURE: a page that scrolls sideways on a telephone hides its right edge from every reader who never thinks to drag it.`);
});

test('responsive: every band under <main> on the homepage that renders two or more columns at 1440x900 renders exactly one at 390x844, counted over in-flow child left edges', async () => {
  const desk = await probeAt(HOME, DESK, HOME_LABEL, 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const phone = await probeAt(HOME, PHONE, HOME_LABEL, 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const verdict = judgeBandReflow(desk, phone);
  assert.ok(verdict.ok, `CONTRACT: a band that stands its children side by side on a desk viewport stacks them on a telephone, measured as the number of distinct left edges among in-flow painted children sharing a row and never as the presence of a class. This is a PIN: the recon measured the trust band at four columns at 1440 and found zero multi-column bands at 390, so it passes today and that is correct. WORLD: ${verdict.message}. FAILURE: four cells held side by side in 390px would give each of them about 80px, and the regulated licence number would be the run that broke.`);
});

test('responsive 390: no HTML text run on the homepage renders below 12px, with SVG text runs excluded by shape and their true rendered size reported', async () => {
  const reading = await probeAt(HOME, PHONE, HOME_LABEL, 'type', PROBE_TYPE);
  const verdict = judgeMinType(reading);
  assert.ok(verdict.ok, `CONTRACT: nothing a reader has to read on a telephone renders below ${MIN_RENDERED_TYPE_PX}px, which is theme.json's own Micro tier; SVG text runs are excluded from the census by shape and their true size is resolved through the viewBox scale and printed, because getComputedStyle reports the SPECIFIED user-unit number and patterns/mark.php documents that exact illusion. This is a PIN. WORLD: ${verdict.message}. FAILURE: a census taken off the naive number would pin 8px, which is the mark subline's specified size and about 5.3px on the reader's screen, and would then go green while every readable tier shrank.`);
});

test('responsive 390: no single paragraph of body prose under <main> occupies more than 30 percent of the viewport height, on every route derived from the served sitemap', async () => {
  const derived = await derivedRoutesOrFail();
  const derivation = judgeDerivation(derived);
  assert.ok(derivation.ok, `CONTRACT: the route list this sweep is stated over is derived from the served sitemap at run time, with the users section dropped and counted. WORLD: ${derivation.message}. FAILURE: a typed list is a denominator this rod chose rather than the site's, and this defect is drawn by one pattern shared by six pages, so the list has to be the site's own.`);

  const readings = [];
  for (const path of derived.routes) {
    readings.push(await probeAt(`${BASE_URL}${path}`, PHONE, `the served route ${path}`, 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR));
  }
  const verdict = judgeProseHeight(readings, derived.reason);
  assert.ok(verdict.ok, `CONTRACT: at 390x844 no single paragraph of body prose under <main> costs the reader more than ${Math.round(MAX_PARAGRAPH_VIEWPORT_SHARE * 100)} percent of the screen, measured as the paragraph's RENDERED HEIGHT against the viewport height the page itself reports, and never as its font-size: the harm is the share of the screen one paragraph eats, so a 20px paragraph running to 600px in a narrow column does the same damage as a 28px one and a 40px paragraph two lines long does none. Headings are outside this census because the h1 on these sheets is the one tier that already clamps with the viewport; the population is paragraphs, selected by tag and by nothing else. WORLD: ${verdict.message}. FAILURE: the sheet lede is a fixed 28px at every width while the h1 directly above it clamps from 115.2px to 56px, so on an 844px telephone one sentence costs 403px, 47.8 percent of the viewport, on all six trade sheets drawn by patterns/service-page.php. A reader who came to see the work meets a wall of type instead, and no rod in this repo could see it: the census below pins a type FLOOR with no ceiling beside it, and the type-scale rods in design-look.test.mjs measure the RATIO between tiers, which is unchanged, because a ramp can be proportionally perfect and still ruin the telephone.`);
});

// ===========================================================================
// CONTROL RODS. Every judgement above is driven over synthetic fixtures in the
// SAME real browser, proving it catches each defect shape in isolation, passes
// a good fixture, and REFUSES rather than passes when its denominator
// collapses. A guard that has never been seen to fire is not a guard, and a
// guard that has never been seen to stay quiet is a guard nobody can trust
// either.
// ===========================================================================

const PAGE = (body, head = '') => `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;font:16px/1.6 system-ui}${head}</style></head><body>${body}</body></html>`;

// The skip link exactly as a WordPress block theme emits it: taken out of the
// flow and clipped away. Nothing about it is small on purpose except as a
// consequence of the clip.
const SKIP_LINK = '<a class="skip-link" href="#target" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(1px,1px,1px,1px);clip-path:inset(50%)">Skip to content</a>';
const BIG_BUTTONS = (n) => Array.from({ length: n }, (unused, i) => `<button style="display:block;width:120px;height:48px">Control ${i}</button>`).join('');

test('control rod: the viewport self-check fires when the page reports a viewport other than the one requested, stays quiet when it matches, and refuses a reading taken on a scrolled document', async () => {
  const browser = await browserOrFail();
  await browser.viewport(PHONE.width, PHONE.height);
  await browser.goto(fixture(PAGE('<main><p>a page whose only job is to report its own viewport</p></main>')));
  const seen = await browser.evaluate(REPORT_VIEWPORT);
  assert.deepEqual(
    { innerWidth: seen.innerWidth, innerHeight: seen.innerHeight },
    { innerWidth: PHONE.width, innerHeight: PHONE.height },
    `the fixture must actually report the viewport that was requested, otherwise the checks below prove nothing: asked ${vpLabel(PHONE)}, got ${seen.innerWidth}x${seen.innerHeight}`,
  );
  assert.doesNotThrow(() => assertViewportMatches(seen, PHONE, 'fixture'), 'the guard must stay quiet when the page reports exactly the viewport that was requested');
  assert.throws(
    () => assertViewportMatches(seen, DESK, 'fixture'),
    /viewport self-check FAILED/,
    `the guard must fire when the reading was taken at ${vpLabel(PHONE)} and the caller believed it asked for ${vpLabel(DESK)}`,
  );
  assert.throws(
    () => assertViewportMatches({ ...seen, scrollY: 400 }, PHONE, 'fixture'),
    /the document is scrolled to y=400/,
    'a reading taken on a scrolled document must be refused: every coordinate in this file is measured from the top of the page',
  );
  const roundTrip = await probeFixture(PAGE('<main><p>hello</p></main>'), PHONE, 'the viewport round-trip fixture', 'type', PROBE_TYPE);
  assert.equal(roundTrip.viewport.innerWidth, PHONE.width, 'the measured viewport must survive the trip out of the page into the judgements, or every threshold below is derived from an absent number');
  assert.equal(roundTrip.viewport.innerHeight, PHONE.height, 'the measured viewport height must survive the same trip');
});

test('control rod: every judgement in this file is published through the diagnostic seal, and a verdict whose message carries undefined or NaN is refused rather than reported', () => {
  const ownSource = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  const declared = [...ownSource.matchAll(/^function (judge\w+)Raw\(/gm)].map((m) => m[1]);
  assert.ok(declared.length > 0, `read ${ownSource.length} byte(s) of this file's own source and found 0 judgement(s); a hygiene rod that found nothing to check is a hygiene rod that checked nothing`);

  const poisoned = [
    { ok: true, message: 'examined undefined header(s) against a budget of 140px' },
    { ok: false, message: 'the shorter side is NaN px against a minimum of 44px' },
  ];
  for (const verdict of poisoned) {
    assert.throws(
      () => sealed('probe', () => verdict)(),
      /diagnostic hygiene FAILED in probe/,
      `a verdict whose message carries an unresolved quantity must be refused whichever way it points; it reported ok=${verdict.ok}`,
    );
  }
  assert.doesNotThrow(
    () => sealed('probe', () => ({ ok: false, message: 'examined 2 <header> element(s) against a budget of 140px of 844px' }))(),
    'the seal must stay quiet on a message whose every quantity is a real number, otherwise it would refuse every honest failure in this file',
  );
  assert.throws(
    () => sealed('probe', () => ({ ok: true }))(),
    /returned something that is not a verdict/,
    'a judgement that hands back no diagnostic at all must be refused rather than read as a pass',
  );

  const unsealed = declared.filter((name) => !ownSource.includes(`const ${name} = sealed('${name}', ${name}Raw);`));
  assert.deepEqual(unsealed, [], `read ${ownSource.length} byte(s) of this file's own source and found ${declared.length} judgement(s) (${declared.join(', ')}); ${declared.length - unsealed.length} of ${declared.length} are published through the seal; not sealed: ${unsealed.join(', ')}`);
  assert.deepEqual(
    SEALED_JUDGEMENTS.map(([name]) => name).sort(),
    declared.slice().sort(),
    `the published list carries ${SEALED_JUDGEMENTS.length} judgement(s) and this file declares ${declared.length}; they must be the same set, otherwise a judgement could be added to this file and never published through the seal`,
  );
});

test('control rod: the image settle races every decode against a timeout, records what never settled instead of hanging, and returns the document to the top', async () => {
  const ownSource = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  assert.match(
    ownSource,
    /Promise\.race\(\[\s*img\.decode\(\)/,
    `read ${ownSource.length} byte(s) of this file's own source: every img.decode() must be raced against a timeout. An unraced decode on a lazy image that never reaches a decodable state hangs the whole run with no output, which cost this project a 600 second run.`,
  );

  const browser = await browserOrFail();
  await browser.viewport(PHONE.width, PHONE.height);
  const bad = '<img alt="a source no decoder will ever accept" src="data:image/png;base64,Tk9UQVBOR0FUQUxM">';
  const tall = '<div style="height:4000px">a document tall enough that the settle really scrolls</div>';
  await browser.goto(fixture(PAGE(`${tall}${bad}${bad}`)));
  const started = Date.now();
  const settle = await browser.evaluate(SETTLE_IMAGES, DECODE_TIMEOUT_MS, SETTLE_BUDGET_MS);
  const elapsed = Date.now() - started;

  assert.equal(settle.total, 2, `the fixture must really carry two images for this rod to prove anything: the settle reports ${settle.total}`);
  assert.equal(settle.unsettled.length + settle.raced.length, 2, `both images must be recorded as not having settled rather than silently passed: unsettled ${settle.unsettled.length}, raced out ${settle.raced.length}`);
  assert.ok(elapsed < SETTLE_BUDGET_MS + 5000, `the settle must return inside its own budget: it took ${elapsed}ms against a budget of ${SETTLE_BUDGET_MS}ms, and a settle that outruns its budget is the hang this race exists to prevent`);
  assert.equal(settle.scrollY, 0, `the settle walks the whole document and must return it to the top, or every coordinate measured afterwards is taken from the wrong origin: it reports scrollY ${settle.scrollY}`);
});

test('control rod: the tap-target check catches an 18px telephone link, a 24px menu button and a 32px lockup, passes 44px targets, excludes a clipped visually-hidden skip link and an inline anchor in a sentence while counting both, still catches a 1x1 target that is NOT clipped, and refuses a census with nothing left in it', async () => {
  const good = await probeFixture(
    PAGE(`${SKIP_LINK}<header>${BIG_BUTTONS(12)}<p><a href="tel:+17072950069" style="display:block;width:160px;height:44px">(707) 295-0069</a></p></header>`),
    PHONE, 'the fixture where every judged target meets the minimum', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  const rGood = judgeTapTargets(good);
  assert.equal(rGood.ok, true, `a page whose every judged control is at least ${MIN_TAP_PX}px must PASS, or this check can never go green: ${rGood.message}`);
  assert.match(rGood.message, /1 were excluded as the visually-hidden idiom/, 'the clipped skip link must be excluded AND counted, never dropped in silence');

  const phones = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<p style="margin:0"><a href="tel:+17072950069" style="font:14px monospace;white-space:nowrap">(707) 295-0069</a></p><p style="margin:0"><a href="tel:+17076965582" style="font:14px monospace;white-space:nowrap">(707) 696-5582</a></p>`),
    PHONE, 'the fixture carrying the two masthead numbers at their measured size', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  const rPhones = judgeTapTargets(phones);
  assert.equal(rPhones.ok, false, `two telephone links set as bare inline runs in their own paragraphs must be CAUGHT: ${rPhones.message}`);
  assert.match(rPhones.message, /\[telephone\]/, 'the failure must name the telephone links as telephone links, because theme law 9 makes them the conversion path');

  const menu = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<button aria-label="Open menu" style="display:block;width:24px;height:24px;padding:0;border:0"></button>`),
    PHONE, 'the fixture carrying a 24 by 24 menu button', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  const rMenu = judgeTapTargets(menu);
  assert.equal(rMenu.ok, false, `a 24 by 24 menu button must be CAUGHT, which is the whole reason the minimum is ${MIN_TAP_PX} and not the 24 of WCAG 2.5.8: ${rMenu.message}`);
  assert.match(rMenu.message, /Open menu/, 'the failure must name the control it caught, so a reader knows which one to repair');

  const lockup = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<a href="/" aria-label="Groves Residential Framing" style="display:block;width:157px;height:32px;background:#ccc"></a>`),
    PHONE, 'the fixture carrying a 157 by 32 lockup link', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  assert.equal(judgeTapTargets(lockup).ok, false, `a 157 by 32 lockup link must be CAUGHT: ${judgeTapTargets(lockup).message}`);

  // The sharpest proof that the visually-hidden exclusion is by SHAPE and not
  // by size: a target one pixel square that is NOT clipped is still judged.
  const tinyVisible = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<button style="display:block;width:1px;height:1px;padding:0;border:0;overflow:hidden">x</button>`),
    PHONE, 'the fixture carrying a 1 by 1 button that is not clipped', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  const rTiny = judgeTapTargets(tinyVisible);
  assert.equal(rTiny.ok, false, `a 1 by 1 control that is NOT clipped must still be CAUGHT, otherwise this census would be excluding by the very value it guards: ${rTiny.message}`);
  assert.match(rTiny.message, /0 were excluded as the visually-hidden idiom/, 'and it must be recorded as not excluded, so the exclusion cannot be read as "anything small"');

  // The inline exception, in both directions on the same page: the two
  // colophon numbers set inside one sentence are excused, the same number set
  // alone in its own paragraph is not.
  const sentence = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<p>Call <a href="tel:+17072950069">(707) 295-0069</a> or <a href="tel:+17076965582">(707) 696-5582</a>.</p>`),
    PHONE, 'the fixture whose telephone numbers are set inside a sentence', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  const rSentence = judgeTapTargets(sentence);
  assert.equal(rSentence.ok, true, `two inline anchors inside a sentence are exempt under WCAG 2.5.8's own inline exception and must not fail this census: ${rSentence.message}`);
  assert.match(rSentence.message, /2 were excluded under WCAG 2\.5\.8's own inline exception/, 'the inline exclusion must be counted, or it is a silent exemption in a different coat');

  const alone = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<p><a href="tel:+17072950069">(707) 295-0069</a></p>`),
    PHONE, 'the fixture whose telephone number stands alone in its own paragraph', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  const rAlone = judgeTapTargets(alone);
  assert.equal(rAlone.ok, false, `the same anchor alone in its own paragraph carries no non-target text around it, so the inline exception does NOT reach it and it must be caught: ${rAlone.message}`);

  const empty = await probeFixture(PAGE('<main><p>a page offering the reader nothing to press</p></main>'), PHONE, 'the fixture with no interactive element at all', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR);
  const rEmpty = judgeTapTargets(empty);
  assert.equal(rEmpty.ok, false, `a page with no interactive element must be REFUSED, never passed: a census of nothing is not "every target is big enough": ${rEmpty.message}`);

  const allHidden = await probeFixture(PAGE(`${SKIP_LINK}`), PHONE, 'the fixture whose only control is the clipped skip link', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR);
  assert.equal(judgeTapTargets(allHidden).ok, false, `a page whose entire census was consumed by the exclusions must be REFUSED, or the exclusions could quietly empty the denominator: ${judgeTapTargets(allHidden).message}`);
});

test('control rod: the telephone-target check catches an 18px masthead number, passes a 44px one, excludes the footer numbers set inside a sentence while counting them, and refuses a page carrying no telephone link at all', async () => {
  const small = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<p style="margin:0"><a href="tel:+17072950069" style="font:14px monospace">(707) 295-0069</a></p>`),
    PHONE, 'the fixture carrying a bare 14px masthead number', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  const rSmall = judgeTelephoneTargets(small);
  assert.equal(rSmall.ok, false, `a telephone link under ${MIN_TAP_PX}px on its shorter side must be CAUGHT: ${rSmall.message}`);
  assert.match(rSmall.message, /conversion path/, 'the failure must say what it costs, because this is the one control theme law 9 leaves the reader');

  const big = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<p style="margin:0"><a href="tel:+17072950069" style="display:block;width:180px;height:48px">(707) 295-0069</a></p>`),
    PHONE, 'the fixture carrying a 48px tall masthead number', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  assert.equal(judgeTelephoneTargets(big).ok, true, `a telephone link at or above the minimum must PASS, or this contract could never go green: ${judgeTelephoneTargets(big).message}`);

  const sentenceOnly = await probeFixture(
    PAGE(`${BIG_BUTTONS(12)}<p>Call <a href="tel:+17072950069">(707) 295-0069</a> or <a href="tel:+17076965582">(707) 696-5582</a>.</p>`),
    PHONE, 'the fixture whose only numbers are set inside the colophon sentence', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR,
  );
  const rSentence = judgeTelephoneTargets(sentenceOnly);
  assert.equal(rSentence.ok, false, `a page whose every telephone target is excused by the inline exception has no standalone one left to judge, and that must be a REFUSAL rather than a pass: ${rSentence.message}`);
  assert.match(rSentence.message, /2 further telephone target\(s\) were excused/, 'the excused numbers must be counted in the denominator, not dropped');

  const none = await probeFixture(PAGE(`${BIG_BUTTONS(12)}`), PHONE, 'the fixture offering no way to telephone anybody', 'interactive', PROBE_INTERACTIVE, INTERACTIVE_SELECTOR);
  assert.equal(judgeTelephoneTargets(none).ok, false, `a page with no telephone link at all must be REFUSED: theme law 9 leaves no other door, so its absence is a failure and not an exemption: ${judgeTelephoneTargets(none).message}`);
});

test('control rod: the masthead-height check catches a 170px bar, passes a 132px one, catches a tall bar hiding inside a short wrapper, refuses a route with no header, and refuses a sample of nothing', async () => {
  const tall = await probeFixture(PAGE('<header style="height:170px">the bar as it measures today</header><main><p>body</p></main>'), PHONE, 'the fixture carrying a 170px bar', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX);
  const short = await probeFixture(PAGE('<header style="height:132px">the bar as the operator ruled it</header><main><p>body</p></main>'), PHONE, 'the fixture carrying a 132px bar', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX);

  const rTall = judgeHeaderHeight([tall, short]);
  assert.equal(rTall.ok, false, `a 170px masthead at 390x844 must be CAUGHT against a ${MAX_HEADER_PX_AT_PHONE}px budget: ${rTall.message}`);
  assert.match(rTall.message, /170px/, 'the failure must print the height it measured, not only that it was over');

  const rShort = judgeHeaderHeight([short, short]);
  assert.equal(rShort.ok, true, `a 132px masthead must PASS, or the budget could never be met and the rod would be a rod nobody can satisfy: ${rShort.message}`);

  const nested = await probeFixture(
    PAGE('<header style="height:60px;overflow:visible"><header style="height:220px;background:#eee">a tall bar hiding inside a short wrapper</header></header><main><p>body</p></main>'),
    PHONE, 'the fixture hiding a 220px bar inside a 60px wrapper', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX,
  );
  const rNested = judgeHeaderHeight([nested, short]);
  assert.equal(rNested.ok, false, `every header element is judged on its OWN height, so a tall bar cannot hide inside a wrapper that fits: ${rNested.message}`);
  assert.match(rNested.message, /nested inside header/, 'and the denominator must say how many were nested, so two elements are never read as two bands');

  const headless = await probeFixture(PAGE('<main><p>a route rendering no masthead at all</p></main>'), PHONE, 'the fixture with no header element', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX);
  assert.equal(judgeHeaderHeight([headless, short]).ok, false, `a route with no painted header must be REFUSED, never passed: measuring nothing is not "the masthead is within budget": ${judgeHeaderHeight([headless, short]).message}`);

  assert.equal(judgeHeaderHeight([]).ok, false, 'a masthead budget applied to zero routes must be refused');
  assert.equal(judgeHeaderHeight([short]).ok, false, `a sample of one route must be refused: this bar is rendered by every template on the site and one route is one template: ${judgeHeaderHeight([short]).message}`);
});

test('control rod: the counties check counts LINE BOXES over Range rects and not client rects - the block reports one client rect while its text wraps to three lines - passes a line that fits, catches a height that disagrees with the rect clusters, and refuses a masthead naming no county', async () => {
  const COUNTIES = 'Sonoma County, Marin County, and Napa County.';
  const wrapped = await probeFixture(
    PAGE(`<header><div><p id="c" style="margin:0;width:120px;font:12px/16px monospace">${COUNTIES}</p></div></header><main><p>body</p></main>`),
    PHONE, 'the fixture whose counties line wraps', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX,
  );
  assert.equal(wrapped.countyRuns.length, 1, `the fixture must yield exactly one counties run for this rod to prove anything: it yielded ${wrapped.countyRuns.length}`);
  const w = wrapped.countyRuns[0];

  // TRAP 2, PROVED RATHER THAN ASSERTED. The block's own client-rect count is
  // the instrument this contract refuses, and here is why: it says one while
  // the text is plainly on three lines.
  assert.equal(w.naiveClientRects, 1, `getClientRects() on a block element returns one rect however many times its text wraps; this fixture must demonstrate that, and it reported ${w.naiveClientRects}. If this ever stops being 1, the trap has changed and the comment at the top of this file is out of date.`);
  assert.ok(w.lineBoxes >= 2, `the Range-over-text-nodes method must see the wrap the client-rect count cannot: it clustered ${w.rangeRects} rect(s) into ${w.lineBoxes} line box(es)`);
  assert.ok(w.height > w.lineHeight * 1.5, `and the height cross-check must agree: ${w.height}px tall over a ${w.lineHeight}px line-height`);
  const rWrapped = judgeCountiesLine(wrapped);
  assert.equal(rWrapped.ok, false, `a counties line on two or more line boxes must be CAUGHT: ${rWrapped.message}`);
  assert.match(rWrapped.message, /which is the instrument this contract refuses to use/, 'and the diagnostic must print the naive count beside the real one, so a reader can see the two disagree');

  const fits = await probeFixture(
    PAGE(`<header><div><p style="margin:0;width:340px;font:12px/16px monospace">${COUNTIES}</p></div></header><main><p>body</p></main>`),
    PHONE, 'the fixture whose counties line fits on one line', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX,
  );
  const rFits = judgeCountiesLine(fits);
  assert.equal(rFits.ok, true, `a counties line that fits on one line box must PASS, or the contract could never go green: ${rFits.message}`);

  // The disagreement limb, driven by hand: one line box reported against a
  // height of three lines is not evidence of one line, it is an instrument
  // arguing with itself.
  const disagreeing = {
    ...fits,
    countyRuns: [{ ...fits.countyRuns[0], lineBoxes: 1, height: 48, lineHeight: 16, lineHeightResolved: true }],
  };
  const rDisagree = judgeCountiesLine(disagreeing);
  assert.equal(rDisagree.ok, false, `one line box reported against a height of three must be caught as a disagreement rather than trusted: ${rDisagree.message}`);
  assert.match(rDisagree.message, /the two instruments disagree/, 'and the failure must say which two instruments disagreed');

  const silent = await probeFixture(PAGE('<header><div><p style="margin:0">Licence #1052930</p></div></header><main><p>body</p></main>'), PHONE, 'the fixture whose masthead names no county', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX);
  const rSilent = judgeCountiesLine(silent);
  assert.equal(rSilent.ok, false, `a masthead naming no county must be REFUSED, never passed: the operator's ruling keeps that sentence in the bar, so its absence is a failure of this contract: ${rSilent.message}`);
});

test('control rod: the dead-band check catches a 48px gap, passes a flush band, does not count an out-of-flow overlay, refuses a page with no <main>, and refuses a <main> with no painted child', async () => {
  const gapped = await probeFixture(
    PAGE('<header style="height:112px">bar</header><main style="margin-top:48px"><section style="height:300px;background:#eee">the first band</section></main>'),
    PHONE, 'the fixture with 48px of page ground under the bar', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX,
  );
  const rGap = judgeDeadBand([gapped]);
  assert.equal(rGap.ok, false, `a 48px gap between the masthead and the first band must be CAUGHT against a ${MAX_DEAD_BAND_PX}px maximum: ${rGap.message}`);
  assert.match(rGap.message, /48px/, 'the failure must print the gap it measured');

  const flush = await probeFixture(
    PAGE('<header style="height:112px">bar</header><main style="margin-top:0"><section style="height:300px;background:#eee;padding-top:48px">the first band, which states its own padding</section></main>'),
    PHONE, 'the fixture whose first band meets the bar and states its own padding', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX,
  );
  const rFlush = judgeDeadBand([flush]);
  assert.equal(rFlush.ok, true, `a band that starts flush and states its OWN padding must PASS: the air is the band's, paints the band's ground and moves with it, which is exactly the distinction this contract draws: ${rFlush.message}`);

  const noMain = await probeFixture(PAGE('<header style="height:112px">bar</header><div><p>a document with no main element</p></div>'), PHONE, 'the fixture with no main element', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX);
  const rNoMain = judgeDeadBand([noMain]);
  assert.equal(rNoMain.ok, false, `a page with no <main> must be REFUSED: there is no first band to measure a gap to: ${rNoMain.message}`);
  assert.match(rNoMain.message, /found no <main> element/, 'and it must say which end of the measurement was missing');

  const noChild = await probeFixture(PAGE('<header style="height:112px">bar</header><main><section style="display:none">a band nobody paints</section></main>'), PHONE, 'the fixture whose main has no painted child', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX);
  const rNoChild = judgeDeadBand([noChild]);
  assert.equal(rNoChild.ok, false, `a <main> whose only child is unpainted must be REFUSED rather than read as a zero gap: ${rNoChild.message}`);
  assert.match(rNoChild.message, /none of them is painted/, 'and the refusal must count what it dropped');

  const noHeader = await probeFixture(PAGE('<main><section style="height:200px">a band with no bar above it</section></main>'), PHONE, 'the fixture with no header at all', 'chrome', PROBE_CHROME, LINE_TOP_TOLERANCE_PX);
  assert.equal(judgeDeadBand([noHeader]).ok, false, `a page with no painted header must be REFUSED: there is no bottom edge to measure from: ${judgeDeadBand([noHeader]).message}`);

  assert.equal(judgeDeadBand([]).ok, false, 'a dead-band check handed zero readings must fail rather than pass quietly');
});

test('control rod: the overflow check catches a 500px child at 390, passes a page that fits, and refuses a sweep of fewer routes than the derivation is supposed to yield', async () => {
  const wide = await probeFixture(PAGE('<main><div style="width:500px;background:#eee">a block wider than the viewport</div></main>'), PHONE, 'the fixture carrying a 500px child', 'overflow', PROBE_OVERFLOW);
  const fits = await probeFixture(PAGE('<main><div style="width:100%;background:#eee">a block that fits</div></main>'), PHONE, 'the fixture that fits the viewport', 'overflow', PROBE_OVERFLOW);

  const enough = (r) => Array.from({ length: MIN_DERIVED_ROUTES }, () => r);
  const rWide = judgeNoOverflow([wide, ...enough(fits)], 'a synthetic derivation used by this control rod');
  assert.equal(rWide.ok, false, `a document whose scrollWidth exceeds the viewport at 390 must be CAUGHT: ${rWide.message}`);
  assert.match(rWide.message, /past the viewport/, 'the failure must say by how much and name what reached past the edge');

  const rFits = judgeNoOverflow(enough(fits), 'a synthetic derivation used by this control rod');
  assert.equal(rFits.ok, true, `a sweep of pages that all fit must PASS, which is what this rod expects of today's site: ${rFits.message}`);

  assert.equal(judgeNoOverflow([], 'a derivation that returned nothing').ok, false, 'a sweep of zero routes must be refused');
  assert.equal(judgeNoOverflow([fits, fits], 'a derivation that returned two routes').ok, false, `a sweep narrower than the ${MIN_DERIVED_ROUTES} route floor must be refused rather than printing a confident verdict over a fraction of the site: ${judgeNoOverflow([fits, fits], 'a derivation that returned two routes').message}`);
});

test('control rod: the column count is measured over in-flow child left edges on a shared row - it catches four cells that stay four at 390, passes four that collapse to one, ignores an absolutely positioned overlay, reads a stack of full-bleed and inset children as ONE column, and refuses a page with no band on it', async () => {
  const CELLS = Array.from({ length: 4 }, (unused, i) => `<div style="flex:1 1 0;min-width:0">cell ${i}</div>`).join('');
  // THE REFLOW FIXTURE CANNOT REUSE `CELLS`, and the reason is why this control rod first failed.
  // Those cells carry `flex:1 1 0` as an INLINE style, and an inline declaration beats the
  // stylesheet rule below it. So the "reflowing" fixture behaved identically to the stubborn one --
  // four cells on one row at 390 -- and the PASSING direction could never be demonstrated at all.
  // A control rod that can only ever show the catching direction is half a control rod: it proves
  // the predicate can fire and says nothing about whether it can ever stay quiet.
  const REFLOW_CELLS = Array.from({ length: 4 }, (unused, i) => `<div>cell ${i}</div>`).join('');
  const stubbornCss = 'main>section{display:flex;width:100%}';
  const reflowCss = 'main>section{display:flex;flex-wrap:wrap;width:100%}main>section>div{flex:1 1 300px}';

  const stubbornDesk = await probeFixture(PAGE(`<main><section>${CELLS}</section></main>`, stubbornCss), DESK, 'the stubborn band on the desk viewport', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const stubbornPhone = await probeFixture(PAGE(`<main><section>${CELLS}</section></main>`, stubbornCss), PHONE, 'the stubborn band on the phone viewport', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const rStubborn = judgeBandReflow(stubbornDesk, stubbornPhone);
  assert.equal(rStubborn.ok, false, `four cells that stay side by side at 390 must be CAUGHT: ${rStubborn.message}`);
  assert.match(rStubborn.message, /still renders 4 column\(s\)/, 'the failure must state the measured column count at the narrow viewport, never that a class was or was not present');

  const goodDesk = await probeFixture(PAGE(`<main><section>${REFLOW_CELLS}</section></main>`, reflowCss), DESK, 'the reflowing band on the desk viewport', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const goodPhone = await probeFixture(PAGE(`<main><section>${REFLOW_CELLS}</section></main>`, reflowCss), PHONE, 'the reflowing band on the phone viewport', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const rGood = judgeBandReflow(goodDesk, goodPhone);
  assert.equal(rGood.ok, true, `four cells that collapse to one column at 390 must PASS, which is what the recon measured of the trust band today: ${rGood.message}`);
  assert.match(rGood.message, /4 column\(s\) wide -> 1 column\(s\) narrow/, 'and the pass must print the measured counts on both sides, so a reader can see the reflow rather than take it on trust');

  // The cover shape: an absolutely positioned ground painted under an inset
  // inner container. Counting out-of-flow children would read every cover on
  // this site as two columns at every viewport, forever.
  const coverHtml = '<main><section style="position:relative;width:100%;height:200px"><span aria-hidden="true" style="position:absolute;inset:0;background:#333"></span><div style="position:relative;padding:40px">the inner container</div></section></main>';
  const coverDesk = await probeFixture(PAGE(coverHtml), DESK, 'the cover fixture on the desk viewport', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const cover = coverDesk.containers.find((c) => c.description.startsWith('section')) || null;
  assert.notEqual(cover, null, `the cover fixture must yield a section container for this limb to prove anything; it yielded ${coverDesk.containers.map((c) => c.description).join(', ') || 'nothing'}`);
  assert.equal(cover.inFlowChildren, 1, `the absolutely positioned ground must be dropped, leaving 1 in-flow child; the probe counted ${cover.inFlowChildren} of ${cover.allChildren}`);

  // The <main> shape: a full-bleed child and an inset child, stacked. Their
  // left edges differ and always will, at both viewports, and nobody has ever
  // seen them as columns.
  const stackHtml = '<main style="width:100%"><div style="width:100%;height:100px;background:#eee">full bleed</div><div style="margin:0 40px;height:100px;background:#ddd">inset</div></main>';
  const stackDesk = await probeFixture(PAGE(stackHtml), DESK, 'the stacked full-bleed and inset fixture', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const stack = stackDesk.containers.find((c) => c.description.startsWith('main')) || null;
  assert.notEqual(stack, null, 'the stack fixture must yield a main container for this limb to prove anything');
  assert.equal(stack.columns, 1, `two children with different left edges that do NOT share a row must read as 1 column; the probe counted ${stack.columns} (row sample ${stack.rowSample.join(', ') || 'none'})`);

  const bare = await probeFixture(PAGE('<main><p>a page with nothing on it that could be a band</p></main>'), DESK, 'the fixture with no band', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const barePhone = await probeFixture(PAGE('<main><p>a page with nothing on it that could be a band</p></main>'), PHONE, 'the fixture with no band, narrow', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  const rBare = judgeBandReflow(bare, barePhone);
  assert.equal(rBare.ok, false, `a page where nothing renders multi-column on the wide viewport must be REFUSED: there is no reflow to observe and a check over nothing is not a pass: ${rBare.message}`);

  const noMain = await probeFixture(PAGE('<div><p>a document with no main</p></div>'), DESK, 'the fixture with no main, wide', 'bands', PROBE_BANDS, EDGE_TOLERANCE_PX);
  assert.equal(judgeBandReflow(noMain, barePhone).ok, false, 'a document with no <main> must be refused rather than read as a site with no bands');
});

test('control rod: the type census excludes SVG text runs and reports their true rendered size through the viewBox scale - the mark subline specifies 8 and reaches the reader at about 5.3 - catches a 9px HTML run, passes a 12px page, and refuses a page with no rendered text', async () => {
  // The mark, reduced to the two facts that produce the illusion: a viewBox of
  // 236 by 48 and a drawn height of 2rem, exactly as style.css sets it.
  const MARK = '<svg viewBox="0 0 236 48" style="height:32px;width:auto;display:block" role="img" aria-label="Groves Residential Framing"><text x="64" y="30" font-size="28">GROVES</text><text x="64" y="43" font-size="8">RESIDENTIAL FRAMING</text></svg>';
  const withMark = await probeFixture(PAGE(`<header>${MARK}</header><main><p style="font-size:12px">body copy at the Micro tier</p></main>`), PHONE, 'the fixture carrying the mark', 'type', PROBE_TYPE);

  assert.equal(withMark.svgRuns.length, 2, `the mark fixture must yield two SVG text runs for this rod to prove anything: it yielded ${withMark.svgRuns.length}`);
  const subline = withMark.svgRuns.find((s) => s.sample.startsWith('RESIDENTIAL')) || null;
  assert.notEqual(subline, null, 'the subline must be among the SVG runs the probe found');
  assert.equal(subline.specified, 8, `TRAP 1: getComputedStyle reports the SPECIFIED user-unit size for an svg text element, and it must be seen to do so here; it reported ${subline.specified}`);
  assert.ok(subline.scalable, 'the probe must resolve the drawing\'s viewBox scale, otherwise it cannot report what the reader sees');
  assert.ok(
    subline.rendered > 5 && subline.rendered < 5.7,
    `and the TRUE rendered size, 8 scaled by 32/48, must come out near 5.3px: the probe resolved a scale of ${subline.scale} and a rendered size of ${subline.rendered}px. This is the number the reader sees and it is why a naive census pinning 8 would be pinning a size nobody ever meets.`,
  );
  assert.equal(withMark.htmlRuns.some((r) => r.sample.startsWith('RESIDENTIAL')), false, 'the SVG run must be EXCLUDED from the HTML census, never judged against the floor');
  const rMark = judgeMinType(withMark);
  assert.equal(rMark.ok, true, `a page whose only sub-floor text is an excluded SVG run must PASS: ${rMark.message}`);
  assert.match(rMark.message, /2 SVG text run\(s\) were EXCLUDED from this census by shape/, 'and the exclusion must be counted, with the resolved sizes printed rather than dropped');

  const tiny = await probeFixture(PAGE('<main><p style="font-size:12px">body</p><p style="font-size:9px">a caption nobody can read on a telephone</p></main>'), PHONE, 'the fixture carrying a 9px HTML run', 'type', PROBE_TYPE);
  const rTiny = judgeMinType(tiny);
  assert.equal(rTiny.ok, false, `a 9px HTML run must be CAUGHT against a ${MIN_RENDERED_TYPE_PX}px floor: ${rTiny.message}`);
  assert.match(rTiny.message, /renders at 9px/, 'the failure must print the size it measured');

  const fine = await probeFixture(PAGE('<main><p style="font-size:12px">body at the Micro tier</p><p style="font-size:17px">body at the Medium tier</p></main>'), PHONE, 'the fixture whose smallest run is 12px', 'type', PROBE_TYPE);
  assert.equal(judgeMinType(fine).ok, true, `a page whose smallest run sits exactly on the floor must PASS: ${judgeMinType(fine).message}`);

  const wordless = await probeFixture(PAGE('<main><div style="width:100px;height:100px;background:#eee"></div></main>'), PHONE, 'the fixture rendering no text at all', 'type', PROBE_TYPE);
  assert.equal(judgeMinType(wordless).ok, false, `a page rendering no text must be REFUSED: a type-floor census over nothing measures nothing: ${judgeMinType(wordless).message}`);
});

// Ordinary body copy: short runs costing a reader a couple of lines each. Six
// of them is the census floor, so a fixture built on this can demonstrate a
// PASS rather than tripping a denominator guard and printing a refusal that a
// reader would mistake for one.
const PROSE_RUNS = (n) => Array.from({ length: n }, (unused, i) => `<p>Paragraph ${i}: a short run of body copy, the length this site actually sets under a heading, costing a reader two lines of screen.</p>`).join('');

test('control rod: the prose ceiling is measured as RENDERED HEIGHT over the viewport and never as font-size - it passes a 40px paragraph one line long and catches a 14px one that runs down the whole screen - catches a paragraph eating half the telephone, catches the boundary one pixel over and passes the boundary one pixel under, excludes a paragraph carrying a picture BY SHAPE while counting it, and refuses a sweep on which nothing was measured', async () => {
  // The ceiling in pixels at this viewport, derived from the share rather than
  // typed, so the two boundary fixtures below straddle whatever share the
  // constant states. floor(x) can never be above x and floor(x)+1 can never be
  // at or below it, so the pair is a real boundary for any share, not only for
  // the one this rod ships with.
  const CEILING_PX = Math.floor(MAX_PARAGRAPH_VIEWPORT_SHARE * PHONE.height);
  const REASON = 'a synthetic derivation used by this control rod';
  const enough = (r) => Array.from({ length: MIN_DERIVED_ROUTES }, () => r);

  const good = await probeFixture(PAGE(`<main>${PROSE_RUNS(6)}</main>`), PHONE, 'the fixture whose paragraphs are ordinary body copy', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR);
  assert.equal(good.judged.length, 6, `the good fixture must really yield six judged paragraphs for the limbs below to prove anything: it yielded ${good.judged.length} of ${good.paragraphsInMain} <p> element(s) under main`);
  const rGood = judgeProseHeight(enough(good), REASON);
  assert.equal(rGood.ok, true, `a sweep whose every paragraph is ordinary body copy must PASS, or this ceiling could never be met and the rod would be one nobody can satisfy: ${rGood.message}`);

  // THE DEFECT ITSELF, at the size it measures on /grading/ today.
  const half = await probeFixture(
    PAGE(`<main>${PROSE_RUNS(6)}<p style="margin:0;height:${Math.round(PHONE.height / 2)}px">the sheet lede as it measures today, one sentence filling half of a telephone</p></main>`),
    PHONE, 'the fixture whose lede eats half the screen', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR,
  );
  const rHalf = judgeProseHeight([half, ...enough(good)], REASON);
  assert.equal(rHalf.ok, false, `one paragraph standing ${Math.round(PHONE.height / 2)}px tall in an ${PHONE.height}px viewport must be CAUGHT: ${rHalf.message}`);
  assert.match(rHalf.message, /The worst offender is /, 'the failure must single out the worst offender rather than only say that something was over');
  assert.match(
    rHalf.message,
    new RegExp(`stands ${Math.round(PHONE.height / 2)}px tall in a ${PHONE.height}px viewport, 50\\.0 percent of the screen`),
    'and it must print all three numbers the reader needs: the measured height, the measured viewport height, and the share',
  );

  // THE PAIR THAT PROVES THE ROD IS NOT KEYED OFF font-size. A rod pinning "no
  // paragraph over N px of type" gets both of these backwards.
  const bigTypeShort = await probeFixture(
    PAGE(`<main>${PROSE_RUNS(6)}<p style="margin:0;font-size:40px;line-height:1.1">Short.</p></main>`),
    PHONE, 'the fixture carrying a 40px paragraph one line long', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR,
  );
  const rBigType = judgeProseHeight([bigTypeShort, ...enough(good)], REASON);
  assert.equal(rBigType.ok, true, `a paragraph set at 40px that still costs the reader one line of screen must PASS: this rod measures the share of the screen a paragraph eats and not the size of its type, and a font-size rod would have failed here for no harm done at all: ${rBigType.message}`);

  const smallTypeTall = await probeFixture(
    PAGE(`<main>${PROSE_RUNS(6)}<p style="margin:0;font-size:14px;width:80px">${'a narrow column of very small type that runs and runs and runs down the whole telephone screen '.repeat(6)}</p></main>`),
    PHONE, 'the fixture whose 14px paragraph runs down the whole screen', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR,
  );
  const rSmallTall = judgeProseHeight([smallTypeTall, ...enough(good)], REASON);
  assert.equal(rSmallTall.ok, false, `and a paragraph set at 14px that still runs past the ceiling must be CAUGHT: the harm is the share of the screen, so a rod pinning a maximum type size would have printed green over this one: ${rSmallTall.message}`);

  // THE BOUNDARY, IN BOTH DIRECTIONS, ONE PIXEL APART.
  const justOver = await probeFixture(
    PAGE(`<main>${PROSE_RUNS(6)}<p style="margin:0;height:${CEILING_PX + 1}px">the boundary case, one pixel over the ceiling</p></main>`),
    PHONE, 'the fixture one pixel over the ceiling', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR,
  );
  const rOver = judgeProseHeight([justOver, ...enough(good)], REASON);
  assert.equal(rOver.ok, false, `a paragraph ${CEILING_PX + 1}px tall, one pixel past the ${CEILING_PX}px this ceiling allows in an ${PHONE.height}px viewport, must be CAUGHT: a ceiling that fires only on gross offenders is a ceiling nobody can locate: ${rOver.message}`);

  const justUnder = await probeFixture(
    PAGE(`<main>${PROSE_RUNS(6)}<p style="margin:0;height:${CEILING_PX}px">the boundary case, one pixel under the ceiling</p></main>`),
    PHONE, 'the fixture one pixel under the ceiling', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR,
  );
  const rUnder = judgeProseHeight([justUnder, ...enough(good)], REASON);
  assert.equal(rUnder.ok, true, `the same paragraph one pixel shorter, at ${CEILING_PX}px, must PASS: without this direction the pair proves the rod fires and says nothing about whether it can ever stay quiet: ${rUnder.message}`);

  // THE EXCLUSION IS BY SHAPE, AND HERE IS THE SHARPEST PROOF: a paragraph
  // taller than the whole viewport is excluded because it HOLDS A PICTURE, not
  // because of how tall it is.
  const plate = await probeFixture(
    PAGE(`<main>${PROSE_RUNS(6)}<p style="margin:0">A plate<svg width="120" height="${PHONE.height}" role="img" aria-label="a drawing standing inside a paragraph"></svg></p></main>`),
    PHONE, 'the fixture whose tallest paragraph carries a picture', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR,
  );
  assert.equal(plate.illustrated.length, 1, `the fixture must really carry one paragraph holding a picture for this limb to prove anything: the probe counted ${plate.illustrated.length}`);
  assert.equal(plate.judged.length, 6, `and that paragraph must be OUT of the judged census rather than in it: the probe judged ${plate.judged.length} of ${plate.paragraphsInMain} <p> element(s)`);
  const rPlate = judgeProseHeight([plate, ...enough(good)], REASON);
  assert.equal(rPlate.ok, true, `a paragraph whose height is a picture's height is excluded BY SHAPE and must not fail a PROSE ceiling, even standing ${PHONE.height}px tall: ${rPlate.message}`);
  assert.match(rPlate.message, /1 were EXCLUDED by SHAPE as paragraphs carrying a picture/, 'and the exclusion must be counted in the denominator with the offending paragraph printed, never dropped in silence');

  // THE REFUSALS.
  const silent = await probeFixture(PAGE('<main><h2>A route carrying no paragraph at all</h2></main>'), PHONE, 'the fixture whose main carries no paragraph', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR);
  const rSilent = judgeProseHeight(enough(silent), REASON);
  assert.equal(rSilent.ok, false, `a sweep on which no route carries a paragraph at all must be REFUSED, never passed: a census of nothing is not "no paragraph is too tall": ${rSilent.message}`);
  assert.match(rSilent.message, /not one paragraph of prose survived into the census/, 'and the refusal must say out loud that nothing was measured');

  const oneRoute = judgeProseHeight([good, ...enough(silent)], REASON);
  assert.equal(oneRoute.ok, false, `prose found on ONE route out of ${MIN_DERIVED_ROUTES + 1} must be REFUSED: the lede this contract is about is drawn by one pattern shared by six pages, so one route is one template: ${oneRoute.message}`);
  assert.match(oneRoute.message, /carry none/, 'and the routes that carried no prose must be counted and named rather than quietly left out of the denominator');

  const noMain = await probeFixture(PAGE('<div><p>a document with no main element at all</p></div>'), PHONE, 'the fixture with no main element', 'prose', PROBE_PROSE, PROSE_PICTURE_SELECTOR);
  const rNoMain = judgeProseHeight(enough(noMain), REASON);
  assert.equal(rNoMain.ok, false, `a sweep of documents with no <main> must be REFUSED rather than read as a site whose prose is all comfortably short: ${rNoMain.message}`);
  assert.match(rNoMain.message, /renders no <main> element at all/, 'and the refusal must say which end of the measurement was missing');

  assert.equal(judgeProseHeight([], REASON).ok, false, 'a prose ceiling applied to zero routes must be refused');
  assert.equal(judgeProseHeight([good, good], REASON).ok, false, `a sweep of two routes is narrower than the ${MIN_DERIVED_ROUTES} route floor and must be refused: this defect sits on six routes out of twenty-five, so a sweep that narrow could step over every one of them: ${judgeProseHeight([good, good], REASON).message}`);
});

test('control rod: the sitemap derivation drops the users section and says how many it dropped, refuses an index with no sub-sitemaps, refuses sub-sitemaps carrying no urls, and refuses a derivation that yields fewer routes than the site is known to serve', () => {
  const indexXml = `<?xml version="1.0"?><sitemapindex><sitemap><loc>${BASE_URL}/wp-sitemap-posts-page-1.xml</loc></sitemap><sitemap><loc>${BASE_URL}/wp-sitemap-posts-project-1.xml</loc></sitemap><sitemap><loc>${BASE_URL}/wp-sitemap-users-1.xml</loc></sitemap></sitemapindex>`;
  const announced = parseSitemapIndex(indexXml).map(pathOfUrl);
  assert.deepEqual(
    announced,
    ['/wp-sitemap-posts-page-1.xml', '/wp-sitemap-posts-project-1.xml', '/wp-sitemap-users-1.xml'],
    `the index parser must read every <sitemap><loc> and nothing else; it read ${announced.join(', ')}`,
  );
  const dropped = announced.filter((p) => USERS_SECTION.test(p));
  const kept = announced.filter((p) => !USERS_SECTION.test(p));
  assert.deepEqual(dropped, ['/wp-sitemap-users-1.xml'], 'the users section must be the only thing dropped');

  const pageXml = `<?xml version="1.0"?><urlset>${Array.from({ length: 12 }, (unused, i) => `<url><loc>${BASE_URL}/page-${i}/</loc></url>`).join('')}</urlset>`;
  const projectXml = `<?xml version="1.0"?><urlset><url><loc>${BASE_URL}/projects/one/</loc></url><url><loc>${BASE_URL}/projects/one/</loc></url></urlset>`;
  const sections = [
    { sub: kept[0], status: 200, paths: parseSitemapUrls(pageXml).map(pathOfUrl) },
    { sub: kept[1], status: 200, paths: parseSitemapUrls(projectXml).map(pathOfUrl) },
  ];
  const good = deriveRoutes({ announced, dropped, sections });
  assert.equal(good.ok, true, `a sitemap carrying 13 distinct urls across two sections must derive cleanly: ${good.reason}`);
  assert.equal(good.routes.length, 13, `and duplicates must be collapsed: it derived ${good.routes.length} route(s) from 14 <loc> entries`);
  assert.match(good.reason, /1 were dropped as the users section/, 'the drop must be counted in the derivation\'s own reason, never left silent');
  assert.equal(judgeDerivation(good).ok, true, `and the sealed judgement over it must agree: ${judgeDerivation(good).message}`);

  const emptyIndex = deriveRoutes({ announced: [], dropped: [], sections: [] });
  assert.equal(emptyIndex.ok, false, `an index announcing no sub-sitemaps must be REFUSED: ${emptyIndex.reason}`);
  assert.equal(judgeDerivation(emptyIndex).ok, false, 'and the sealed judgement must carry the refusal through');

  const emptySections = deriveRoutes({ announced, dropped, sections: [{ sub: kept[0], status: 200, paths: [] }] });
  assert.equal(emptySections.ok, false, `sub-sitemaps carrying no urls must be REFUSED rather than read as a site with no pages: ${emptySections.reason}`);

  const thin = deriveRoutes({ announced, dropped, sections: [{ sub: kept[0], status: 200, paths: ['/a/', '/b/', '/c/'] }] });
  assert.equal(thin.ok, false, `a derivation yielding fewer than the ${MIN_DERIVED_ROUTES} route floor must be REFUSED: the recon derived 25 from this same sitemap: ${thin.reason}`);
  assert.match(thin.reason, /fewer than the floor of 10/, 'and the refusal must name the floor it fell under');
});

test('control rod: this file contains no skip construct anywhere in its own source, and says out loud that an unmeasured viewport is a failed measurement', () => {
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
  assert.deepEqual(found.map((c) => c.label), [], `CONTRACT: this rod never skips. WORLD: checked ${SKIP_CONSTRUCTS.length} skip construct(s) against ${ownSource.length} bytes of this file's own source and found ${found.length}: ${found.map((c) => c.label).join(', ')}. FAILURE: a skipped assertion records no measurement and prints beside a pass, so a stack nobody could reach reads exactly like a stack that answered every route correctly at both viewports.`);
  assert.ok(ownSource.includes('This rod does not skip'), `CONTRACT: the unreachable-stack failure says out loud what it means. WORLD: read ${ownSource.length} bytes of this file's own source. FAILURE: without that sentence in the message the reader actually sees, an unmeasured viewport reads as an excused one.`);
});
