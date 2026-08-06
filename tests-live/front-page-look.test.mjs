// LIVE rod (RED) for the COVER SHEET rung: the front page, measured in a REAL
// browser, at a stated viewport, against a RUNNING stack.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker, no browser and no network. This file is
// deliberately outside that glob and runs under "npm run test:live". Base url
// comes from GROVES_BASE_URL, defaulting to http://localhost:8080. Browser
// binary comes from CHROME_BIN, defaulting to /usr/bin/google-chrome.
// node:test, node:assert, node:child_process, node:fs, node:os, node:path,
// node:url and Node 22's global WebSocket only. No dependencies, no
// Playwright, no Puppeteer: the CDP driver is inlined below because every
// test file in this repo imports only from node: builtins, and the three
// other live files in tests-live/ each inline the same one. This is that
// same driver and that same repaired visibility predicate, not a second
// instrument with its own opinions.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, or Chrome will not
// launch, every assertion here FAILS LOUDLY. A skip records no measurement
// and prints next to a pass. An assertion at the bottom reads this file's own
// source and proves no skip construct was smuggled in.
//
// WHAT THIS ROD IS FOR. The site already satisfies roughly two hundred
// assertions about bytes, routes, contrast and DOM shape, and the client
// still opened the homepage and called it horrible. Nothing here reads a
// template for its own sake, a stylesheet or a theme declaration except the
// one single-source contract at the bottom, which is about where a list is
// written rather than about how it looks. Everything else is a rendered
// outcome at 1440x900.
//
// THE FOUR THINGS IT SAYS, in the order they appear:
//
//   1. The fold opens with a masthead SET OVER a photograph. A heading merely
//      near a picture is not a heading on it, so the contract is an overlap of
//      two boxes and the overlap is measured, not eyeballed.
//   2. The page is a stack of full-bleed bands, and adjacent bands stand on
//      different ground. Alternation is meaningless below three bands, so the
//      count is part of the contract and the count is read from the DOM.
//   3. Nothing under <main> carries the flat-card signature this theme is
//      moving off: a visible border AND a rounded corner on one element.
//   4. The six trade routes are typed in ONE file. The front page draws them
//      through groves/service-index and types none of them itself.
//
// TWO MEASUREMENT TRAPS THIS BURN ALREADY PAID FOR, avoided here on purpose:
//
//   innerText APPLIES text-transform and INCLUDES inline SVG <text>. A rendered
//   comparison against it is case-blind at best and picks up the logo's own
//   glyphs at worst. Nothing in this file compares rendered text: headings are
//   selected by tag name, links by href, bands by width, cards by border. Where
//   text is carried at all it is textContent and it is carried only so a reader
//   of a failure knows which element is meant.
//
//   A visible() predicate built on getBoundingClientRect() alone counts
//   visibility:hidden and opacity:0 elements as visible, because a rect is a
//   statement about LAYOUT and says nothing about PAINT. WordPress closes a
//   submenu exactly that way. The predicate below is the repaired one from
//   design-look.test.mjs, character for character in its reasoning: the
//   element's OWN computed visibility (visibility inherits, so reading the
//   element is the whole test) AND no zero opacity anywhere up the ancestor
//   chain (opacity does not inherit but composites down, and no descendant can
//   undo it). display:none is still caught by the rect, which is not there.
//
// WHAT IT STILL CANNOT SETTLE. It measures geometry and ground, not taste. A
// page can hold every contract here and still be badly composed inside them.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome';

const HOME = `${BASE_URL}/`;
const HOME_LABEL = `the served front page at ${BASE_URL}`;

// Every contract in this file is stated at this one viewport.
const NARROW = { width: 1440, height: 900 };
const vpLabel = (v) => `${v.width}x${v.height}`;

// --- the contract numbers, in one place ------------------------------------
//
// Each names what the page measures TODAY where today's number is the point,
// so that number fails rather than a shape the defective page already
// satisfies. A ratio describes a scale and says nothing about where it sits;
// this file has the same problem with alternation, which two identical bands
// satisfy as happily as twenty.

// The masthead. The h1 already resolves to xxx-large, which is
// clamp(3.5rem, 8vw, 8.25rem) and computes to 115.2px at 1440. So the SIZE
// half of this contract is not where today's page fails, and saying so out
// loud matters: the driving half is the OVERLAP. Today the h1 sits in .intro,
// underneath the hero band, touching no photograph at all.
const MIN_COVER_HEADING_PX = 90;

// A cover is a picture big enough to set type over. Twenty percent of the
// viewport at 1440x900 is 259200 square pixels, which is roughly a 720x360
// band. Anything smaller is an illustration beside a heading, not a cover.
const MIN_COVER_AREA_SHARE = 0.2;

// "INTERSECTS" was the brief's word and a one pixel touch satisfies it, which
// is a heading whose descender grazes a photograph. The contract here is
// stronger and says so: at least half the heading's own box lies inside the
// cover's box. Both the overlap area and this share are reported, and a
// control rod drives a heading that touches by 40px of its 360 and proves it
// is CAUGHT, so the strengthening is a thing that fires rather than a thing
// that was asserted in a comment.
const MIN_HEADING_OVER_SHARE = 0.5;

// Full-bleed bands. Today <main> carries exactly one (.hero-band, alignfull);
// every other section sits on the reading measure. Two bands make one
// adjacency, which one lucky colour satisfies; three make two, which is the
// smallest number that can show a rhythm. The floor is part of the contract
// because a check over one band cannot fail, and a check that cannot fail is
// not a check.
const MIN_FULL_BLEED_BANDS = 3;

// A band is full bleed when its box spans the viewport. Two pixels absorbs
// sub-pixel drift and nothing else. Selection is by WIDTH; the guard is on
// GROUND. The rod never picks its subjects by the value it is about to judge
// them on.
const FULL_BLEED_TOLERANCE_PX = 2;

// The six routes, in the client's own spelling, and the one file allowed to
// type them.
const TRADE_ROUTES = ['/framing/', '/rough-carpentry/', '/remodelling/', '/foundations/', '/grading/', '/siding/'];
const SERVICE_INDEX_SLUG = 'groves/service-index';
const FRONT_TEMPLATE_PATH = 'themes/groves/templates/front-page.html';
const FRONT_TEMPLATE_FILE = fileURLToPath(new URL(`../${FRONT_TEMPLATE_PATH}`, import.meta.url));

// ===========================================================================
// The instrument: headless Chrome over the Chrome DevTools Protocol. Same
// driver as tests-live/design-look.test.mjs, inlined for the same reason.
// ===========================================================================

async function launchChrome() {
  const profile = await mkdtemp(join(tmpdir(), 'groves-cover-'));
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

// --- the viewport self-check -----------------------------------------------
//
// A window-manager level resize has silently no-opped on this box and handed
// back confident numbers from a viewport nobody asked for. Every reading here
// carries the page's own innerWidth and innerHeight, and this guard throws
// rather than return a reading taken somewhere else. It also refuses a reading
// taken on a scrolled document, because the fold contract is stated at the top
// of the page and a scrolled rect top is measured from the wrong origin.

function assertViewportMatches(seen, want, where) {
  const got = `${seen.innerWidth}x${seen.innerHeight}`;
  const asked = `${want.width}x${want.height}`;
  if (seen.innerWidth !== want.width || seen.innerHeight !== want.height) {
    throw new Error(`viewport self-check FAILED at ${where}: asked the browser for ${asked} and the page reports ${got}. A measurement tool that cannot fail loudly hands back a false world, so no reading is returned from this navigation.`);
  }
  if (seen.scrollY !== 0) {
    throw new Error(`viewport self-check FAILED at ${where}: the viewport is ${got} as asked, but the document is scrolled to y=${seen.scrollY}, so every fold coordinate in this reading would be measured from the wrong origin.`);
  }
  return `${where} measured at ${got} as requested, document at the top`;
}

// --- lazy images are in view and decoded before anything is measured -------
//
// A cover contract measured before its cover has loaded measures a zero-height
// slot, which looks exactly like a broken layout and is not one. load fires
// before raster, so decode() is the wait, not load.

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

// ===========================================================================
// The single reading. One function, serialized into the page, returning every
// quantity the three rendered contracts judge. It computes nothing and decides
// nothing: every threshold lives in a pure function on the node side, so each
// control rod drives the same judgement over a fixture page in the same real
// browser.
// ===========================================================================

const COVER_SHEET_SNAPSHOT = (minAreaShare, bleedTolerance) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  const round3 = (n) => Math.round(n * 1000) / 1000;

  // THE REPAIRED VISIBILITY PREDICATE, carried over from design-look.test.mjs
  // rather than rewritten weaker. A rect is LAYOUT; paint is a different
  // question, and the difference is a closed dropdown handing back full sized
  // boxes for every link inside it.
  //   visibility INHERITS, so the element's own computed value is the whole
  //   test, and a child setting it back to visible really is on screen.
  //   opacity does NOT inherit but composites down, so it is walked UP the
  //   ancestor chain and any zero anywhere on it hides the element.
  // An element below the fold is STILL visible here: it is painted and the
  // reader reaches it by scrolling. Position is judged separately and on
  // purpose.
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

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const boxOf = (el) => {
    const r = el.getBoundingClientRect();
    return { top: round1(r.top), left: round1(r.left), right: round1(r.right), bottom: round1(r.bottom), width: round1(r.width), height: round1(r.height) };
  };
  const inFold = (b) => b.top < vh && b.bottom > 0;
  // A readable name for an element in a failure message. An SVG element's
  // className is an SVGAnimatedString rather than a string, so it is read
  // through baseVal; anything else falls back to the empty string, never to a
  // hole the diagnostic seal would refuse.
  const named = (el) => {
    const raw = el.className;
    const asString = typeof raw === 'string' ? raw : (raw !== null && typeof raw === 'object' && typeof raw.baseVal === 'string' ? raw.baseVal : '');
    const cls = norm(asString).slice(0, 48);
    return `${String(el.tagName || '').toLowerCase()}${cls === '' ? '' : `.${cls.split(' ').join('.')}`}`;
  };

  const isTransparent = (c) => { const s = String(c).replace(/\s+/g, ''); return s === 'transparent' || s === 'rgba(0,0,0,0)'; };
  const bgOf = (el) => String(getComputedStyle(el).backgroundColor || '');
  const bgImageOf = (el) => String(getComputedStyle(el).backgroundImage || 'none');

  const mainRoot = document.querySelector('main');

  // ---- 1. the masthead over a cover ---------------------------------------
  //
  // Headings are selected by TAG NAME and by nothing else. Never by rendered
  // text: innerText applies text-transform and swallows inline SVG <text>, so
  // an uppercased masthead beside a logo would not match itself.
  const headingCandidates = [...document.querySelectorAll('h1, h2, h3')].filter((h) => norm(h.textContent) !== '');
  const headingsHidden = headingCandidates.filter((h) => !visible(h));
  const headingEls = headingCandidates.filter((h) => visible(h));
  const headings = headingEls.map((h, index) => ({
    index,
    level: String(h.tagName || '').toLowerCase(),
    name: named(h),
    // textContent, never innerText, and carried only so a reader of a failure
    // knows which heading is meant. Nothing here compares it.
    text: norm(h.textContent).slice(0, 40),
    fontSize: round1(parseFloat(getComputedStyle(h).fontSize)),
    box: boxOf(h),
    inFold: inFold(boxOf(h)),
  }));

  // A COVER is a picture large enough to set type over: an <img>, or any
  // element painting a background-image with a url() in it. A gradient is not
  // a photograph and does not count, which is why the url( test is there and
  // not a bare "is there a background-image".
  //
  // <html> and <body> are excluded on purpose. A url() on the document itself
  // would make every heading on the page "over an image" for free, which is a
  // way of satisfying this contract without designing anything.
  const coverCandidates = [];
  for (const el of [...document.querySelectorAll('body *')]) {
    const isImg = String(el.tagName || '').toLowerCase() === 'img';
    const bgi = bgImageOf(el);
    const paintsPhoto = bgi.includes('url(');
    if (!isImg && !paintsPhoto) continue;
    const box = boxOf(el);
    const areaShare = round3((box.width * box.height) / (vw * vh));
    coverCandidates.push({
      el,
      kind: isImg ? 'img' : 'background-image',
      name: named(el),
      source: isImg ? String(el.getAttribute('src') || '(no src)').slice(-56) : bgi.slice(0, 56),
      box,
      areaShare,
      visible: visible(el),
      inFold: inFold(box),
      why: whyHidden(el),
    });
  }
  const covers = coverCandidates.map((c, index) => ({
    index,
    kind: c.kind,
    name: c.name,
    source: c.source,
    box: c.box,
    areaShare: c.areaShare,
    visible: c.visible,
    inFold: c.inFold,
    why: c.why,
    qualifies: c.visible && c.inFold && c.areaShare >= minAreaShare,
    // Which heading, if any, this cover is INSIDE. A background-image on the
    // heading itself, or on something inside it, is text painting its own
    // decoration and is not a masthead laid over a photograph.
    withinHeading: headingEls.findIndex((h) => h === c.el || h.contains(c.el)),
  }));

  // ---- 2. the bands and the ground each one stands on ---------------------
  //
  // A SECTION is a direct element child of <main>. In a block theme every
  // top-level block is exactly one of these, so this is the page's own idea of
  // a section rather than one imposed by a class name the rod chose.
  const sectionEls = mainRoot === null ? [] : [...mainRoot.children].filter((el) => el.nodeType === 1);
  const resolveGround = (el) => {
    for (let n = el; n !== null && n.nodeType === 1; n = n.parentElement) {
      const c = bgOf(n);
      if (!isTransparent(c)) return { color: c, from: n === el ? 'its own background' : `inherited from the ${named(n)} it sits in` };
    }
    return { color: 'rgba(0, 0, 0, 0)', from: 'nothing on the page paints a background at all' };
  };
  const sections = sectionEls.map((el, index) => {
    const box = boxOf(el);
    const ground = resolveGround(el);
    const ownImage = bgImageOf(el);
    return {
      index,
      name: named(el),
      box,
      visible: visible(el),
      why: whyHidden(el),
      fullBleed: box.width >= vw - bleedTolerance,
      groundColor: ground.color,
      groundFrom: ground.from,
      // Two photo bands are two different grounds even when neither paints a
      // background COLOUR, so the ground identity carries the band's own
      // background-image beside its colour. Absent is the string "none", never
      // an empty one, so no diagnostic below can print a hole.
      groundImage: ownImage,
      groundImageShort: ownImage === 'none' ? 'no background image' : `${ownImage.slice(0, 40)}...`,
    };
  });

  // ---- 3. the flat-card signature -----------------------------------------
  //
  // Every element under <main>, examined; the ones the page lays out but never
  // paints are excluded and COUNTED, so a shrinking denominator can never be
  // silent. Selection is "everything", and the guard is the border pair, so
  // this check cannot select by the value it guards.
  const cardCandidates = mainRoot === null ? [] : [...mainRoot.querySelectorAll('*')];
  const cardExamined = cardCandidates.filter((el) => visible(el));
  const cardExcluded = cardCandidates.length - cardExamined.length;
  const cardExcludedWhy = cardCandidates.filter((el) => !visible(el)).slice(0, 6).map((el) => `${named(el)} (${whyHidden(el)})`);
  const maxOf = (values) => values.reduce((a, b) => (b > a ? b : a), 0);
  const cards = [];
  for (const el of cardExamined) {
    const cs = getComputedStyle(el);
    const widths = ['borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth']
      .map((k) => { const n = parseFloat(cs[k]); return Number.isFinite(n) ? n : 0; });
    const radii = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']
      .map((k) => { const n = parseFloat(cs[k]); return Number.isFinite(n) ? n : 0; });
    const maxWidth = round1(maxOf(widths));
    const maxRadius = round1(maxOf(radii));
    if (maxWidth > 0 && maxRadius > 0) {
      cards.push({
        name: named(el),
        maxBorderWidth: maxWidth,
        maxBorderRadius: maxRadius,
        borderWidths: widths.map(round1).join('/'),
        borderRadii: radii.map(round1).join('/'),
      });
    }
  }

  // ---- 4. the six routes as the page actually renders them ----------------
  //
  // Matched on HREF, never on link text, for the innerText reason above.
  const mainAnchors = mainRoot === null ? [] : [...mainRoot.querySelectorAll('a[href]')].filter(visible);
  const renderedHrefs = mainAnchors.map((a) => String(a.getAttribute('href') || ''));

  return {
    viewport: { innerWidth: vw, innerHeight: vh, scrollY: window.scrollY, documentHeight: document.documentElement.scrollHeight },
    mainPresent: mainRoot !== null,
    headings,
    headingsHidden: headingsHidden.length,
    headingCandidates: headingCandidates.length,
    covers,
    sections,
    sectionCount: sectionEls.length,
    cards,
    cardExamined: cardExamined.length,
    cardCandidates: cardCandidates.length,
    cardExcluded,
    cardExcludedWhy,
    renderedHrefs,
    mainAnchorCount: mainAnchors.length,
  };
};

const REPORT_VIEWPORT = () => ({
  innerWidth: window.innerWidth,
  innerHeight: window.innerHeight,
  scrollY: window.scrollY,
  documentHeight: document.documentElement.scrollHeight,
});

// One door to every reading. The label, not the url, is what every message
// prints: a fixture's url is an entire encoded document and would bury the
// reading in noise.
//
// THE MEASURED VIEWPORT MUST SURVIVE THE TRIP OUT OF THE PAGE. innerWidth and
// innerHeight exist in the browser; every threshold is applied here where they
// do not. Spread the REQUESTED {width, height} over the MEASURED ones on the
// way out and every limit becomes NaN, and a comparison against NaN is false in
// BOTH directions: nothing is ever too big and nothing is ever above the fold.
// So the returned viewport carries both, under names that cannot be confused.
async function snapshotAt(url, viewport, label) {
  const browser = await browserOrFail();
  await browser.viewport(viewport.width, viewport.height);
  await browser.goto(url);
  const settle = await browser.evaluate(SETTLE_IMAGES);
  const snapshot = await browser.evaluate(COVER_SHEET_SNAPSHOT, MIN_COVER_AREA_SHARE, FULL_BLEED_TOLERANCE_PX);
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
// Pure judgements. Every one reports its own denominator, every one fails
// loudly when it examined nothing, and not one of them selects the elements it
// examines by the value it is guarding.
// ===========================================================================

// No threshold is derived from a non-number. A rod that cannot fail and a rod
// that cannot pass are the same defect, and a NaN limit is both at once, so a
// reading with no usable viewport yields no verdict at all: it throws.
function viewportOf(snapshot) {
  const label = snapshot && snapshot.label ? snapshot.label : '(an unlabelled reading)';
  const vp = snapshot ? snapshot.viewport : null;
  const needed = ['innerWidth', 'innerHeight', 'documentHeight'];
  const unusable = needed.filter((k) => !vp || typeof vp[k] !== 'number' || !Number.isFinite(vp[k]) || vp[k] <= 0);
  if (unusable.length > 0) {
    const seen = needed.map((k) => `${k}=${vp && vp[k] !== undefined ? String(vp[k]) : 'absent'}`).join(', ');
    throw new Error(`instrument FAILED on ${label}: the reading carries no usable viewport, ${unusable.length} of ${needed.length} quantit(ies) are not a positive finite number (${seen}). Every threshold in this file is derived from the measured viewport, so this reading can only produce comparisons against a non-number, which are false whether the page is defective or fixed. No verdict is returned from it.`);
  }
  return vp;
}

// Every judgement is published through this seal. A diagnostic carrying the
// text "undefined" or "NaN" is a receipt proving the quantity beside it was not
// a number, so the verdict next to it means nothing whichever way it points and
// is refused rather than printed.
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

// A reading assembled by hand inside a control rod carries no exclusion count.
// A missing count is reported as zero rather than as the text "undefined",
// which the seal would refuse and rightly.
function excludedNote(n, what) {
  const count = Number.isFinite(n) && n > 0 ? n : 0;
  return `${count} further ${what} laid out but NOT painted where a reader can see them (visibility:hidden, or opacity 0 on them or on an ancestor) were excluded from this census`;
}

const overlapOf = (a, b) => {
  const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
  const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
  return w > 0 && h > 0 ? w * h : 0;
};

// --- 1. a masthead SET OVER a cover ----------------------------------------
//
// CONTRACT: the first screen of the front page opens with a heading of at
// least MIN_COVER_HEADING_PX whose box lies over a photograph, at least
// MIN_HEADING_OVER_SHARE of the heading's own box inside the picture's.
// WORLD: today the h1 resolves to xxx-large and computes to 115.2px, and it
// sits in .intro underneath the hero band, touching no photograph at all.
// FAILURE: the page reads as a picture, then a title, which is a document with
// an illustration rather than a cover.

function judgeCoverHeadingRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${snapshot.label}`;
  const headings = snapshot.headings || [];
  const covers = snapshot.covers || [];
  const foldHeadings = headings.filter((h) => h.inFold);
  const qualifyingCovers = covers.filter((c) => c.qualifies);
  const coverCensus = `examined ${covers.length} picture(s) on the page (an <img>, or an element painting a background-image with a url() in it; <html> and <body> are excluded so a document-wide backdrop cannot make every heading free), of which ${qualifyingCovers.length} are painted, sit in the first ${vp.innerHeight}px and cover at least ${Math.round(MIN_COVER_AREA_SHARE * 100)} percent of the ${vp.innerWidth}x${vp.innerHeight} viewport`;
  const headingCensus = `examined ${headings.length} painted heading(s) of ${snapshot.headingCandidates || headings.length} carrying text on the page, ${foldHeadings.length} of them in the first ${vp.innerHeight}px; ${excludedNote(snapshot.headingsHidden, 'heading(s)')}`;

  if (headings.length === 0) {
    return { ok: false, message: `${where}: ${headingCensus} - a cover check over a page with no painted heading at all measures nothing and must not read as a pass` };
  }
  if (covers.length === 0) {
    return { ok: false, message: `${where}: ${headingCensus}; ${coverCensus} - a trade site whose first screen carries no picture at all cannot put a masthead over one, and a check over zero pictures is not a pass` };
  }
  if (qualifyingCovers.length === 0) {
    const detail = covers.map((c) => `${c.name} (${c.kind}, ${c.box.width}x${c.box.height} at top ${c.box.top}px, ${(c.areaShare * 100).toFixed(1)} percent of the viewport, ${c.visible ? 'painted' : c.why}, ${c.inFold ? 'in the fold' : 'below the fold'}, ...${c.source})`).join('; ');
    return { ok: false, message: `${where}: ${headingCensus}; ${coverCensus}: ${detail} - no picture on the first screen is big enough to be a cover, so there is nothing for a masthead to sit on` };
  }
  if (foldHeadings.length === 0) {
    const detail = headings.map((h) => `${h.level} "${h.text}" at ${h.fontSize}px, top ${h.box.top}px`).join('; ');
    return { ok: false, message: `${where}: ${headingCensus}; ${coverCensus}; not one heading is in the first ${vp.innerHeight}px: ${detail}` };
  }

  const problems = [];
  let winner = null;
  for (const h of foldHeadings) {
    const bigEnough = h.fontSize >= MIN_COVER_HEADING_PX;
    let best = null;
    for (const c of qualifyingCovers) {
      if (c.withinHeading === h.index) continue;
      const area = overlapOf(h.box, c.box);
      const share = h.box.width * h.box.height > 0 ? area / (h.box.width * h.box.height) : 0;
      if (best === null || share > best.share) best = { cover: c, area: Math.round(area), share };
    }
    if (best === null) {
      problems.push(`${h.level} "${h.text}" at ${h.fontSize}px was compared against 0 of the ${qualifyingCovers.length} cover(s), because every one of them is the heading itself or sits inside it, which is text painting its own decoration rather than type laid over a photograph`);
      continue;
    }
    const overShare = Math.round(best.share * 100);
    if (bigEnough && best.share >= MIN_HEADING_OVER_SHARE) {
      winner = { h, best, overShare };
      break;
    }
    const sizeNote = bigEnough ? `sets ${h.fontSize}px, which clears the ${MIN_COVER_HEADING_PX}px floor` : `sets ${h.fontSize}px against a ${MIN_COVER_HEADING_PX}px floor`;
    problems.push(`${h.level} "${h.text}" ${sizeNote}, and its best overlap with a cover is ${best.area} square pixels against ${best.cover.name} (${best.cover.kind}), which is ${overShare} percent of the heading's own ${h.box.width}x${h.box.height} box against the ${Math.round(MIN_HEADING_OVER_SHARE * 100)} percent owed`);
  }

  const denominator = `${where}: ${headingCensus}; ${coverCensus}`;
  if (winner !== null) {
    return { ok: true, message: `${denominator}; ${winner.h.level} "${winner.h.text}" sets ${winner.h.fontSize}px and lies over ${winner.best.cover.name} (${winner.best.cover.kind}, ...${winner.best.cover.source}) with ${winner.best.area} square pixels of overlap, ${winner.overShare} percent of the heading's own ${winner.h.box.width}x${winner.h.box.height} box` };
  }
  return { ok: false, message: `${denominator}; 0 of ${foldHeadings.length} heading(s) in the fold both set ${MIN_COVER_HEADING_PX}px or more AND lie over a cover with at least ${Math.round(MIN_HEADING_OVER_SHARE * 100)} percent of their own box inside it: ${problems.join('; ')}` };
}

const judgeCoverHeading = sealed('judgeCoverHeading', judgeCoverHeadingRaw);

// --- 2. adjacent full-bleed bands stand on different ground ----------------
//
// CONTRACT: <main> composes at least MIN_FULL_BLEED_BANDS full-bleed bands and
// no two adjacent ones resolve to the same ground.
// WORLD: today <main> carries exactly one full-bleed section, .hero-band, and
// every other section sits on the reading measure over one ground.
// FAILURE: one long scroll of the same colour, which is what a document looks
// like and what a designed page does not.
//
// The floor is part of the contract because alternation over one band cannot
// fail. A check that cannot fail is not a check.

function judgeBandAlternationRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${snapshot.label}`;
  if (snapshot.mainPresent !== true) {
    return { ok: false, message: `${where}: the page renders no <main> element at all, so there are 0 sections to compare and this must not read as a pass` };
  }
  const sections = snapshot.sections || [];
  const bands = sections.filter((s) => s.fullBleed && s.visible);
  const hiddenBands = sections.filter((s) => s.fullBleed && !s.visible);
  const constrained = sections.filter((s) => !s.fullBleed);
  const census = `examined ${sections.length} direct child section(s) of <main>; ${bands.length} of ${sections.length} are painted and span the full ${vp.innerWidth}px viewport within ${FULL_BLEED_TOLERANCE_PX}px, ${constrained.length} sit on a narrower measure and are not bands (widths ${constrained.map((s) => `${s.name} ${s.box.width}px`).join(', ') || 'none'}); ${excludedNote(hiddenBands.length, 'full-width section(s)')}`;

  if (bands.length < MIN_FULL_BLEED_BANDS) {
    return { ok: false, message: `${where}: ${census} - alternation needs at least ${MIN_FULL_BLEED_BANDS} bands to mean anything, because ${bands.length} band(s) yield ${Math.max(0, bands.length - 1)} adjacent pair(s) and a page that stacks nothing cannot alternate anything; bands found: ${bands.map((b) => `${b.name} ${b.box.width}px on ${b.groundColor}`).join(', ') || 'none'}` };
  }

  const keyOf = (b) => `${b.groundColor}|${b.groundImage}`;
  const clashes = [];
  for (let i = 1; i < bands.length; i += 1) {
    const prev = bands[i - 1];
    const cur = bands[i];
    if (keyOf(prev) === keyOf(cur)) {
      clashes.push(`band #${i - 1} ${prev.name} and band #${i} ${cur.name} both stand on ${prev.groundColor} with ${prev.groundImageShort} (${prev.groundFrom}, and ${cur.groundFrom})`);
    }
  }
  const pairs = bands.length - 1;
  const ladder = bands.map((b, i) => `#${i} ${b.name} on ${b.groundColor} with ${b.groundImageShort}`).join(' -> ');
  if (clashes.length > 0) {
    return { ok: false, message: `${where}: ${census}; compared ${pairs} adjacent pair(s) and ${clashes.length} of ${pairs} stand on the same ground: ${clashes.join('; ')}. The ladder read: ${ladder}` };
  }
  return { ok: true, message: `${where}: ${census}; compared ${pairs} adjacent pair(s) and all ${pairs} change ground. The ladder read: ${ladder}` };
}

const judgeBandAlternation = sealed('judgeBandAlternation', judgeBandAlternationRaw);

// --- 3. nothing under <main> carries the flat-card signature ---------------
//
// CONTRACT: zero painted elements under <main> carry a visible border AND a
// rounded corner at once.
// WORLD: .service-index a is drawn with a 1px hair border and a 4px radius, and
// it renders six times on the front page.
// FAILURE: the bootstrap card, which is the look this pass exists to leave.

function judgeNoFlatCardsRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${snapshot.label}`;
  if (snapshot.mainPresent !== true) {
    return { ok: false, message: `${where}: the page renders no <main> element at all, so 0 elements were examined and this must not read as a pass` };
  }
  const examined = Number.isFinite(snapshot.cardExamined) ? snapshot.cardExamined : 0;
  const candidates = Number.isFinite(snapshot.cardCandidates) ? snapshot.cardCandidates : 0;
  const cards = snapshot.cards || [];
  const why = (snapshot.cardExcludedWhy || []).join(', ');
  const census = `examined ${examined} element(s) of the ${candidates} under <main>; ${excludedNote(snapshot.cardExcluded, 'element(s)')}${why === '' ? '' : ` (${why})`}`;
  if (examined === 0) {
    return { ok: false, message: `${where}: ${census} - a check over zero elements caught nothing because it looked at nothing, and an empty <main> on a builder's front page is its own defect` };
  }
  if (cards.length > 0) {
    const detail = cards.slice(0, 8).map((c) => `${c.name} (border widths ${c.borderWidths}, radii ${c.borderRadii})`).join('; ');
    return { ok: false, message: `${where}: ${census}; ${examined - cards.length} of ${examined} are clean and ${cards.length} of ${examined} carry the flat-card signature of a visible border AND a rounded corner on one element: ${detail}${cards.length > 8 ? ` and ${cards.length - 8} more` : ''}` };
  }
  return { ok: true, message: `${where}: ${census}; all ${examined} of ${examined} are clean of the flat-card signature, a visible border AND a rounded corner on one element` };
}

const judgeNoFlatCards = sealed('judgeNoFlatCards', judgeNoFlatCardsRaw);

// --- 4. the six routes are typed in ONE file -------------------------------
//
// CONTRACT: templates/front-page.html draws the trade list through the
// groves/service-index pattern and types none of the six routes itself, AND
// the six routes still render as links under <main> on the served page.
// WORLD: measured on this tree, the template types none of the six and carries
// the pattern reference, and the served front page renders all six.
// FAILURE: two copies of the list, which is where a seventh trade gets added by
// somebody who never opens the six pages.
//
// BOTH halves are needed. "No literals in the template" alone is satisfied
// perfectly by a template that dropped the service index entirely, so the
// rendered half is what stops this contract going vacuous on a page that
// stopped saying what the business sells.

function judgeSingleSourceRaw(source, path, renderedHrefs, anchorCount) {
  const bytes = typeof source === 'string' ? source.length : -1;
  if (typeof source !== 'string' || source.length === 0) {
    return { ok: false, message: `read 0 byte(s) of ${path}: the single-source contract is stated about that file and a file this rod could not read yields no verdict at all, which is not a pass` };
  }
  const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const typed = [];
  for (const route of TRADE_ROUTES) {
    // Matched as an href ATTRIBUTE rather than as a bare substring. The
    // template's own prose mentions routes in comments, and a rod that reds on
    // a comment is a rod nobody believes twice.
    const re = new RegExp(`href\\s*=\\s*["']${escapeRe(route)}["']`, 'i');
    if (re.test(source)) typed.push(route);
  }
  const drawsPattern = source.includes(SERVICE_INDEX_SLUG);
  const hrefs = Array.isArray(renderedHrefs) ? renderedHrefs : [];
  const anchors = Number.isFinite(anchorCount) ? anchorCount : hrefs.length;
  const missing = TRADE_ROUTES.filter((route) => !hrefs.some((h) => h === route || h === route.replace(/\/$/, '')));
  const census = `read ${bytes} byte(s) of ${path} and checked all ${TRADE_ROUTES.length} trade route(s) against it as literal href attributes; ${TRADE_ROUTES.length - typed.length} of ${TRADE_ROUTES.length} are absent from it and the ${SERVICE_INDEX_SLUG} pattern is referenced ${drawsPattern ? 'in it' : 'nowhere in it'}; the served page renders ${anchors} painted link(s) under <main>, ${TRADE_ROUTES.length - missing.length} of ${TRADE_ROUTES.length} trade route(s) among them`;

  const failures = [];
  if (typed.length > 0) {
    failures.push(`${typed.length} of ${TRADE_ROUTES.length} route(s) are typed into the template itself (${typed.join(', ')}), so the list of what this business sells lives in two files and a change is a change to both`);
  }
  if (!drawsPattern) {
    failures.push(`the template references the ${SERVICE_INDEX_SLUG} pattern nowhere, so "no route is typed here" is satisfied by a front page that stopped naming the trades at all`);
  }
  if (missing.length > 0) {
    failures.push(`${missing.length} of ${TRADE_ROUTES.length} route(s) do not render as a painted link under <main> on the served page (${missing.join(', ')}), so six routed pages have nothing on the front page pointing at them`);
  }
  if (failures.length > 0) {
    return { ok: false, message: `${census}; ${failures.join('; ')}` };
  }
  return { ok: true, message: `${census}; the template types none of the six and draws them through the one pattern that says what this business sells` };
}

const judgeSingleSource = sealed('judgeSingleSource', judgeSingleSourceRaw);

const SEALED_JUDGEMENTS = [
  ['judgeCoverHeading', judgeCoverHeading],
  ['judgeBandAlternation', judgeBandAlternation],
  ['judgeNoFlatCards', judgeNoFlatCards],
  ['judgeSingleSource', judgeSingleSource],
];

function readTemplateOrNull() {
  try {
    return fs.readFileSync(FRONT_TEMPLATE_FILE, 'utf8');
  } catch {
    return null;
  }
}

// ===========================================================================
// The contracts, measured on the rendered front page.
// ===========================================================================

test(`front page look: the fold opens with a heading of at least ${MIN_COVER_HEADING_PX}px whose box lies OVER a cover picture at 1440x900, measured as an overlap of the two boxes and not as proximity`, async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeCoverHeading(snap);
  assert.ok(verdict.ok, verdict.message);
});

test(`front page look: <main> composes at least ${MIN_FULL_BLEED_BANDS} full-bleed bands at 1440x900 and no two adjacent bands stand on the same ground`, async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeBandAlternation(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('front page look: zero painted elements under <main> carry the flat-card signature of a visible border AND a rounded corner at 1440x900', async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeNoFlatCards(snap);
  assert.ok(verdict.ok, verdict.message);
});

test(`front page look: ${FRONT_TEMPLATE_PATH} types none of the six trade routes itself, draws them through ${SERVICE_INDEX_SLUG}, and the served page still renders all six under <main>`, async () => {
  const snap = await snapshotAt(HOME, NARROW, HOME_LABEL);
  const source = readTemplateOrNull();
  const verdict = judgeSingleSource(source, FRONT_TEMPLATE_PATH, snap.renderedHrefs, snap.mainAnchorCount);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// Control rods. Every judgement above is driven over a fixture page in the
// SAME real browser, proving it catches the defect shape AND passes the fixed
// shape. A guard that has never been seen to fire is not a guard, and this
// burn has already found three rods that measured the wrong thing.
// ===========================================================================

const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

// --- fixtures for the cover heading ----------------------------------------
//
// Four pages that differ in ONE declaration each, so what the rod catches and
// what it passes cannot be attributed to anything the rod did not name.
const COVER_IMG = `<img src="${GIF}" alt="a cover frame" style="display:block;width:800px;height:500px">`;
const coverPage = (headingStyle) => `<body style="margin:0;background:#ffffff"><main style="margin:0"><div style="position:relative;width:800px">${COVER_IMG}<h1 style="${headingStyle}">GROVES RESIDENTIAL FRAMING</h1></div></main>`;
const HEADING_BASE_STYLE = 'font-size:120px;line-height:1;margin:0;width:800px';
const OVER_DECLARATION = ';position:absolute;left:0;top:120px';
const TOUCHING_DECLARATION = ';position:absolute;left:0;top:460px';
const HEADING_BESIDE = coverPage(HEADING_BASE_STYLE);
const HEADING_OVER = coverPage(`${HEADING_BASE_STYLE}${OVER_DECLARATION}`);
const HEADING_TOUCHING = coverPage(`${HEADING_BASE_STYLE}${TOUCHING_DECLARATION}`);
const HEADING_SMALL_OVER = coverPage(`font-size:40px;line-height:1;margin:0;width:800px${OVER_DECLARATION}`);
const NO_COVER_AT_ALL = `<body style="margin:0;background:#ffffff"><main style="margin:0"><div style="position:relative;width:800px"><h1 style="${HEADING_BASE_STYLE}">GROVES RESIDENTIAL FRAMING</h1></div></main>`;

test('control rod: the cover-heading check catches a 120px heading sitting BESIDE the cover, catches the same heading when it only grazes it, catches a 40px heading squarely on it, passes the one that is both big and over, and refuses a page carrying no cover at all', async () => {
  const over = await snapshotAt(fixture(HEADING_OVER), NARROW, 'heading-over-the-cover fixture');
  const rOver = judgeCoverHeading(over);
  assert.equal(rOver.ok, true, `a 120px h1 laid over an 800x500 photograph is the shape this contract is asking for and must pass: ${rOver.message}`);
  assert.match(rOver.message, /examined 1 picture\(s\) on the page/, 'the passing message must report how many pictures it examined');
  assert.match(rOver.message, /sets 120px and lies over/, 'the passing message must name the size it measured and say it lies over the cover');

  const beside = await snapshotAt(fixture(HEADING_BESIDE), NARROW, 'heading-beside-the-cover fixture');
  const rBeside = judgeCoverHeading(beside);
  assert.equal(rBeside.ok, false, `todays real shape - a picture, and then a title underneath it - must be caught, because a heading near a photograph is not a heading on one: ${rBeside.message}`);
  assert.match(rBeside.message, /best overlap with a cover is 0 square pixels/, 'the failure must report the overlap it measured, which is the whole quantity this contract turns on');
  assert.match(rBeside.message, /0 percent of the heading's own/, 'the failure must report the overlap as a share of the heading box, with its own denominator');

  // The pair above is the whole argument, so it is worth saying out loud.
  assert.equal(HEADING_OVER.replace(OVER_DECLARATION, ''), HEADING_BESIDE, 'sanity: strike the positioning declaration out of the over page and the two pages must be byte-identical, or the caught page and the passed page differ in something this rod did not name');

  const touching = await snapshotAt(fixture(HEADING_TOUCHING), NARROW, 'heading-grazing-the-cover fixture');
  const rTouching = judgeCoverHeading(touching);
  assert.equal(rTouching.ok, false, `a heading whose top 40px graze the bottom of the photograph INTERSECTS it and is still not set over it; this is the clause that makes the contract an overlap share rather than a touch: ${rTouching.message}`);
  assert.match(rTouching.message, /against the 50 percent owed/, 'the grazing failure must name the share the contract owes, so the strengthening over a bare intersection is visible in the failure a reader acts on');

  const small = await snapshotAt(fixture(HEADING_SMALL_OVER), NARROW, 'small-heading-over-the-cover fixture');
  const rSmall = judgeCoverHeading(small);
  assert.equal(rSmall.ok, false, `a 40px heading laid over the photograph satisfies the overlap and fails the masthead; both halves of this predicate have to fire on their own or the rod measures only one of them: ${rSmall.message}`);
  assert.match(rSmall.message, /sets 40px against a 90px floor/, 'the size failure must name both the size it measured and the floor it was measured against');

  const none = await snapshotAt(fixture(NO_COVER_AT_ALL), NARROW, 'no-cover fixture');
  const rNone = judgeCoverHeading(none);
  assert.equal(rNone.ok, false, 'a first screen with no picture at all cannot put a masthead over one, and a check over zero pictures must fail rather than pass quietly');
  assert.match(rNone.message, /examined 0 picture\(s\) on the page/, 'the empty failure must report its own denominator');
});

// --- fixtures for the bands ------------------------------------------------
//
// The constrained page is the important one. Its middle section is 600px wide
// on a different colour: counted as a band the ladder reads dark, light, dark,
// light and PASSES; excluded, as it must be, the ladder reads dark, dark, light
// and FAILS. One fixture, two opposite verdicts, so "a narrow section is not a
// band" is a thing that fires rather than a thing the comment claims.
const band = (bg) => `<section style="width:100vw;height:200px;background:${bg}"></section>`;
const narrowBand = (bg) => `<section style="width:600px;height:200px;background:${bg}"></section>`;
const bareBand = () => '<section style="width:100vw;height:200px"></section>';
const bandPage = (inner) => `<body style="margin:0;background:#ffffff"><main style="margin:0">${inner}</main>`;
const BANDS_ALTERNATING = bandPage(band('#111111') + band('#eeeeee') + band('#111111'));
const BANDS_REPEATED = bandPage(band('#111111') + band('#111111') + band('#eeeeee'));
const BANDS_TOO_FEW = bandPage(band('#111111') + band('#eeeeee'));
const BANDS_WITH_A_NARROW_ONE = bandPage(band('#111111') + narrowBand('#eeeeee') + band('#111111') + band('#eeeeee'));
const BANDS_ALL_BARE = bandPage(bareBand() + bareBand() + bareBand());

test('control rod: the band-alternation check passes three bands that change ground, catches two adjacent bands on one ground, catches three bands that all fall through to the page ground, refuses a page carrying fewer than three bands, and never counts a narrow section as a band', async () => {
  const alt = await snapshotAt(fixture(BANDS_ALTERNATING), NARROW, 'alternating-bands fixture');
  const rAlt = judgeBandAlternation(alt);
  assert.equal(rAlt.ok, true, `three full-bleed bands that change ground at every step are the shape this contract asks for and must pass: ${rAlt.message}`);
  assert.match(rAlt.message, /examined 3 direct child section\(s\) of <main>/, 'the passing message must report the denominator it read from the DOM');
  assert.match(rAlt.message, /compared 2 adjacent pair\(s\) and all 2 change ground/, 'the passing message must report how many adjacencies it actually compared');

  const repeated = await snapshotAt(fixture(BANDS_REPEATED), NARROW, 'repeated-ground fixture');
  const rRepeated = judgeBandAlternation(repeated);
  assert.equal(rRepeated.ok, false, `two adjacent bands on the same ground read as one long band and must be caught: ${rRepeated.message}`);
  assert.match(rRepeated.message, /1 of 2 stand on the same ground/, 'the failure must report how many pairs clashed out of how many it compared');
  assert.match(rRepeated.message, /rgb\(17, 17, 17\)/, 'the failure must name the ground colour it resolved, so a reader can tell a real clash from a rod that compared nothing');

  const bare = await snapshotAt(fixture(BANDS_ALL_BARE), NARROW, 'no-ground-at-all fixture');
  const rBare = judgeBandAlternation(bare);
  assert.equal(rBare.ok, false, `todays real shape - full width sections that paint no ground of their own and all fall through to the page background - must be caught, because three sections on one colour is one section: ${rBare.message}`);
  assert.match(rBare.message, /2 of 2 stand on the same ground/, 'the fall-through failure must report both clashing pairs against the pairs it compared');
  assert.match(rBare.message, /inherited from the/, 'the fall-through failure must say where the ground came from, so a band that paints nothing is distinguishable from one that paints the same colour deliberately');

  const few = await snapshotAt(fixture(BANDS_TOO_FEW), NARROW, 'two-band fixture');
  const rFew = judgeBandAlternation(few);
  assert.equal(rFew.ok, false, 'two bands make one adjacency, which one lucky colour satisfies; a page below the floor must yield no verdict rather than a free pass');
  assert.match(rFew.message, /alternation needs at least 3 bands/, 'the below-the-floor failure must say why it could not conclude anything');
  assert.match(rFew.message, /2 of 2 are painted and span the full 1440px viewport/, 'the below-the-floor failure must still report the denominator it read');

  const narrow = await snapshotAt(fixture(BANDS_WITH_A_NARROW_ONE), NARROW, 'narrow-section-among-bands fixture');
  const rNarrow = judgeBandAlternation(narrow);
  assert.equal(rNarrow.ok, false, `the middle section is 600px wide and is not a band, so the two dark bands it sits between are adjacent to each other; counted as a band it would make this page alternate perfectly, which is exactly the false green this control exists to forbid: ${rNarrow.message}`);
  assert.match(rNarrow.message, /3 of 4 are painted and span the full 1440px viewport within 2px, 1 sit on a narrower measure/, 'the failure must report how many sections it excluded as narrower than the viewport, and how wide they were');
  assert.match(rNarrow.message, /600px/, 'the exclusion must name the width it measured, so a reader can tell a real constrained section from a rod that excluded whatever it liked');

  const noMain = judgeBandAlternation({ label: 'a reading of a page with no main', viewport: { innerWidth: 1440, innerHeight: 900, documentHeight: 2000 }, mainPresent: false, sections: [] });
  assert.equal(noMain.ok, false, 'a page with no <main> at all must fail rather than pass on an empty comparison');
  assert.match(noMain.message, /0 sections to compare/, 'the no-main failure must report its own denominator');
});

// --- fixtures for the flat card --------------------------------------------
const cardPage = (style) => `<body style="margin:0;background:#ffffff"><main style="margin:0"><ul><li><a href="/framing/" style="${style}">Framing</a></li></ul><p>a paragraph so main is not one element wide</p></main>`;
const CARD_BORDER_AND_RADIUS = cardPage('display:block;padding:24px;border:1px solid #999999;border-radius:4px');
const CARD_BORDER_NO_RADIUS = cardPage('display:block;padding:24px;border:1px solid #999999;border-radius:0');
const CARD_RADIUS_NO_BORDER = cardPage('display:block;padding:24px;border:0;border-radius:4px');
const CARD_HIDDEN = cardPage('display:block;padding:24px;border:1px solid #999999;border-radius:4px;visibility:hidden');
const CARD_EMPTY_MAIN = '<body style="margin:0;background:#ffffff"><main style="margin:0"></main>';

test('control rod: the flat-card check catches an element carrying both a border and a radius, passes the same element once either one is gone, does not count an element the page lays out but never paints, and refuses an empty <main>', async () => {
  const flat = await snapshotAt(fixture(CARD_BORDER_AND_RADIUS), NARROW, 'flat-card fixture');
  const rFlat = judgeNoFlatCards(flat);
  assert.equal(rFlat.ok, false, `todays real shape - .service-index a is drawn with a 1px hair border and a 4px radius and renders six times on the front page - must be caught: ${rFlat.message}`);
  assert.match(rFlat.message, /examined 4 element\(s\) of the 4 under <main>/, 'the failure must report the denominator of elements it examined');
  assert.match(rFlat.message, /3 of 4 are clean and 1 of 4 carry the flat-card signature/, 'the failure must report both sides of its own denominator, not only the offenders');
  assert.match(rFlat.message, /border widths 1\/1\/1\/1, radii 4\/4\/4\/4/, 'the failure must print the two quantities it judged, so a reader can act on it without opening a browser');

  const noRadius = await snapshotAt(fixture(CARD_BORDER_NO_RADIUS), NARROW, 'bordered-square-card fixture');
  const rNoRadius = judgeNoFlatCards(noRadius);
  assert.equal(rNoRadius.ok, true, `a hard-edged rule around a block is not the flat card this pass is leaving; the signature is both properties at once and the rod must pass a border on its own: ${rNoRadius.message}`);
  assert.match(rNoRadius.message, /all 4 of 4 are clean/, 'the passing message must report its own denominator too');

  const noBorder = await snapshotAt(fixture(CARD_RADIUS_NO_BORDER), NARROW, 'rounded-borderless-card fixture');
  const rNoBorder = judgeNoFlatCards(noBorder);
  assert.equal(rNoBorder.ok, true, `a radius on its own draws no card outline and must pass, or this rod forbids rounding everywhere rather than forbidding the card: ${rNoBorder.message}`);

  // The three pages above differ in one declaration, so the caught page and the
  // two passed pages differ in nothing this rod did not name.
  assert.equal(CARD_BORDER_AND_RADIUS.replace('border-radius:4px', 'border-radius:0'), CARD_BORDER_NO_RADIUS, 'sanity: the caught page and the square page must differ only in the radius declaration');
  assert.equal(CARD_BORDER_AND_RADIUS.replace('border:1px solid #999999', 'border:0'), CARD_RADIUS_NO_BORDER, 'sanity: the caught page and the borderless page must differ only in the border declaration');

  const hidden = await snapshotAt(fixture(CARD_HIDDEN), NARROW, 'unpainted-flat-card fixture');
  const rHidden = judgeNoFlatCards(hidden);
  assert.equal(rHidden.ok, true, `an element the page lays out but never paints where a reader can see it is not a card anybody is looking at; a rect is layout and says nothing about paint, and a rod built on the rect alone would red on a closed dropdown: ${rHidden.message}`);
  assert.match(rHidden.message, /1 further element\(s\) laid out but NOT painted/, 'the exclusion must be counted in the message, because a denominator that shrinks without saying so is the shape of every silent exemption this project has shipped');
  assert.match(rHidden.message, /visibility:hidden/, 'the exclusion must name why the element was left out, so it can never read as a rod that excused whatever it liked');

  const empty = await snapshotAt(fixture(CARD_EMPTY_MAIN), NARROW, 'empty-main fixture');
  const rEmpty = judgeNoFlatCards(empty);
  assert.equal(rEmpty.ok, false, 'zero elements under <main> means the check caught nothing because it looked at nothing, and that must not print as a pass');
  assert.match(rEmpty.message, /a check over zero elements caught nothing because it looked at nothing/, 'the empty failure must say why it concluded nothing');
});

// --- fixtures for the single source ----------------------------------------
const TEMPLATE_DRAWS_PATTERN = '<!-- wp:group {"tagName":"main"} --><main><!-- wp:pattern {"slug":"groves/service-index"} /--></main><!-- /wp:group -->';
const TEMPLATE_TYPES_A_ROUTE = '<!-- wp:group {"tagName":"main"} --><main><!-- wp:pattern {"slug":"groves/service-index"} /--><ul><li><a href="/framing/">Framing</a></li></ul></main><!-- /wp:group -->';
const TEMPLATE_NAMES_NOTHING = '<!-- wp:group {"tagName":"main"} --><main><p>a front page that stopped saying what this business sells</p></main><!-- /wp:group -->';
const ALL_SIX_RENDERED = [...TRADE_ROUTES, '/projects/', '/contact/'];

test('control rod: the single-source check catches a template that types a trade route itself, catches one that names the trades nowhere at all, catches a served page missing a route, passes the template that draws the pattern, and refuses a template file it could not read', async () => {
  const good = judgeSingleSource(TEMPLATE_DRAWS_PATTERN, 'a fixture template', ALL_SIX_RENDERED, ALL_SIX_RENDERED.length);
  assert.equal(good.ok, true, `a template that draws the six through the one pattern and types none of them is the shape this contract asks for: ${good.message}`);
  assert.match(good.message, /checked all 6 trade route\(s\)/, 'the passing message must report the denominator of routes it checked');
  assert.match(good.message, /6 of 6 are absent from it/, 'the passing message must report both sides of that denominator');

  const typed = judgeSingleSource(TEMPLATE_TYPES_A_ROUTE, 'a fixture template', ALL_SIX_RENDERED, ALL_SIX_RENDERED.length);
  assert.equal(typed.ok, false, `a template that draws the pattern AND types one route as well is two copies of one list and must be caught: ${typed.message}`);
  assert.match(typed.message, /1 of 6 route\(s\) are typed into the template itself \(\/framing\/\)/, 'the failure must name which route was typed and out of how many');

  const silent = judgeSingleSource(TEMPLATE_NAMES_NOTHING, 'a fixture template', [], 0);
  assert.equal(silent.ok, false, 'a template that types no route because it names no trade at all satisfies "no literals" perfectly and must still be caught, or this contract is vacuous on the worst possible front page');
  // CONDUCTOR REPAIR (Catrina, 2026-08-06). The intent below is right and the judgement satisfies
  // it TWICE -- the census says "the groves/service-index pattern is referenced nowhere in it" and
  // the failure says "the template references the groves/service-index pattern nowhere, so ...".
  // The regex matched neither, because it fused the failure's word order with the census's trailing
  // "in it". A wording mismatch, not a missing behaviour. Anchored to the FAILURE clause, which is
  // the one this assertion is about: a vacuity that is only reported in the census could be read
  // past, while a vacuity named in the failure list is the reason the verdict is false.
  assert.match(silent.message, /references the groves\/service-index pattern nowhere/, 'the vacuity failure must say that the pattern is absent, not merely that no literal was found');

  const missing = judgeSingleSource(TEMPLATE_DRAWS_PATTERN, 'a fixture template', ['/framing/', '/siding/'], 2);
  assert.equal(missing.ok, false, 'a clean template whose served page renders only two of the six leaves four routed pages with nothing pointing at them, and the rendered half of this contract exists to catch exactly that');
  assert.match(missing.message, /4 of 6 route\(s\) do not render as a painted link under <main>/, 'the rendered failure must report its own denominator and name what is missing');

  const unreadable = judgeSingleSource(null, 'a template that does not exist', ALL_SIX_RENDERED, ALL_SIX_RENDERED.length);
  assert.equal(unreadable.ok, false, 'a file this rod could not read yields no verdict at all rather than a pass, because a contract stated about a file nobody opened is not a measurement');
  assert.match(unreadable.message, /read 0 byte\(s\)/, 'the unreadable failure must report the bytes it read');

  // And the file the live contract is actually stated about has to exist, or
  // that contract is being judged against nothing.
  const real = readTemplateOrNull();
  assert.ok(typeof real === 'string' && real.length > 0, `the live single-source contract is stated about ${FRONT_TEMPLATE_PATH}, resolved to ${FRONT_TEMPLATE_FILE}; this rod read ${real === null ? 'nothing at all' : `${real.length} bytes`} from it, and a contract judged against a file that is not there measures nothing`);
});

test('control rod: the measured viewport survives the trip out of the page into the judgements, every judgement in this file is published through the diagnostic seal, and a verdict whose message carries a non-number is refused rather than reported', async () => {
  const snap = await snapshotAt(fixture(BANDS_ALTERNATING), NARROW, 'viewport carry fixture');
  assert.deepEqual(
    { innerWidth: snap.viewport.innerWidth, innerHeight: snap.viewport.innerHeight },
    { innerWidth: NARROW.width, innerHeight: NARROW.height },
    `the reading handed to a judgement must carry the viewport the PAGE measured and not merely the one the caller asked for; this one carries innerWidth=${String(snap.viewport.innerWidth)} and innerHeight=${String(snap.viewport.innerHeight)}. Every threshold here is applied in node where those do not exist, so when they arrive absent each limit is a non-number and every comparison is false on a defective page and on a fixed one alike.`,
  );
  assert.ok(snap.viewport.documentHeight > 0, `the reading must also carry the rendered document height; it carries ${String(snap.viewport.documentHeight)}`);
  assert.equal(viewportOf(snap).innerHeight, NARROW.height, 'the viewport door must hand back the measured viewport of a real reading rather than refuse it');

  assert.throws(
    () => viewportOf({ label: 'a reading carrying only the requested viewport', viewport: { width: 1440, height: 900 } }),
    /instrument FAILED/,
    'a reading whose viewport carries only width and height must yield no verdict at all, because a comparison against a non-number can neither catch a heading that misses its cover nor let a fixed page satisfy the fold',
  );
  assert.throws(() => viewportOf({ label: 'a reading with no viewport at all', viewport: null }), /instrument FAILED/, 'a reading with no viewport object must yield no verdict either');

  const poisoned = [
    ['a share that came out a non-number, printed beside a verdict of ok=true', { ok: true, message: 'examined 1 picture(s), the heading covers NaN percent of it' }],
    ['a denominator printed as absent, beside a verdict of ok=false', { ok: false, message: 'examined undefined element(s) of the undefined under <main>' }],
  ];
  for (const [why, verdict] of poisoned) {
    assert.throws(
      () => sealed('probe', () => verdict)(),
      /diagnostic hygiene FAILED/,
      `${why} must be refused rather than reported: the text is a receipt proving the predicate beside it compared against something that is not a number, so the verdict means nothing whichever way it points`,
    );
  }
  assert.doesNotThrow(
    () => sealed('probe', () => ({ ok: false, message: 'examined 4 element(s) of the 4 under <main>' }))(),
    'the seal must stay quiet on a message whose every quantity is a real number, otherwise it would refuse every honest failure in this file',
  );

  // And the seal must be on ALL of them. A guard applied to three judgements
  // out of four is not a guard, so this reads the file's own source rather than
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
  assert.throws(
    () => assertViewportMatches(seen, { width: 1896, height: 810 }, 'fixture'),
    /viewport self-check FAILED/,
    'the guard must throw rather than return a reading when the page reports a viewport other than the one asked for; this is the 1896x810 shape measured on this box',
  );
  assert.throws(
    () => assertViewportMatches({ ...seen, scrollY: 1200 }, NARROW, 'fixture'),
    /document is scrolled to y=1200/,
    'the guard must throw when the document is scrolled, because every fold coordinate would then be measured from the wrong origin',
  );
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
