// LIVE rod (RED) for the project record: measured against a RUNNING stack,
// over real HTTP. Nothing here reads a PHP file and calls that a measurement.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker and no network. This file is deliberately
// outside that glob. Run it directly against a booted stack:
//   node --test --test-reporter=tap tests-live/project-record.test.mjs
// Base url comes from GROVES_BASE_URL, defaulting to http://localhost:8080.
// node:http only, no dependencies.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, every assertion here
// FAILS LOUDLY. A skip records no measurement and prints next to a pass; an
// unmeasured site is a failed measurement, not an excused one. There is one
// assertion at the bottom that reads this file's own source and proves no
// skip construct was smuggled in.
//
// WHAT IS BEING MEASURED, and the world it was authored against. Measured on
// a cold stack before any of this existed, reading response headers directly
// with no redirect followed on the measurement's behalf:
//   GET  /wp-json/wp/v2/types/project  answered 200 with "taxonomies": []
//   OPTIONS /wp-json/wp/v2/project     answered 200 with NO 'meta' key at all
//                                      in schema.properties
//   GET  /wp-json/wp/v2/trade          answered 404, the taxonomy not existing
//   GET  /trade/framing/               answered 301 Moved Permanently with
//                                      Location: /framing/. Every other real
//                                      trade slug did the same:
//                                      rough-carpentry, remodelling,
//                                      foundations, grading and siding each
//                                      301 to the service page of that name
//   GET  /trade/zzz-this-trade-cannot-exist-4471/
//                                      answered 404 with a full document of
//                                      roughly 45 kilobytes
//   GET  /projects/                    answered 200 with the body class
//                                      "post-type-archive-project"
// The 'project' post type already exists and already has its own archive.
// This rod does not measure whether that post type was created; it measures
// whether a project can now carry a trade, a town, a spec and a year, and
// whether a trade addresses a url of its own.
//
// THE FAILURE MODE THIS RUNG EXISTS TO CATCH IS NOT A VISIBLE 404. When no
// taxonomy rewrite rule matches, WordPress canonical redirection guesses a
// published page carrying the same slug and issues a 301 to it. So
// /trade/framing/ lands a visitor on the /framing/ service page, which is
// real, plausible, and looks to any human exactly like a working link. Only
// an impossible slug 404s. A silent 301 is WORSE than a 404 because nobody
// can see it, which is why one assertion below requires 200 on the FIRST
// response, with no 3xx anywhere and no Location header issued at all.
//
// THE ROUTING TRAP, and what the url assertions do NOT claim. The provisioner
// runs "wp rewrite structure" and flushes rewrite rules on EVERY boot, after
// plugins load. So "the trade url resolves" is a ROUTING contract and nothing
// more. It is not evidence that any activation flush ran, and it would still
// hold with the activation hook deleted outright. The no-redirect assertion
// is the closest thing in this file to an isolating control on rewrite rule
// presence, because with the taxonomy rules absent it fails with a 301 rather
// than passing quietly, but it still does not prove the activation hook
// fired. No assertion in this file claims otherwise, and none should be
// renamed to claim it.
//
// THE CONTROL. Every routing assertion below carries a MUST-NOT-EXIST
// CONTROL: a trade slug that cannot correspond to any real term is requested
// too, and the real url counts as resolved only if its response DIFFERS from
// that control's. That comparison is taken only after BOTH sides are shown to
// be real documents, because a bodiless 3xx is unequal to every 404 document
// ever served and that inequality is arithmetic, not evidence of routing. A
// stack that answers every url with identical bytes fails the pair. That
// control is the whole difference between a measurement and a decoration.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';

const REQUEST_TIMEOUT_MS = 15000;
const MAX_REDIRECTS = 3;

// The client's own spellings, names AND slugs. The double L in "Remodelling"
// is the client's spelling, it is pinned by the compliance suite, and it is
// not a typo. Correcting it here would be inventing copy about the client's
// trades.
const EXPECTED_TRADES = [
  { name: 'Framing', slug: 'framing' },
  { name: 'Rough Carpentry', slug: 'rough-carpentry' },
  { name: 'Remodelling', slug: 'remodelling' },
  { name: 'Foundations', slug: 'foundations' },
  { name: 'Grading', slug: 'grading' },
  { name: 'Siding', slug: 'siding' },
];

const EXPECTED_META_KEYS = ['groves_project_town', 'groves_project_spec', 'groves_project_year'];

const TRADE_REST_PATH = '/wp-json/wp/v2/trade?per_page=100&orderby=slug&order=asc';
const PROJECT_TYPE_REST_PATH = '/wp-json/wp/v2/types/project';
const PROJECT_COLLECTION_REST_PATH = '/wp-json/wp/v2/project';

const TRADE_ARCHIVE_PATH = '/trade/framing/';
// A trade slug chosen so that no real term can ever answer it. Its response
// is the control every routing comparison below is made against.
const MUST_NOT_EXIST_TRADE_PATH = '/trade/zzz-this-trade-cannot-exist-4471/';

const PROJECT_ARCHIVE_PATH = '/projects/';
const MUST_NOT_EXIST_PATH = '/zzz-this-page-cannot-exist-4471/';

// The class WordPress puts on <body> for a taxonomy archive of the 'trade'
// taxonomy. The measured /projects/ response proves this theme emits body
// classes at all, so their absence here is a real signal and not a quirk of
// the template.
const TRADE_ARCHIVE_BODY_CLASS = 'tax-trade';
const PROJECT_ARCHIVE_BODY_CLASS = 'post-type-archive-project';

// --- transport -------------------------------------------------------------

// GET and OPTIONS. The OPTIONS method is the only way an unauthenticated
// reader can see the REST schema of a collection, and schema.properties.meta
// is where a meta key registered with show_in_rest becomes observable.
function requestOnce(method, target) {
  return new Promise((resolve, reject) => {
    const url = new URL(target, BASE_URL);
    const req = http.request(
      {
        method,
        hostname: url.hostname,
        port: url.port || 80,
        path: `${url.pathname}${url.search}`,
        headers: { 'user-agent': 'groves-live-rod', accept: '*/*' },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const body = Buffer.concat(chunks).toString('utf8');
          resolve({
            method,
            status: res.statusCode,
            location: res.headers.location || null,
            contentType: res.headers['content-type'] || '',
            body,
            bytes: Buffer.byteLength(body),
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

// Follows a bounded number of redirects, because a canonical 301 to a
// trailing slash is legitimate routing, and reports the chain it walked.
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

// Loud on failure, never silent, never a skip. Every message names the base
// url it measured, because a green run against the wrong stack is worse than
// no run at all.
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

// The same loudness, but deliberately WITHOUT following anything. A redirect
// is itself the measurement for the no-redirect assertion, so the transport
// must not swallow it on the assertion's behalf.
async function fetchDirectOrFail(method, target) {
  let result = null;
  let failure = null;
  try {
    result = await requestOnce(method, target);
  } catch (err) {
    failure = err;
  }
  if (failure !== null) {
    assert.fail(`CONTRACT: the running stack answers ${method} ${target} on a first response nobody redirected for us. WORLD: the stack at ${BASE_URL} did not answer at all: ${failure.message}. FAILURE: this rod does not skip, an unmeasured site is a failed measurement and not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
  }
  return { ...result, path: target };
}

function decodeJsonOrFail(res, label) {
  let parsed = null;
  let failure = null;
  try {
    parsed = JSON.parse(res.body);
  } catch (err) {
    failure = err;
  }
  if (failure !== null) {
    assert.fail(`CONTRACT: ${label} answers with a JSON document. WORLD: ${res.method} ${res.path} against ${BASE_URL} answered HTTP ${res.status}, content-type "${res.contentType}", ${res.bytes} bytes that do not parse as JSON: ${failure.message}. First 240 bytes: ${JSON.stringify(res.body.slice(0, 240))}. FAILURE: nothing below can be measured from a body that is not the document it claims to be.`);
  }
  return parsed;
}

// --- pure comparison helpers (control-rodded at the bottom of this file) ----

// A short, stable fingerprint so failure messages can show two bodies are the
// same without printing fifty kilobytes of HTML.
function fingerprint(text) {
  let h = 5381;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}
function describeResponse(res) {
  return `${res.bytes} bytes, fingerprint ${fingerprint(res.body)}`;
}

function bodyClasses(html) {
  const m = /<body\b[^>]*\bclass\s*=\s*["']([^"']*)["']/i.exec(String(html || ''));
  if (m === null) return [];
  return m[1].split(/\s+/).map((c) => c.trim()).filter((c) => c !== '');
}

// A response counts as a REAL DOCUMENT only if it carried bytes at all and
// those bytes are an HTML document. A 3xx carries neither. This predicate is
// what stops a DIFFERS comparison being satisfied by one side simply having
// no body: a bodiless 301 differs from every 404 page ever served, and that
// difference says nothing whatever about whether a url routed.
function isRealDocument(res) {
  return Boolean(res) && typeof res.body === 'string' && res.body.length > 0 && /<body\b/i.test(res.body);
}

// Every expected trade is compared on BOTH name and slug, and every term the
// stack returned is counted. Nothing selects the terms by the property being
// guarded: the denominator is the whole returned collection.
function evaluateTradeTerms(terms, expected) {
  if (!Array.isArray(terms)) {
    return { ok: false, message: `CONTRACT: the trade collection lists the ${expected.length} terms the client named. WORLD: the collection did not decode to an array at all, it decoded to ${terms === null ? 'null' : typeof terms}. FAILURE: 0 of ${expected.length} terms could be examined, and examining nothing is not a pass.` };
  }
  const found = terms.map((t) => ({
    name: t && typeof t.name === 'string' ? t.name : null,
    slug: t && typeof t.slug === 'string' ? t.slug : null,
  }));
  const problems = [];
  let matched = 0;
  for (const want of expected) {
    const bySlug = found.filter((f) => f.slug === want.slug);
    const byName = found.filter((f) => f.name === want.name);
    if (bySlug.length === 1 && bySlug[0].name === want.name) { matched += 1; continue; }
    if (bySlug.length > 1) {
      problems.push(`slug "${want.slug}" is carried by ${bySlug.length} terms (${bySlug.map((f) => `"${f.name}"`).join(', ')}), so it does not identify one trade`);
    } else if (bySlug.length === 1) {
      problems.push(`slug "${want.slug}" exists but names the term "${bySlug[0].name}" instead of "${want.name}"`);
    } else if (byName.length > 0) {
      problems.push(`the name "${want.name}" exists but under slug ${byName.map((f) => `"${f.slug}"`).join(', ')} instead of "${want.slug}"`);
    } else {
      problems.push(`"${want.name}" (slug "${want.slug}") is absent: no returned term carries that slug and none carries that name`);
    }
  }
  const denominator = `examined ${found.length} trade term(s) returned by the live stack against the ${expected.length} the client named, ${matched} of ${expected.length} match on BOTH name and slug`;
  if (found.length === 0) {
    return { ok: false, message: `CONTRACT: the trade taxonomy carries the ${expected.length} terms the client named. WORLD: the collection is empty, 0 terms returned. FAILURE: ${denominator}, and a comparison over an empty collection measures nothing.` };
  }
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: each of the ${expected.length} client trades exists with its exact name and its exact slug, "Remodelling" included, whose double L is the client's spelling and not a typo. WORLD: ${denominator}. FAILURE: ${problems.join('; ')}.` };
  }
  return { ok: true, message: denominator };
}

// The count is the denominator and it is taken over the whole collection, so
// a seventh term cannot hide behind six correct ones.
function evaluateTradeCount(terms, expected) {
  if (!Array.isArray(terms)) {
    return { ok: false, message: `CONTRACT: the trade taxonomy carries exactly ${expected.length} terms. WORLD: the collection did not decode to an array at all, it decoded to ${terms === null ? 'null' : typeof terms}. FAILURE: the count could not be taken, and an uncounted set is not a counted one.` };
  }
  const wantedSlugs = expected.map((e) => e.slug);
  const extras = terms.filter((t) => !wantedSlugs.includes(t && t.slug));
  const denominator = `counted ${terms.length} trade term(s) on the live stack against the ${expected.length} the client named`;
  if (terms.length !== expected.length) {
    const extraLabel = extras.length === 0
      ? 'no term outside the client list, so the difference is a missing term rather than an added one'
      : `${extras.length} term(s) outside the client list: ${extras.map((t) => `"${t && t.name}" (slug "${t && t.slug}")`).join(', ')}`;
    return { ok: false, message: `CONTRACT: the trade taxonomy carries exactly the ${expected.length} client trades and nothing else. WORLD: ${denominator}, and ${extraLabel}. FAILURE: a seventh trade is copy about the client's trades that the client did not write, and a fifth is a trade they cannot be found under.` };
  }
  if (extras.length > 0) {
    return { ok: false, message: `CONTRACT: the trade taxonomy carries exactly the ${expected.length} client trades and nothing else. WORLD: ${denominator}, the count matches but ${extras.length} of them are outside the client list: ${extras.map((t) => `"${t && t.name}" (slug "${t && t.slug}")`).join(', ')}. FAILURE: a matching count over the wrong members is not a match.` };
  }
  return { ok: true, message: `${denominator}, every one of them inside the client list` };
}

// Meta keys are read where an unauthenticated reader can see them: the REST
// schema of the collection. A meta key registered WITHOUT show_in_rest never
// appears here, which is exactly why this is the measurement and a source
// read is not.
function evaluateMetaKeys(schema, expected) {
  const props = schema && schema.properties && typeof schema.properties === 'object' ? schema.properties : null;
  if (props === null) {
    return { ok: false, message: `CONTRACT: the project collection schema exposes a meta object carrying the ${expected.length} project meta keys. WORLD: the OPTIONS response carried no schema.properties object at all. FAILURE: 0 of ${expected.length} meta keys could be examined, and examining nothing is not a pass.` };
  }
  const propNames = Object.keys(props);
  const meta = props.meta;
  const metaProps = meta && typeof meta === 'object' && meta.properties && typeof meta.properties === 'object' ? meta.properties : null;
  if (metaProps === null) {
    return { ok: false, message: `CONTRACT: the project collection schema exposes schema.properties.meta.properties carrying ${expected.join(', ')}. WORLD: schema.properties carries ${propNames.length} propert(ies) (${propNames.join(', ')}) and no 'meta' object with properties of its own. FAILURE: 0 of ${expected.length} meta keys are registered with show_in_rest, so a project cannot carry its town, its spec or its year anywhere a reader, a block binding or an editor can reach.` };
  }
  const metaNames = Object.keys(metaProps);
  const missing = expected.filter((k) => !metaNames.includes(k));
  const denominator = `examined ${metaNames.length} meta key(s) exposed at schema.properties.meta.properties (${metaNames.length === 0 ? 'none' : metaNames.join(', ')}) against the ${expected.length} required, ${expected.length - missing.length} of ${expected.length} present`;
  if (missing.length > 0) {
    return { ok: false, message: `CONTRACT: all ${expected.length} of ${expected.join(', ')} are registered on 'project' with show_in_rest. WORLD: ${denominator}. FAILURE: missing ${missing.join(', ')}, and a meta key absent from this schema is a meta key no REST reader and no block binding can resolve.` };
  }
  return { ok: true, message: denominator };
}

function evaluateTaxonomyAttachment(typeObject, taxonomy) {
  const list = typeObject && Array.isArray(typeObject.taxonomies) ? typeObject.taxonomies : null;
  if (list === null) {
    return { ok: false, message: `CONTRACT: the 'project' post type declares the '${taxonomy}' taxonomy among its own. WORLD: the type document carried no taxonomies array at all. FAILURE: the attachment could not be measured, and an unmeasured attachment is not an attachment.` };
  }
  if (!list.includes(taxonomy)) {
    return { ok: false, message: `CONTRACT: '${taxonomy}' appears in the taxonomies array of the 'project' post type. WORLD: the post type declares ${list.length} attached taxonom(ies) (${list.length === 0 ? 'none' : list.join(', ')}). FAILURE: '${taxonomy}' is not among them, so no project can be filed under a trade at all.` };
  }
  return { ok: true, message: `examined ${list.length} taxonom(ies) attached to the 'project' post type (${list.join(', ')}), '${taxonomy}' is among them` };
}

// The routing pair. The real url must answer 200, must serve the taxonomy
// archive its body class names, and must DIFFER from the must-not-exist
// control. Three properties, and the message reports how many of the three
// held. This is a routing contract. It is not evidence about any activation
// hook: the provisioner flushes rewrite rules on every boot, so this pair
// would hold with the activation hook deleted.
function evaluateArchiveResolves(real, control, requiredClass) {
  const checks = [];
  if (!real || typeof real.body !== 'string') {
    return { ok: false, message: `CONTRACT: ${real && real.path ? real.path : 'the archive url'} resolves. WORLD: no response body was captured for it. FAILURE: nothing was measured.` };
  }
  checks.push(real.status === 200 ? null : `it answered HTTP ${real.status} rather than 200`);
  const classes = bodyClasses(real.body);
  checks.push(classes.includes(requiredClass) ? null : `its <body> carries ${classes.length} class(es) (${classes.length === 0 ? 'none' : classes.join(' ')}) and not "${requiredClass}", so the server is not serving the archive that url names`);
  if (!control || typeof control.body !== 'string' || control.body.length === 0) {
    checks.push(`the must-not-exist control ${control && control.path ? control.path : ''} returned an empty body, so comparing against it would be vacuous`);
  } else {
    checks.push(control.body === real.body ? `its bytes are identical to the must-not-exist control ${control.path} (${describeResponse(real)}), so this url does not resolve to anything of its own and the server is answering both with one document` : null);
  }
  const failed = checks.filter((c) => c !== null);
  const denominator = `examined ${checks.length} required propert(ies) of ${real.path} measured against ${BASE_URL}, ${checks.length - failed.length} of ${checks.length} hold`;
  if (failed.length > 0) {
    return { ok: false, message: `CONTRACT: ${real.path} answers 200, serves the "${requiredClass}" archive, and differs from the must-not-exist control. WORLD: ${denominator} (${describeResponse(real)}, chain ${real.chain ? real.chain.join(' | ') : 'none'}). FAILURE: ${failed.join('; ')}.` };
  }
  return { ok: true, message: denominator };
}

// The other half of the pair, and it is not optional. Four properties, and
// the message reports how many of the four held:
//   1. the control answers 404,
//   2. the control does NOT carry the trade archive body class, so an
//      impossible slug is never handed the archive template,
//   3. the control is a REAL DOCUMENT, so there is something to compare
//      against at all,
//   4. and only then, the control's bytes DIFFER from the real url's.
// Property 4 is refused outright unless BOTH sides are real documents. A
// bodiless 3xx set against a 404 document is unequal by construction: it
// would satisfy a naive DIFFERS check while proving nothing at all about
// whether the trade url routed anywhere. That is the exact vacuity this
// control exists to prevent, so the refusal is a FAILURE and never a pass.
// A stack whose every url returns identical bytes also fails here, even when
// the real url returned 200.
function evaluateControlSlug(control, real, requiredClass) {
  if (!control || typeof control.body !== 'string') {
    return { ok: false, message: `CONTRACT: ${control && control.path ? control.path : 'the must-not-exist control'} is refused. WORLD: no response body was captured for it. FAILURE: nothing was measured.` };
  }
  const checks = [];
  checks.push(control.status === 404 ? null : `it answered HTTP ${control.status} rather than 404, so a slug that cannot exist is being served as though it does`);
  const classes = bodyClasses(control.body);
  checks.push(classes.includes(requiredClass) ? `its <body> carries "${requiredClass}" (${classes.join(' ')}), so an impossible slug is being served the trade archive template and the class check on the real url proves nothing` : null);
  const controlIsDocument = isRealDocument(control);
  checks.push(controlIsDocument ? null : `the control returned ${control.bytes} bytes with no <body> element, so it is not a real document and there is nothing here to compare against`);
  if (!isRealDocument(real)) {
    checks.push(`the DIFFERS comparison was refused: the real url ${real && real.path ? real.path : 'under test'} answered HTTP ${real ? real.status : 'nothing'} with ${real ? real.bytes : 0} bytes and no <body> element${real && real.location ? `, issuing Location: ${real.location}` : ''}, and a bodiless 3xx is unequal to every 404 document ever served. That inequality is arithmetic, not evidence that the trade url routed to anything, so it must not be counted as a difference`);
  } else if (!controlIsDocument) {
    checks.push('the DIFFERS comparison was refused: the control carried no document to compare against, and an untaken comparison is not a passed one');
  } else {
    checks.push(real.body === control.body ? `its bytes are identical to ${real.path} (${describeResponse(control)}), so the two urls are indistinguishable and the real one cannot be said to have resolved` : null);
  }
  const failed = checks.filter((c) => c !== null);
  const denominator = `examined ${checks.length} required propert(ies) of the must-not-exist control ${control.path} measured against ${BASE_URL}, ${checks.length - failed.length} of ${checks.length} hold`;
  if (failed.length > 0) {
    return { ok: false, message: `CONTRACT: an impossible trade slug is refused with a 404, is never served the "${requiredClass}" archive, returns a real document, and DIFFERS from ${real && real.path ? real.path : 'the real url'} where both sides are real documents. WORLD: ${denominator} (${describeResponse(control)}, chain ${control.chain ? control.chain.join(' | ') : 'none'}). FAILURE: ${failed.join('; ')}.` };
  }
  return { ok: true, message: denominator };
}

// A 301 to /framing/ is WORSE than a 404, because a 404 is visible and a 301
// is not: the visitor lands on a real, plausible service page of the same
// name and nobody, client included, can tell that the trade url never
// resolved. So the contract is 200 on the FIRST response: not 200 after a
// hop, not any 3xx, and no Location header issued at all.
function evaluateNoRedirect(direct, followedChain) {
  if (!direct || typeof direct.status !== 'number') {
    return { ok: false, message: `CONTRACT: ${direct && direct.path ? direct.path : 'the trade archive url'} answers 200 on its first response. WORLD: no status was captured for it. FAILURE: nothing was measured.` };
  }
  const checks = [];
  checks.push(direct.status === 200 ? null : `it answered HTTP ${direct.status} rather than 200 on the first response`);
  checks.push(direct.status >= 300 && direct.status < 400 ? `HTTP ${direct.status} is a redirect, so this url serves no trade archive of its own, it hands the visitor to another document entirely` : null);
  checks.push(direct.location === null || direct.location === undefined ? null : `it issued Location: ${direct.location}, sending the visitor somewhere else under a url that promised a trade archive`);
  const failed = checks.filter((c) => c !== null);
  const denominator = `examined ${checks.length} required propert(ies) of the FIRST response to ${direct.path} measured against ${BASE_URL}, ${checks.length - failed.length} of ${checks.length} hold`;
  if (failed.length > 0) {
    return { ok: false, message: `CONTRACT: ${direct.path} answers 200 on its first response, with no 3xx at any point in the chain and no Location header at all. WORLD: ${denominator}, and the chain walked from there was ${followedChain && followedChain.length > 0 ? followedChain.join(' | ') : 'not walked'}. FAILURE: ${failed.join('; ')}. A silent 301 to a service page of the same name is worse than a 404: the visitor lands on a real page, the link reads as working, and the missing taxonomy rewrite rule is invisible to every human who looks.` };
  }
  return { ok: true, message: denominator };
}

// --- the live assertions ---------------------------------------------------

test('project record: the stack answers at the base url and the must-not-exist trade slug returns a body, so every routing comparison below has a real control to measure against', async () => {
  const control = await fetchOrFail('GET', MUST_NOT_EXIST_TRADE_PATH);
  assert.ok(control.bytes > 0, `CONTRACT: the must-not-exist control ${MUST_NOT_EXIST_TRADE_PATH} returns a body, so the comparisons made against it are real. WORLD: it returned ${control.bytes} bytes over chain ${control.chain.join(' | ')} against ${BASE_URL}. FAILURE: with an empty control every routing comparison in this file would compare against nothing and would report green over any behaviour at all.`);
});

test('project record: the six trade terms exist at /wp-json/wp/v2/trade with the clients own names and slugs, the double L in Remodelling included, each one named individually against a denominator of six', async () => {
  const res = await fetchOrFail('GET', TRADE_REST_PATH);
  assert.equal(res.status, 200, `CONTRACT: the 'trade' taxonomy is registered with show_in_rest, so its collection answers at ${TRADE_REST_PATH}. WORLD: ${BASE_URL}${TRADE_REST_PATH} answered HTTP ${res.status} over chain ${res.chain.join(' | ')}, content-type "${res.contentType}", ${res.bytes} bytes. FAILURE: a 404 here means the taxonomy does not exist at all, so none of the ${EXPECTED_TRADES.length} client trades can be examined and no project can be filed under one.`);
  const terms = decodeJsonOrFail(res, `the trade collection at ${TRADE_REST_PATH}`);
  const verdict = evaluateTradeTerms(terms, EXPECTED_TRADES);
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

test('project record: the trade taxonomy carries exactly six terms and no seventh, counted over the whole REST collection', async () => {
  const res = await fetchOrFail('GET', TRADE_REST_PATH);
  assert.equal(res.status, 200, `CONTRACT: the 'trade' collection answers at ${TRADE_REST_PATH} so its members can be counted. WORLD: ${BASE_URL}${TRADE_REST_PATH} answered HTTP ${res.status} over chain ${res.chain.join(' | ')}, ${res.bytes} bytes. FAILURE: an uncountable collection cannot be shown to hold exactly ${EXPECTED_TRADES.length} terms, and a count never taken is not a count of zero drift.`);
  const terms = decodeJsonOrFail(res, `the trade collection at ${TRADE_REST_PATH}`);
  const verdict = evaluateTradeCount(terms, EXPECTED_TRADES);
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

test('project record: the three project meta keys are registered with show_in_rest, read from schema.properties.meta.properties of an OPTIONS request to the project collection', async () => {
  const res = await fetchOrFail('OPTIONS', PROJECT_COLLECTION_REST_PATH);
  assert.equal(res.status, 200, `CONTRACT: OPTIONS ${PROJECT_COLLECTION_REST_PATH} returns the collection schema, the one place an unauthenticated reader can see which meta keys carry show_in_rest. WORLD: ${BASE_URL}${PROJECT_COLLECTION_REST_PATH} answered HTTP ${res.status} over chain ${res.chain.join(' | ')}, ${res.bytes} bytes. FAILURE: without the schema the three meta keys cannot be measured at all.`);
  const doc = decodeJsonOrFail(res, `the OPTIONS schema of ${PROJECT_COLLECTION_REST_PATH}`);
  const schema = doc && doc.schema ? doc.schema : null;
  assert.ok(schema !== null, `CONTRACT: the OPTIONS document for ${PROJECT_COLLECTION_REST_PATH} carries a 'schema' object. WORLD: the document decoded with top level keys ${JSON.stringify(Object.keys(doc || {}))} against ${BASE_URL}. FAILURE: with no schema, 0 of ${EXPECTED_META_KEYS.length} meta keys can be examined, and examining nothing is not a pass.`);
  const verdict = evaluateMetaKeys(schema, EXPECTED_META_KEYS);
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

test('project record: the trade taxonomy is attached to the project post type, read from the taxonomies array at /wp-json/wp/v2/types/project', async () => {
  const res = await fetchOrFail('GET', PROJECT_TYPE_REST_PATH);
  assert.equal(res.status, 200, `CONTRACT: ${PROJECT_TYPE_REST_PATH} describes the existing 'project' post type. WORLD: ${BASE_URL}${PROJECT_TYPE_REST_PATH} answered HTTP ${res.status} over chain ${res.chain.join(' | ')}, ${res.bytes} bytes. FAILURE: the post type this rung attaches a taxonomy to cannot be read, so the attachment cannot be measured.`);
  const doc = decodeJsonOrFail(res, `the project type document at ${PROJECT_TYPE_REST_PATH}`);
  const verdict = evaluateTaxonomyAttachment(doc, 'trade');
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

test('project record: /trade/framing/ resolves, serves a trade taxonomy archive, and differs from the must-not-exist trade control, which is a ROUTING contract and says nothing about any activation flush', async () => {
  const real = await fetchOrFail('GET', TRADE_ARCHIVE_PATH);
  const control = await fetchOrFail('GET', MUST_NOT_EXIST_TRADE_PATH);
  const verdict = evaluateArchiveResolves(real, control, TRADE_ARCHIVE_BODY_CLASS);
  assert.ok(verdict.ok, `${verdict.message}`);
});

// The measured world today is a 301 from /trade/framing/ to the /framing/
// service page. That is why this assertion refuses to follow anything: the
// redirect IS the defect, and a transport that follows it would report the
// service page as though the trade archive had answered.
test('project record: /trade/framing/ answers 200 with NO redirect at all, no 3xx on the first response and no Location header, because a silent 301 to the /framing/ service page is invisible and reads to a human exactly like a trade link that works', async () => {
  const direct = await fetchDirectOrFail('GET', TRADE_ARCHIVE_PATH);
  const followed = await fetchOrFail('GET', TRADE_ARCHIVE_PATH);
  const verdict = evaluateNoRedirect(direct, followed.chain);
  assert.ok(verdict.ok, `${verdict.message}`);
});

test('project record: a trade slug that cannot exist still 404s and its response DIFFERS from /trade/framing/, so a stack answering every url with one identical document fails this pair', async () => {
  const real = await fetchOrFail('GET', TRADE_ARCHIVE_PATH);
  const control = await fetchOrFail('GET', MUST_NOT_EXIST_TRADE_PATH);
  const verdict = evaluateControlSlug(control, real, TRADE_ARCHIVE_BODY_CLASS);
  assert.ok(verdict.ok, `${verdict.message}`);
});

test('project record: the existing /projects/ post type archive still answers 200 with its own body class and content of its own, so the project record did not displace the archive that already worked', async () => {
  const real = await fetchOrFail('GET', PROJECT_ARCHIVE_PATH);
  const control = await fetchOrFail('GET', MUST_NOT_EXIST_PATH);
  const verdict = evaluateArchiveResolves(real, control, PROJECT_ARCHIVE_BODY_CLASS);
  assert.ok(verdict.ok, `${verdict.message}`);
});

// --- control rods ----------------------------------------------------------

test('control rod: the trade term, trade count, meta key, taxonomy attachment, no-redirect and routing pair comparisons each catch todays measured world, pass a correct fixture, and FAIL rather than pass when handed nothing to measure or a bodiless 3xx set against a 404', () => {
  // Todays measured world: no taxonomy, therefore no terms.
  const emptyTerms = evaluateTradeTerms([], EXPECTED_TRADES);
  assert.equal(emptyTerms.ok, false, 'an empty trade collection, which is what a stack without the taxonomy yields, must be caught and never pass quietly');
  assert.match(emptyTerms.message, /examined 0 trade term\(s\)/, 'the empty-collection failure must report its own denominator');

  const correct = EXPECTED_TRADES.map((t, i) => ({ id: i + 1, name: t.name, slug: t.slug }));
  const good = evaluateTradeTerms(correct, EXPECTED_TRADES);
  assert.equal(good.ok, true, `sanity: the six client trades with their exact names and slugs must pass, got: ${good.message}`);
  assert.match(good.message, new RegExp(`${EXPECTED_TRADES.length} of ${EXPECTED_TRADES.length} match`), 'the passing message must report the denominator it matched against');

  // The double L is the client's spelling. A term spelled the American way is
  // drift and must be named as drift, not silently accepted.
  const americanised = correct.map((t) => (t.slug === 'remodelling' ? { ...t, name: 'Remodeling', slug: 'remodeling' } : t));
  const drifted = evaluateTradeTerms(americanised, EXPECTED_TRADES);
  assert.equal(drifted.ok, false, 'a trade respelled away from the clients own spelling must be caught');
  assert.match(drifted.message, /"Remodelling" \(slug "remodelling"\) is absent/, 'the failure must name WHICH trade drifted, so a reader does not have to diff six terms by eye');

  const renamedOnly = correct.map((t) => (t.slug === 'siding' ? { ...t, name: 'Siding and Trim' } : t));
  const renamed = evaluateTradeTerms(renamedOnly, EXPECTED_TRADES);
  assert.equal(renamed.ok, false, 'a correct slug carrying a name the client did not write must be caught');
  assert.match(renamed.message, /names the term "Siding and Trim" instead of "Siding"/, 'the failure must print both the observed name and the required one');

  const sixExactly = evaluateTradeCount(correct, EXPECTED_TRADES);
  assert.equal(sixExactly.ok, true, `sanity: exactly the six client trades must pass the count, got: ${sixExactly.message}`);
  const seventh = evaluateTradeCount([...correct, { id: 99, name: 'Decks', slug: 'decks' }], EXPECTED_TRADES);
  assert.equal(seventh.ok, false, 'a seventh trade the client never named must be caught by the count');
  assert.match(seventh.message, /counted 7 trade term\(s\)/, 'the count failure must report the number it actually counted');
  assert.match(seventh.message, /"Decks" \(slug "decks"\)/, 'the count failure must name the extra term');
  const five = evaluateTradeCount(correct.slice(1), EXPECTED_TRADES);
  assert.equal(five.ok, false, 'a missing trade must be caught by the count too, in the other direction');
  assert.match(five.message, /counted 5 trade term\(s\)/, 'the count failure must report its denominator in the missing direction as well');
  const wrongMembersRightCount = evaluateTradeCount([...correct.slice(1), { id: 99, name: 'Decks', slug: 'decks' }], EXPECTED_TRADES);
  assert.equal(wrongMembersRightCount.ok, false, 'six terms of which one is not a client trade must fail: a matching count over the wrong members is not a match');

  // Todays measured world for meta: schema.properties with no 'meta' key.
  const todaysSchema = { properties: { id: {}, slug: {}, title: {}, content: {}, featured_media: {}, template: {} } };
  const noMeta = evaluateMetaKeys(todaysSchema, EXPECTED_META_KEYS);
  assert.equal(noMeta.ok, false, 'todays real shape, a project schema with no meta object at all, must be caught');
  assert.match(noMeta.message, /and no 'meta' object with properties of its own/, 'the failure must say the meta object is missing entirely, not merely that a key was absent');
  assert.match(noMeta.message, new RegExp(`0 of ${EXPECTED_META_KEYS.length} meta keys`), 'the failure must report its own denominator');

  const partial = { properties: { meta: { properties: { groves_project_town: {}, groves_project_spec: {} } } } };
  const missingOne = evaluateMetaKeys(partial, EXPECTED_META_KEYS);
  assert.equal(missingOne.ok, false, 'two of three meta keys must fail, and the third must be named');
  assert.match(missingOne.message, /missing groves_project_year/, 'the failure must name WHICH key is missing');
  assert.match(missingOne.message, new RegExp(`2 of ${EXPECTED_META_KEYS.length} present`), 'the partial failure must report how many of the required keys it did find');

  const full = { properties: { meta: { properties: { groves_project_town: {}, groves_project_spec: {}, groves_project_year: {} } } } };
  const allThree = evaluateMetaKeys(full, EXPECTED_META_KEYS);
  assert.equal(allThree.ok, true, `sanity: all three meta keys exposed in the schema must pass, got: ${allThree.message}`);

  // Todays measured world for the attachment: an empty taxonomies array.
  const detached = evaluateTaxonomyAttachment({ slug: 'project', taxonomies: [] }, 'trade');
  assert.equal(detached.ok, false, 'todays real shape, "taxonomies": [], must be caught');
  assert.match(detached.message, /declares 0 attached taxonom\(ies\)/, 'the failure must report the denominator it examined');
  const otherTaxonomy = evaluateTaxonomyAttachment({ slug: 'project', taxonomies: ['category'] }, 'trade');
  assert.equal(otherTaxonomy.ok, false, 'a project carrying some other taxonomy but not trade must be caught, so a non-empty array cannot pass for the right one');
  const attached = evaluateTaxonomyAttachment({ slug: 'project', taxonomies: ['trade'] }, 'trade');
  assert.equal(attached.ok, true, `sanity: a project declaring the trade taxonomy must pass, got: ${attached.message}`);
  const noArray = evaluateTaxonomyAttachment({ slug: 'project' }, 'trade');
  assert.equal(noArray.ok, false, 'a type document with no taxonomies array at all must fail rather than pass on an unmeasured attachment');

  // The routing pair, in both directions and against the shape that defeats
  // a status-only check: every url answering with one identical document.
  const archiveBody = '<html><body class="archive tax-trade term-framing"><h1>Framing</h1></body></html>';
  const notFoundBody = '<html><body class="error404"><h1>Nothing here</h1></body></html>';
  const realOk = { path: TRADE_ARCHIVE_PATH, status: 200, body: archiveBody, bytes: archiveBody.length, chain: [] };
  const controlOk = { path: MUST_NOT_EXIST_TRADE_PATH, status: 404, body: notFoundBody, bytes: notFoundBody.length, chain: [] };
  assert.equal(evaluateArchiveResolves(realOk, controlOk, TRADE_ARCHIVE_BODY_CLASS).ok, true, `sanity: a real taxonomy archive against a 404 control must pass, got: ${evaluateArchiveResolves(realOk, controlOk, TRADE_ARCHIVE_BODY_CLASS).message}`);
  assert.equal(evaluateControlSlug(controlOk, realOk, TRADE_ARCHIVE_BODY_CLASS).ok, true, `sanity: a control slug that 404s and differs from the real url must pass, got: ${evaluateControlSlug(controlOk, realOk, TRADE_ARCHIVE_BODY_CLASS).message}`);

  const homepageBytes = '<html><body class="home"><h1>Groves</h1></body></html>';
  const identicalReal = { path: TRADE_ARCHIVE_PATH, status: 200, body: homepageBytes, bytes: homepageBytes.length, chain: [] };
  const identicalControl = { path: MUST_NOT_EXIST_TRADE_PATH, status: 200, body: homepageBytes, bytes: homepageBytes.length, chain: [] };
  const vacuous = evaluateArchiveResolves(identicalReal, identicalControl, TRADE_ARCHIVE_BODY_CLASS);
  assert.equal(vacuous.ok, false, 'a stack answering both urls with one identical document must be caught, even though the real url returned 200');
  assert.match(vacuous.message, /identical to the must-not-exist control/, 'the failure must say the real url equalled the control, not merely that something was wrong');
  const vacuousControl = evaluateControlSlug(identicalControl, identicalReal, TRADE_ARCHIVE_BODY_CLASS);
  assert.equal(vacuousControl.ok, false, 'the control half must catch the identical-bytes shape too, and it must catch the control answering 200');
  assert.match(vacuousControl.message, /rather than 404/, 'the control failure must report the status it actually saw');

  const wrongTemplate = { path: TRADE_ARCHIVE_PATH, status: 200, body: '<html><body class="home page"><h1>Groves</h1></body></html>', bytes: 60, chain: [] };
  const wrong = evaluateArchiveResolves(wrongTemplate, controlOk, TRADE_ARCHIVE_BODY_CLASS);
  assert.equal(wrong.ok, false, 'a 200 that differs from the control but serves the wrong template must still be caught: 200 alone is not a taxonomy archive');
  assert.match(wrong.message, /and not "tax-trade"/, 'the failure must name the body class it required and did not find');
  assert.match(wrong.message, /2 of 3 hold/, 'the routing failure must report how many of its required properties held, so a reader can see the denominator and not just the verdict');

  const emptyControl = evaluateArchiveResolves(realOk, { path: MUST_NOT_EXIST_TRADE_PATH, status: 404, body: '', bytes: 0, chain: [] }, TRADE_ARCHIVE_BODY_CLASS);
  assert.equal(emptyControl.ok, false, 'an empty control body makes the comparison vacuous and must fail rather than pass everything');
  assert.match(emptyControl.message, /vacuous/, 'the failure must say why the comparison could not be trusted');

  // The hardened control, proved in BOTH directions. A bodiless 301 on the
  // real url set against a 404 document on the control is unequal by
  // construction, so a naive DIFFERS check would report green over a stack
  // that routes /trade/framing/ nowhere at all. The control must REFUSE it.
  const bodilessRedirect = { path: TRADE_ARCHIVE_PATH, status: 301, location: 'http://localhost:8080/framing/', body: '', bytes: 0, chain: [`GET ${TRADE_ARCHIVE_PATH} -> 301`] };
  const refused = evaluateControlSlug(controlOk, bodilessRedirect, TRADE_ARCHIVE_BODY_CLASS);
  assert.equal(refused.ok, false, 'a bodiless 301 on the real url against a 404 document on the control must be REFUSED: the two differ by construction and that difference proves nothing about routing');
  assert.match(refused.message, /DIFFERS comparison was refused/, 'the refusal must say the comparison was refused and why, not merely that something was wrong');
  assert.match(refused.message, /arithmetic, not evidence/, 'the refusal must explain that a 3xx set against a 404 is arithmetic rather than evidence of routing, so the next reader does not reinstate the naive comparison');
  assert.match(refused.message, /3 of 4 hold/, 'the refusal must still report its own denominator, so a reader sees which of the four properties survived');

  const bodilessControl = { path: MUST_NOT_EXIST_TRADE_PATH, status: 404, body: '', bytes: 0, chain: [] };
  const noControlDocument = evaluateControlSlug(bodilessControl, realOk, TRADE_ARCHIVE_BODY_CLASS);
  assert.equal(noControlDocument.ok, false, 'a control that returned no document must fail in the other direction too: with nothing to compare against, the pair measures nothing');
  assert.match(noControlDocument.message, /not a real document/, 'the failure must say the control was not a real document');

  const controlServedTheArchive = { path: MUST_NOT_EXIST_TRADE_PATH, status: 404, body: '<html><body class="archive tax-trade"><h1>Nothing</h1></body></html>', bytes: 68, chain: [] };
  const servedArchive = evaluateControlSlug(controlServedTheArchive, realOk, TRADE_ARCHIVE_BODY_CLASS);
  assert.equal(servedArchive.ok, false, 'an impossible slug served the trade archive template must be caught even when it 404s, or the body class check on the real url would prove nothing');
  assert.match(servedArchive.message, /being served the trade archive template/, 'the failure must name what the control was wrongly served');

  // The redirect trap itself, in both directions.
  const direct200 = { path: TRADE_ARCHIVE_PATH, status: 200, location: null };
  const noRedirectOk = evaluateNoRedirect(direct200, []);
  assert.equal(noRedirectOk.ok, true, `sanity: a 200 on the first response with no Location header must pass, or the no-redirect assertion could never be satisfied, got: ${noRedirectOk.message}`);
  assert.match(noRedirectOk.message, /3 of 3 hold/, 'the passing message must report its own denominator');

  const silent301 = { path: TRADE_ARCHIVE_PATH, status: 301, location: 'http://localhost:8080/framing/' };
  const caughtRedirect = evaluateNoRedirect(silent301, [`GET ${TRADE_ARCHIVE_PATH} -> 301`, 'GET http://localhost:8080/framing/ -> 200']);
  assert.equal(caughtRedirect.ok, false, 'todays measured world, a 301 from /trade/framing/ to the /framing/ service page, must be caught: it is the precise failure this assertion exists for');
  assert.match(caughtRedirect.message, /is a redirect/, 'the failure must name the redirect as a redirect, so nobody reads it as a merely wrong status');
  assert.match(caughtRedirect.message, /Location: http:\/\/localhost:8080\/framing\//, 'the failure must print where the visitor was actually sent');
  assert.match(caughtRedirect.message, /worse than a 404/, 'the failure must say why an invisible 301 is worse than a visible 404');
  assert.match(caughtRedirect.message, /0 of 3 hold/, 'the redirect failure must report its own denominator');

  const two00WithLocation = { path: TRADE_ARCHIVE_PATH, status: 200, location: '/framing/' };
  const sneaky = evaluateNoRedirect(two00WithLocation, []);
  assert.equal(sneaky.ok, false, 'a 200 that still issues a Location header must be caught, so the status alone cannot carry this assertion');
  assert.match(sneaky.message, /2 of 3 hold/, 'the header failure must report how many properties held');
  const soft302 = { path: TRADE_ARCHIVE_PATH, status: 302, location: null };
  assert.equal(evaluateNoRedirect(soft302, []).ok, false, 'a 302 carrying no Location header must be caught too, so the header alone cannot carry it either');

  // The document predicate the refusal rests on.
  assert.equal(isRealDocument({ status: 200, body: archiveBody, bytes: archiveBody.length }), true, 'a served HTML document must count as a real document, or every DIFFERS comparison would refuse itself and the pair could never pass');
  assert.equal(isRealDocument({ status: 301, body: '', bytes: 0 }), false, 'a bodiless 301 must never count as a real document, which is the whole basis of the refusal above');
  assert.equal(isRealDocument({ status: 200, body: '{"ok":true}', bytes: 11 }), false, 'a body carrying no <body> element must not count as a document to compare archives against');

  // The extractor itself: if it cannot read a body class, every class check
  // above would fail open on a page that really does carry one.
  assert.deepEqual(bodyClasses(archiveBody), ['archive', 'tax-trade', 'term-framing'], 'the body class extractor must return every class on the element, or the class checks measure nothing');
  assert.deepEqual(bodyClasses('<html><body><p>no class here</p></body></html>'), [], 'a body with no class attribute must yield an empty list rather than a false match');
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
  assert.deepEqual(found.map((c) => c.label), [], `checked ${SKIP_CONSTRUCTS.length} skip construct(s) against ${ownSource.length} bytes of this file's own source: a live rod that skips when the stack is down records no measurement and prints beside a pass; found: ${found.map((c) => c.label).join(', ')}`);
  assert.ok(ownSource.includes('this rod does not skip'), `checked this file's own source (${ownSource.length} bytes) for the loud unreachable-stack message: it must state, in the failure the reader actually sees, that an unmeasured site is a failed measurement and not an excused one`);
  assert.ok(ownSource.includes(BASE_URL) || ownSource.includes('GROVES_BASE_URL'), `checked this file's own source (${ownSource.length} bytes): every failure must be able to name the base url it measured, because a green run against the wrong stack is worse than no run at all`);
});
