// ===========================================================================
// LIVE RED ROD: THE JSON-LD SCHEMA GRAPH AS AN ANSWER ENGINE IS REALLY SERVED
// IT.
//
// Measured over real HTTP against a RUNNING stack. No browser: every contract
// below is a contract about BYTES IN THE DOCUMENT, and driving Chrome to read
// a script element is slower, more brittle, and has already cost this burn
// several instrument failures that had nothing to do with the subject.
//
// Runs under "npm run test:live". Base url comes from GROVES_BASE_URL,
// defaulting to http://localhost:8080. node: builtins only, no dependencies.
//
// THIS ROD NEVER SKIPS. If the stack is unreachable every assertion here FAILS
// LOUDLY, because a skip records no measurement and prints beside a pass. An
// assertion at the bottom reads this file's own source and proves no skip
// construct was smuggled in.
//
// ---------------------------------------------------------------------------
// THE MEASURED STATE THIS ROD WAS WRITTEN AGAINST
// ---------------------------------------------------------------------------
//
// ZERO JSON-LD on every route of this site. Not a malformed graph, not a thin
// one: none at all. Every contract in this file therefore fails today, and
// that failure is the rod.
//
// ---------------------------------------------------------------------------
// WHY THE HONESTY CONTRACT IS THE FIRST ONE THAT MATTERS
// ---------------------------------------------------------------------------
//
// Schema is MACHINE-READABLE ASSERTION. A fabrication in prose is a sentence a
// reader might catch. A fabrication in JSON-LD is a claim engineered to be
// believed by machines and repeated, without attribution and without a human
// ever seeing it, by every answer engine that ingests it. So the assertion
// that FAILS when a forbidden field appears in the SERVED graph is the most
// important one here, it is stated before any other contract about content,
// and its judge is proved against each forbidden field on a fixture of its
// own rather than against one lump fixture that would trip on the first field
// it met and say nothing about the rest.
//
// ---------------------------------------------------------------------------
// THE SUBTYPE THIS ROD REQUIRES, AND WHY
// ---------------------------------------------------------------------------
//
// HomeAndConstructionBusiness, not the bare LocalBusiness and not a narrower
// contractor subtype. It is a subtype of LocalBusiness, so every consumer that
// understands LocalBusiness still understands the node exactly as before, and
// it says what this business is while making NO additional claim. The narrower
// subtypes in that branch of the vocabulary encode a trade classification, and
// the classification on the public registry is precisely the value this build
// holds as a placeholder in an option rather than as a fact. Asserting it in
// the @type would be asserting in code the one thing the placeholder rule
// exists to keep out of code.
//
// ---------------------------------------------------------------------------
// THE LICENCE IS THE SPINE
// ---------------------------------------------------------------------------
//
// The licence number is the one PUBLICLY VERIFIABLE fact this record holds:
// the state registry is public, and anybody, human or machine, can check it.
// So it ships as the credential it is, carried by a node of its own, reachable
// from the business node. An answer engine asked whether this contractor is
// licensed should find that number. That is the whole AEO play in this rung,
// and it is durable precisely because it is true.
//
// ---------------------------------------------------------------------------
// WHERE EVERY DENOMINATOR IN THIS FILE COMES FROM
// ---------------------------------------------------------------------------
//
// THE ROUTE SET is read out of the SERVED SITEMAP at run time, never typed:
// the index is fetched, its sections classified, the users section DROPPED and
// the drop COUNTED, every remaining section fetched, and the site root added
// because the front page is a route whether or not core lists it.
//
// THE TRADE SET is read off the platform's own term collection over rest, and
// deliberately NOT off the sitemap: core lists only terms that HAVE POSTS, so
// a trade the client sells and has no photograph of yet appears in no sitemap
// at all, and a term set derived from there would quietly demand that the
// graph drop exactly the trades the client most needs listed. Both the count
// of Service nodes and the count of terms are therefore derived from the wire.
// A seventh trade needs no change to this file.
//
// THE PUBLISHED FRAME SET is read out of the served posts section for the
// project post type, whose name is read off the plugin's own registration.
//
// THE CLIENT STRINGS a node must be traceable to - the business name, both
// telephone numbers, the service counties and the licence number - are read
// out of compose.yaml, which is the provisioner that put them in the options
// table. They are never typed here.
//
// THE WITHHELD FRAMES are derived from the provisioner's own post_status=draft
// rows, in the shape tests-live/seo-surface.test.mjs already carries. The
// names are never typed here, so a third frame withheld later is covered
// without anybody remembering to edit a test. The derivation FAILS CLOSED.
//
// THE OPTIONAL FIELD TABLE is read off the plugin's own source, so the
// placeholder rule this rod checks on the wire is the rule the implementation
// declares rather than a second copy of it that drifts.
//
// ---------------------------------------------------------------------------
// WHAT THIS ROD DOES NOT SETTLE. It reads served bytes, so it cannot tell a
// derived string from a well chosen typed one. That is what
// tests/schema-graph.test.mjs is for, and neither tier is sufficient alone:
// the static tier proves nothing is typed, this tier proves something true is
// served, and the derivation law needs both.
// ===========================================================================

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';
const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const PLUGIN_DIR = path.join(REPO_ROOT, 'plugins', 'groves-details');
const PLUGIN_ENTRY = path.join(PLUGIN_DIR, 'groves-details.php');
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');
const SELF_PATH = fileURLToPath(import.meta.url);
const STATIC_ROD = 'tests/schema-graph.test.mjs';

// ---------------------------------------------------------------------------
// THE CONTRACT VALUES. Not thresholds: these are the contracts themselves,
// declared together so none of them can be softened quietly in the middle.
// ---------------------------------------------------------------------------
const BLOCKS_PER_ROUTE = 1;        // exactly one graph per route. Zero is the
                                   // state today; two is worse, because two
                                   // graphs are two answers to one question.
const REQUIRED_BUSINESS_TYPE = 'HomeAndConstructionBusiness';
const REQUIRED_SERVICE_TYPE = 'Service';
const REQUIRED_IMAGE_TYPE = 'ImageObject';
const REQUIRED_CREDENTIAL_TYPE = 'EducationalOccupationalCredential';
const REQUIRED_CONTEXT = 'https://schema.org';
// The optional fields whose values this build does NOT hold and which must
// therefore be backed by an option the client can edit. Field names are
// vocabulary, not client strings; the OPTION behind each one is read off the
// plugin's own table and is never typed here.
const REQUIRED_OPTIONAL_FIELDS = ['addressLocality', 'addressRegion', 'credentialCategory'];
const TABLE_FN = 'groves_schema_optional_fields';

// ---------------------------------------------------------------------------
// THE HONESTY LAW, DECLARED AS DATA. Written as literals ON PURPOSE and read
// from nothing the implementation controls: a rod that asked the plugin which
// fields it must not emit would print green whichever way the plugin answered,
// which is the textbook vacuous gate.
// ---------------------------------------------------------------------------
const FORBIDDEN_FIELDS = [
  { field: 'aggregateRating', why: 'we hold zero sourced reviews, so any rating aggregate is fabricated' },
  { field: 'reviewCount', why: 'a placeholder review count IS a fabricated review count' },
  { field: 'ratingValue', why: 'no review exists to have produced a value' },
  { field: 'review', why: 'not one review on this record was collected from a real client' },
  { field: 'foundingDate', why: 'unknown: the trade experience claim and the recent licence must never fuse into one machine readable date' },
  { field: 'streetAddress', why: 'we do not have one, and a placeholder street address is a fabricated address' },
  { field: 'postalCode', why: 'part of the address we do not have' },
  { field: 'postOfficeBoxNumber', why: 'part of the address we do not have' },
  { field: 'priceRange', why: 'not held; absent is honest, guessed is not' },
  { field: 'openingHours', why: 'not held; absent is honest, guessed is not' },
  { field: 'openingHoursSpecification', why: 'not held; absent is honest, guessed is not' },
  { field: 'employee', why: 'the crew have not consented to be published, which is theme law 6 and law 6 is not relaxed by the POC posture' },
  { field: 'founder', why: 'a named person who has not consented to be published' },
];

const FORBIDDEN_TYPES = [
  { type: 'Person', why: 'a named human being on a public surface, which nobody on this crew has consented to' },
  { type: 'Review', why: 'we hold zero sourced reviews' },
  { type: 'AggregateRating', why: 'we hold zero sourced reviews' },
  { type: 'Rating', why: 'we hold zero sourced reviews' },
  { type: 'PostalAddress', why: 'we hold no postal address, and a PostalAddress node invites the street line we must never emit' },
];

// ---------------------------------------------------------------------------
// THE THRESHOLDS. Everything else printed below is a denominator read off the
// wire or off the artifact at run time.
// ---------------------------------------------------------------------------
const REQUEST_TIMEOUT_MS = 20000;
const MAX_REDIRECTS = 3;          // a canonical trailing-slash 301 is routing
const MIN_IMAGE_BYTES = 1024;     // a "200" carrying less than this is an error
                                  // page or a truncated write, not a photograph
const MIN_FORBIDDEN_FIELDS = 8;   // below this the honesty list has been gutted
const MIN_FORBIDDEN_TYPES = 3;
const FIXTURE_NEST_DEPTH = 3;     // how deep inside a @graph array the control
                                  // rod buries each forbidden field

// A url no record on this site can ever answer. Its response is the control
// every scan here rests on: on a WordPress with no rewrite rules EVERY url
// returns the same document, and a scan of twenty copies of one page is a scan
// of one page. This is a control, not a denominator.
const MUST_NOT_EXIST_PATH = '/zzz-this-route-cannot-exist-8814/';

const POISONED = /undefined|NaN/;
const SELF_LABEL = path.relative(REPO_ROOT, SELF_PATH);

function msg(contract, world, failure) {
  const text = `CONTRACT: ${contract} WORLD: ${world} FAILURE: ${failure}`;
  const hit = POISONED.exec(text);
  if (hit !== null) {
    throw new Error(`diagnostic hygiene FAILED: a message built in ${SELF_LABEL} carries the text "${hit[0]}", which means a quantity it compared against was not a number. The verdict beside it is worthless in both directions and is refused rather than printed. The message was: ${text}`);
  }
  return text;
}

const cap = (list, n) => `${list.slice(0, n).join('; ')}${list.length > n ? `; and ${list.length - n} more` : ''}`;
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const readTextOrNull = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };

// A value rendered for a FAILURE MESSAGE. A served node missing the key a
// contract is stated over is the commonest failure there is, and rendering it
// with String() would put the word for a missing value into the message, which
// the hygiene guard above then refuses to print at all: the reader would get a
// complaint about the instrument in place of the contract that really failed.
// This says what was there in words the guard has no quarrel with.
const shown = (v) => {
  if (typeof v === 'string') return JSON.stringify(v);
  if (v === null) return 'a null';
  if (Array.isArray(v)) return `an array of ${v.length} entry(ies)`;
  if (typeof v === 'object') return `an object carrying ${Object.keys(v).length} key(s)`;
  if (typeof v === 'number') return Number.isFinite(v) ? `the number ${v}` : 'a number that is not finite';
  if (typeof v === 'boolean') return `the value ${v ? 'true' : 'false'}`;
  return 'no value at all';
};

// ===========================================================================
// TEXT NORMALISATION. WordPress texturises the prose it stores, so a business
// name carrying an apostrophe is not byte for byte the one the provisioner
// typed. Every comparison against a seeded string runs through here.
// ===========================================================================
function normalise(s) {
  return String(s)
    .replace(/[‘’‛′]/g, "'")
    .replace(/[“”″]/g, '"')
    // THE DASHES ARE WRITTEN AS ESCAPES, NOT AS THEMSELVES. This line
    // normalises every typographic dash a served page might carry down to an
    // ascii hyphen so a comparison is not defeated by punctuation. Written as
    // literal characters it does its job perfectly and trips the repo-wide law
    // "no em dash (U+2014) or en dash (U+2013) appears in any file", which
    // scans its own rods and cannot know these are the subject of the sentence
    // rather than an author's typography. Escapes satisfy both.
    // U+2010 hyphen, U+2011 non-breaking hyphen, U+2012 figure dash,
    // U+2013 en, U+2014 em, U+2015 bar.
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015]/g, '-')
    .replace(/ /g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const digitsOf = (s) => String(s).replace(/\D/g, '');

// ===========================================================================
// READING THE SERVED GRAPH.
// ===========================================================================

function jsonLdBlocksOf(body) {
  const blocks = body.match(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi) || [];
  return blocks.map((b) => {
    const inner = /<script\b[^>]*>([\s\S]*?)<\/script>/i.exec(b)[1];
    try {
      return { ok: true, raw: inner, value: JSON.parse(inner), error: null };
    } catch (err) {
      return { ok: false, raw: inner, value: null, error: err.message };
    }
  });
}

// The classes WordPress itself printed on <body>. Routes are classified by
// what WordPress decided they ARE, never by whether they carry a graph, which
// is the value half these contracts guard: a gate that selects its subject by
// the thing it measures goes vacuous the moment the implementation changes.
function bodyClassesOf(body) {
  const m = /<body\b[^>]*\bclass\s*=\s*["']([^"']*)["']/i.exec(body);
  return m === null ? [] : m[1].split(/\s+/).filter((c) => c !== '');
}

// Every scalar leaf in a parsed structure, with the path it sits at.
function scalarsOf(value) {
  const out = [];
  const walk = (v, at) => {
    if (Array.isArray(v)) { v.forEach((e, i) => walk(e, `${at}[${i}]`)); return; }
    if (v !== null && typeof v === 'object') { for (const [k, inner] of Object.entries(v)) walk(inner, `${at}.${k}`); return; }
    out.push({ at, value: v });
  };
  walk(value, '$');
  return out;
}

const typesOf = (node) => {
  if (node === null || typeof node !== 'object') return [];
  const declared = node['@type'];
  return (Array.isArray(declared) ? declared : [declared]).filter((t) => typeof t === 'string');
};

const nodesTyped = (nodes, type) => nodes.filter((n) => typesOf(n).includes(type));

// ===========================================================================
// THE JUDGES. Every contract below and every control rod run through the SAME
// functions, so a green above is a measurement of the instrument the control
// rod proved rather than of a second copy of it.
// ===========================================================================

// THE HONESTY JUDGE. Walks a parsed graph RECURSIVELY: a forbidden key nested
// three levels down inside a @graph array is emitted exactly as loudly as one
// at the top. The forbidden lists are REQUIRED ARGUMENTS carrying no default,
// because a defaulted forbidden list makes every verdict depend on an argument
// nobody at the call site can see.
function findForbiddenFields(graph, fields, types) {
  if (!Array.isArray(fields) || !Array.isArray(types)) {
    return { ok: false, hits: [], keys: 0, nodes: 0, message: `the forbidden lists are HANDED to this judge by its caller, and this call passed ${Array.isArray(fields) ? 'a field list' : 'no field list'} and ${Array.isArray(types) ? 'a type list' : 'no type list'}, so nothing at all would be forbidden and the scan could not fail` };
  }
  if (fields.length < MIN_FORBIDDEN_FIELDS || types.length < MIN_FORBIDDEN_TYPES) {
    return { ok: false, hits: [], keys: 0, nodes: 0, message: `the honesty list handed to this judge carries ${fields.length} forbidden field(s) against a floor of ${MIN_FORBIDDEN_FIELDS} and ${types.length} forbidden type(s) against a floor of ${MIN_FORBIDDEN_TYPES}, so it has been gutted to the point where the scan forbids almost nothing` };
  }
  const byField = new Map(fields.map((f) => [String(f.field).toLowerCase(), f]));
  const byType = new Map(types.map((t) => [String(t.type).toLowerCase(), t]));
  const hits = [];
  let keys = 0;
  let nodes = 0;
  const walk = (value, at) => {
    if (Array.isArray(value)) { value.forEach((entry, i) => walk(entry, `${at}[${i}]`)); return; }
    if (value === null || typeof value !== 'object') return;
    nodes += 1;
    for (const [key, inner] of Object.entries(value)) {
      keys += 1;
      const field = byField.get(key.toLowerCase());
      if (field !== undefined) hits.push(`${at}.${key} is forbidden: ${field.why}`);
      if (key.toLowerCase() === '@type') {
        for (const declared of (Array.isArray(inner) ? inner : [inner])) {
          const type = byType.get(String(declared).toLowerCase());
          if (type !== undefined) hits.push(`${at}.@type names ${JSON.stringify(String(declared))}, which is forbidden: ${type.why}`);
        }
      }
      walk(inner, `${at}.${key}`);
    }
  };
  walk(graph, '$');
  const denominator = `walked ${nodes} object node(s) and ${keys} key(s) recursively against ${fields.length} forbidden field name(s) and ${types.length} forbidden node type(s)`;
  if (nodes === 0) {
    return { ok: false, hits, keys, nodes, message: `${denominator}: the value handed to this judge carries NO object node at all, so the scan had nothing to walk and a pass would report only that it was handed nothing` };
  }
  if (hits.length > 0) return { ok: false, hits, keys, nodes, message: `${denominator}: ${hits.length} fabrication(s). ${cap(hits, 12)}` };
  return { ok: true, hits, keys, nodes, message: `${denominator}: 0 fabrication(s)` };
}

// THE CONNECTIVITY JUDGE. A rod that merely COUNTED nodes would pass a bag of
// disconnected fragments, and a bag of fragments is not what an answer engine
// traverses. This one requires: a @graph array; an @id on every node, absolute
// and on the origin that served it; unique @ids; every reference resolving to
// a node that exists; and every node REACHABLE from the business node.
function judgeGraphShape(parsed, origin, businessType) {
  const fail = (message) => ({ ok: false, message, nodes: [], business: null });
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return fail(`the served block parsed into ${Array.isArray(parsed) ? 'an array' : typeof parsed}, not into the single object a @graph document is`);
  }
  const context = parsed['@context'];
  if (normalise(String(context)).replace(/^http:/, 'https:').replace(/\/$/, '') !== REQUIRED_CONTEXT) {
    return fail(`the block declares the context ${JSON.stringify(context === undefined ? null : context)} rather than ${REQUIRED_CONTEXT}, and a graph with no vocabulary is a graph nothing can read`);
  }
  const graph = parsed['@graph'];
  if (!Array.isArray(graph) || graph.length === 0) {
    return fail(`the block carries ${Array.isArray(graph) ? '0 entries in its' : 'no'} @graph array, so there is no connected object here to traverse`);
  }
  const nodes = graph.filter((n) => n !== null && typeof n === 'object' && !Array.isArray(n));
  if (nodes.length !== graph.length) {
    return fail(`${graph.length - nodes.length} of ${graph.length} @graph entries are not objects at all`);
  }

  const problems = [];
  const ids = [];
  for (const [i, node] of nodes.entries()) {
    const id = node['@id'];
    if (typeof id !== 'string' || id.trim() === '') {
      problems.push(`@graph[${i}] typed ${JSON.stringify(typesOf(node).join(','))} carries no @id, so nothing in this graph can ever refer to it`);
      continue;
    }
    let parsedId = null;
    try { parsedId = new URL(id, origin); } catch { parsedId = null; }
    if (parsedId === null) problems.push(`@graph[${i}] carries the unparseable @id ${JSON.stringify(id)}`);
    else if (parsedId.origin !== origin) problems.push(`@graph[${i}] carries the @id ${JSON.stringify(id)}, whose origin ${parsedId.origin} is not ${origin} which served it, so the graph names a site this is not`);
    if (ids.includes(id)) problems.push(`the @id ${JSON.stringify(id)} is carried by more than one node, so a reference to it resolves to whichever node a reader happens to pick`);
    ids.push(id);
  }

  // Every object carrying an @id that is NOT one of the top level nodes is a
  // REFERENCE. It must resolve, and it must carry nothing but its @id and its
  // @type: an inline node with content of its own is a node standing outside
  // the graph, which is the shape that makes a document look connected while
  // half of it is unreachable.
  const references = [];
  const collect = (value, at, owner) => {
    if (Array.isArray(value)) { value.forEach((e, i) => collect(e, `${at}[${i}]`, owner)); return; }
    if (value === null || typeof value !== 'object') return;
    const id = value['@id'];
    const isTopLevel = nodes.includes(value);
    if (!isTopLevel && typeof id === 'string') {
      const extra = Object.keys(value).filter((k) => k !== '@id' && k !== '@type');
      references.push({ at, id, owner, extra });
      if (extra.length > 0) problems.push(`${at} carries the @id ${JSON.stringify(id)} together with ${extra.length} key(s) of its own (${extra.join(', ')}), so it is an inline node rather than a reference and it stands outside the @graph`);
      if (!ids.includes(id)) problems.push(`${at} refers to the @id ${JSON.stringify(id)}, and no node in this graph carries it`);
    }
    for (const [k, inner] of Object.entries(value)) {
      if (!isTopLevel || k !== '@id') collect(inner, `${at}.${k}`, owner);
    }
  };
  for (const [i, node] of nodes.entries()) {
    for (const [k, inner] of Object.entries(node)) {
      if (k === '@id') continue;
      collect(inner, `@graph[${i}].${k}`, typeof node['@id'] === 'string' ? node['@id'] : `@graph[${i}]`);
    }
  }

  const business = nodes.filter((n) => typesOf(n).includes(businessType));
  if (business.length !== 1) {
    problems.push(`${business.length} of ${nodes.length} node(s) are typed ${businessType}, and reachability is stated FROM the business node, so there must be exactly one`);
  }

  // Reachability, walked from the business node along the references each node
  // makes. An orphan is a node an answer engine traversing the graph never
  // arrives at, which is the same as a node that was never emitted.
  let reachable = new Set();
  if (business.length === 1) {
    const byId = new Map(nodes.filter((n) => typeof n['@id'] === 'string').map((n) => [n['@id'], n]));
    const start = business[0]['@id'];
    const queue = typeof start === 'string' ? [start] : [];
    reachable = new Set(queue);
    while (queue.length > 0) {
      const current = queue.shift();
      for (const ref of references.filter((r) => r.owner === current)) {
        if (!reachable.has(ref.id) && byId.has(ref.id)) { reachable.add(ref.id); queue.push(ref.id); }
      }
    }
    const orphans = nodes.filter((n) => typeof n['@id'] === 'string' && !reachable.has(n['@id']));
    if (orphans.length > 0) {
      problems.push(`${orphans.length} of ${nodes.length} node(s) are unreachable from the ${businessType} node: ${cap(orphans.map((o) => `${JSON.stringify(o['@id'])} typed ${JSON.stringify(typesOf(o).join(','))}`), 8)}`);
    }
  }

  const denominator = `the served graph carries ${nodes.length} node(s) declaring ${ids.length} @id(s), makes ${references.length} cross-reference(s), and ${reachable.size} node(s) are reachable from the ${businessType} node`;
  if (problems.length > 0) return { ok: false, message: `${denominator}. ${problems.length} problem(s): ${cap(problems, 10)}`, nodes, business: business.length === 1 ? business[0] : null };
  return { ok: true, message: denominator, nodes, business: business[0] };
}

// THE EMPTY VALUE JUDGE. An empty addressLocality in JSON-LD is worse than no
// address at all: it is a machine readable statement that this business is
// located nowhere. Nothing anywhere in the graph may carry a blank scalar.
function judgeNoBlankValues(parsed) {
  const scalars = scalarsOf(parsed);
  const blanks = scalars.filter((s) => typeof s.value === 'string' && s.value.trim() === '');
  const denominator = `walked ${scalars.length} scalar value(s) of the served graph`;
  if (scalars.length === 0) return { ok: false, message: `${denominator}: the value handed to this judge carries no scalar at all, so a pass would report only that it was handed nothing` };
  if (blanks.length > 0) return { ok: false, message: `${denominator}: ${blanks.length} of them are empty or whitespace only. ${cap(blanks.map((b) => b.at), 10)}` };
  return { ok: true, message: `${denominator}: 0 empty or whitespace-only value(s)` };
}

// THE WITHHELD JUDGE, in the shape tests-live/seo-surface.test.mjs already
// carries. The withheld set is a REQUIRED argument and the derivation FAILS
// CLOSED: a carve-out that swallows its own denominator the moment its source
// stops parsing is a gate that fails open, and the direction that fails here
// costs a real person their photograph on the open internet.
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
  const denominator = `scanned ${haystacks.length} served value(s) against ${withheld.tokens.length} forbidden token(s) derived from ${withheld.drafts.length} post_status=draft row(s) - ${withheld.reason}`;
  if (hits.length > 0) return { ok: false, message: `${denominator}: ${hits.length} occurrence(s). ${cap(hits, 10)}` };
  return { ok: true, message: `${denominator}: 0 occurrence(s)` };
}

// ===========================================================================
// SERVED BYTES.
// ===========================================================================

function requestOnce(target) {
  return new Promise((res, rej) => {
    const url = new URL(target, BASE_URL);
    const req = http.get(
      { hostname: url.hostname, port: url.port || 80, path: `${url.pathname}${url.search}`, headers: { 'user-agent': 'groves-live-schema-rod' } },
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
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    let res = null;
    let failure = null;
    try { res = await requestOnce(current); } catch (err) { failure = err; }
    if (failure !== null) {
      assert.fail(`the stack at ${BASE_URL} did not answer ${current} (${label}): ${failure.message}. This rod records a failed measurement rather than an excused one, so an unreachable stack is red here. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
    }
    chain.push(`${current} -> ${res.status}`);
    if (res.status >= 300 && res.status < 400 && res.location !== null) {
      const next = new URL(res.location, `${BASE_URL}${current}`);
      current = `${next.pathname}${next.search}`;
      continue;
    }
    return { requested: target, label, final: current, status: res.status, type: res.type, body: res.body, bytes: res.bytes, chain: chain.join(', ') };
  }
  assert.fail(`the stack at ${BASE_URL} kept redirecting ${target} (${label}) past ${MAX_REDIRECTS} hop(s): ${chain.join(', ')}. A route that never settles was never measured.`);
  return null;
}

// ===========================================================================
// THE ROUTE SET, THE TRADE SET AND THE PUBLISHED FRAME SET, ALL READ OUT OF
// THE SERVED SITEMAP.
// ===========================================================================

const SITEMAP_INDEX = '/wp-sitemap.xml';
const decodeXml = (s) => String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'");
const locsOf = (xml) => (xml.match(/<loc>([\s\S]*?)<\/loc>/gi) || []).map((l) => decodeXml(/<loc>([\s\S]*?)<\/loc>/i.exec(l)[1].trim()));

function sectionOf(sitemapUrl) {
  const base = path.basename(new URL(sitemapUrl, BASE_URL).pathname);
  const users = /^wp-sitemap-users-\d+\.xml$/.exec(base);
  if (users !== null) return { kind: 'users', name: base };
  const posts = /^wp-sitemap-posts-([a-z0-9_-]+)-\d+\.xml$/.exec(base);
  if (posts !== null) return { kind: 'posts', name: base, subtype: posts[1] };
  const taxes = /^wp-sitemap-taxonomies-([a-z0-9_-]+)-\d+\.xml$/.exec(base);
  if (taxes !== null) return { kind: 'taxonomies', name: base, subtype: taxes[1] };
  return { kind: 'other', name: base };
}

const pathOf = (absoluteUrl) => {
  const u = new URL(absoluteUrl, BASE_URL);
  return `${u.pathname}${u.search}`;
};

let ROUTES = null;

async function readRouteSet() {
  if (ROUTES !== null) return ROUTES;
  const index = await fetchOrFail(SITEMAP_INDEX, 'the sitemap index');
  assert.equal(index.status, 200, msg('the sitemap index answers, because it is the artifact this whole file derives its route set, its trade set and its published frame set from.', `${SITEMAP_INDEX} answered ${index.status} in ${index.bytes} byte(s) (${index.chain}).`, 'with no sitemap there is no derived denominator at all, and any list this rod invented for itself would stop covering the site the day somebody adds a page or a trade.'));

  const sections = locsOf(index.body).map((u) => ({ url: u, ...sectionOf(u) }));
  assert.ok(sections.length > 0, msg('the sitemap index lists sections.', `${SITEMAP_INDEX} answered ${index.bytes} byte(s) and parsed into ${sections.length} <loc> element(s).`, 'a sitemap this rod cannot parse yields an empty route set, and every count in this file would be a count of nothing.'));

  const dropped = sections.filter((s) => s.kind === 'users');
  const kept = sections.filter((s) => s.kind !== 'users');
  assert.ok(kept.length > 0, msg('at least one non-users section survives the drop.', `${sections.length} section(s) listed, ${dropped.length} of them users sections which are dropped, leaving ${kept.length}.`, 'an author archive is a route about a person rather than about the work, and dropping every section would leave nothing to measure.'));

  const urls = [];
  const perSection = [];
  for (const s of kept) {
    const sub = await fetchOrFail(pathOf(s.url), `the ${s.name} section`);
    assert.equal(sub.status, 200, msg('every section the index lists really answers.', `${s.name} answered ${sub.status} in ${sub.bytes} byte(s).`, 'a section listed and not served is a hole in every derived denominator that nothing else would report.'));
    const found = locsOf(sub.body);
    perSection.push(`${s.name}: ${found.length} url(s)`);
    for (const u of found) urls.push({ path: pathOf(u), absolute: u, section: s.name, kind: s.kind, subtype: s.subtype || null });
  }

  const rootAlready = urls.some((u) => u.path === '/');
  if (!rootAlready) urls.unshift({ path: '/', absolute: new URL('/', BASE_URL).toString(), section: '(added by this rod)', kind: 'front', subtype: null });
  const seen = new Map();
  for (const u of urls) if (!seen.has(u.path)) seen.set(u.path, u);
  const routes = [...seen.values()];

  ROUTES = {
    routes,
    all: urls,
    dropped: dropped.length,
    droppedNames: dropped.map((d) => d.name),
    sections: sections.length,
    kept: kept.length,
    rootAlready,
    reason: `${SITEMAP_INDEX} listed ${sections.length} section(s); ${dropped.length} users section(s) were DROPPED (${dropped.length === 0 ? 'none present' : dropped.map((d) => d.name).join(', ')}) and ${kept.length} kept (${perSection.join('; ')}); the site root was ${rootAlready ? 'already listed' : 'added by this rod'}; ${urls.length} url(s) collapsed to ${routes.length} distinct route(s)`,
  };
  return ROUTES;
}

let PAGES = null;

async function readPages() {
  if (PAGES !== null) return PAGES;
  const set = await readRouteSet();
  const out = [];
  for (const r of set.routes) {
    const res = await fetchOrFail(r.path, `${r.kind} route from ${r.section}`);
    out.push({ ...r, ...res, blocks: jsonLdBlocksOf(res.body), classes: bodyClassesOf(res.body) });
  }
  PAGES = out;
  return out;
}

let CONTROL = null;
const readControl = async () => (CONTROL !== null ? CONTROL : (CONTROL = await fetchOrFail(MUST_NOT_EXIST_PATH, 'the must-not-exist control')));

// The front page's graph, which every content contract below is stated over.
// It is fetched through the same reader every other route is.
async function readFrontGraph() {
  const pages = await readPages();
  const front = pages.find((p) => p.path === '/');
  assert.notEqual(front, undefined, msg('the site root is in the derived route set, because it is the route every content contract in this file is stated over.', `${pages.length} route(s) were read and ${pages.filter((p) => p.path === '/').length} of them is the root.`, 'a route set with no front page in it cannot be measured for the graph the front page owes.'));
  const parsed = front.blocks.filter((b) => b.ok);
  assert.equal(
    front.blocks.length,
    BLOCKS_PER_ROUTE,
    msg(
      `the front page serves exactly ${BLOCKS_PER_ROUTE} JSON-LD block, because two graphs are two answers to the one question an answer engine asks.`,
      `${front.path} answered ${front.status} in ${front.bytes} byte(s) and carries ${front.blocks.length} application/ld+json block(s), ${parsed.length} of which parse.`,
      'there is no JSON-LD anywhere on this site today, so every content contract below is stated over a graph that does not exist yet.',
    ),
  );
  assert.equal(parsed.length, BLOCKS_PER_ROUTE, msg('that block is valid JSON.', `${front.path} carries ${front.blocks.length} block(s) and ${parsed.length} parse; the failures were: ${front.blocks.filter((b) => !b.ok).map((b) => b.error).join('; ') || 'none'}.`, 'a graph that does not parse is a graph no engine reads, and it fails silently on every one of them.'));
  return { page: front, value: parsed[0].value, raw: parsed[0].raw };
}

// ===========================================================================
// THE ARTIFACTS ON DISK: the seeded client strings, the withheld frames, the
// project post type and the plugin's own optional field table.
// ===========================================================================

const COMPOSE_TEXT = readTextOrNull(COMPOSE_PATH);
const COMPOSE_LABEL = path.relative(REPO_ROOT, COMPOSE_PATH);

function seededOptionsFrom(text, label) {
  if (typeof text !== 'string' || text.trim() === '') {
    return { ok: false, options: new Map(), reason: `${label} read as ${text === null ? 'unreadable' : 'empty'}, so no seeded option could be derived from it` };
  }
  const re = /wp option update ([a-z0-9_]+) '([^']*)'/g;
  const options = new Map();
  let m = re.exec(text);
  while (m !== null) { options.set(m[1], m[2]); m = re.exec(text); }
  if (options.size === 0) {
    return { ok: false, options, reason: `${label} (${text.length} bytes) carries 0 "wp option update" row(s), so the seeded option set reads as EMPTY and cannot be told apart from a provisioner this rod can no longer parse` };
  }
  return { ok: true, options, reason: `${label} (${text.length} bytes) seeds ${options.size} option(s)` };
}

function seededFrom(options, label) {
  if (options.ok !== true) return { ok: false, reason: options.reason, counties: [], phones: [], blogname: null, licence: null };
  const want = ['blogname', 'groves_details_licence', 'groves_details_phone_primary', 'groves_details_phone_secondary', 'groves_details_counties'];
  const missing = want.filter((w) => !options.options.has(w));
  if (missing.length > 0) {
    return { ok: false, reason: `${label} seeds ${options.options.size} option(s) and ${missing.length} of the ${want.length} this rod measures the graph against are absent: ${missing.join(', ')}`, counties: [], phones: [], blogname: null, licence: null };
  }
  let counties = null;
  const raw = options.options.get('groves_details_counties');
  try { counties = JSON.parse(String(raw).replace(/\\"/g, '"')); } catch (err) {
    return { ok: false, reason: `${label} declares the service counties as ${JSON.stringify(raw)}, which is not parseable JSON: ${err.message}`, counties: [], phones: [], blogname: null, licence: null };
  }
  if (!Array.isArray(counties) || counties.length === 0) {
    return { ok: false, reason: `${label} declares the service counties as ${JSON.stringify(raw)}, which parsed into no list of names`, counties: [], phones: [], blogname: null, licence: null };
  }
  const phones = ['groves_details_phone_primary', 'groves_details_phone_secondary'].map((k) => String(options.options.get(k))).filter((p) => p.trim() !== '');
  const blogname = String(options.options.get('blogname'));
  const licence = String(options.options.get('groves_details_licence'));
  if (blogname.trim() === '' || licence.trim() === '' || phones.length < 2) {
    return { ok: false, reason: `${label} seeds a business name of ${blogname.length} char(s), a licence number of ${licence.length} char(s) and ${phones.length} non-empty telephone number(s), and a contract stated over an empty seeded value cannot fail`, counties: [], phones: [], blogname: null, licence: null };
  }
  return { ok: true, reason: `${label} seeds a business name, a licence number, ${phones.length} telephone number(s) and ${counties.length} service county name(s)`, counties: counties.map(String), phones, blogname, licence };
}

const STATUS_COLUMN_RE = /^post_status=(draft|publish)$/;
const ROW_IMAGE_FILE_RE = /[A-Za-z0-9][A-Za-z0-9_.-]*\.(?:jpe?g)/gi;

function provisionerRows(text) {
  const statements = String(text === null || text === undefined ? '' : text).split(';').map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s !== '');
  const rows = [];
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

function withheldFrom(text, label) {
  const parsed = provisionerRows(text);
  if (parsed.rows.length === 0) {
    return { ok: false, tokens: [], drafts: [], published: [], reason: `${label} split into ${parsed.statements} statement(s), 0 of which declare post_status=draft or post_status=publish as their own first column, so the withheld set reads as EMPTY and cannot be told apart from a provisioner this rod can no longer parse` };
  }
  const nameless = parsed.rows.filter((r) => r.file === null);
  if (nameless.length > 0) {
    return { ok: false, tokens: [], drafts: [], published: [], reason: `${label} parsed into ${parsed.rows.length} project row(s) and ${nameless.length} of them declare a post status but name no image file at all` };
  }
  const drafts = parsed.rows.filter((r) => r.status === 'draft');
  const published = parsed.rows.filter((r) => r.status === 'publish');
  if (drafts.length === 0) {
    return { ok: false, tokens: [], drafts: [], published, reason: `${label} parsed into ${parsed.rows.length} project row(s) of which 0 declare post_status=draft, so this contract would forbid nothing and a scan over an empty forbidden list cannot fail` };
  }
  const tokens = [];
  for (const d of drafts) {
    const stem = d.file.replace(/\.[a-z0-9]+$/i, '').replace(/-\d+w$/i, '');
    for (const t of [d.slug, d.file, stem]) if (typeof t === 'string' && t !== '' && !tokens.includes(t)) tokens.push(t);
  }
  return { ok: true, tokens, drafts, published, reason: `${label} parsed into ${parsed.rows.length} project row(s), ${drafts.length} of them post_status=draft and ${published.length} post_status=publish, yielding ${tokens.length} forbidden token(s)` };
}

// The project post type name, read off its own registration rather than typed,
// because it is what tells the posts section of the sitemap apart from the one
// listing ordinary pages.
function declaredPostTypeFrom(text, label) {
  if (typeof text !== 'string' || text.trim() === '') return { ok: false, name: null, reason: `${label} read as ${text === null ? 'unreadable' : 'empty'}` };
  const m = /register_post_type\(\s*'([a-z0-9_-]+)'/.exec(text);
  if (m === null) return { ok: false, name: null, reason: `${label} (${text.length} bytes) carries no register_post_type() call this rod can read a post type name out of` };
  return { ok: true, name: m[1], reason: `${label} registers the post type ${JSON.stringify(m[1])}` };
}

// The trade taxonomy name, read off its own registration rather than typed,
// because it is what names the endpoint the term set is derived from.
function declaredTaxonomy() {
  if (!fs.existsSync(PLUGIN_DIR)) return { ok: false, name: null, reason: `${path.relative(REPO_ROOT, PLUGIN_DIR)} does not exist, so no taxonomy registration could be read` };
  const files = fs.readdirSync(PLUGIN_DIR).filter((n) => n.endsWith('.php')).map((n) => ({ n, text: readTextOrNull(path.join(PLUGIN_DIR, n)) || '' }));
  const hits = [];
  for (const f of files) {
    const m = /register_taxonomy\(\s*'([a-z0-9_-]+)'/.exec(f.text);
    if (m !== null) hits.push({ file: f.n, name: m[1] });
  }
  if (hits.length !== 1) {
    return { ok: false, name: null, reason: `${hits.length} of ${files.length} plugin php file(s) call register_taxonomy(), and this rod needs exactly one so the trade set has one name to be read under` };
  }
  return { ok: true, name: hits[0].name, reason: `${hits[0].file} registers the taxonomy ${JSON.stringify(hits[0].name)}` };
}

// The plugin's OWN optional field table, so the placeholder rule this rod
// checks on the wire is the rule the implementation declares rather than a
// second copy of it that drifts. It FAILS CLOSED.
function optionalFieldTable() {
  if (!fs.existsSync(PLUGIN_DIR)) return { ok: false, table: [], reason: `${path.relative(REPO_ROOT, PLUGIN_DIR)} does not exist, so no optional field table could be read` };
  const files = fs.readdirSync(PLUGIN_DIR).filter((n) => n.endsWith('.php')).map((n) => ({ n, text: readTextOrNull(path.join(PLUGIN_DIR, n)) || '' }));
  const carriers = files.filter((f) => new RegExp(`function\\s+${esc(TABLE_FN)}\\s*\\(`).test(f.text));
  if (carriers.length !== 1) {
    return { ok: false, table: [], reason: `${carriers.length} of ${files.length} plugin php file(s) declare ${TABLE_FN}(), and this rod needs exactly one so the placeholder rule has one readable table` };
  }
  const from = carriers[0].text.indexOf('{', new RegExp(`function\\s+${esc(TABLE_FN)}\\s*\\(`).exec(carriers[0].text).index);
  const body = from === -1 ? '' : carriers[0].text.slice(from);
  const re = /'([A-Za-z@][A-Za-z0-9_]*)'\s*=>\s*'([a-z0-9_]+)'/g;
  const table = [];
  let m = re.exec(body);
  while (m !== null && table.length < 64) { table.push([m[1], m[2]]); m = re.exec(body); }
  if (table.length === 0) {
    return { ok: false, table: [], reason: `${TABLE_FN}() in ${carriers[0].n} yielded 0 field to option pair(s), so the placeholder rule has no readable table` };
  }
  return { ok: true, table, reason: `${TABLE_FN}() in ${carriers[0].n} declares ${table.length} optional field(s) bound to ${new Set(table.map(([, o]) => o)).size} option(s)` };
}

const SEEDED_OPTIONS = seededOptionsFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const SEEDED = seededFrom(SEEDED_OPTIONS, COMPOSE_LABEL);
const WITHHELD = withheldFrom(COMPOSE_TEXT, COMPOSE_LABEL);
const POST_TYPE = declaredPostTypeFrom(readTextOrNull(PLUGIN_ENTRY), path.relative(REPO_ROOT, PLUGIN_ENTRY));
const TAXONOMY = declaredTaxonomy();
const OPTIONAL = optionalFieldTable();
const ORIGIN = new URL(BASE_URL).origin;

// ---------------------------------------------------------------------------
// THE TRADE SET, READ OFF THE PLATFORM'S OWN TERM RECORD RATHER THAN OFF THE
// SITEMAP.
//
// THE SITEMAP IS THE WRONG SOURCE FOR THIS ONE, and the reason is worth
// stating because it is invisible until it bites: core's sitemap provider
// lists only terms that have posts. A trade the client sells and has no
// photograph of yet is a real term with a real archive and it appears in NO
// sitemap, so a term set derived from there would silently be smaller than the
// taxonomy, and a Service count measured against it would demand that the
// graph drop exactly the trades the client most needs listed. The REST
// collection is the taxonomy itself, empty terms included, and it is served
// over the same plain http as everything else here.
// ---------------------------------------------------------------------------

let TERMS = null;

async function readTradeTerms() {
  if (TERMS !== null) return TERMS;
  assert.ok(TAXONOMY.ok, msg('the taxonomy name is read off the plugin registration rather than typed into this rod.', TAXONOMY.reason, 'with no taxonomy name there is no endpoint to derive the trade set from, and a set typed here would stop covering the trade the client adds next month.'));
  const target = `/wp-json/wp/v2/${TAXONOMY.name}?per_page=100`;
  const res = await fetchOrFail(target, 'the trade taxonomy collection');
  assert.equal(res.status, 200, msg('the taxonomy answers over rest, which is where its whole term set lives, empty terms included.', `${target} answered ${res.status} in ${res.bytes} byte(s) (${res.chain}).`, 'the taxonomy is registered with show_in_rest, so a non-200 here is the registration itself being wrong, and every count below would be a count of nothing.'));

  let parsed = null;
  let failure = null;
  try { parsed = JSON.parse(res.body); } catch (err) { failure = err.message; parsed = null; }
  assert.ok(Array.isArray(parsed), msg('the collection parses as a list of terms.', `${target} answered ${res.bytes} byte(s) and parsed into ${Array.isArray(parsed) ? `${parsed.length} entry(ies)` : 'something this rod could not read as a list'}${failure === null ? '' : `: ${failure}`}.`, 'a term set this rod cannot parse is a denominator of zero, and every service count would pass over nothing.'));

  const terms = parsed.map((t, i) => ({
    at: i,
    slug: typeof t.slug === 'string' ? t.slug : null,
    name: typeof t.name === 'string' ? t.name : null,
    link: typeof t.link === 'string' ? t.link : null,
  }));
  const malformed = terms.filter((t) => t.name === null || t.link === null || normalise(t.name) === '');
  assert.equal(malformed.length, 0, msg('every term carries a name and a link of its own.', `${target} listed ${terms.length} term(s) and ${terms.length - malformed.length} of them carry both a non-empty name and a link.`, `${malformed.length} term(s) carry neither, so the identity half of the service contract could not be measured against them.`));
  assert.ok(terms.length > 0, msg('the taxonomy really holds terms.', `${target} answered 200 in ${res.bytes} byte(s) and listed ${terms.length} term(s).`, 'a service contract stated over an empty term set cannot fail, and it would print the same colour as one measured against a full taxonomy.'));

  TERMS = { terms, reason: `${target} answered 200 in ${res.bytes} byte(s) and listed ${terms.length} term(s), empty ones included, which the served sitemap would have hidden` };
  return TERMS;
}

// ===========================================================================
// THE CONTRACTS. The honesty law is stated FIRST, before any contract about
// what the graph should contain, because its failure is a lie told to a
// machine that will repeat it.
// ===========================================================================

test('schema honesty: no route on this site serves a graph carrying a forbidden field or a node typed as a person, a review or a rating, scanned recursively through every nested object of every block', async () => {
  const pages = await readPages();
  const parsed = [];
  const unparsed = [];
  for (const p of pages) {
    for (const [i, b] of p.blocks.entries()) {
      if (b.ok) parsed.push({ where: `${p.path} block ${i + 1}`, value: b.value });
      else unparsed.push(`${p.path} block ${i + 1} does not parse: ${b.error}`);
    }
  }
  assert.equal(unparsed.length, 0, msg('every JSON-LD block this site serves is valid JSON, because a block that does not parse is read by nothing and fails silently everywhere.', `${pages.length} route(s) served ${parsed.length + unparsed.length} block(s), ${parsed.length} of which parse.`, `${unparsed.length} unparseable block(s): ${cap(unparsed, 6)}.`));
  assert.ok(
    parsed.length > 0,
    msg(
      'there is a served graph to scan for fabrications, because a honesty scan over a site emitting no JSON-LD forbids nothing and its green would be a green over an empty denominator.',
      `${pages.length} derived route(s) were fetched and they serve ${parsed.length} parseable JSON-LD block(s) between them.`,
      'ZERO JSON-LD is the measured state of this site today, so this contract is refused rather than passed.',
    ),
  );

  const failures = [];
  let keys = 0;
  let nodes = 0;
  for (const block of parsed) {
    const verdict = findForbiddenFields(block.value, FORBIDDEN_FIELDS, FORBIDDEN_TYPES);
    keys += verdict.keys;
    nodes += verdict.nodes;
    if (verdict.ok !== true) failures.push(`${block.where}: ${verdict.message}`);
  }
  assert.equal(
    failures.length,
    0,
    msg(
      'this site emits no rating, no review, no founding date, no street address, no price range, no opening hours and no named person in machine readable form. We hold none of them, and a fabrication in JSON-LD is a claim engineered to be believed by machines and repeated by answer engines without a reader ever seeing it.',
      `walked ${nodes} object node(s) and ${keys} key(s) across ${parsed.length} served block(s) on ${pages.length} route(s), against ${FORBIDDEN_FIELDS.length} forbidden field name(s) and ${FORBIDDEN_TYPES.length} forbidden node type(s), and ${parsed.length - failures.length} of ${parsed.length} block(s) came back clean.`,
      `${failures.length} block(s) carry a fabrication: ${cap(failures, 6)}.`,
    ),
  );
});

test('control rod: the honesty judge, the connectivity judge, the blank value judge and the withheld judge each prove BOTH directions over fixtures, so a green above is a measurement rather than an instrument that cannot fail', () => {
  // --- the honesty judge, EACH forbidden field on a fixture of its own -----
  const nest = (leaf) => {
    let inner = leaf;
    for (let d = 0; d < FIXTURE_NEST_DEPTH; d += 1) inner = { '@id': `${ORIGIN}/#wrapper-${d}`, contains: [inner] };
    return { '@context': REQUIRED_CONTEXT, '@graph': [{ '@id': `${ORIGIN}/#business`, '@type': REQUIRED_BUSINESS_TYPE, name: 'A NAME' }, inner] };
  };
  const missed = [];
  for (const forbidden of FORBIDDEN_FIELDS) {
    // ONE FIELD PER FIXTURE. A single fixture carrying all of them would go
    // red on the first one the judge happened to find and would say nothing
    // at all about the others.
    const verdict = findForbiddenFields(nest({ '@id': `${ORIGIN}/#leaf`, '@type': 'Thing', [forbidden.field]: 'a placeholder value' }), FORBIDDEN_FIELDS, FORBIDDEN_TYPES);
    if (verdict.ok !== false) missed.push(`${forbidden.field} was NOT caught (${verdict.message})`);
    else if (!new RegExp(esc(forbidden.field)).test(verdict.message)) missed.push(`${forbidden.field} was caught but the failure does not name it`);
  }
  for (const forbidden of FORBIDDEN_TYPES) {
    const alone = findForbiddenFields(nest({ '@id': `${ORIGIN}/#leaf`, '@type': forbidden.type, name: 'A NAME' }), FORBIDDEN_FIELDS, FORBIDDEN_TYPES);
    if (alone.ok !== false) missed.push(`a node typed ${forbidden.type} was NOT caught`);
    const beside = findForbiddenFields(nest({ '@id': `${ORIGIN}/#leaf`, '@type': ['Thing', forbidden.type], name: 'A NAME' }), FORBIDDEN_FIELDS, FORBIDDEN_TYPES);
    if (beside.ok !== false) missed.push(`a node typed ["Thing","${forbidden.type}"] was NOT caught`);
  }
  assert.equal(
    missed.length,
    0,
    msg(
      'every forbidden field and every forbidden node type is caught on a fixture of its own, buried inside a @graph array, and the failure NAMES what it caught.',
      `built ${FORBIDDEN_FIELDS.length + FORBIDDEN_TYPES.length * 2} fixture(s), each burying its subject ${FIXTURE_NEST_DEPTH} level(s) deep, and ${FORBIDDEN_FIELDS.length + FORBIDDEN_TYPES.length * 2 - missed.length} of ${FORBIDDEN_FIELDS.length + FORBIDDEN_TYPES.length * 2} were caught.`,
      `${missed.length} fixture(s) the judge does not catch: ${cap(missed, 8)}. A judge that cannot fail on a fabrication is a judge whose green over the served graph means nothing.`,
    ),
  );
  const clean = findForbiddenFields(nest({ '@id': `${ORIGIN}/#leaf`, '@type': REQUIRED_SERVICE_TYPE, name: 'A SERVICE NAME' }), FORBIDDEN_FIELDS, FORBIDDEN_TYPES);
  assert.equal(clean.ok, true, msg('a graph carrying no fabrication PASSES, with its denominator stated.', `the judge answered ok=${clean.ok}: ${clean.message}`, 'a rod that can never pass forces the implementation to emit nothing at all in order to go green, and it looks exactly like a healthy red.'));
  for (const [label, fields, types] of [['no field list', null, FORBIDDEN_TYPES], ['no type list', FORBIDDEN_FIELDS, null], ['a gutted field list', FORBIDDEN_FIELDS.slice(0, 1), FORBIDDEN_TYPES]]) {
    const refused = findForbiddenFields(nest({ '@id': `${ORIGIN}/#leaf` }), fields, types);
    assert.equal(refused.ok, false, msg(`with ${label} the honesty judge REFUSES rather than reporting a clean graph.`, `it answered ok=${refused.ok}: ${refused.message}`, 'a gate that swallows its own denominator fails open, and the direction that fails here publishes a fabrication.'));
  }

  // --- the connectivity judge ---------------------------------------------
  const business = { '@id': `${ORIGIN}/#business`, '@type': REQUIRED_BUSINESS_TYPE, name: 'A NAME', makesOffer: [{ '@id': `${ORIGIN}/#service-one` }] };
  const service = { '@id': `${ORIGIN}/#service-one`, '@type': REQUIRED_SERVICE_TYPE, name: 'A SERVICE NAME', provider: { '@id': `${ORIGIN}/#business` } };
  const connected = judgeGraphShape({ '@context': REQUIRED_CONTEXT, '@graph': [business, service] }, ORIGIN, REQUIRED_BUSINESS_TYPE);
  assert.equal(connected.ok, true, msg('a graph whose every node carries an @id and is reachable from the business node PASSES, with its denominator stated.', `the judge answered ok=${connected.ok}: ${connected.message}`, 'a connectivity judge that refuses a well formed graph forces the implementation to ship a broken one.'));
  assert.match(connected.message, /cross-reference\(s\)/, 'the pass must state how many references it resolved, or a graph making none would read the same as a fully connected one');

  // THE BAG OF DISCONNECTED FRAGMENTS. This is the exact shape a rod that
  // merely counted nodes would pass, and it is why this judge exists.
  const bag = judgeGraphShape({ '@context': REQUIRED_CONTEXT, '@graph': [{ '@id': `${ORIGIN}/#business`, '@type': REQUIRED_BUSINESS_TYPE, name: 'A NAME' }, { '@id': `${ORIGIN}/#service-one`, '@type': REQUIRED_SERVICE_TYPE, name: 'A SERVICE NAME' }] }, ORIGIN, REQUIRED_BUSINESS_TYPE);
  assert.equal(bag.ok, false, msg('a bag of disconnected fragments FAILS, even though every node in it carries an @id and the node count is right.', `the judge answered ok=${bag.ok}: ${bag.message}`, 'an answer engine traverses the graph, so a node nothing refers to is a node that was never emitted, and a rod that counted nodes would print green over exactly this.'));
  assert.match(bag.message, /unreachable/, 'the failure must say the node was unreachable, so a reader can tell an orphan from a missing node');

  for (const [label, fixture] of [
    ['a dangling reference', { '@context': REQUIRED_CONTEXT, '@graph': [{ '@id': `${ORIGIN}/#business`, '@type': REQUIRED_BUSINESS_TYPE, makesOffer: { '@id': `${ORIGIN}/#a-node-that-is-not-here` } }] }],
    ['a node carrying no @id', { '@context': REQUIRED_CONTEXT, '@graph': [{ '@id': `${ORIGIN}/#business`, '@type': REQUIRED_BUSINESS_TYPE, makesOffer: { '@id': `${ORIGIN}/#service-one` } }, { '@type': REQUIRED_SERVICE_TYPE, name: 'A SERVICE NAME' }] }],
    ['two nodes sharing one @id', { '@context': REQUIRED_CONTEXT, '@graph': [{ '@id': `${ORIGIN}/#business`, '@type': REQUIRED_BUSINESS_TYPE, makesOffer: { '@id': `${ORIGIN}/#twin` } }, { '@id': `${ORIGIN}/#twin`, '@type': REQUIRED_SERVICE_TYPE }, { '@id': `${ORIGIN}/#twin`, '@type': REQUIRED_SERVICE_TYPE }] }],
    ['an @id on a foreign origin, which is what a typed domain looks like once the site moves', { '@context': REQUIRED_CONTEXT, '@graph': [{ '@id': 'http://a-host-this-stack-is-not.example/#business', '@type': REQUIRED_BUSINESS_TYPE }] }],
    ['no business node at all', { '@context': REQUIRED_CONTEXT, '@graph': [{ '@id': `${ORIGIN}/#service-one`, '@type': REQUIRED_SERVICE_TYPE }] }],
    ['no @graph array', { '@context': REQUIRED_CONTEXT, '@type': REQUIRED_BUSINESS_TYPE, '@id': `${ORIGIN}/#business` }],
    ['a foreign vocabulary', { '@context': 'https://example.invalid/vocab', '@graph': [{ '@id': `${ORIGIN}/#business`, '@type': REQUIRED_BUSINESS_TYPE }] }],
  ]) {
    const verdict = judgeGraphShape(fixture, ORIGIN, REQUIRED_BUSINESS_TYPE);
    assert.equal(verdict.ok, false, msg(`${label} FAILS.`, `the judge answered ok=${verdict.ok}: ${verdict.message}`, 'a graph an engine cannot traverse is a graph that describes nothing, and every one of these shapes returns 200 and looks healthy to a reader.'));
  }

  // --- the blank value judge ----------------------------------------------
  const blank = judgeNoBlankValues({ '@graph': [{ '@id': 'a', addressLocality: '' }] });
  assert.equal(blank.ok, false, msg('a field carrying the empty string FAILS.', `the judge answered ok=${blank.ok}: ${blank.message}`, 'an empty locality in JSON-LD is a machine readable statement that this business is located nowhere, which is worse than saying nothing at all.'));
  const whitespace = judgeNoBlankValues({ '@graph': [{ '@id': 'a', addressLocality: '   ' }] });
  assert.equal(whitespace.ok, false, msg('a field carrying nothing but whitespace FAILS too.', `the judge answered ok=${whitespace.ok}: ${whitespace.message}`, 'a value that is a space is a value that is nothing, dressed as a value that is something, and a check for the empty string alone walks straight past it.'));
  const filled = judgeNoBlankValues({ '@graph': [{ '@id': 'a', addressLocality: 'A PLACE' }] });
  assert.equal(filled.ok, true, msg('a graph whose every scalar carries something PASSES, with its denominator stated.', `the judge answered ok=${filled.ok}: ${filled.message}`, 'a judge that refuses every graph forces the implementation to emit none.'));

  // --- the withheld judge --------------------------------------------------
  assert.ok(WITHHELD.ok, msg("this control rod builds its fixtures out of the REAL provisioner's own draft rows, so the judge is proved against the same tokens it meets in production.", WITHHELD.reason, 'a control rod over an invented carve-out proves the fixture, not the instrument.'));
  const token = WITHHELD.tokens[0];
  const caught = judgeWithheldTokens([{ where: 'fixture contentUrl', value: `${ORIGIN}/wp-content/uploads/2026/08/${token}-800x450.jpg` }], WITHHELD);
  assert.equal(caught.ok, false, msg('a served value naming a withheld frame is caught, including through a resized derivative built off the same stem.', `the judge answered ok=${caught.ok}: ${caught.message}`, 'a scan matching only the exact seeded filename would miss every derivative WordPress generates, which is every size a graph would actually reference.'));
  const cleanFrame = judgeWithheldTokens([{ where: 'fixture contentUrl', value: `${ORIGIN}/wp-content/uploads/a-frame-that-is-not-withheld-1440w.jpg` }], WITHHELD);
  assert.equal(cleanFrame.ok, true, msg('a served value naming no withheld frame passes, with its denominator stated.', `the judge answered ok=${cleanFrame.ok}: ${cleanFrame.message}`, 'a judge that refuses everything would force the site to serve no images at all to go green.'));
  for (const [label, broken] of [
    ['an empty provisioner', ''],
    ['a provisioner with no status column', 'wp option update blogname X; wp theme activate a-theme'],
    ['a provisioner whose every row is published', WITHHELD.drafts.map((d) => d.statement.replace('post_status=draft', 'post_status=publish')).join('; ')],
  ]) {
    const derived = withheldFrom(broken, 'fixture.yaml');
    assert.equal(derived.ok, false, msg(`${label} yields NO usable withheld set.`, `the derivation returned ok=${derived.ok} with ${derived.tokens.length} forbidden token(s).`, 'a source this rod cannot read, or one declaring nothing withheld, must never be reported as a carve-out it can trust.'));
    const refused = judgeWithheldTokens([{ where: 'fixture', value: 'anything at all' }], derived);
    assert.equal(refused.ok, false, msg(`with ${label} the withheld judge REFUSES rather than exempting anything.`, `it answered ok=${refused.ok}: ${refused.message}`, 'the direction that fails costs a real person their photograph on the open internet.'));
  }
  const noCarveOut = judgeWithheldTokens([{ where: 'fixture', value: 'anything at all' }], null);
  assert.equal(noCarveOut.ok, false, msg('a caller handing this judge no withheld set gets a refusal, not the live provisioner quietly substituted for the one it did not name.', `it answered ok=${noCarveOut.ok}: ${noCarveOut.message}`, 'a defaulted carve-out makes every verdict depend on an argument nobody at the call site can see.'));
});

test('schema surface: the route set is read out of the served sitemap index, and every route on it serves exactly one JSON-LD block that parses, distinct from the bytes a url that cannot exist answers', async () => {
  const set = await readRouteSet();
  const pages = await readPages();
  const control = await readControl();

  assert.equal(pages.length, set.routes.length, msg('every derived route is fetched, because a route nobody fetched cannot fail any contract in this file.', `${set.reason}, and ${pages.length} of ${set.routes.length} were read.`, 'a route set larger than the set really measured makes every denominator below a claim rather than a count.'));

  const bad = pages.filter((p) => p.status !== 200).map((p) => `${p.path} answered ${p.status} (${p.chain})`);
  assert.equal(bad.length, 0, msg('every derived route answers 200.', `${pages.length} route(s) were fetched and ${pages.length - bad.length} answered 200.`, `${bad.length} route(s) did not: ${cap(bad, 8)}.`));

  // THE CONTROL. On a WordPress with no rewrite rules every url returns the
  // same document, and a scan of twenty copies of one page is a scan of one
  // page. This is what tells a real route set from that.
  const same = pages.filter((p) => p.body === control.body).map((p) => p.path);
  assert.equal(same.length, 0, msg('every route serves bytes of its own, so the scan below is a scan of the site rather than of one document repeated.', `${MUST_NOT_EXIST_PATH} answered ${control.status} in ${control.bytes} byte(s), and ${pages.length - same.length} of ${pages.length} route(s) served bytes different from it.`, `${same.length} route(s) served byte for byte what a url that cannot exist served: ${cap(same, 8)}. With no rewrite rules every contract in this file would be measuring one page.`));

  const counts = pages.map((p) => ({ path: p.path, blocks: p.blocks.length, parsed: p.blocks.filter((b) => b.ok).length }));
  const distribution = [...new Set(counts.map((c) => c.blocks))].sort((a, b) => a - b).map((n) => `${counts.filter((c) => c.blocks === n).length} route(s) carry ${n}`).join(', ');
  const wrong = counts.filter((c) => c.blocks !== BLOCKS_PER_ROUTE);
  assert.equal(
    wrong.length,
    0,
    msg(
      `every route serves exactly ${BLOCKS_PER_ROUTE} application/ld+json block. Zero is the state this rung was written against; two would be worse, because two graphs on one document are two answers to the one question an answer engine asks first.`,
      `examined ${pages.length} derived route(s): ${distribution === '' ? 'no counts at all' : distribution} JSON-LD block(s), and ${pages.length - wrong.length} are on the contract.`,
      `${wrong.length} route(s) off it: ${cap(wrong.map((w) => `${w.path} carries ${w.blocks}`), 10)}.`,
    ),
  );

  const unparsed = counts.filter((c) => c.parsed !== c.blocks);
  assert.equal(unparsed.length, 0, msg('every block served parses as JSON.', `${counts.reduce((n, c) => n + c.blocks, 0)} block(s) across ${pages.length} route(s), ${counts.reduce((n, c) => n + c.parsed, 0)} of which parse.`, `${unparsed.length} route(s) serve a block that does not: ${cap(unparsed.map((u) => `${u.path} (${u.parsed} of ${u.blocks} parse)`), 8)}.`));
});

test('schema surface: the served graph is ONE CONNECTED OBJECT - every node carries an @id on the origin that served it, every referenced @id resolves to a node that exists, and no node is unreachable from the business node', async () => {
  const front = await readFrontGraph();
  const verdict = judgeGraphShape(front.value, ORIGIN, REQUIRED_BUSINESS_TYPE);
  assert.ok(
    verdict.ok,
    msg(
      'an answer engine TRAVERSES the graph, so the graph must be one connected object rather than a bag of fragments that happens to be the right size. Every node carries an @id, every reference resolves, and nothing stands outside the walk from the business node.',
      `${front.page.path} served ${front.raw.length} byte(s) of JSON-LD, and ${verdict.message}.`,
      'a rod that merely counted nodes would print green over a document whose Service nodes nothing refers to, and an engine reading it would record a business that offers no services at all.',
    ),
  );

  const blanks = judgeNoBlankValues(front.value);
  assert.ok(
    blanks.ok,
    msg(
      'nothing in the graph carries an empty or whitespace-only value. A field ships when it has something to say and is ABSENT when it does not.',
      `${front.page.path}: ${blanks.message}.`,
      'an empty addressLocality in JSON-LD is worse than no address at all: it is a machine readable statement that this business is located nowhere, and the field we have no source for is exactly the field a machine will repeat.',
    ),
  );
});

test('schema surface: the business node derives its name, its url, both telephone numbers and its whole service area from the installation - three counties seeded, three counties served, and not one value that is not traceable to an option', async () => {
  assert.ok(SEEDED.ok, msg('the client strings this contract measures the graph against are derivable from the provisioner rather than typed into this rod.', SEEDED.reason, 'a contract stated over an empty seeded value cannot fail, and a value typed here would stop covering what the client changes tomorrow.'));
  const front = await readFrontGraph();
  const shape = judgeGraphShape(front.value, ORIGIN, REQUIRED_BUSINESS_TYPE);
  assert.ok(shape.ok, msg('the graph is traversable before its content is judged.', `${front.page.path}: ${shape.message}.`, 'content contracts stated over an untraversable graph report on a document nothing reads.'));

  const business = shape.business;
  assert.equal(
    normalise(String(business.name)),
    normalise(SEEDED.blogname),
    msg(
      'the business name in the graph is the site name the installation carries, so a client who renames their business in one field renames it everywhere a machine reads.',
      `${front.page.path} names the business ${shown(business.name)} in a ${REQUIRED_BUSINESS_TYPE} node, against the ${SEEDED.blogname.length} character name ${COMPOSE_LABEL} seeds into blogname.`,
      'a name typed into the plugin is a name that goes stale silently, and every answer engine that ingested it keeps repeating the old one.',
    ),
  );

  let url = null;
  try { url = new URL(String(business.url), ORIGIN); } catch { url = null; }
  assert.ok(
    url !== null && url.origin === ORIGIN && url.pathname === '/',
    msg(
      'the business url is home_url(), derived from the installation, not a domain typed into the plugin. This site is served from a box today and from a host tomorrow, and the client does not yet own the name it will finally answer to.',
      `${front.page.path} declares the business url ${shown(business.url)}, which parsed to ${url === null ? 'nothing this rod could read' : `the origin ${url.origin} and the path ${url.pathname}`}, against the serving origin ${ORIGIN}.`,
      'a typed domain in a graph is a graph that names the wrong site the moment this one moves, and it is the failure that only appears after a cutover when nobody is looking.',
    ),
  );

  const telephones = (Array.isArray(business.telephone) ? business.telephone : [business.telephone]).filter((t) => typeof t === 'string');
  const servedDigits = telephones.map(digitsOf);
  const seededDigits = SEEDED.phones.map(digitsOf);
  const missingPhones = seededDigits.filter((d) => !servedDigits.includes(d));
  assert.equal(
    missingPhones.length,
    0,
    msg(
      'BOTH telephone options reach the graph. The client seeded two ways to reach the crew, and a graph carrying one has quietly halved the ways an answer engine can hand somebody a number.',
      `${front.page.path} carries ${telephones.length} telephone value(s) on the business node against ${seededDigits.length} number(s) ${COMPOSE_LABEL} seeds, and ${seededDigits.length - missingPhones.length} of ${seededDigits.length} are present when both are compared as digits only.`,
      `${missingPhones.length} seeded telephone number(s) absent from the graph. Comparison is digits only, so a difference in punctuation is not what failed here.`,
    ),
  );
  const strayPhones = servedDigits.filter((d) => !seededDigits.includes(d));
  assert.equal(
    strayPhones.length,
    0,
    msg(
      'the graph carries NO telephone number that is not one of the seeded options, because a number in machine readable form that nobody at this business answers is worse than no number.',
      `${front.page.path} carries ${servedDigits.length} telephone value(s) and ${servedDigits.length - strayPhones.length} of them are traceable to an option.`,
      `${strayPhones.length} telephone value(s) in the graph trace to no seeded option.`,
    ),
  );

  const areaRaw = business.areaServed === undefined ? [] : (Array.isArray(business.areaServed) ? business.areaServed : [business.areaServed]);
  const areaNames = areaRaw.map((a) => normalise(a !== null && typeof a === 'object' ? String(a.name) : String(a))).filter((a) => a !== '');
  const seededCounties = SEEDED.counties.map(normalise);
  const missingCounties = seededCounties.filter((c) => !areaNames.includes(c));
  const strayCounties = areaNames.filter((c) => !seededCounties.includes(c));
  assert.ok(
    missingCounties.length === 0 && strayCounties.length === 0 && areaNames.length === seededCounties.length,
    msg(
      'the service area is the counties option, entire and exact. THREE IN, THREE OUT: every county the client typed reaches the graph, and nothing that is not one of them appears beside them.',
      `${front.page.path} declares ${areaRaw.length} areaServed entry(ies) resolving to ${areaNames.length} name(s), against ${seededCounties.length} county name(s) ${COMPOSE_LABEL} seeds; ${seededCounties.length - missingCounties.length} of ${seededCounties.length} are present and ${strayCounties.length} served name(s) trace to no seeded county.`,
      `${missingCounties.length} seeded county(ies) missing and ${strayCounties.length} untraceable name(s) present. A service area that drifts from the option is a claim about where this contractor works that the contractor never made.`,
    ),
  );
});

test('schema surface: the contractor licence ships as the credential it is - a node of its own carrying the seeded number, reachable from the business node, because the public registry is the one fact on this record a machine can verify', async () => {
  assert.ok(SEEDED.ok, msg('the licence number is derivable from the provisioner rather than typed into this rod.', SEEDED.reason, 'a licence contract stated over an empty seeded value cannot fail.'));
  const front = await readFrontGraph();
  const shape = judgeGraphShape(front.value, ORIGIN, REQUIRED_BUSINESS_TYPE);
  assert.ok(shape.ok, msg('the graph is traversable before its content is judged.', `${front.page.path}: ${shape.message}.`, 'a credential node in an untraversable graph is a credential nothing arrives at.'));

  const credentials = nodesTyped(shape.nodes, REQUIRED_CREDENTIAL_TYPE);
  assert.equal(
    credentials.length,
    1,
    msg(
      `the licence is emitted as exactly one ${REQUIRED_CREDENTIAL_TYPE} node. It is the ONE publicly verifiable fact this record holds, and an answer engine asked whether this contractor is licensed should find the number and be able to check it against the registry itself.`,
      `${front.page.path} serves ${shape.nodes.length} node(s) and ${credentials.length} of them are typed ${REQUIRED_CREDENTIAL_TYPE}.`,
      'a licence number buried in prose is a number no machine will repeat, and this rung exists because that number is the honest AEO play.',
    ),
  );

  const scalars = scalarsOf(credentials[0]).map((s) => String(s.value));
  const carriesNumber = scalars.some((v) => digitsOf(v) === digitsOf(SEEDED.licence) && digitsOf(SEEDED.licence) !== '');
  assert.ok(
    carriesNumber,
    msg(
      'the credential node carries the licence NUMBER the installation holds, derived from the option the client can edit.',
      `${front.page.path} serves a credential node carrying ${scalars.length} scalar value(s), and the ${SEEDED.licence.length} character number ${COMPOSE_LABEL} seeds is ${carriesNumber ? 'among them' : 'not among them'} when compared as digits only.`,
      'a credential with no number is a claim to be licensed with nothing behind it, which is precisely the unverifiable assertion this rung refuses to make.',
    ),
  );

  // Reachability from the business node was already proved for every node by
  // judgeGraphShape above; this states the specific edge, because "reachable
  // somehow" and "the business holds this credential" are different claims and
  // only the second is what an engine reads.
  const businessRefs = JSON.stringify(shape.business);
  const held = businessRefs.includes(String(credentials[0]['@id']));
  assert.ok(
    held,
    msg(
      'the BUSINESS node refers to the credential directly, so the claim an engine reads is that this business holds this licence rather than that both happen to appear in one document.',
      `${front.page.path}: the business node is ${businessRefs.length} byte(s) of JSON and ${held ? 'names' : 'does not name'} the credential @id ${JSON.stringify(String(credentials[0]['@id']))}.`,
      'a credential floating beside a business is two facts, not one claim, and no engine will fuse them for us.',
    ),
  );
});

test('schema surface: one Service node per trade term, with BOTH the count and the identity of the terms derived from the platform term record, so a seventh trade needs no code change and no test change', async () => {
  const set = await readTradeTerms();
  const front = await readFrontGraph();
  const shape = judgeGraphShape(front.value, ORIGIN, REQUIRED_BUSINESS_TYPE);
  assert.ok(shape.ok, msg('the graph is traversable before its services are counted.', `${front.page.path}: ${shape.message}.`, 'services counted in an untraversable graph are services nothing arrives at.'));

  const services = nodesTyped(shape.nodes, REQUIRED_SERVICE_TYPE);
  assert.equal(
    services.length,
    set.terms.length,
    msg(
      'the services are GENERATED from the taxonomy: count(services) equals count(terms) with BOTH sides derived at run time, one from the served graph and one from the platform term record. A trade added tomorrow appears in the graph with nobody editing a line of code or a line of this rod.',
      `${front.page.path} serves ${services.length} ${REQUIRED_SERVICE_TYPE} node(s), and ${set.reason}.`,
      'a hand written service list goes stale the day the client sells a trade this graph never heard of, and nobody would ever see it go stale.',
    ),
  );

  const servedNames = services.map((s) => (typeof s.name === 'string' ? normalise(s.name) : shown(s.name)));
  const termNames = set.terms.map((t) => normalise(t.name));
  const missingNames = termNames.filter((n) => !servedNames.includes(n));
  const strayNames = servedNames.filter((n) => !termNames.includes(n));
  assert.ok(
    missingNames.length === 0 && strayNames.length === 0,
    msg(
      'each service is NAMED by the term it came from, so the identity of the list is derived and not only its size. A count alone would pass a graph offering the right number of the wrong services.',
      `matched ${servedNames.length} served service name(s) against ${termNames.length} term name(s) from the taxonomy: ${termNames.length - missingNames.length} of ${termNames.length} terms have a service carrying their name, and ${strayNames.length} served name(s) trace to no term.`,
      `${missingNames.length} term(s) with no service of their name and ${strayNames.length} service name(s) tracing to no term.`,
    ),
  );

  const termPaths = set.terms.map((t) => { try { return new URL(t.link, ORIGIN).pathname; } catch { return t.link; } });
  const servicePaths = services.map((s) => {
    const candidate = typeof s.url === 'string' ? s.url : (typeof s['@id'] === 'string' ? s['@id'] : '');
    try { return new URL(candidate, ORIGIN).pathname; } catch { return candidate; }
  });
  const unlinked = termPaths.filter((p) => !servicePaths.includes(p));
  assert.equal(
    unlinked.length,
    0,
    msg(
      'each service names the url of the term archive it was generated from, which is what lets an engine follow the claim back to the work filed under it.',
      `matched ${servicePaths.length} service url path(s) against ${termPaths.length} term archive path(s), and ${termPaths.length - unlinked.length} of ${termPaths.length} terms are addressed by a service.`,
      `${unlinked.length} term archive(s) no service points at: ${cap(unlinked, 8)}.`,
    ),
  );

  const distinct = new Set(servedNames);
  assert.equal(distinct.size, services.length, msg('no two Service nodes share a name, because two identical services is one service emitted twice.', `${services.length} service node(s) resolve to ${distinct.size} distinct name(s).`, `${services.length - distinct.size} duplicate service name(s), which is what a loop over the wrong list produces.`));
});

test('schema surface: one ImageObject per PUBLISHED project frame, each fetched and answering with real image bytes and each carrying the description recorded on the attachment, and NO withheld frame reaches the graph on any route', async () => {
  assert.ok(POST_TYPE.ok, msg('the project post type name is derivable from its own registration rather than typed here.', POST_TYPE.reason, 'with no post type name this rod cannot tell the project section of the sitemap from the one listing pages.'));
  assert.ok(WITHHELD.ok, msg('the withheld set is derived from the provisioner and FAILS CLOSED.', WITHHELD.reason, 'a carve-out that swallows its own denominator the moment its source stops parsing is a gate that fails open, and the direction that fails costs a real person their photograph on the open internet.'));

  const set = await readRouteSet();
  const front = await readFrontGraph();
  const shape = judgeGraphShape(front.value, ORIGIN, REQUIRED_BUSINESS_TYPE);
  assert.ok(shape.ok, msg('the graph is traversable before its frames are counted.', `${front.page.path}: ${shape.message}.`, 'frames counted in an untraversable graph are frames nothing arrives at.'));

  const publishedProjects = set.all.filter((u) => u.kind === 'posts' && u.subtype === POST_TYPE.name);
  assert.ok(
    publishedProjects.length > 0,
    msg(
      `the published project record is read off the served ${POST_TYPE.name} section of the sitemap, which lists what WordPress publishes and therefore excludes every frame held at draft without this rod having to know which they are.`,
      `${set.reason}, and the ${POST_TYPE.name} section(s) yielded ${publishedProjects.length} published record(s) against ${WITHHELD.drafts.length} row(s) the provisioner holds at draft.`,
      'a frame count typed here would stop covering the job the client adds next month, and a count of zero would make this whole contract vacuous.',
    ),
  );

  const images = nodesTyped(shape.nodes, REQUIRED_IMAGE_TYPE);
  assert.equal(
    images.length,
    publishedProjects.length,
    msg(
      `one ${REQUIRED_IMAGE_TYPE} per PUBLISHED frame, with both sides of the count derived: the graph from the record, the record from the served sitemap.`,
      `${front.page.path} serves ${images.length} ${REQUIRED_IMAGE_TYPE} node(s) against ${publishedProjects.length} published ${POST_TYPE.name} record(s) on the served sitemap.`,
      'a graph carrying more frames than the record publishes is a graph carrying a frame from somewhere else, and the only somewhere else on this box is the two the client withheld.',
    ),
  );

  const undescribed = images.filter((i) => {
    const described = [i.caption, i.description, i.name].filter((v) => typeof v === 'string' && normalise(v) !== '');
    return described.length === 0;
  });
  assert.equal(
    undescribed.length,
    0,
    msg(
      'every frame in the graph carries the description recorded on its attachment, because a photograph an engine cannot describe is a photograph it will not surface, and the recorded description is the client\'s own words about their own job.',
      `${images.length} ${REQUIRED_IMAGE_TYPE} node(s) were examined and ${images.length - undescribed.length} carry a caption, a description or a name of their own.`,
      `${undescribed.length} frame(s) carry no recorded description at all.`,
    ),
  );

  const fetched = [];
  for (const image of images) {
    const declared = typeof image.contentUrl === 'string' ? image.contentUrl : (typeof image.url === 'string' ? image.url : null);
    if (declared === null) { fetched.push({ url: shown(image.contentUrl), status: 0, bytes: 0, type: '', note: 'declares no contentUrl and no url this rod can read' }); continue; }
    let target = null;
    try { target = new URL(declared, ORIGIN); } catch { target = null; }
    if (target === null || target.origin !== ORIGIN) { fetched.push({ url: declared, status: 0, bytes: 0, type: '', note: `is not a url on ${ORIGIN}` }); continue; }
    const res = await fetchOrFail(`${target.pathname}${target.search}`, `a schema ${REQUIRED_IMAGE_TYPE} contentUrl`);
    fetched.push({ url: declared, status: res.status, bytes: res.bytes, type: res.type, note: null });
  }
  const broken = fetched.filter((f) => f.status !== 200 || f.bytes < MIN_IMAGE_BYTES || !/^image\//i.test(String(f.type)));
  assert.equal(
    broken.length,
    0,
    msg(
      'every frame the graph names really answers with image bytes. A contentUrl is the one value in this document an engine will fetch on its own.',
      `fetched ${fetched.length} contentUrl(s) declared across ${images.length} ${REQUIRED_IMAGE_TYPE} node(s); ${fetched.length - broken.length} answered 200 with an image content type and at least ${MIN_IMAGE_BYTES} byte(s).`,
      `${broken.length} broken frame reference(s): ${cap(broken.map((b) => `${b.url} ${b.note === null ? `answered ${b.status} in ${b.bytes} byte(s) as ${JSON.stringify(String(b.type))}` : b.note}`), 8)}.`,
    ),
  );

  // LAW 6, over the RAW BYTES of every block on every route, not only over the
  // parsed image nodes: a withheld name smuggled into a caption, an @id or a
  // url is published exactly as far as one in a contentUrl.
  const pages = await readPages();
  const haystacks = [];
  for (const p of pages) for (const [i, b] of p.blocks.entries()) haystacks.push({ where: `${p.path} JSON-LD block ${i + 1}`, value: b.raw });
  const verdict = judgeWithheldTokens(haystacks, WITHHELD);
  assert.ok(
    verdict.ok,
    msg(
      'THE WITHHELD FRAMES APPEAR ON NO SURFACE, and a schema ImageObject is the surface that travels furthest: it reaches an answer engine without anybody visiting a page at all. Two frames on this record are held at draft because the people in them have not approved their likeness, and the POC posture does not relax consent.',
      `${verdict.message}, across ${pages.length} route(s).`,
      'a withheld frame in the graph is a photograph of somebody published to every machine that reads this site, and the person in it never agreed to it.',
    ),
  );
});

test('schema surface: a schema field ships IF AND ONLY IF its backing option is non-empty - the option table is read off the plugin, the seeded values off the provisioner, and both directions are counted', async () => {
  assert.ok(
    OPTIONAL.ok,
    msg(
      `the plugin declares every optional field in one readable ${TABLE_FN}() table binding it to the option that backs it, so this rod checks the rule the implementation states rather than a second copy of it that drifts.`,
      OPTIONAL.reason,
      `Anta ruled the data may be PLACEHOLDER for this POC, and a placeholder belongs in an OPTION the client can change, never typed into code. With no table there is no rule to check on the wire, and ${STATIC_ROD} states the same requirement against the source.`,
    ),
  );
  assert.ok(SEEDED_OPTIONS.ok, msg('the provisioner\'s option rows are readable, because they are the other side of the placeholder rule.', SEEDED_OPTIONS.reason, 'with no readable option set this contract could only report what the graph says, never whether it should have said it.'));

  const declared = new Map(OPTIONAL.table);
  const missingFields = REQUIRED_OPTIONAL_FIELDS.filter((f) => !declared.has(f));
  assert.equal(
    missingFields.length,
    0,
    msg(
      'the values this build does not hold - the locality, the region, the licence classification - are each backed by an option rather than typed, which is what keeps the honesty law and the POC posture compatible: provisional VALUES in fields we intend to ship, and never a field we have no source for.',
      `${OPTIONAL.reason}, covering ${REQUIRED_OPTIONAL_FIELDS.length - missingFields.length} of the ${REQUIRED_OPTIONAL_FIELDS.length} field(s) this contract requires.`,
      `${missingFields.length} required optional field(s) backed by no option: ${missingFields.join(', ')}.`,
    ),
  );

  const front = await readFrontGraph();
  const served = new Map();
  for (const scalar of scalarsOf(front.value)) {
    const key = scalar.at.split('.').pop().replace(/\[\d+\]$/, '');
    if (!served.has(key)) served.set(key, []);
    served.get(key).push(String(scalar.value));
  }

  const shouldShip = [];
  const shouldBeAbsent = [];
  const wrong = [];
  for (const [field, option] of OPTIONAL.table) {
    const seeded = SEEDED_OPTIONS.options.has(option) ? String(SEEDED_OPTIONS.options.get(option)) : '';
    const values = served.has(field) ? served.get(field) : [];
    if (seeded.trim() !== '') {
      shouldShip.push(field);
      if (values.length === 0) wrong.push(`${field} is backed by ${option}, which the provisioner seeds with ${seeded.length} character(s), and the served graph carries no ${field} at all`);
      else if (!values.some((v) => normalise(v) === normalise(seeded))) wrong.push(`${field} is served as ${JSON.stringify(values.map((v) => v.slice(0, 60)))}, none of which is the value ${option} holds`);
    } else {
      shouldBeAbsent.push(field);
      if (values.length > 0) wrong.push(`${field} is backed by ${option}, which the provisioner seeds with nothing, and the served graph carries it anyway as ${JSON.stringify(values.map((v) => v.slice(0, 60)))}`);
    }
  }

  assert.equal(
    wrong.length,
    0,
    msg(
      'a schema field ships IF AND ONLY IF its backing option is non-empty. Option set, field appears carrying that option\'s value. Option emptied, field ABSENT rather than emitted blank or defaulted.',
      `checked ${OPTIONAL.table.length} declared field to option binding(s) against ${SEEDED_OPTIONS.options.size} seeded option(s) and the graph ${front.page.path} serves: ${shouldShip.length} field(s) are backed by a non-empty option and must appear, ${shouldBeAbsent.length} are backed by an empty or unseeded option and must be absent, and ${OPTIONAL.table.length - wrong.length} of ${OPTIONAL.table.length} binding(s) are on the contract.`,
      `${wrong.length} binding(s) off it: ${cap(wrong, 8)}. A field that ships from an emptied option is a machine readable claim with nothing behind it, and a field that vanishes from a filled one is a value the client entered and nobody ever sees.`,
    ),
  );

  assert.ok(
    shouldShip.length > 0,
    msg(
      'at least one binding really exercises the SHIPPING direction on this installation, so the pass above is a measurement rather than a report that nothing was checked.',
      `of ${OPTIONAL.table.length} binding(s), ${shouldShip.length} are backed by a non-empty seeded option and ${shouldBeAbsent.length} by an empty or unseeded one.`,
      'a table whose every option is empty would pass the contract above by emitting nothing at all, which is a green over a graph that says nothing.',
    ),
  );
});

test('schema surface rod hygiene: this rod never skips, and it types no county, no business name, no licence number and no withheld frame name of its own', () => {
  const self = readTextOrNull(SELF_PATH) || '';
  assert.ok(self.length > 0, msg('this rod can read its own source.', `${SELF_LABEL} read as ${self.length} byte(s).`, 'a self-scan that cannot read itself scans nothing.'));

  // Assembled at run time so the needles themselves never appear as literals
  // in this file, which would make the scan below find its own scanner.
  const S = ['s', 'k', 'i', 'p'].join('');
  const needles = [`test.${S}`, `it.${S}`, `describe.${S}`, `t.${S}(`, `--test-${S}-pattern`];
  // THE OPTIONS-OBJECT FORM NEEDS A SHAPE, NOT A SUBSTRING, and the established rods in this
  // repo each failed on themselves for want of one. A test-options object carrying that property
  // really is the construct; the sentence this file prints when the stack is unreachable, which
  // says out loud that it does not do the thing, is the exact opposite of it, and a bare substring
  // needle cannot tell the two apart. Requiring an opening brace with no closing brace between it
  // and the property is what separates a real options object from prose containing the word.
  //
  // AND THE CONSTRUCT IS NOT SPELLED OUT ANYWHERE IN THIS COMMENT, which is the second failure the
  // established rods record and the more instructive one: a repair that explained the shape by
  // writing an example of it was found by the scanner reading its own source. Describe the
  // construct; never demonstrate it.
  const propertyForm = new RegExp(`\\{[^\\n}]*\\b${S}\\s*:`);
  const lines = self.split('\n');
  const found = [];
  needles.forEach((n) => lines.forEach((line, i) => { if (line.includes(n)) found.push(`${SELF_LABEL}:${i + 1} carries ${JSON.stringify(n)}`); }));
  lines.forEach((line, i) => { if (propertyForm.test(line)) found.push(`${SELF_LABEL}:${i + 1} carries the property form`); });
  assert.equal(
    found.length,
    0,
    msg(
      'this rod never skips. A skip records no measurement and prints beside a pass, so a suite that skips when the stack is down reports the same colour as a suite that measured a healthy site.',
      `scanned ${lines.length} line(s) of this file against ${needles.length} construct(s), assembled at run time so the needles are not themselves literals here, and found ${found.length}.`,
      `${found.length} construct(s): ${cap(found, 6)}. Every unreachable-stack path in this file calls assert.fail with the command that boots it instead.`,
    ),
  );

  assert.ok(SEEDED.ok, msg('the client strings this self-scan forbids are derivable from the provisioner.', SEEDED.reason, 'a self-scan over an empty forbidden list cannot fail.'));
  assert.ok(WITHHELD.ok, msg('the withheld frame names are derivable too.', WITHHELD.reason, 'the same vacuity, for the half of the forbidden set that matters most.'));
  const forbidden = [
    { what: 'the business name', value: SEEDED.blogname, word: false },
    { what: 'the licence number', value: SEEDED.licence, word: true },
    ...SEEDED.phones.map((p) => ({ what: `a seeded telephone number (${p.length} characters)`, value: digitsOf(p), word: true })),
    ...SEEDED.counties.map((c) => ({ what: 'a seeded service county', value: c, word: true })),
    ...WITHHELD.tokens.map((t) => ({ what: 'a withheld frame token', value: t, word: true })),
  ];
  const typed = [];
  for (const f of forbidden) {
    if (String(f.value) === '') continue;
    const re = f.word ? new RegExp(`\\b${esc(f.value)}\\b`, 'i') : new RegExp(esc(f.value), 'i');
    lines.forEach((line, i) => { if (re.test(line)) typed.push(`${SELF_LABEL}:${i + 1} types ${f.what}`); });
  }
  assert.equal(
    typed.length,
    0,
    msg(
      'the derivation law binds the ROD as hard as it binds the plugin. A rod carrying the client\'s counties, their licence number or the withheld frame names would keep printing green on the day a county changes, and would stop covering the third frame somebody withholds next month.',
      `scanned ${lines.length} line(s) against ${forbidden.length} forbidden string(s) derived at run time from ${COMPOSE_LABEL} (${SEEDED.reason}; ${WITHHELD.reason}) and found ${typed.length}.`,
      `${typed.length} client or withheld string(s) typed into this rod: ${cap(typed, 8)}.`,
    ),
  );
});
