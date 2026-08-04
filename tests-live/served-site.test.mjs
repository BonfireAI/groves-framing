// LIVE rod (RED): measured against a RUNNING stack, over real HTTP.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker and no network. This file is deliberately
// outside that glob. Run it directly against a booted stack:
//   node --test --test-reporter=tap tests-live/served-site.test.mjs
// Base url comes from GROVES_BASE_URL, defaulting to http://localhost:8080.
// node:http only, no dependencies.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, every assertion here
// FAILS LOUDLY. A skip records no measurement and prints next to a pass;
// an unmeasured site is a failed measurement, not an excused one. There is
// one assertion at the bottom that reads this file's own source and proves
// no skip construct was smuggled in.
//
// The trap this rod exists to escape, measured on the running stack today:
// asserting "GET /projects/ returns 200" PASSES on a site where /projects/
// does not exist, because permalinks are plain and EVERY url returns the
// homepage bytes. /projects/, /contact/, /a/b/c/d/ and a slug invented to
// be impossible all returned HTTP 200 and the same 50094 bytes. A status
// code here is vacuous by construction.
//
// So every routing assertion below carries a MUST-NOT-EXIST CONTROL: a slug
// that cannot correspond to any real page is requested too, and a mapped
// page counts as resolved only if its response DIFFERS from that control's.
// If they are identical, routing does not exist and the assertion fails.
// That control is the whole difference between a measurement and a
// decoration.
//
// THE SECOND HOLE, measured by hand and the reason this file grew.
// This rod passed 8 of 8 against a served nav that listed every single item
// TWICE. The wpcli runner re-executes on every "docker compose up", and its
// menu guards read a WP-CLI flag the list subcommands reject, so each guard
// matches nothing and the add it guards runs again: 13 menu items after one
// pass, 26 after two, and the served nav carried the whole mapped list twice
// over. The old navigation assertion - "carries real menu items and never
// the string Sample Page" - is TRUE of that doubled nav in BOTH halves, so
// it reported green over the defect. Idempotence is a property only a second
// boot can expose and only a duplicate check can name. The no-duplicate
// assertion below is the one that names it.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';

// No MAP.md exists in this worktree, so this constant IS the page map for
// the live rod. It is the single place the route list lives in this file:
// if the real map differs, correct it here only, and correct the matching
// constant at the top of tests/provisioning-and-identity.test.mjs. The
// homepage is included on purpose - today it is byte-identical to every
// other url, which is precisely the defect being measured.
// Corrected by the conductor against MAP.md, which is authoritative for every
// page name. Thirteen routes: the front page plus the twelve real pages. Six
// are the six declared services, and no service name outside those six may
// ever appear: the mockup's "Barns & Outbuildings" and "Repair & Restoration"
// were invented groupings and MAP.md vetoes both by name.
const MAPPED_ROUTES = [
  { label: 'home', path: '/' },
  { label: 'framing', path: '/framing/' },
  { label: 'rough-carpentry', path: '/rough-carpentry/' },
  { label: 'remodelling', path: '/remodelling/' },
  { label: 'foundations', path: '/foundations/' },
  { label: 'grading', path: '/grading/' },
  { label: 'siding', path: '/siding/' },
  { label: 'projects', path: '/projects/' },
  { label: 'merch', path: '/merch/' },
  { label: 'the-crew', path: '/the-crew/' },
  { label: 'work-with-us', path: '/work-with-us/' },
  { label: 'contact', path: '/contact/' },
  { label: 'licence-and-terms', path: '/licence-and-terms/' },
];

// A slug chosen so that no real page can ever answer it. Its response is
// the control every routing comparison is made against.
const MUST_NOT_EXIST_PATH = '/zzz-this-page-cannot-exist-4471/';

const CLIENT_NAME = 'Groves Residential Framing';
const FALLBACK_PAGE_STRING = 'Sample Page';

const REQUEST_TIMEOUT_MS = 15000;
const MAX_REDIRECTS = 3;

// --- transport -------------------------------------------------------------

function requestOnce(target) {
  return new Promise((resolve, reject) => {
    const url = new URL(target, BASE_URL);
    const req = http.get(
      {
        hostname: url.hostname,
        port: url.port || 80,
        path: `${url.pathname}${url.search}`,
        headers: { 'user-agent': 'groves-live-rod' },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          resolve({ status: res.statusCode, location: res.headers.location || null, body, bytes: Buffer.byteLength(body) });
        });
        res.on('error', reject);
      },
    );
    req.setTimeout(REQUEST_TIMEOUT_MS, () => { req.destroy(new Error(`no response from ${BASE_URL} within ${REQUEST_TIMEOUT_MS}ms`)); });
    req.on('error', reject);
  });
}

// Follows a bounded number of redirects, because a canonical 301 to a
// trailing slash is legitimate routing, and reports the chain it walked.
async function fetchFollowing(target) {
  const chain = [];
  let current = target;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const res = await requestOnce(current);
    chain.push(`${current} -> ${res.status}`);
    if (res.status >= 300 && res.status < 400 && res.location) {
      current = res.location;
      continue;
    }
    return { ...res, path: target, finalPath: current, chain };
  }
  return { status: 508, location: null, body: '', bytes: 0, path: target, finalPath: current, chain };
}

// Loud on failure, never silent, never a skip.
async function fetchOrFail(target) {
  let result = null;
  let failure = null;
  try {
    result = await fetchFollowing(target);
  } catch (err) {
    failure = err;
  }
  if (failure !== null) {
    assert.fail(`the stack at ${BASE_URL} did not answer ${target}: ${failure.message}. This rod does not skip: an unmeasured site is a failed measurement, not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
  }
  return result;
}

// --- pure comparison helpers (control-rodded below) ------------------------

// A short, stable fingerprint so failure messages can show that two bodies
// are the same without printing fifty kilobytes of HTML.
function fingerprint(text) {
  let h = 5381;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}
function describeResponse(res) {
  return `${res.bytes} bytes, fingerprint ${fingerprint(res.body)}`;
}

// Every mapped route must answer 200 AND differ from the must-not-exist
// control. Nothing here selects the routes by the property being guarded:
// all of them are compared and all of them are counted.
function distinctFromControl(pages, control) {
  if (!Array.isArray(pages) || pages.length === 0) return { ok: false, message: 'compared 0 mapped route(s) against the must-not-exist control - examining nothing is not a pass' };
  if (!control || typeof control.body !== 'string' || control.body.length === 0) {
    return { ok: false, message: `the must-not-exist control at ${control ? control.path : 'no path'} returned an empty body, so there is nothing to compare against and the comparison below would be vacuous` };
  }
  const controlPrint = fingerprint(control.body);
  const problems = [];
  for (const p of pages) {
    if (p.status !== 200) { problems.push(`${p.label} (${p.path}) answered HTTP ${p.status}`); continue; }
    if (fingerprint(p.body) === controlPrint && p.body === control.body) {
      problems.push(`${p.label} (${p.path}) returned exactly the control's bytes (${describeResponse(p)}), so it is not a page - the server is answering every url with the same document`);
    }
  }
  if (problems.length > 0) {
    return { ok: false, message: `compared ${pages.length} mapped route(s) against the must-not-exist control ${control.path} (${describeResponse(control)}), ${pages.length - problems.length} of ${pages.length} resolved to their own content; failures: ${problems.join('; ')}` };
  }
  return { ok: true, message: `compared ${pages.length} mapped route(s) against the must-not-exist control ${control.path} (${describeResponse(control)}), all ${pages.length} answered 200 with content of their own` };
}

// The mapped routes must also differ from EACH OTHER. All-identical is the
// real shape of this site today, and it is invisible to any per-url check.
function pairwiseDistinct(pages) {
  if (!Array.isArray(pages) || pages.length < 2) return { ok: false, message: `compared ${Array.isArray(pages) ? pages.length : 0} mapped route(s) pairwise - fewer than two routes means 0 pairs, and examining nothing is not a pass` };
  const pairCount = (pages.length * (pages.length - 1)) / 2;
  const collisions = [];
  for (let i = 0; i < pages.length; i += 1) {
    for (let j = i + 1; j < pages.length; j += 1) {
      if (pages[i].body === pages[j].body) collisions.push(`${pages[i].label} (${pages[i].path}) and ${pages[j].label} (${pages[j].path}) are byte-identical (${describeResponse(pages[i])})`);
    }
  }
  if (collisions.length > 0) {
    return { ok: false, message: `compared ${pages.length} mapped route(s) over ${pairCount} pair(s), ${collisions.length} pair(s) are byte-identical: ${collisions.join('; ')}` };
  }
  return { ok: true, message: `compared ${pages.length} mapped route(s) over ${pairCount} pair(s), 0 pair(s) are byte-identical` };
}

// --- served markup extractors ---------------------------------------------

function navRegions(html) {
  return [...String(html || '').matchAll(/<nav\b[\s\S]*?<\/nav>/gi)].map((m) => m[0]);
}
function headerRegions(html) {
  return [...String(html || '').matchAll(/<header\b[\s\S]*?<\/header>/gi)].map((m) => m[0]);
}
function documentTitle(html) {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(String(html || ''));
  return m ? m[1].trim() : null;
}
function svgElements(html) {
  return [...String(html || '').matchAll(/<svg\b[\s\S]*?<\/svg>/gi)].map((m) => m[0]);
}
function svgUsesCurrentColorFill(svg) {
  return /fill\s*[:=]\s*["']?\s*currentColor/i.test(svg);
}
function svgAccessibleName(svg) {
  if (/aria-hidden\s*=\s*["']true["']/i.test(svg)) return null;
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(svg);
  if (title && title[1].trim() !== '') return title[1].trim();
  const label = /aria-label\s*=\s*["']([^"']+)["']/i.exec(svg);
  if (label && label[1].trim() !== '') return label[1].trim();
  return null;
}
function evaluateServedMark(html, businessWord) {
  const headers = headerRegions(html);
  if (headers.length === 0) return { ok: false, message: `examined the served homepage (${String(html || '').length} bytes): 0 <header> element(s) - there is no header region to look in, so nothing was measured` };
  const svgs = headers.flatMap(svgElements);
  if (svgs.length === 0) return { ok: false, message: `examined ${headers.length} served <header> element(s): 0 inline <svg> element(s) - the served header carries no mark` };
  const good = [];
  const problems = [];
  for (const svg of svgs) {
    const issues = [];
    if (!svgUsesCurrentColorFill(svg)) issues.push('carries no fill:currentColor');
    const name = svgAccessibleName(svg);
    if (name === null) issues.push('has no accessible name (no non-empty <title> child, no aria-label, or hidden with aria-hidden="true")');
    else if (!name.toLowerCase().includes(businessWord.toLowerCase())) issues.push(`has the accessible name "${name}", which does not name the business`);
    if (issues.length === 0) good.push(name);
    else problems.push(issues.join(' and '));
  }
  if (good.length === 0) return { ok: false, message: `examined ${headers.length} served <header> element(s) containing ${svgs.length} inline <svg> element(s), 0 carry both fill:currentColor and an accessible name naming the business - ${problems.join(' | ')}` };
  return { ok: true, message: `examined ${headers.length} served <header> element(s) containing ${svgs.length} inline <svg> element(s), ${good.length} carry fill:currentColor and an accessible name (${good.map((n) => `"${n}"`).join(', ')})` };
}

// --- navigation entries: the shape a second boot exposes -------------------

// One entry per anchor inside a markup fragment, reduced to the only two
// things a reader can tell apart: the visible label and the target. Inner
// markup is stripped because wp:navigation wraps every label in a span, and
// the label a reader compares is text.
function anchorsIn(fragment) {
  const out = [];
  for (const m of String(fragment || '').matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
    const href = /href\s*=\s*["']([^"']*)["']/i.exec(m[1]);
    const label = m[2].replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
    out.push({ label, href: href ? href[1] : null });
  }
  return out;
}

// Grouped per <nav> region on purpose. Duplication WITHIN one navigation is
// the defect; the same label appearing in a header nav and in a separate
// footer nav is ordinary design, and pooling the regions would report that as
// a defect it is not.
function navLinkGroups(html) {
  const regions = navRegions(html);
  return regions.map((nav, i) => ({ region: `<nav> #${i + 1} of ${regions.length}`, links: anchorsIn(nav) }));
}

// Two hrefs that differ only by a trailing slash address the same page, so
// they are the same entry for this comparison. The bare origin and "/" keep
// their single character rather than collapsing to nothing.
function normaliseHref(href) {
  if (typeof href !== 'string') return null;
  const t = href.trim();
  if (t === '') return null;
  return t.length > 1 && t.endsWith('/') ? t.slice(0, -1) : t;
}

function repeatedValues(values) {
  const counts = new Map();
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
  const repeated = [];
  for (const [v, n] of counts) if (n > 1) repeated.push(`"${v}" x${n}`);
  return { distinct: counts.size, repeated };
}

// Nothing here selects the links by the property being guarded: every link in
// every nav region is examined and counted, repeated or not, and the count is
// the denominator the message reports. Zero regions, zero links, or links
// carrying nothing comparable all FAIL: an empty comparison is not a pass.
function noDuplicateNavEntries(groups) {
  if (!Array.isArray(groups) || groups.length === 0) {
    return { ok: false, message: 'examined 0 <nav> region(s) on the served homepage - there is no navigation to compare, and examining nothing is not a pass' };
  }
  const total = groups.reduce((n, g) => n + (Array.isArray(g.links) ? g.links.length : 0), 0);
  if (total === 0) {
    return { ok: false, message: `examined ${groups.length} <nav> region(s) on the served homepage carrying 0 link(s) in total - there is nothing to compare, and examining nothing is not a pass` };
  }
  let labelCount = 0;
  let hrefCount = 0;
  const problems = [];
  for (const g of groups) {
    const links = Array.isArray(g.links) ? g.links : [];
    const labels = links.map((l) => String(l && l.label ? l.label : '').trim()).filter((l) => l !== '');
    const hrefs = links.map((l) => normaliseHref(l && l.href)).filter((h) => h !== null);
    labelCount += labels.length;
    hrefCount += hrefs.length;
    const labelReport = repeatedValues(labels);
    const hrefReport = repeatedValues(hrefs);
    if (labelReport.repeated.length > 0) problems.push(`${g.region} repeats ${labelReport.repeated.length} label(s) across its ${links.length} link(s): ${labelReport.repeated.join(', ')}`);
    if (hrefReport.repeated.length > 0) problems.push(`${g.region} repeats ${hrefReport.repeated.length} href(s) across its ${links.length} link(s): ${hrefReport.repeated.join(', ')}`);
  }
  const denominator = `examined ${groups.length} <nav> region(s) on the served homepage carrying ${total} link(s) in total, of which ${labelCount} carry a non-empty label and ${hrefCount} a non-empty href`;
  if (labelCount === 0 && hrefCount === 0) {
    return { ok: false, message: `${denominator} - no link carries either a label or a target, so there is nothing to compare and this must not read as a pass` };
  }
  if (problems.length > 0) {
    return { ok: false, message: `${denominator}: ${problems.join('; ')} - the navigation lists the same entry more than once, which is exactly what a runner whose menu guards fail open produces when it re-executes on a second "docker compose up", and it is invisible to any assertion that only asks whether the nav carries real items` };
  }
  return { ok: true, message: `${denominator}: every label and every href appears exactly once in its own region` };
}

// --- the live assertions ---------------------------------------------------

test('served site: the stack answers at the base url and the must-not-exist control slug returns a body, so every comparison below has a real control to measure against', async () => {
  const control = await fetchOrFail(MUST_NOT_EXIST_PATH);
  assert.ok(control.bytes > 0, `the must-not-exist control ${MUST_NOT_EXIST_PATH} returned ${control.bytes} bytes over chain ${control.chain.join(' | ')} - with an empty control every routing comparison below would be vacuous`);
});

test('served site: every mapped route answers 200 with content DISTINCT from the must-not-exist control slug, so a url resolves to a page instead of to the homepage bytes', async () => {
  const control = await fetchOrFail(MUST_NOT_EXIST_PATH);
  const pages = [];
  for (const route of MAPPED_ROUTES) {
    const res = await fetchOrFail(route.path);
    pages.push({ label: route.label, path: route.path, status: res.status, body: res.body, bytes: res.bytes });
  }
  const verdict = distinctFromControl(pages, { path: MUST_NOT_EXIST_PATH, status: control.status, body: control.body, bytes: control.bytes });
  assert.ok(verdict.ok, verdict.message);
});

test('served site: the mapped routes are distinct from EACH OTHER, because a site that answers every url with one identical document passes every per-url status check and has no routing at all', async () => {
  const pages = [];
  for (const route of MAPPED_ROUTES) {
    const res = await fetchOrFail(route.path);
    pages.push({ label: route.label, path: route.path, status: res.status, body: res.body, bytes: res.bytes });
  }
  const verdict = pairwiseDistinct(pages);
  assert.ok(verdict.ok, verdict.message);
});

test('served site: the served navigation carries real menu items and never the string "Sample Page", which is what wp:navigation falls back to when no menu exists', async () => {
  const home = await fetchOrFail('/');
  const navs = navRegions(home.body);
  assert.ok(navs.length > 0, `examined the served homepage (${home.bytes} bytes): 0 <nav> element(s) - there is no navigation region to inspect, so nothing was measured and this is not a pass`);
  const offenders = navs.filter((n) => n.includes(FALLBACK_PAGE_STRING));
  assert.equal(offenders.length, 0, `examined ${navs.length} served <nav> element(s), ${offenders.length} contain the string "${FALLBACK_PAGE_STRING}" - no menu exists, so the navigation block is listing published pages and showing WordPress's own sample content to the client`);
});

test('served site: the served navigation contains no duplicate entries, because a runner whose menu guards fail open appends the whole menu again on every boot and a nav listing every item twice still carries real items and still never says Sample Page', async () => {
  const home = await fetchOrFail('/');
  const groups = navLinkGroups(home.body);
  const verdict = noDuplicateNavEntries(groups);
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL}, homepage ${home.bytes} bytes)`);
});

test('served site: the served <title> carries the clients full name, because the install title is what the reader and every search result sees', async () => {
  const home = await fetchOrFail('/');
  const title = documentTitle(home.body);
  assert.ok(title !== null, `examined the served homepage (${home.bytes} bytes): no <title> element at all`);
  assert.ok(title.includes(CLIENT_NAME), `the served <title> is "${title}", which does not carry the client's full name "${CLIENT_NAME}" (examined 1 <title> element on the homepage, ${home.bytes} bytes)`);
});

test('served site: the served header carries the inline mark svg with fill:currentColor and an accessible name naming the business', async () => {
  const home = await fetchOrFail('/');
  const verdict = evaluateServedMark(home.body, 'Groves');
  assert.ok(verdict.ok, verdict.message);
});

test('control rod: distinctFromControl and pairwiseDistinct catch todays real all-identical shape, pass a genuinely routed fixture, catch a non-200, refuse an empty control, and fail rather than pass when fewer than two routes are compared', () => {
  const sameBody = '<html><head><title>Groves</title></head><body>homepage</body></html>';
  const identical = MAPPED_ROUTES.map((r) => ({ label: r.label, path: r.path, status: 200, body: sameBody, bytes: sameBody.length }));
  const control = { path: MUST_NOT_EXIST_PATH, status: 200, body: sameBody, bytes: sameBody.length };

  const r1 = distinctFromControl(identical, control);
  assert.equal(r1.ok, false, 'todays real shape - every url answering 200 with the identical homepage bytes - must be caught, even though every status code is 200');
  assert.match(r1.message, /returned exactly the control's bytes/, 'the failure must say the response equalled the control, not merely that something was wrong');
  assert.match(r1.message, new RegExp(`compared ${MAPPED_ROUTES.length} mapped route\\(s\\)`), 'the failure must report its own denominator');

  const r2 = pairwiseDistinct(identical);
  assert.equal(r2.ok, false, 'todays real shape must also be caught pairwise: all routes byte-identical to each other');
  assert.match(r2.message, /pair\(s\) are byte-identical/, 'the pairwise failure must name the collisions it found');

  const routed = MAPPED_ROUTES.map((r, i) => ({ label: r.label, path: r.path, status: 200, body: `<html><head><title>${r.label} - ${CLIENT_NAME}</title></head><body>page ${i}</body></html>`, bytes: 40 + i }));
  const notFound = { path: MUST_NOT_EXIST_PATH, status: 404, body: '<html><head><title>Not found</title></head><body>nothing here</body></html>', bytes: 60 };
  assert.equal(distinctFromControl(routed, notFound).ok, true, `sanity: a genuinely routed site must pass, got: ${distinctFromControl(routed, notFound).message}`);
  assert.equal(pairwiseDistinct(routed).ok, true, `sanity: routes with their own content must pass pairwise, got: ${pairwiseDistinct(routed).message}`);

  const oneBroken = [...routed.slice(0, routed.length - 1), { ...routed[routed.length - 1], status: 500 }];
  const r3 = distinctFromControl(oneBroken, notFound);
  assert.equal(r3.ok, false, 'a route answering a non-200 must be caught even when its body differs from the control');
  assert.match(r3.message, /answered HTTP 500/, 'the failure must report the status it actually saw');

  const emptyControl = distinctFromControl(routed, { path: MUST_NOT_EXIST_PATH, status: 200, body: '', bytes: 0 });
  assert.equal(emptyControl.ok, false, 'an empty control body makes every comparison vacuous and must fail rather than pass everything');
  assert.match(emptyControl.message, /vacuous/, 'the failure must say why the comparison could not be trusted');

  const zero = distinctFromControl([], control);
  assert.equal(zero.ok, false, 'zero routes compared must fail, not pass quietly');
  assert.match(zero.message, /compared 0 mapped route\(s\)/, 'the zero-compared failure must report its own denominator');
  const one = pairwiseDistinct([routed[0]]);
  assert.equal(one.ok, false, 'a single route yields 0 pairs, and a pairwise check over 0 pairs must fail rather than pass quietly');
  assert.match(one.message, /0 pairs/, 'the failure must say the pair count it had to work with');
});

test('control rod: noDuplicateNavEntries catches todays real doubled nav and names the duplicates, passes a clean single-pass nav, catches two entries that differ only by a trailing slash, refuses a nav with zero links, refuses links carrying nothing comparable, and does not report a lone link as a duplicate of itself', () => {
  // Derived from MAPPED_ROUTES rather than hardcoded, so this fixture can
  // never drift out of step with the route set the rest of the file measures.
  const cleanEntries = MAPPED_ROUTES.map((r) => ({ label: r.label, href: `http://localhost:8080${r.path}` }));
  const navHtml = (entries) => `<nav class="wp-block-navigation"><ul class="wp-block-navigation__container">${entries
    .map((e) => `<li class="wp-block-navigation-item"><a class="wp-block-navigation-item__content" href="${e.href}"><span class="wp-block-navigation-item__label">${e.label}</span></a></li>`)
    .join('')}</ul></nav>`;

  // Todays real shape: one pass of the runner, then a second, and the whole
  // mapped list is in the menu twice. 13 items become 26.
  const doubled = navLinkGroups(`<html><body>${navHtml([...cleanEntries, ...cleanEntries])}</body></html>`);
  assert.equal(doubled.length, 1, `the extractor must find the one <nav> region in the fixture, found ${doubled.length}`);
  assert.equal(doubled[0].links.length, MAPPED_ROUTES.length * 2, `the extractor must pull every anchor out of the doubled nav: expected ${MAPPED_ROUTES.length * 2}, got ${doubled[0].links.length} - a comparison over links the extractor never saw would be vacuous`);
  const r1 = noDuplicateNavEntries(doubled);
  assert.equal(r1.ok, false, 'todays real shape - the whole menu appended a second time, 26 links where 13 belong - must be caught, even though every link is a real menu item and not one of them says Sample Page');
  assert.match(r1.message, /repeats \d+ label\(s\)/, 'the failure must say how many labels were repeated');
  assert.match(r1.message, /repeats \d+ href\(s\)/, 'the failure must say how many hrefs were repeated');
  assert.match(r1.message, /"framing" x2/, 'the failure must name a specific duplicate and the number of times it appeared, not merely report that something was repeated');
  assert.match(r1.message, /"http:\/\/localhost:8080\/framing" x2/, 'the failure must name the repeated target too, because a nav can repeat a target under two labels');
  assert.match(r1.message, new RegExp(`carrying ${MAPPED_ROUTES.length * 2} link\\(s\\) in total`), 'the failure must report its own denominator');

  const clean = navLinkGroups(`<html><body>${navHtml(cleanEntries)}</body></html>`);
  assert.equal(clean[0].links.length, MAPPED_ROUTES.length, `sanity: the single-pass fixture must carry exactly ${MAPPED_ROUTES.length} links, got ${clean[0].links.length}`);
  const r2 = noDuplicateNavEntries(clean);
  assert.equal(r2.ok, true, `sanity: a nav carrying each of the ${MAPPED_ROUTES.length} mapped entries exactly once must pass, got: ${r2.message}`);
  assert.match(r2.message, new RegExp(`carrying ${MAPPED_ROUTES.length} link\\(s\\) in total`), 'the passing message must report its denominator too, so a reader can see how many links were actually examined');

  const trailing = noDuplicateNavEntries([{ region: 'fixture nav', links: [{ label: 'Framing', href: '/framing/' }, { label: 'Framing services', href: '/framing' }] }]);
  assert.equal(trailing.ok, false, 'two entries pointing at the same page with and without a trailing slash address one page and must be caught as one repeated target');
  assert.match(trailing.message, /"\/framing" x2/, 'the failure must name the target it normalised them to');

  const separateRegions = noDuplicateNavEntries([
    { region: 'header nav', links: [{ label: 'Home', href: '/' }, { label: 'Contact', href: '/contact/' }] },
    { region: 'footer nav', links: [{ label: 'Home', href: '/' }, { label: 'Licence and Terms', href: '/licence-and-terms/' }] },
  ]);
  assert.equal(separateRegions.ok, true, `sanity: the same entry in two DIFFERENT nav regions is ordinary design, not the doubling defect, and must not be reported, got: ${separateRegions.message}`);
  assert.match(separateRegions.message, /carrying 4 link\(s\) in total/, 'the passing message must still count every link across every region');

  const noNav = noDuplicateNavEntries(navLinkGroups('<html><body><p>no navigation here</p></body></html>'));
  assert.equal(noNav.ok, false, 'a homepage with no <nav> region at all must fail, not pass quietly on an empty comparison');
  assert.match(noNav.message, /examined 0 <nav> region\(s\)/, 'the zero-region failure must report its own denominator');

  const emptyNav = noDuplicateNavEntries(navLinkGroups('<html><body><nav class="wp-block-navigation"></nav></body></html>'));
  assert.equal(emptyNav.ok, false, 'a nav carrying zero links must fail rather than passing, because zero duplicates out of zero links measures nothing');
  assert.match(emptyNav.message, /carrying 0 link\(s\) in total/, 'the zero-link failure must report its own denominator');

  const nothingComparable = noDuplicateNavEntries([{ region: 'fixture nav', links: [{ label: '', href: '' }, { label: '   ', href: null }] }]);
  assert.equal(nothingComparable.ok, false, 'links carrying neither a label nor a target give nothing to compare, and that must fail rather than pass on a vacuous comparison');
  assert.match(nothingComparable.message, /0 carry a non-empty label and 0 a non-empty href/, 'the failure must report both denominators it had to work with');

  const lone = noDuplicateNavEntries([{ region: 'fixture nav', links: [{ label: 'Home', href: '/' }] }]);
  assert.equal(lone.ok, true, `a single link is not a duplicate of itself and must never be reported as one, got: ${lone.message}`);
});

test('control rod: the unreachable-stack path is a loud failure and this file contains no skip construct anywhere in its own source', () => {
  const ownSource = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8');
  // The labels below deliberately spell no construct out, because this
  // check reads its own source and would otherwise catch itself.
  const SKIP_CONSTRUCTS = [
    { label: 'skip invoked on the test function', re: /\btest\s*\.\s*skip\s*\(/ },
    { label: 'skip invoked on it or describe', re: /\b(it|describe)\s*\.\s*skip\s*\(/ },
    { label: 'a skip property in a test options object', re: /\{[^\n}]*\bskip\s*:/ },
    { label: 'a todo property in a test options object', re: /\{[^\n}]*\btodo\s*:/ },
    { label: 'skip invoked on the test context', re: /\b(t|ctx|context)\s*\.\s*skip\s*\(/ },
  ];
  const found = SKIP_CONSTRUCTS.filter((c) => c.re.test(ownSource));
  assert.deepEqual(found.map((c) => c.label), [], `checked ${SKIP_CONSTRUCTS.length} skip construct(s) against ${ownSource.length} bytes of this file's own source: a live rod that skips when the stack is down records no measurement and prints beside a pass; found: ${found.map((c) => c.label).join(', ')}`);
  assert.ok(ownSource.includes('This rod does not skip'), `checked this file's own source (${ownSource.length} bytes) for the loud unreachable-stack message: it must state, in the failure the reader actually sees, that an unmeasured site is a failed measurement`);
});
