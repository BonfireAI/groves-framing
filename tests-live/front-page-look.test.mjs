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

// ===========================================================================
// THE HERO PAIR: the white frame glyph set BESIDE the text block.
//
// THE OPERATOR'S WORDS, 2026-08-06: "I would love the logo white alongside the
// text block in the hero card... if you look at the image all that text block
// is an actual block alongside it place a block of the white frame logo. same
// size and then center them in the hero."
//
// WHAT IS BEING ASKED FOR, and what is NOT. The drawing already exists:
// themes/groves/patterns/mark.php holds a 236x48 LOCKUP whose nine stud rects
// occupy a clean 48x48 square and whose two <text> runs, the GROVES wordmark
// and the RESIDENTIAL FRAMING subline, sit beside them at x=64 and beyond. The
// glyph is those same nine rects in a 48x48 box, painted in currentColor,
// which already resolves to the hero's ink. No new drawing, no new colour
// token, no redraw.
//
// TWO CONSTRAINTS DECIDE THE IMPLEMENTATION, and each one has a rod here.
//
//   1. GLYPH ONLY, NEVER THE FULL LOCKUP. The lockup carries its own wordmark.
//      Beside an h1 reading GROVES RESIDENTIAL FRAMING the frame would say the
//      name twice. So the hero's own rendered type is counted, an svg <text>
//      run counts as type because it is type a reader sees, and the contract is
//      exactly one rendering of the name. The glyph, having no text runs at
//      all, contributes zero and that is the point.
//
//   2. THE NINE RECTS STAY SINGLE SOURCED. The static half of that contract is
//      in tests/provisioning-and-identity.test.mjs, which holds that exactly
//      ONE file under themes/groves types stud geometry and that its studs are
//      the supplied nine. The half that can only be measured with a browser is
//      here: the masthead's drawing and the hero's drawing render the SAME stud
//      set. Together the two close the loop - one file types the studs, two
//      rendered drawings show them, and a render that did not come from that
//      file would have to type them somewhere else, which the static half
//      forbids. Neither half names a filename the implementer was free to
//      choose, and neither mandates a mechanism.
//
// WHAT THESE RODS DELIBERATELY DO NOT SAY. Not one of them asserts a
// text-align value. The text block will most likely be left aligned rather
// than centred, but the operator has not ruled and the conductor will show him
// both; every contract below - the pairing, the heights, the centring, the
// stack - holds under either alignment. Nothing here names a class the
// implementer chose either: the hero is found as the section carrying the h1,
// the drawing as the painted <svg> inside it, and the text block as the
// largest ancestor of the h1 that does NOT contain that drawing, which is the
// operator's "actual block" measured rather than named.
// ===========================================================================

// The second viewport this file states a contract at. 390x844 is the phone the
// pair is allowed to stop being a pair at: a side by side at that width leaves
// the h1 about 170px of column and crushes it.
const MOBILE = { width: 390, height: 844 };

// The name as it is written, matched case-INSENSITIVELY against textContent
// rather than innerText: the theme uppercases every heading with
// text-transform, so an innerText comparison would be case blind in one
// direction and miss the h1 in the other.
const COMPANY_NAME = 'Groves Residential Framing';

// Once. The masthead already draws the name in its lockup and the colophon
// types it in real case; a third statement of it inside one frame is the
// duplicate constraint 1 exists to prevent.
const HERO_NAME_RENDERINGS = 1;

// SIDE BY SIDE, measured as geometry. Two boxes on one axis overlap in their
// vertical extents and do not overlap in their horizontal ones. 60 percent of
// the SHORTER box is the floor: two boxes centred on one axis with matched
// heights overlap 100 percent, a glyph that has dropped onto its own line
// overlaps 0, and 60 sits clear of both while tolerating a deliberate optical
// offset. DOM adjacency is not used at all - two siblings in source order are
// stacked or beside each other depending on one display declaration, so
// adjacency is not a layout fact.
const PAIR_VERTICAL_OVERLAP_SHARE = 0.6;

// And they must not overlap horizontally. 2px absorbs sub-pixel drift and
// nothing else.
const PAIR_HORIZONTAL_OVERLAP_TOLERANCE_PX = 2;

// "SAME SIZE" as a number. The text block is eyebrow + three h1 lines +
// subline, roughly 430px at 1440, and its exact height is set by font metrics
// and line-height rounding, which a declared square cannot be typed to match.
// 15 percent of the taller box is about 65px there: comfortably under one h1
// line box (the h1 computes to 115.2px at this viewport), so a glyph a reader
// would call mismatched is caught, while a square sized to the column's own
// natural height is not red for a rounding difference. A glyph at half the
// text block's height fails at 50 percent, which is the shape this catches.
const PAIR_HEIGHT_TOLERANCE_SHARE = 0.15;

// "CENTER THEM IN THE HERO". The pair is one bounding box and it is compared
// against the frame's centre on BOTH axes. 5 percent of the frame's own width
// and height absorbs an optical offset a designer may choose deliberately; a
// pair left aligned in a 1440 frame is off by many times that.
const PAIR_CENTRE_TOLERANCE_SHARE = 0.05;

// THE STACK at 390. "Entirely above" is a box comparison, with 2px for
// sub-pixel drift, and the two boxes must share a centre line within 4 percent
// of the viewport width, which is about 15px there.
const STACK_ORDER_TOLERANCE_PX = 2;
const STACK_CENTRE_TOLERANCE_SHARE = 0.04;

// ===========================================================================
// The hero reading. A SECOND function serialized into the page, deliberately
// not an extension of COVER_SHEET_SNAPSHOT: that reading is driven over every
// inherited control fixture in this file, and a page function cannot capture
// scope, so the visibility predicate and the box readers are re-declared here
// character for character rather than shared. It computes nothing and decides
// nothing - every threshold above is applied in node, where a control rod can
// drive the same judgement over a fixture page in the same real browser.
// ===========================================================================

const HERO_PAIR_SNAPSHOT = (minAreaShare, companyName) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const round1 = (n) => Math.round(n * 10) / 10;
  const round3 = (n) => Math.round(n * 1000) / 1000;

  // THE REPAIRED VISIBILITY PREDICATE, the same one COVER_SHEET_SNAPSHOT
  // carries and for the same reasons: a rect is LAYOUT and says nothing about
  // PAINT; visibility inherits so the element's own computed value is the whole
  // test; opacity does not inherit but composites down, so it is walked up.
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
  const NO_BOX = { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
  // An SVG element's className is an SVGAnimatedString rather than a string,
  // so it is read through baseVal and never becomes a hole the seal refuses.
  const named = (el) => {
    const raw = el.className;
    const asString = typeof raw === 'string' ? raw : (raw !== null && typeof raw === 'object' && typeof raw.baseVal === 'string' ? raw.baseVal : '');
    const cls = norm(asString).slice(0, 48);
    return `${String(el.tagName || '').toLowerCase()}${cls === '' ? '' : `.${cls.split(' ').join('.')}`}`;
  };

  // A stud, reduced to the four numbers that ARE the geometry. Numeric, so
  // "4.5" and "04.50" are one stud and not two, and an absent dimension is
  // reported as absent rather than silently read as zero. This is the same key
  // shape tests/provisioning-and-identity.test.mjs compares its stud sets by,
  // so a reader can put a failure here beside a failure there.
  const numeric = (v) => (v === null || v === '' || Number.isNaN(Number(v)) ? `absent(${v === null ? 'no attribute' : v})` : String(Number(v)));
  const rectKeysOf = (svg) => [...svg.querySelectorAll('rect')].map((r) => `x=${numeric(r.getAttribute('x'))},y=${numeric(r.getAttribute('y'))},w=${numeric(r.getAttribute('width'))},h=${numeric(r.getAttribute('height'))}`);
  const textRunsOf = (svg) => [...svg.querySelectorAll('text')].map((t) => norm(t.textContent).slice(0, 40));
  const accessibleNameOf = (svg) => {
    if (String(svg.getAttribute('aria-hidden') || '') === 'true') return '';
    const t = svg.querySelector('title');
    if (t !== null && norm(t.textContent) !== '') return norm(t.textContent);
    return norm(svg.getAttribute('aria-label') || '');
  };
  const describeSvg = (svg) => ({
    name: named(svg),
    accessibleName: accessibleNameOf(svg),
    painted: visible(svg),
    why: whyHidden(svg),
    box: boxOf(svg),
    rectKeys: rectKeysOf(svg),
    textRuns: textRunsOf(svg),
  });

  // ---- the masthead's own drawing -----------------------------------------
  //
  // Selected by its ACCESSIBLE NAME, never by its geometry: the guard on this
  // drawing is its stud set, and a gate that selected by the value it guards
  // would report agreement it had arranged. The masthead also carries the
  // navigation's chevron, which is why "every svg in the header" is not the
  // selection.
  const headerRoot = document.querySelector('header');
  const headerSvgs = headerRoot === null ? [] : [...headerRoot.querySelectorAll('svg')];
  const headerDrawings = headerSvgs.map(describeSvg);
  const lockups = headerDrawings.filter((d) => d.painted && d.accessibleName.toLowerCase().includes(String(companyName).toLowerCase()));

  // ---- the hero ------------------------------------------------------------
  //
  // The hero is the direct child of <main> that carries the page's first
  // painted h1. Not a class, not a nth-child: the section the masthead heading
  // is in is what a reader calls the hero, and finding it that way survives any
  // wrapper the implementation chooses.
  const mainRoot = document.querySelector('main');
  const h1All = [...document.querySelectorAll('h1')];
  const h1Painted = h1All.filter((h) => visible(h) && norm(h.textContent) !== '');
  const sectionEls = mainRoot === null ? [] : [...mainRoot.children].filter((el) => el.nodeType === 1);
  let heroEl = null;
  let heroH1 = null;
  for (const s of sectionEls) {
    const h = h1Painted.find((x) => s.contains(x));
    if (h !== undefined) { heroEl = s; heroH1 = h; break; }
  }

  // ---- the drawing in the hero --------------------------------------------
  const heroSvgs = heroEl === null ? [] : [...heroEl.querySelectorAll('svg')];
  const heroDrawings = heroSvgs.map(describeSvg);
  const paintedHeroDrawings = heroDrawings.filter((d) => d.painted);
  const glyphIndex = paintedHeroDrawings.length === 1 ? heroDrawings.findIndex((d) => d.painted) : -1;
  const glyphEl = glyphIndex === -1 ? null : heroSvgs[glyphIndex];

  // ---- the text block ------------------------------------------------------
  //
  // THE OPERATOR'S "ACTUAL BLOCK", measured rather than named: walk up from the
  // h1 while the parent is still inside the hero, is not the hero itself, and
  // does not contain the drawing. The last element that holds is the block the
  // glyph is set beside. If the implementation left the eyebrow and the subline
  // as siblings of the glyph rather than grouping them, this resolves to the h1
  // alone and the height contract fails - which is the correct red, because
  // that is not the block the operator described.
  let textBlockEl = null;
  if (heroEl !== null && heroH1 !== null) {
    let node = heroH1;
    for (;;) {
      const parent = node.parentElement;
      if (parent === null || parent === heroEl || !heroEl.contains(parent)) break;
      if (glyphEl !== null && parent.contains(glyphEl)) break;
      node = parent;
    }
    textBlockEl = node;
  }
  const ownText = (el) => norm([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(' '));
  const textBearing = textBlockEl === null ? [] : [textBlockEl, ...textBlockEl.querySelectorAll('*')]
    .filter((el) => visible(el) && ownText(el) !== '')
    .map((el) => named(el));

  // ---- the pictures the pair could be centred in ---------------------------
  //
  // Same definition of a cover this file already uses: an <img>, or an element
  // painting a background-image with a url() in it, big enough to set type
  // over. A gradient is not a photograph. The frame is CHOSEN in node, not
  // here, so the choice is a thing a control rod can drive.
  const coverScan = heroEl === null ? [] : [heroEl, ...heroEl.querySelectorAll('*')];
  const covers = [];
  for (const el of coverScan) {
    const isImg = String(el.tagName || '').toLowerCase() === 'img';
    const bgi = String(getComputedStyle(el).backgroundImage || 'none');
    if (!isImg && !bgi.includes('url(')) continue;
    const box = boxOf(el);
    const areaShare = round3((box.width * box.height) / (vw * vh));
    covers.push({
      kind: isImg ? 'img' : 'background-image',
      name: named(el),
      box,
      areaShare,
      painted: visible(el),
      why: whyHidden(el),
      qualifies: visible(el) && areaShare >= minAreaShare,
    });
  }

  // ---- what the hero says in type -----------------------------------------
  //
  // textContent, never innerText: innerText APPLIES text-transform, and this
  // theme uppercases every heading, so an innerText read would be comparing
  // against a string the source never wrote. Every painted text node inside the
  // hero is collected, svg <text> runs included, because a wordmark drawn as
  // type is type a reader sees. Nodes the page lays out but never paints are
  // COUNTED and excluded, so the denominator can never shrink in silence.
  const pieces = [];
  const heroTextNodes = [];
  let hiddenTextNodes = 0;
  let svgRunNodes = 0;
  if (heroEl !== null) {
    const walker = document.createTreeWalker(heroEl, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
      const parent = n.parentElement;
      if (parent === null) continue;
      const tag = String(parent.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      const t = norm(n.nodeValue);
      if (t === '') continue;
      if (!visible(parent)) { hiddenTextNodes += 1; continue; }
      if (tag === 'text') svgRunNodes += 1;
      heroTextNodes.push(named(parent));
      pieces.push(t);
    }
  }
  const heroText = norm(pieces.join(' '));
  const needle = String(companyName).toLowerCase();
  const hay = heroText.toLowerCase();
  let occurrences = 0;
  if (needle !== '') {
    for (let i = hay.indexOf(needle); i !== -1; i = hay.indexOf(needle, i + needle.length)) occurrences += 1;
  }
  // WHICH elements carry it, for a reader of a failure. The deepest painted
  // element whose own subtree text carries the name, so an ancestor is never
  // reported as a second copy of its child. The TEXT itself is not printed:
  // page copy could contain a token the diagnostic seal refuses, and a name
  // beside a count is enough to act on.
  const carriers = [];
  if (heroEl !== null && needle !== '') {
    for (const el of [heroEl, ...heroEl.querySelectorAll('*')]) {
      if (!visible(el)) continue;
      if (!norm(el.textContent).toLowerCase().includes(needle)) continue;
      const deeper = [...el.querySelectorAll('*')].some((c) => visible(c) && norm(c.textContent).toLowerCase().includes(needle));
      if (!deeper) carriers.push(named(el));
    }
  }

  return {
    viewport: { innerWidth: vw, innerHeight: vh, scrollY: window.scrollY, documentHeight: document.documentElement.scrollHeight },
    mainPresent: mainRoot !== null,
    sectionCount: sectionEls.length,
    h1Total: h1All.length,
    h1Painted: h1Painted.length,
    hero: {
      present: heroEl !== null,
      name: heroEl === null ? '(no section under <main> carries a painted h1)' : named(heroEl),
      box: heroEl === null ? NO_BOX : boxOf(heroEl),
    },
    drawings: {
      total: heroDrawings.length,
      painted: paintedHeroDrawings.length,
      hidden: heroDrawings.length - paintedHeroDrawings.length,
      list: heroDrawings.map((d) => ({ name: d.name, painted: d.painted, why: d.why, box: d.box, rects: d.rectKeys.length, runs: d.textRuns.length })),
    },
    glyph: {
      present: glyphIndex !== -1,
      name: glyphIndex === -1 ? '(no single painted drawing in the hero)' : heroDrawings[glyphIndex].name,
      box: glyphIndex === -1 ? NO_BOX : heroDrawings[glyphIndex].box,
      rectKeys: glyphIndex === -1 ? [] : heroDrawings[glyphIndex].rectKeys,
      textRuns: glyphIndex === -1 ? [] : heroDrawings[glyphIndex].textRuns,
    },
    textBlock: {
      present: textBlockEl !== null,
      name: textBlockEl === null ? '(no painted h1 under <main> to walk up from)' : named(textBlockEl),
      box: textBlockEl === null ? NO_BOX : boxOf(textBlockEl),
      textBearing,
    },
    masthead: {
      headerPresent: headerRoot !== null,
      svgTotal: headerDrawings.length,
      lockupCount: lockups.length,
      lockup: lockups.length === 1
        ? { present: true, name: lockups[0].name, box: lockups[0].box, rectKeys: lockups[0].rectKeys, textRuns: lockups[0].textRuns }
        : { present: false, name: '(no single painted drawing in the masthead is named for the business)', box: NO_BOX, rectKeys: [], textRuns: [] },
      list: headerDrawings.map((d) => ({ name: d.name, painted: d.painted, why: d.why, rects: d.rectKeys.length, runs: d.textRuns.length, accessibleName: d.accessibleName.slice(0, 40) })),
    },
    covers,
    heroText: {
      chars: heroText.length,
      nodes: heroTextNodes.length,
      hiddenNodes: hiddenTextNodes,
      svgRunNodes,
      occurrences,
      carriers: carriers.slice(0, 6),
    },
  };
};

// One door to every hero reading, with the same two viewport self-checks the
// cover reading goes through and for the same reason: a resize that silently
// no-ops hands back confident numbers from a viewport nobody asked for.
async function heroSnapshotAt(url, viewport, label) {
  const browser = await browserOrFail();
  await browser.viewport(viewport.width, viewport.height);
  await browser.goto(url);
  const settle = await browser.evaluate(SETTLE_IMAGES);
  const snapshot = await browser.evaluate(HERO_PAIR_SNAPSHOT, MIN_COVER_AREA_SHARE, COMPANY_NAME);
  const where = `${label} at ${vpLabel(viewport)}`;
  assertViewportMatches(snapshot.viewport, viewport, where);
  const reported = await browser.evaluate(REPORT_VIEWPORT);
  assertViewportMatches(reported, viewport, `${where}, re-read after the hero snapshot`);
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

// --- shared shapes for the five hero judgements ----------------------------

const pct = (share) => `${Math.round(share * 1000) / 10} percent`;
const boxLabel = (b) => `${b.width}x${b.height} at left ${b.left}px, top ${b.top}px`;
const centreOf = (b) => ({ x: Math.round(((b.left + b.right) / 2) * 10) / 10, y: Math.round(((b.top + b.bottom) / 2) * 10) / 10 });
const unionOf = (a, b) => {
  const left = Math.min(a.left, b.left);
  const top = Math.min(a.top, b.top);
  const right = Math.max(a.right, b.right);
  const bottom = Math.max(a.bottom, b.bottom);
  return { left, top, right, bottom, width: Math.round((right - left) * 10) / 10, height: Math.round((bottom - top) * 10) / 10 };
};

// The census EVERY hero judgement opens with, so no verdict below can be read
// without the denominator it was reached over.
function heroCensus(snapshot, vp) {
  const d = snapshot.drawings;
  const t = snapshot.textBlock;
  return `examined the ${snapshot.sectionCount} direct child section(s) of <main> at ${vp.innerWidth}x${vp.innerHeight} and found ${snapshot.h1Painted} painted h1 of ${snapshot.h1Total} in the document; the hero is ${snapshot.hero.name} (${boxLabel(snapshot.hero.box)}); it carries ${d.total} inline <svg> element(s), ${d.painted} of them painted and ${d.hidden} laid out but NOT painted where a reader can see them; the text block resolved to ${t.name} (${boxLabel(t.box)}) carrying ${t.textBearing.length} painted text-bearing element(s)`;
}

// A pair judgement can only speak once BOTH boxes exist. These three gates are
// shared so every one of them refuses the same empty worlds in the same words,
// and none of them can read as a pass over a hero that has nothing in it.
function pairPreconditionFailure(snapshot, vp, contract) {
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${snapshot.label}`;
  if (snapshot.mainPresent !== true) {
    return `CONTRACT: ${contract} -> WORLD: ${where}, the page renders no <main> element at all, so 0 sections were examined -> FAILURE: there is no hero to measure and a check over nothing must not read as a pass`;
  }
  if (snapshot.hero.present !== true) {
    return `CONTRACT: ${contract} -> WORLD: ${where}, <main> carries ${snapshot.sectionCount} direct child section(s) and ${snapshot.h1Painted} of the document's ${snapshot.h1Total} h1 element(s) are painted, and no section carries one -> FAILURE: the hero is identified as the section holding the page's first painted h1, and there is no such section, so nothing was measured`;
  }
  if (snapshot.glyph.present !== true) {
    const list = snapshot.drawings.list.map((s) => `${s.name} (${s.painted ? 'painted' : s.why}, ${s.rects} rect(s), ${s.runs} type run(s), ${boxLabel(s.box)})`).join('; ');
    return `CONTRACT: ${contract} -> WORLD: ${heroCensus(snapshot, vp)} -> FAILURE: the hero carries ${snapshot.drawings.painted} painted drawing(s) where exactly 1 is needed before "the glyph" names anything at all${list === '' ? ', and it draws nothing but type' : `: ${list}`}`;
  }
  if (snapshot.textBlock.present !== true) {
    return `CONTRACT: ${contract} -> WORLD: ${heroCensus(snapshot, vp)} -> FAILURE: no text block could be resolved, so there is nothing for the glyph to stand beside and no verdict is returned`;
  }
  if (snapshot.glyph.box.height <= 0 || snapshot.textBlock.box.height <= 0) {
    return `CONTRACT: ${contract} -> WORLD: ${heroCensus(snapshot, vp)} -> FAILURE: the glyph's box measures ${boxLabel(snapshot.glyph.box)} and the text block's ${boxLabel(snapshot.textBlock.box)}; a box with no height is not a rendering, so no comparison between them means anything`;
  }
  return null;
}

// --- 5. the glyph and the text block stand on ONE axis ---------------------
//
// CONTRACT: at 1440x900 the hero renders the drawing and the text block beside
// each other: their vertical extents overlap by at least
// PAIR_VERTICAL_OVERLAP_SHARE of the shorter box and their horizontal extents
// do not overlap at all.
// WORLD: today the hero carries no drawing whatsoever - the cover's inner
// container holds one group of eyebrow, h1 and subline and nothing else.
// FAILURE: the operator asked for the logo alongside the text and got a column.

const PAIR_AXIS_CONTRACT = `the hero sets the mark glyph and the text block side by side on ONE axis at 1440x900: their vertical extents overlap by at least ${pct(PAIR_VERTICAL_OVERLAP_SHARE)} of the shorter of the two boxes, and their horizontal extents overlap by no more than ${PAIR_HORIZONTAL_OVERLAP_TOLERANCE_PX}px. This is measured as geometry and never as DOM adjacency, because two siblings in source order are stacked or beside each other depending on one display declaration and adjacency is therefore not a layout fact`;

function judgeHeroPairAxisRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const early = pairPreconditionFailure(snapshot, vp, PAIR_AXIS_CONTRACT);
  if (early !== null) return { ok: false, message: early };
  const g = snapshot.glyph.box;
  const t = snapshot.textBlock.box;
  // Clamped at zero on purpose: two boxes that do not meet have NO overlap, and
  // a negative one reported as a share would read as a small overlap rather
  // than as none at all.
  const verticalOverlap = Math.max(0, Math.round((Math.min(g.bottom, t.bottom) - Math.max(g.top, t.top)) * 10) / 10);
  const shorter = Math.min(g.height, t.height);
  const overlapShare = shorter > 0 ? verticalOverlap / shorter : 0;
  const horizontalOverlap = Math.round((Math.min(g.right, t.right) - Math.max(g.left, t.left)) * 10) / 10;
  const world = `${heroCensus(snapshot, vp)}; the glyph ${snapshot.glyph.name} measures ${boxLabel(g)} and the text block ${boxLabel(t)}; their vertical extents overlap by ${verticalOverlap}px, which is ${pct(overlapShare)} of the shorter box (${shorter}px), and their horizontal extents overlap by ${horizontalOverlap}px (a negative number there is a clear gap between the two boxes, which is what a pair standing beside each other looks like)`;
  const problems = [];
  if (!(overlapShare >= PAIR_VERTICAL_OVERLAP_SHARE)) {
    problems.push(`${pct(overlapShare)} of vertical overlap against the ${pct(PAIR_VERTICAL_OVERLAP_SHARE)} owed, so the two are on different lines rather than on one axis`);
  }
  if (horizontalOverlap > PAIR_HORIZONTAL_OVERLAP_TOLERANCE_PX) {
    problems.push(`${horizontalOverlap}px of horizontal overlap against the ${PAIR_HORIZONTAL_OVERLAP_TOLERANCE_PX}px allowed, so the drawing is behind or on top of the type rather than beside it`);
  }
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: ${PAIR_AXIS_CONTRACT} -> WORLD: ${world} -> FAILURE: ${problems.join('; ')}` };
  }
  return { ok: true, message: `CONTRACT: ${PAIR_AXIS_CONTRACT} -> WORLD: ${world} -> FAILURE: none, the two boxes share a horizontal axis and stand clear of each other` };
}

const judgeHeroPairAxis = sealed('judgeHeroPairAxis', judgeHeroPairAxisRaw);

// --- 6. the glyph renders at the text block's own height -------------------
//
// CONTRACT: the two rendered heights agree within PAIR_HEIGHT_TOLERANCE_SHARE
// of the taller.
// WORLD: today there is no glyph at all.
// FAILURE: "same size" was the operator's phrase, and a mark two thirds the
// height of the type beside it reads as an afterthought pinned to a headline.

const PAIR_HEIGHT_CONTRACT = `the glyph's RENDERED drawing box and the text block's rendered box are the same size at 1440x900, within ${pct(PAIR_HEIGHT_TOLERANCE_SHARE)} of the taller of the two. The tolerance is a percentage rather than a pixel count because the text block's height is set by font metrics and line-height rounding over an eyebrow, three h1 lines and a subline, which no declared square can be typed to match exactly; at the roughly 430px that block measures at this viewport it allows about 65px, which is less than one h1 line box, and it still catches a glyph at half or twice the height`;

function judgeHeroPairHeightsRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const early = pairPreconditionFailure(snapshot, vp, PAIR_HEIGHT_CONTRACT);
  if (early !== null) return { ok: false, message: early };
  const gh = snapshot.glyph.box.height;
  const th = snapshot.textBlock.box.height;
  const taller = Math.max(gh, th);
  const difference = Math.round(Math.abs(gh - th) * 10) / 10;
  const share = taller > 0 ? difference / taller : 0;
  const world = `${heroCensus(snapshot, vp)}; the glyph ${snapshot.glyph.name} renders ${gh}px tall and the text block ${th}px tall, a difference of ${difference}px, which is ${pct(share)} of the taller box (${taller}px)`;
  if (share > PAIR_HEIGHT_TOLERANCE_SHARE) {
    return { ok: false, message: `CONTRACT: ${PAIR_HEIGHT_CONTRACT} -> WORLD: ${world} -> FAILURE: ${pct(share)} apart against the ${pct(PAIR_HEIGHT_TOLERANCE_SHARE)} allowed, so the two blocks are not the same size and the pair does not read as one composition` };
  }
  return { ok: true, message: `CONTRACT: ${PAIR_HEIGHT_CONTRACT} -> WORLD: ${world} -> FAILURE: none, the two boxes are within ${pct(PAIR_HEIGHT_TOLERANCE_SHARE)} of each other` };
}

const judgeHeroPairHeights = sealed('judgeHeroPairHeights', judgeHeroPairHeightsRaw);

// --- 7. the PAIR is centred in the frame -----------------------------------
//
// CONTRACT: the union of the two boxes is centred in the hero's frame on both
// axes, within PAIR_CENTRE_TOLERANCE_SHARE of the frame's own width and height.
// WORLD: today there is no pair to centre.
// FAILURE: "center them in the hero" was the instruction, and a pair centred on
// one axis only is the shape that looks accidental.
//
// THE FRAME is the qualifying cover picture the pair actually sits on - chosen
// by OVERLAP with the pair, never by the offset being judged - and falls back
// to the hero section's own box when the hero paints no picture large enough,
// which is a real state of this site: core/cover with useFeaturedImage paints
// only its dim when the resolved job carries no thumbnail. The fallback is
// named in the message, so a reader always knows which box the centring was
// measured against.

const PAIR_CENTRE_CONTRACT = `the glyph and the text block, taken together as ONE bounding box, sit centred in the hero's frame at 1440x900 within ${pct(PAIR_CENTRE_TOLERANCE_SHARE)} of the frame's own width and of its own height. Both axes are measured, because a pair centred horizontally and sitting high in the frame is the shape a reader cannot tell from a mistake`;

function judgeHeroPairCentredRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const early = pairPreconditionFailure(snapshot, vp, PAIR_CENTRE_CONTRACT);
  if (early !== null) return { ok: false, message: early };
  const pair = unionOf(snapshot.glyph.box, snapshot.textBlock.box);
  const covers = Array.isArray(snapshot.covers) ? snapshot.covers : [];
  const qualifying = covers.filter((c) => c.qualifies);
  const overlapWith = (b) => {
    const w = Math.min(pair.right, b.right) - Math.max(pair.left, b.left);
    const h = Math.min(pair.bottom, b.bottom) - Math.max(pair.top, b.top);
    return w > 0 && h > 0 ? w * h : 0;
  };
  let frame = { box: snapshot.hero.box, source: `the hero section's own box, because ${qualifying.length} of the ${covers.length} picture(s) in the hero cover at least ${pct(MIN_COVER_AREA_SHARE)} of the viewport` };
  let best = null;
  for (const c of qualifying) {
    const area = overlapWith(c.box);
    if (best === null || area > best.area) best = { cover: c, area: Math.round(area) };
  }
  if (best !== null && best.area > 0) {
    frame = { box: best.cover.box, source: `the cover picture ${best.cover.name} (${best.cover.kind}, ${pct(best.cover.areaShare)} of the viewport), chosen out of ${qualifying.length} qualifying picture(s) by its overlap with the pair (${best.area} square pixels) and never by the offset being judged` };
  }
  if (frame.box.width <= 0 || frame.box.height <= 0) {
    return { ok: false, message: `CONTRACT: ${PAIR_CENTRE_CONTRACT} -> WORLD: ${heroCensus(snapshot, vp)}; the frame resolved to ${frame.source} and measures ${boxLabel(frame.box)} -> FAILURE: a frame with no area cannot have a centre, so no offset was computed and this must not read as a pass` };
  }
  const pairCentre = centreOf(pair);
  const frameCentre = centreOf(frame.box);
  const dx = Math.round(Math.abs(pairCentre.x - frameCentre.x) * 10) / 10;
  const dy = Math.round(Math.abs(pairCentre.y - frameCentre.y) * 10) / 10;
  const shareX = dx / frame.box.width;
  const shareY = dy / frame.box.height;
  const world = `${heroCensus(snapshot, vp)}; the pair's bounding box is ${pair.width}x${pair.height} at left ${pair.left}px, top ${pair.top}px, centred on ${pairCentre.x}, ${pairCentre.y}; the frame is ${frame.source}, measuring ${boxLabel(frame.box)} and centred on ${frameCentre.x}, ${frameCentre.y}; the pair is off centre by ${dx}px horizontally (${pct(shareX)} of the frame's width) and ${dy}px vertically (${pct(shareY)} of its height)`;
  const problems = [];
  if (shareX > PAIR_CENTRE_TOLERANCE_SHARE) problems.push(`${pct(shareX)} off horizontally against the ${pct(PAIR_CENTRE_TOLERANCE_SHARE)} allowed`);
  if (shareY > PAIR_CENTRE_TOLERANCE_SHARE) problems.push(`${pct(shareY)} off vertically against the ${pct(PAIR_CENTRE_TOLERANCE_SHARE)} allowed`);
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: ${PAIR_CENTRE_CONTRACT} -> WORLD: ${world} -> FAILURE: ${problems.join('; ')}` };
  }
  return { ok: true, message: `CONTRACT: ${PAIR_CENTRE_CONTRACT} -> WORLD: ${world} -> FAILURE: none, the pair is centred on both axes within ${pct(PAIR_CENTRE_TOLERANCE_SHARE)} of the frame` };
}

const judgeHeroPairCentred = sealed('judgeHeroPairCentred', judgeHeroPairCentredRaw);

// --- 8. at 390 the pair STACKS ---------------------------------------------
//
// CONTRACT: at 390x844 the glyph's box lies entirely above the text block's and
// the two share a centre line.
// WORLD: today there is no glyph at either viewport.
// FAILURE: a side by side at 390 leaves the h1 about 170px of column, which
// breaks the name across five or six lines.

const PAIR_STACK_CONTRACT = `at ${MOBILE.width}x${MOBILE.height} the pair STACKS: the glyph's box lies entirely above the text block's, within ${STACK_ORDER_TOLERANCE_PX}px for sub-pixel drift, and the two share a centre line within ${pct(STACK_CENTRE_TOLERANCE_SHARE)} of the viewport width. A side by side at this width leaves the h1 a fraction of the column and crushes it, so the pairing contract at 1440 must NOT hold here and this rod says which shape replaces it rather than leaving the phone unmeasured`;

function judgeHeroPairStacksRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const early = pairPreconditionFailure(snapshot, vp, PAIR_STACK_CONTRACT);
  if (early !== null) return { ok: false, message: early };
  const g = snapshot.glyph.box;
  const t = snapshot.textBlock.box;
  const overhang = Math.round((g.bottom - t.top) * 10) / 10;
  const gCentre = centreOf(g).x;
  const tCentre = centreOf(t).x;
  const dx = Math.round(Math.abs(gCentre - tCentre) * 10) / 10;
  const allowed = Math.round(STACK_CENTRE_TOLERANCE_SHARE * vp.innerWidth * 10) / 10;
  const world = `${heroCensus(snapshot, vp)}; the glyph ${snapshot.glyph.name} measures ${boxLabel(g)} and the text block ${boxLabel(t)}; the glyph's bottom edge sits ${overhang}px past the text block's top edge and their centre lines are ${dx}px apart against the ${allowed}px allowed at this viewport`;
  const problems = [];
  if (overhang > STACK_ORDER_TOLERANCE_PX) {
    problems.push(`the glyph does not lie entirely above the text block: its bottom overhangs by ${overhang}px against the ${STACK_ORDER_TOLERANCE_PX}px allowed, so at this width the two are still side by side or overlapping`);
  }
  if (dx > allowed) {
    problems.push(`the two centre lines are ${dx}px apart, ${pct(dx / vp.innerWidth)} of the ${vp.innerWidth}px viewport, against the ${pct(STACK_CENTRE_TOLERANCE_SHARE)} allowed`);
  }
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: ${PAIR_STACK_CONTRACT} -> WORLD: ${world} -> FAILURE: ${problems.join('; ')}` };
  }
  return { ok: true, message: `CONTRACT: ${PAIR_STACK_CONTRACT} -> WORLD: ${world} -> FAILURE: none, the glyph stands above the text block and both stand on one centre line` };
}

const judgeHeroPairStacks = sealed('judgeHeroPairStacks', judgeHeroPairStacksRaw);

// --- 9. the hero says the name ONCE, as type -------------------------------
//
// CONTRACT: the painted text inside the hero carries the company name exactly
// HERO_NAME_RENDERINGS time(s), svg <text> runs counted in.
// WORLD: today the hero carries one h1 and no drawing, so it says the name
// once. This rod PINS that rather than driving it, and it is written down here
// because a rod that cannot fail on today's tree must never be reported as one
// that drives the change.
// FAILURE: the whole LOCKUP dropped beside the heading, which renders GROVES
// and RESIDENTIAL FRAMING as type and makes the frame say the name twice. That
// is the substitution this contract exists to catch, and the control rod below
// drives exactly it.

const HERO_NAME_CONTRACT = `the hero carries exactly ${HERO_NAME_RENDERINGS} rendering of "${COMPANY_NAME}" as type. An svg <text> run counts, because a wordmark drawn as type is type a reader sees and a text walker reads; the glyph, having no text runs at all, contributes zero, which is the entire reason the hero takes the GLYPH and not the lockup. The count is over textContent rather than innerText, because this theme uppercases every heading with text-transform and innerText would be comparing against a string the source never wrote`;

function judgeHeroNameTypeRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${snapshot.label}`;
  if (snapshot.mainPresent !== true || snapshot.hero.present !== true) {
    return { ok: false, message: `CONTRACT: ${HERO_NAME_CONTRACT} -> WORLD: ${where}, <main> is ${snapshot.mainPresent === true ? 'present' : 'absent'} and ${snapshot.h1Painted} of the document's ${snapshot.h1Total} h1 element(s) are painted, and no direct child section of <main> carries one -> FAILURE: there is no hero region to count in, and a count over nothing must not read as a pass` };
  }
  const h = snapshot.heroText;
  const census = `${where}: read ${h.chars} character(s) of painted text across ${h.nodes} text node(s) inside the hero ${snapshot.hero.name}, of which ${h.svgRunNodes} sit inside an svg <text> run; ${h.hiddenNodes} further text node(s) laid out but NOT painted where a reader can see them were excluded from this census; the hero carries ${snapshot.drawings.painted} painted drawing(s) of ${snapshot.drawings.total}`;
  if (h.nodes === 0 || h.chars === 0) {
    return { ok: false, message: `CONTRACT: ${HERO_NAME_CONTRACT} -> WORLD: ${census} -> FAILURE: a hero that renders no painted text at all was not measured, and a count of ${h.occurrences} over an empty reading means nothing in either direction` };
  }
  const world = `${census}; the name appears ${h.occurrences} time(s), carried by ${h.carriers.length} painted element(s): ${h.carriers.length === 0 ? 'none of them carries it whole, so it is composed across sibling runs' : h.carriers.join(', ')}`;
  if (h.occurrences !== HERO_NAME_RENDERINGS) {
    const why = h.occurrences > HERO_NAME_RENDERINGS
      ? `the frame says the business name ${h.occurrences} times where ${HERO_NAME_RENDERINGS} belongs; a lockup set beside a heading that already reads it is the name twice in one frame, which is what the glyph exists to avoid`
      : `the frame never says whose site this is in type where ${HERO_NAME_RENDERINGS} rendering belongs; a drawing is not a name a reader or a search result can read`;
    return { ok: false, message: `CONTRACT: ${HERO_NAME_CONTRACT} -> WORLD: ${world} -> FAILURE: ${why}` };
  }
  return { ok: true, message: `CONTRACT: ${HERO_NAME_CONTRACT} -> WORLD: ${world} -> FAILURE: none, the hero states the name exactly ${HERO_NAME_RENDERINGS} time(s)` };
}

const judgeHeroNameType = sealed('judgeHeroNameType', judgeHeroNameTypeRaw);

// --- 10. the hero draws the GLYPH, and it is the masthead's own drawing ----
//
// CONTRACT: the drawing in the hero renders the same stud set as the masthead's
// lockup, compared as a SET so re-ordering the tags is not a difference and a
// moved, dropped or invented stud is, and it renders no type run of its own.
// WORLD: today the hero renders no drawing at all.
// FAILURE: two drawings that disagree, which is exactly what a mark swap
// produces the day the geometry is typed in two places.
//
// WHY THIS IS THE OUTCOME AND NOT A MECHANISM. Nothing here names a file, a
// partial, a function or an include. It measures the only thing that actually
// matters: that what the masthead shows and what the hero shows are the same
// drawing. Its static half - exactly ONE file under themes/groves types stud
// geometry, and its studs are the supplied nine - lives in
// tests/provisioning-and-identity.test.mjs. With both green, a rendered stud
// that did not come from that one file would have to be typed somewhere else,
// and the static half forbids that; so editing the one source necessarily moves
// both renders. Neither half can be satisfied by choosing a filename.
//
// THE SELECTION CANNOT BE THE GUARD. The masthead's drawing is picked by its
// ACCESSIBLE NAME, which is how the served rod already identifies it, and the
// hero's by being the one painted drawing in the hero. Picking either by its
// geometry and then comparing geometry would be a gate reading the value it
// guards, and it would report an agreement it had arranged.

const GLYPH_GEOMETRY_CONTRACT = 'the drawing beside the hero text is the GLYPH of the client\'s own mark and not the lockup: it renders the same stud rects the masthead\'s drawing renders, compared as a set on x, y, width and height, and it renders no <text> run of its own. The lockup carries the wordmark; a lockup in the hero says the name a second time in one frame';

function judgeHeroGlyphGeometryRaw(snapshot) {
  const vp = viewportOf(snapshot);
  const where = `at ${vp.innerWidth}x${vp.innerHeight} on ${snapshot.label}`;
  const m = snapshot.masthead;
  const mastheadCensus = `the masthead is ${m.headerPresent === true ? 'present' : 'absent'} and carries ${m.svgTotal} inline <svg> element(s), ${m.lockupCount} of them painted and named for the business: ${m.list.length === 0 ? 'none' : m.list.map((s) => `${s.name} (${s.painted ? 'painted' : s.why}, accessible name "${s.accessibleName}", ${s.rects} rect(s), ${s.runs} type run(s))`).join('; ')}`;
  if (snapshot.hero.present !== true || snapshot.glyph.present !== true) {
    const list = snapshot.drawings.list.map((s) => `${s.name} (${s.painted ? 'painted' : s.why}, ${s.rects} rect(s), ${s.runs} type run(s))`).join('; ');
    return { ok: false, message: `CONTRACT: ${GLYPH_GEOMETRY_CONTRACT} -> WORLD: ${where}, the hero is ${snapshot.hero.name} and carries ${snapshot.drawings.painted} painted drawing(s) of ${snapshot.drawings.total}${list === '' ? '' : `: ${list}`}; ${mastheadCensus} -> FAILURE: exactly 1 painted drawing in the hero is needed before its geometry can be compared with anything, and there ${snapshot.drawings.painted === 1 ? 'is 1 but no hero was resolved' : `are ${snapshot.drawings.painted}`}` };
  }
  const heroKeys = snapshot.glyph.rectKeys.slice().sort();
  const mastheadKeys = m.lockup.rectKeys.slice().sort();
  if (m.lockup.present !== true || mastheadKeys.length === 0) {
    return { ok: false, message: `CONTRACT: ${GLYPH_GEOMETRY_CONTRACT} -> WORLD: ${where}, ${mastheadCensus}; the hero's drawing ${snapshot.glyph.name} renders ${heroKeys.length} rect(s) -> FAILURE: the masthead offers ${mastheadKeys.length} stud(s) to compare against, so there is no second render to agree with and a comparison against an empty set would pass whatever the hero drew` };
  }
  const missing = mastheadKeys.filter((k) => !heroKeys.includes(k));
  const extra = heroKeys.filter((k) => !mastheadKeys.includes(k));
  const runs = snapshot.glyph.textRuns;
  const world = `${where}: ${mastheadCensus}; the hero's drawing ${snapshot.glyph.name} renders ${heroKeys.length} rect(s) and ${runs.length} <text> run(s); the masthead's drawing ${m.lockup.name} renders ${mastheadKeys.length} rect(s) and ${m.lockup.textRuns.length} <text> run(s); ${mastheadKeys.length - missing.length} of ${mastheadKeys.length} masthead stud(s) are present in the hero and ${extra.length} hero rect(s) are in no masthead stud`;
  const problems = [];
  if (missing.length > 0 || extra.length > 0 || heroKeys.length !== mastheadKeys.length) {
    problems.push(`${missing.length} missing: ${missing.length === 0 ? 'none' : missing.join(' | ')}; ${extra.length} not in the masthead's drawing: ${extra.length === 0 ? 'none' : extra.join(' | ')} - the two bars are showing two different drawings, which is exactly what a mark swap produces the day the geometry is typed in more than one place`);
  }
  if (runs.length > 0) {
    problems.push(`the hero's drawing carries ${runs.length} type run(s) of its own (${runs.map((t) => `"${t}"`).join(', ')}), so it is the LOCKUP and not the glyph, and the frame reads the business name once in the heading and again in the drawing`);
  }
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: ${GLYPH_GEOMETRY_CONTRACT} -> WORLD: ${world} -> FAILURE: ${problems.join('; ')}` };
  }
  return { ok: true, message: `CONTRACT: ${GLYPH_GEOMETRY_CONTRACT} -> WORLD: ${world} -> FAILURE: none, both drawings render the same ${mastheadKeys.length} stud(s) and the hero's carries no type of its own` };
}

const judgeHeroGlyphGeometry = sealed('judgeHeroGlyphGeometry', judgeHeroGlyphGeometryRaw);

const SEALED_JUDGEMENTS = [
  ['judgeCoverHeading', judgeCoverHeading],
  ['judgeBandAlternation', judgeBandAlternation],
  ['judgeNoFlatCards', judgeNoFlatCards],
  ['judgeSingleSource', judgeSingleSource],
  ['judgeHeroPairAxis', judgeHeroPairAxis],
  ['judgeHeroPairHeights', judgeHeroPairHeights],
  ['judgeHeroPairCentred', judgeHeroPairCentred],
  ['judgeHeroPairStacks', judgeHeroPairStacks],
  ['judgeHeroNameType', judgeHeroNameType],
  ['judgeHeroGlyphGeometry', judgeHeroGlyphGeometry],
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

// ===========================================================================
// THE HERO PAIR, measured on the rendered front page.
//
// Five rendered contracts and one geometry contract. Everything about the
// glyph is DRIVING: there is no drawing in the hero on this tree at all, so
// every rod that needs one fails on the reading rather than on the threshold,
// and the failure names the census it reached that verdict over. The one
// exception is written down where it sits: the name-as-type count PINS
// today's single h1 rather than driving anything, and it is here because it is
// the contract that stops the implementation reaching for the lockup.
// ===========================================================================

test('front page look: the hero sets the mark glyph and the text block side by side on ONE axis at 1440x900, measured as an overlap of their vertical extents and a horizontal separation rather than as DOM adjacency', async () => {
  const snap = await heroSnapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeroPairAxis(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('front page look: the mark glyph and the text block render at the same size at 1440x900, their heights within 15 percent of the taller of the two', async () => {
  const snap = await heroSnapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeroPairHeights(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('front page look: the glyph and the text block, taken as one pair, sit centred in the hero frame at 1440x900 within 5 percent of the frame on BOTH axes', async () => {
  const snap = await heroSnapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeroPairCentred(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('front page look: at 390x844 the pair STACKS - the glyph lies entirely above the text block and the two share a centre line', async () => {
  const snap = await heroSnapshotAt(HOME, MOBILE, `${HOME_LABEL}, on the phone`);
  const verdict = judgeHeroPairStacks(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('front page look: the hero carries exactly one rendering of the company name as type at 1440x900, counting an svg <text> run as type a reader sees', async () => {
  const snap = await heroSnapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeroNameType(snap);
  assert.ok(verdict.ok, verdict.message);
});

test('front page look: the drawing beside the hero text is the GLYPH and not the lockup - the same stud set the masthead renders, compared as a set, and no type run of its own', async () => {
  const snap = await heroSnapshotAt(HOME, NARROW, HOME_LABEL);
  const verdict = judgeHeroGlyphGeometry(snap);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// Control rods for the six hero judgements. Every one is driven over a fixture
// page in the SAME real browser, so what each rod catches and what it passes is
// a thing that fired rather than a thing a comment claims.
//
// THE FIXTURE STUDS ARE NOT THE CLIENT'S. Three invented rects stand in for the
// nine, on purpose: these rods compare the hero's set against the MASTHEAD's
// set, so the geometry itself is arbitrary here and copying the supplied
// drawing into a test file would be a second place it is typed - which is the
// exact defect the static half of this contract forbids.
// ===========================================================================

const FIXTURE_STUDS = [
  '<rect x="1" y="2" width="3" height="40"></rect>',
  '<rect x="7" y="5" width="3" height="37"></rect>',
  '<rect x="13" y="9" width="3" height="33"></rect>',
];
const FIXTURE_STUD_MOVED = '<rect x="1" y="3" width="3" height="40"></rect>';
const FIXTURE_LOCKUP_RUNS = '<text x="64" y="30" font-size="28">GROVES</text><text x="64.5" y="43" font-size="8">RESIDENTIAL FRAMING</text>';
// The same two runs written INSIDE a 48 by 48 box, for the fixture that drops
// a wordmark into the hero. Coordinates outside the viewBox would still be
// laid out, but a run the browser clips out of the drawing is a weaker thing
// to build a control rod on than one it plainly paints.
const GLYPH_TYPE_RUNS = '<text x="2" y="28" font-size="6">GROVES</text><text x="2" y="38" font-size="4">RESIDENTIAL FRAMING</text>';

const fixtureSvg = (viewBox, inner, attrs, style) => `<svg viewBox="${viewBox}" ${attrs} style="${style}">${inner}</svg>`;
const MASTHEAD_LOCKUP = fixtureSvg('0 0 236 48', `<g>${FIXTURE_STUDS.join('')}</g>${FIXTURE_LOCKUP_RUNS}`, 'role="img" aria-label="Groves Residential Framing"', 'display:block;width:236px;height:48px;fill:currentColor');
const MASTHEAD_WITHOUT_STUDS = fixtureSvg('0 0 236 48', FIXTURE_LOCKUP_RUNS, 'role="img" aria-label="Groves Residential Framing"', 'display:block;width:236px;height:48px;fill:currentColor');

// The glyph: the same studs, a square box, and no type at all.
const heroGlyph = (studs, runs, size) => fixtureSvg('0 0 48 48', `<g>${studs.join('')}</g>${runs}`, 'aria-hidden="true"', `display:block;width:${size}px;height:${size}px;fill:currentColor`);
const GLYPH_400 = heroGlyph(FIXTURE_STUDS, '', 400);
const GLYPH_200 = heroGlyph(FIXTURE_STUDS, '', 200);
const GLYPH_WITH_WORDMARK_400 = heroGlyph(FIXTURE_STUDS, GLYPH_TYPE_RUNS, 400);
const GLYPH_REDRAWN_400 = heroGlyph([FIXTURE_STUD_MOVED, ...FIXTURE_STUDS.slice(1)], '', 400);

const textBlockFixture = (width, height) => `<div style="display:flex;flex-direction:column;justify-content:center;gap:16px;width:${width}px;height:${height}px"><p style="margin:0;font-size:14px">Sonoma, Marin and Napa Counties</p><h1 style="margin:0;font-size:64px;line-height:1">Groves Residential Framing</h1><p style="margin:0;font-size:16px">Thirty years in the trade.</p></div>`;
const TEXT_BLOCK_400 = textBlockFixture(560, 400);
const TEXT_BLOCK_PHONE = textBlockFixture(320, 300);

// One page shape, three declarations of difference: which drawing is in the
// hero, how the pair is laid out, and which masthead the header carries.
const heroFixturePage = (drawing, rowStyle, textBlock, masthead) => `<body style="margin:0;background:#111111;color:#ffffff"><header style="padding:8px"><span style="display:block">${masthead}</span></header><main style="margin:0"><section style="position:relative;width:100%;height:700px"><img src="${GIF}" alt="a cover frame" style="display:block;position:absolute;left:0;top:0;width:100%;height:100%"><div style="position:absolute;left:0;top:0;width:100%;height:100%;display:flex;${rowStyle}">${drawing}${textBlock}</div></section></main>`;

const CENTRED_ROW = 'align-items:center;justify-content:center;gap:48px';
const COLUMN = 'flex-direction:column;align-items:center;justify-content:center;gap:24px';

const PAIR_COMPOSED = heroFixturePage(GLYPH_400, CENTRED_ROW, TEXT_BLOCK_400, MASTHEAD_LOCKUP);
const PAIR_STACKED_AT_DESKTOP = heroFixturePage(GLYPH_400, COLUMN, TEXT_BLOCK_400, MASTHEAD_LOCKUP);
const PAIR_HALF_HEIGHT_GLYPH = heroFixturePage(GLYPH_200, CENTRED_ROW, TEXT_BLOCK_400, MASTHEAD_LOCKUP);
const PAIR_PUSHED_LEFT = heroFixturePage(GLYPH_400, 'align-items:center;justify-content:flex-start;gap:48px', TEXT_BLOCK_400, MASTHEAD_LOCKUP);
const HERO_WITH_NO_DRAWING = heroFixturePage('', CENTRED_ROW, TEXT_BLOCK_400, MASTHEAD_LOCKUP);
const HERO_WITH_TWO_DRAWINGS = heroFixturePage(`${GLYPH_400}<svg viewBox="0 0 10 10" aria-hidden="true" style="display:block;width:40px;height:40px"><circle cx="5" cy="5" r="4"></circle></svg>`, CENTRED_ROW, TEXT_BLOCK_400, MASTHEAD_LOCKUP);
const HERO_CARRIES_THE_LOCKUP = heroFixturePage(GLYPH_WITH_WORDMARK_400, CENTRED_ROW, TEXT_BLOCK_400, MASTHEAD_LOCKUP);
const HERO_REDRAWS_THE_MARK = heroFixturePage(GLYPH_REDRAWN_400, CENTRED_ROW, TEXT_BLOCK_400, MASTHEAD_LOCKUP);
const MASTHEAD_HAS_NO_STUDS = heroFixturePage(GLYPH_400, CENTRED_ROW, TEXT_BLOCK_400, MASTHEAD_WITHOUT_STUDS);

const PHONE_STACKED = heroFixturePage(GLYPH_200, COLUMN, TEXT_BLOCK_PHONE, MASTHEAD_LOCKUP);
const PHONE_SIDE_BY_SIDE = heroFixturePage(GLYPH_200, CENTRED_ROW, TEXT_BLOCK_PHONE, MASTHEAD_LOCKUP);
const PHONE_STACKED_OFF_AXIS = heroFixturePage(GLYPH_200, 'flex-direction:column;align-items:flex-start;justify-content:center;gap:24px', TEXT_BLOCK_PHONE, MASTHEAD_LOCKUP);

test('control rod: the side-by-side judgement passes a glyph beside the text block, catches the same two boxes stacked in a column, catches a hero carrying no drawing at all, and refuses a hero carrying two', async () => {
  const composed = await heroSnapshotAt(fixture(PAIR_COMPOSED), NARROW, 'composed-pair fixture');
  const rComposed = judgeHeroPairAxis(composed);
  assert.equal(rComposed.ok, true, `a 400px glyph beside a 400px text block, both centred on one axis, is the shape this contract asks for and must pass: ${rComposed.message}`);
  assert.match(rComposed.message, /their vertical extents overlap by 400px, which is 100 percent of the shorter box \(400px\)/, 'the passing message must report the overlap it measured and its share of the shorter box, which is the whole quantity this contract turns on');
  assert.match(rComposed.message, /their horizontal extents overlap by -48px/, 'the passing message must report the horizontal separation too, so a reader can tell a pair standing clear from a pair overlapping');

  const stacked = await heroSnapshotAt(fixture(PAIR_STACKED_AT_DESKTOP), NARROW, 'stacked-at-desktop fixture');
  const rStacked = judgeHeroPairAxis(stacked);
  assert.equal(rStacked.ok, false, `the same two boxes in a column are exactly what the operator did not ask for at this width, and must be caught: ${rStacked.message}`);
  assert.match(rStacked.message, /0 percent of vertical overlap against the 60 percent owed/, 'the failure must report the overlap share it measured against the share owed');

  // The pair above is the whole argument, so it is worth saying out loud: the
  // caught page and the passed page differ in ONE declaration.
  assert.equal(PAIR_COMPOSED.replace(CENTRED_ROW, COLUMN), PAIR_STACKED_AT_DESKTOP, 'sanity: swap the row declaration for the column declaration and the two pages must be byte-identical, or the caught page and the passed page differ in something this rod did not name');

  const none = await heroSnapshotAt(fixture(HERO_WITH_NO_DRAWING), NARROW, 'no-drawing fixture');
  const rNone = judgeHeroPairAxis(none);
  assert.equal(rNone.ok, false, "todays real shape - a hero carrying a heading and no drawing at all - must be caught rather than passing on an empty comparison");
  assert.match(rNone.message, /the hero carries 0 painted drawing\(s\) where exactly 1 is needed/, 'the empty failure must report its own denominator');

  const two = await heroSnapshotAt(fixture(HERO_WITH_TWO_DRAWINGS), NARROW, 'two-drawings fixture');
  const rTwo = judgeHeroPairAxis(two);
  assert.equal(rTwo.ok, false, 'two painted drawings in the hero make "the glyph" ambiguous, and measuring an arbitrary one of them must not read as a pass');
  assert.match(rTwo.message, /the hero carries 2 painted drawing\(s\)/, 'the ambiguity failure must report how many drawings it found');
});

test('control rod: the same-size judgement passes two 400px boxes, catches a glyph at half the text block height, and reports both heights and the share between them', async () => {
  const composed = await heroSnapshotAt(fixture(PAIR_COMPOSED), NARROW, 'composed-pair fixture');
  const rComposed = judgeHeroPairHeights(composed);
  assert.equal(rComposed.ok, true, `a glyph rendered at the text block's own height is the shape this contract asks for and must pass: ${rComposed.message}`);
  assert.match(rComposed.message, /renders 400px tall and the text block 400px tall, a difference of 0px, which is 0 percent of the taller box \(400px\)/, 'the passing message must print both measured heights, their difference and its share of the taller box');

  const half = await heroSnapshotAt(fixture(PAIR_HALF_HEIGHT_GLYPH), NARROW, 'half-height-glyph fixture');
  const rHalf = judgeHeroPairHeights(half);
  assert.equal(rHalf.ok, false, `a glyph at half the height of the type beside it is not "same size" and must be caught: ${rHalf.message}`);
  assert.match(rHalf.message, /renders 200px tall and the text block 400px tall/, 'the failure must print both measured heights, not merely that they differ');
  assert.match(rHalf.message, /50 percent apart against the 15 percent allowed/, 'the failure must name the tolerance it was measured against, stated as a percentage');

  assert.equal(PAIR_COMPOSED.replace(GLYPH_400, GLYPH_200), PAIR_HALF_HEIGHT_GLYPH, 'sanity: the caught page and the passed page must differ only in the size the glyph is drawn at');

  // The tolerance has to be a real gate in BOTH directions: it must not be so
  // wide that half a text block passes, and not so tight that the composed pair
  // fails. The two verdicts above are that proof, and this states the middle.
  const axis = judgeHeroPairAxis(half);
  assert.equal(axis.ok, true, `the half-height glyph still stands BESIDE the text block, so the axis rod must pass it: that is what proves the two rods measure different things rather than one of them being decoration: ${axis.message}`);
});

test('control rod: the centring judgement passes a pair centred in its cover, catches the same pair pushed to the left edge, names the frame it measured against, and refuses a frame with no area', async () => {
  const composed = await heroSnapshotAt(fixture(PAIR_COMPOSED), NARROW, 'composed-pair fixture');
  const rComposed = judgeHeroPairCentred(composed);
  assert.equal(rComposed.ok, true, `a pair centred on both axes of the cover it sits on is the instruction, and must pass: ${rComposed.message}`);
  assert.match(rComposed.message, /the frame is the cover picture img/, 'the passing message must name the frame it measured against, because a centring verdict means nothing without the box it was measured in');
  assert.match(rComposed.message, /chosen out of 1 qualifying picture\(s\) by its overlap with the pair/, 'the passing message must report how the frame was chosen and out of how many, so it is visible that the frame was not selected by the offset being judged');

  const pushed = await heroSnapshotAt(fixture(PAIR_PUSHED_LEFT), NARROW, 'pair-pushed-left fixture');
  const rPushed = judgeHeroPairCentred(pushed);
  assert.equal(rPushed.ok, false, `a pair sitting against the left edge of the frame is not centred in the hero and must be caught: ${rPushed.message}`);
  assert.match(rPushed.message, /off horizontally against the 5 percent allowed/, 'the failure must name the tolerance it was measured against');
  assert.match(rPushed.message, /off centre by 216px horizontally/, 'the failure must print the offset it measured in pixels, so a reader can act on it without opening a browser');

  // Vertical centring is half the contract and has to fire on its own, or a
  // pair centred across and sitting high would pass on the strength of one axis.
  const high = judgeHeroPairCentred({
    ...composed,
    glyph: { ...composed.glyph, box: { ...composed.glyph.box, top: 0, bottom: 400 } },
    textBlock: { ...composed.textBlock, box: { ...composed.textBlock.box, top: 0, bottom: 400 } },
  });
  assert.equal(high.ok, false, 'a pair centred horizontally and sitting at the top of the frame must be caught by the vertical half of this contract');
  assert.match(high.message, /off vertically against the 5 percent allowed/, 'the vertical failure must name its own tolerance');

  const noFrame = judgeHeroPairCentred({ ...composed, covers: [], hero: { ...composed.hero, box: { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 } } });
  assert.equal(noFrame.ok, false, 'a frame with no area has no centre, and a verdict computed against it would be a comparison against nothing');
  assert.match(noFrame.message, /a frame with no area cannot have a centre/, 'the empty-frame failure must say why no offset was computed');
});

test('control rod: the stack judgement passes a glyph above the text block at 390x844, catches the two side by side at that width, and catches a stack whose centre lines disagree', async () => {
  const stacked = await heroSnapshotAt(fixture(PHONE_STACKED), MOBILE, 'stacked-phone fixture');
  const rStacked = judgeHeroPairStacks(stacked);
  assert.equal(rStacked.ok, true, `a glyph above a text block, both on one centre line, is the shape the phone is owed and must pass: ${rStacked.message}`);
  assert.match(rStacked.message, /their centre lines are 0px apart against the 15.6px allowed/, 'the passing message must report the centre-line difference and the tolerance it was measured against at this viewport');

  const beside = await heroSnapshotAt(fixture(PHONE_SIDE_BY_SIDE), MOBILE, 'side-by-side-phone fixture');
  const rBeside = judgeHeroPairStacks(beside);
  assert.equal(rBeside.ok, false, `a side by side at 390 leaves the h1 a fraction of the column and must be caught: ${rBeside.message}`);
  assert.match(rBeside.message, /the glyph does not lie entirely above the text block/, 'the failure must say which half of the stack contract broke');

  assert.equal(PHONE_STACKED.replace(COLUMN, CENTRED_ROW), PHONE_SIDE_BY_SIDE, 'sanity: the caught page and the passed page must differ only in the direction declaration');

  const offAxis = await heroSnapshotAt(fixture(PHONE_STACKED_OFF_AXIS), MOBILE, 'off-axis-phone fixture');
  const rOffAxis = judgeHeroPairStacks(offAxis);
  assert.equal(rOffAxis.ok, false, `a glyph stacked above the text block but hung off its left edge shares no centre line with it, and the "both centred" half of this contract has to fire on its own: ${rOffAxis.message}`);
  assert.match(rOffAxis.message, /centre lines are 60px apart/, 'the off-axis failure must print the distance it measured');
});

test('control rod: the name-as-type count passes a hero whose only rendering of the name is its heading, catches the full lockup dropped beside that heading, does not count the masthead lockup outside the hero, and refuses a hero with no rendered text', async () => {
  const composed = await heroSnapshotAt(fixture(PAIR_COMPOSED), NARROW, 'composed-pair fixture');
  const rComposed = judgeHeroNameType(composed);
  assert.equal(rComposed.ok, true, `a heading and a glyph that draws no type is one rendering of the name, which is the shape this contract asks for: ${rComposed.message}`);
  assert.match(rComposed.message, /of which 0 sit inside an svg <text> run/, 'the passing message must report how much of the hero text came from a drawing, because that is the number the lockup would move');
  assert.match(rComposed.message, /the name appears 1 time\(s\)/, 'the passing message must report the count it reached');

  // THE POINT of scoping this count to the hero: the masthead in the same
  // fixture draws GROVES and RESIDENTIAL FRAMING as type, and it is not in the
  // hero, so it must not count. A rod that pooled the document would red on a
  // page that is correct.
  assert.equal(composed.masthead.lockup.textRuns.length, 2, `the fixture masthead must actually render its two type runs, or the claim that they were not counted measures nothing; it renders ${composed.masthead.lockup.textRuns.length}`);

  const lockupInHero = await heroSnapshotAt(fixture(HERO_CARRIES_THE_LOCKUP), NARROW, 'lockup-in-the-hero fixture');
  const rLockup = judgeHeroNameType(lockupInHero);
  assert.equal(rLockup.ok, false, `the whole lockup set beside a heading that already reads the name says it twice in one frame, and that is the substitution this contract exists to catch: ${rLockup.message}`);
  assert.match(rLockup.message, /the name appears 2 time\(s\)/, 'the failure must report the count it measured');
  assert.match(rLockup.message, /of which 2 sit inside an svg <text> run/, 'the failure must report that the second rendering came from a drawing, which is the thing an innerText-blind rod would have missed');

  assert.equal(PAIR_COMPOSED.replace(GLYPH_400, GLYPH_WITH_WORDMARK_400), HERO_CARRIES_THE_LOCKUP, 'sanity: the caught page and the passed page must differ only in whether the drawing carries the two type runs');

  const empty = judgeHeroNameType({ ...composed, heroText: { chars: 0, nodes: 0, hiddenNodes: 0, svgRunNodes: 0, occurrences: 0, carriers: [] } });
  assert.equal(empty.ok, false, 'a hero that renders no painted text at all was not measured, and a count of zero over an empty reading must not read as a pass');
  assert.match(empty.message, /a hero that renders no painted text at all was not measured/, 'the empty failure must say why it concluded nothing');
});

test('control rod: the glyph-geometry judgement passes a hero drawing that renders the masthead drawing\'s own studs, catches one that moved a stud by a single unit, catches the lockup by the type runs it carries, and refuses a masthead with no studs to compare against', async () => {
  const composed = await heroSnapshotAt(fixture(PAIR_COMPOSED), NARROW, 'composed-pair fixture');
  const rComposed = judgeHeroGlyphGeometry(composed);
  assert.equal(rComposed.ok, true, `the same studs in a square box, with no type of its own, is the glyph this contract asks for: ${rComposed.message}`);
  assert.match(rComposed.message, /3 of 3 masthead stud\(s\) are present in the hero and 0 hero rect\(s\) are in no masthead stud/, 'the passing message must report both sides of its own denominator');

  const redrawn = await heroSnapshotAt(fixture(HERO_REDRAWS_THE_MARK), NARROW, 'redrawn-glyph fixture');
  const rRedrawn = judgeHeroGlyphGeometry(redrawn);
  assert.equal(rRedrawn.ok, false, `a stud moved by a single unit means the two bars are showing two different drawings, which is what a mark swap produces the day the geometry is typed in two places: ${rRedrawn.message}`);
  assert.match(rRedrawn.message, /1 missing: x=1,y=2,w=3,h=40/, 'the failure must name the stud the hero lost, by geometry');
  assert.match(rRedrawn.message, /1 not in the masthead's drawing: x=1,y=3,w=3,h=40/, 'the failure must name the geometry that is in no masthead stud');

  const lockup = await heroSnapshotAt(fixture(HERO_CARRIES_THE_LOCKUP), NARROW, 'lockup-in-the-hero fixture');
  const rLockup = judgeHeroGlyphGeometry(lockup);
  assert.equal(rLockup.ok, false, 'a hero drawing carrying the wordmark is the LOCKUP, and the studs agreeing must not carry it to a pass');
  assert.match(rLockup.message, /carries 2 type run\(s\) of its own \("GROVES", "RESIDENTIAL FRAMING"\)/, 'the failure must quote the runs that make it a lockup');

  const noStuds = await heroSnapshotAt(fixture(MASTHEAD_HAS_NO_STUDS), NARROW, 'studless-masthead fixture');
  const rNoStuds = judgeHeroGlyphGeometry(noStuds);
  assert.equal(rNoStuds.ok, false, 'a masthead rendering no studs offers nothing to agree with, and a set comparison against an empty set would pass whatever the hero drew');
  assert.match(rNoStuds.message, /the masthead offers 0 stud\(s\) to compare against/, 'the empty failure must report its own denominator');

  // The selection is not the guard: the masthead drawing is chosen by its
  // accessible name and judged on its geometry, so this rod cannot arrange the
  // agreement it reports.
  assert.match(rComposed.message, /accessible name "Groves Residential Framing"/, 'the message must show which drawing was selected and on what, so a reader can see the selection was not made on the value being guarded');
});
