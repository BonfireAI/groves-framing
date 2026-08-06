// LIVE rod (RED) for the project posts: measured against a RUNNING stack, over
// real HTTP, unauthenticated. Nothing here reads a PHP file, a template or the
// provisioner and calls that a measurement of what a visitor can read.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker and no network. This file is deliberately
// outside that glob. Run it directly against a booted stack:
//   node --test --test-reporter=tap tests-live/project-posts.test.mjs
// Base url comes from GROVES_BASE_URL, defaulting to http://localhost:8080.
// node:http and node:fs only, no dependencies.
//
// THIS FILE NEVER SKIPS. If the stack is unreachable, every assertion here
// FAILS LOUDLY. A skip records no measurement and prints next to a pass; an
// unmeasured site is a failed measurement, not an excused one. There is one
// assertion at the bottom that reads this file's own source and proves no
// skip construct was smuggled in.
//
// NO REQUEST IN THIS FILE CARRIES A CREDENTIAL. Every measurement below is
// what an anonymous visitor gets after a cold boot, which is the only reader
// whose view matters for a public repo. A draft or a private post does not
// appear in an unauthenticated REST collection at all, and that is exactly how
// the withholding contract is measured.
//
// WHAT IS BEING MEASURED, and the world it was authored against. Measured by
// the conductor on a cold stack before any of this existed:
//   project posts                            0
//   GET /wp-json/wp/v2/project?per_page=100  200 with an EMPTY array
//   trade terms                              6, seeded by the previous rung,
//                                            every one of them with count 0
//   GET /projects/                           200, body class
//                                            post-type-archive-project, no
//                                            project cards at all
// So this rung turns eight vendored photographs into project posts made BY THE
// PROVISIONER: six published, two withheld.
//
// THE EMPTY COLLECTION TRAP, and why every assertion below takes its
// denominator FIRST. "every project carries a town" is VACUOUSLY TRUE over an
// empty array, and today the array is empty. An assertion shaped that way
// would print green against a site with no projects on it at all. So every
// per-set check here refuses to run at all until the set is the size it must
// be, reports that size in its own message, and FAILS when handed nothing. The
// control rod at the bottom hands every one of them an empty collection and
// proves each FAILS rather than passes.
//
// THE INVENTORY IS EIGHT PHOTOGRAPHS, NOT NINE. The kickoff says nine. There
// are eight distinct images vendored in themes/groves/assets/images, several
// of which ship at two widths, and a width variant is not a second photograph.
// Six are published. Two carry identifiable crew members, the client's own
// workers in the client's own branded apparel, in a repo that is PUBLIC, and
// the client has not green lit them.
//
// TWO OF THE THREE META VALUES DO NOT EXIST AND ARE NOT TO BE INVENTED. The
// kickoff contract says each project carries three non-empty meta values. That
// contract is NOT satisfiable and this rod pins the truth instead:
//   groves_project_town  WE HAVE IT, from the client's own captions, on all
//                        eight. Asserted non-empty and exact, per project.
//   groves_project_spec  WE DO NOT HAVE IT. The field means dimension and
//                        stage. No caption on any shipped frame carries a
//                        dimension. One caption does say a square footage, and
//                        it belongs to a post whose image we do not ship.
//   groves_project_year  WE DO NOT HAVE IT. Most of the source posts share one
//                        bulk backfill date. A post date dates the UPLOAD, not
//                        the job, and deriving a job year from it is inventing
//                        a fact about a real customer's home.
// Both are therefore asserted EMPTY, deliberately, so that the next operator
// who finds them empty reads a decision rather than a bug and does not fill
// them with a plausible guess.
//
// THE CONTROLS. Every routing assertion carries a must-not-exist control that
// cannot be satisfied for the wrong reason, and the withholding assertion
// carries a POSITIVE control as well: a published project's own single url
// must answer 200 with a real document in the same run. Without it, "the
// withheld job has no single url" is satisfied by a stack where NO project has
// a single url, which is precisely today's world and proves nothing.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';

const REQUEST_TIMEOUT_MS = 20000;
const MAX_REDIRECTS = 3;

const PROJECT_COLLECTION_PATH = '/wp-json/wp/v2/project?per_page=100';
const TRADE_COLLECTION_PATH = '/wp-json/wp/v2/trade?per_page=100';
const PROJECT_ARCHIVE_PATH = '/projects/';
// A project slug chosen so that no real project can ever carry it. Its single
// url is the control every single-url comparison below is made against.
const MUST_NOT_EXIST_PROJECT_SLUG = 'zzz-this-project-cannot-exist-4471';
const DEFAULT_SINGLE_PREFIX = '/projects/';

// THE ALT TEXT OF RECORD. These are the conductor's verified descriptions of
// the eight vendored photographs, transcribed character for character from
// what the repository ALREADY records for each image. They are NOT new copy
// and nothing here describes a photograph that the repository does not already
// describe. They are held as constants ON PURPOSE rather than re-read from the
// theme at measurement time: the contract is that moving a photograph into a
// post does not REWRITE how it is described, and a check that reads its
// expectation out of the same source the implementer edits would accept any
// rewrite at all. The agreement between these constants and the repository's
// own record is pinned separately, structurally, in tests/project-posts.test.mjs.
//
// town: every town below is named in the client's OWN caption for that
// photograph. None is inferred from what an image looks like.
// trade: the term slug seeded by the previous rung, one per project.
const PUBLISHED_PROJECTS = [
  {
    slug: 'frame-trusses-northwood-golf-course',
    trade: 'framing',
    town: 'Northwood Golf Course',
    alt: 'The inside of a house under frame, looking up through engineered roof trusses toward the evening sky.',
  },
  {
    slug: 'adu-occidental',
    trade: 'remodelling',
    town: 'Occidental',
    alt: 'A finished accessory dwelling unit in Occidental, dark stained siding under a mono pitch roof with a deck running its length.',
  },
  {
    slug: 'siding-t1-11-rincon-valley',
    trade: 'siding',
    town: 'Rincon Valley',
    alt: 'New T1-11 siding going up against older painted siding on a house in Rincon Valley.',
  },
  {
    slug: 'deck-enclosure-forestville',
    trade: 'rough-carpentry',
    town: 'Forestville',
    alt: 'A redwood deck enclosure in Forestville with a wire mesh rail and a timber roof over bench seating.',
  },
  {
    slug: 'pergola-occidental',
    trade: 'rough-carpentry',
    town: 'Occidental',
    alt: 'A redwood pergola over a poolside patio in Occidental, with horizontal redwood fencing behind it.',
  },
  {
    slug: 'home-finished-mark-west',
    trade: 'framing',
    town: 'Mark West',
    alt: 'A finished two storey home in Mark West with grey green lap siding and white trim.',
  },
];

// The two frames that stay unpublished. Both carry identifiable crew members
// in branded apparel and the client has not green lit them for a PUBLIC repo.
// They may exist as posts. They must not be publicly readable.
const WITHHELD_PROJECTS = [
  { slug: 'frame-walls-mark-west', trade: 'framing', town: 'Mark West', why: 'three crew members, faces identifiable, in the client\'s own branded apparel' },
  { slug: 'foundation-forestville', trade: 'foundations', town: 'Forestville', why: 'one crew member, not face on, in the client\'s own branded apparel' },
];

const SPEC_META_KEY = 'groves_project_spec';
const YEAR_META_KEY = 'groves_project_year';
const TOWN_META_KEY = 'groves_project_town';
const GRADING_TRADE_SLUG = 'grading';

// --- transport -------------------------------------------------------------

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
          const buffer = Buffer.concat(chunks);
          resolve({
            method,
            status: res.statusCode,
            location: res.headers.location || null,
            contentType: res.headers['content-type'] || '',
            body: buffer.toString('utf8'),
            bytes: buffer.length,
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

// Follows a bounded number of redirects, because a canonical 301 to a trailing
// slash is legitimate routing, and reports the chain it walked.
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

// The same loudness, deliberately WITHOUT following anything. A withheld job's
// single url is measured on its FIRST response: a transport that followed a
// canonical guess would report whatever page WordPress guessed at instead.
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

function parseJsonOrNull(res) {
  if (!res || typeof res.body !== 'string') return null;
  try {
    return JSON.parse(res.body);
  } catch {
    return null;
  }
}

// --- pure comparison helpers (control-rodded at the bottom of this file) ----

// A short, stable fingerprint so a failure can show two bodies are the same
// without printing fifty kilobytes of HTML.
function fingerprint(text) {
  let h = 5381;
  const s = String(text || '');
  for (let i = 0; i < s.length; i += 1) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, '0');
}
function describeResponse(res) {
  if (!res) return 'no response at all';
  return `HTTP ${res.status}, ${res.bytes} bytes, fingerprint ${fingerprint(res.body)}`;
}

// A response counts as a REAL DOCUMENT only if it carried bytes at all and
// those bytes are an HTML document. A bodiless 3xx is neither, and a
// comparison against it is arithmetic rather than evidence.
function isRealDocument(res) {
  return Boolean(res) && typeof res.body === 'string' && res.body.length > 0 && /<body\b/i.test(res.body);
}

function slugOf(item) {
  return item && typeof item.slug === 'string' ? item.slug : null;
}

// Nothing selects items by the property being guarded: the index is built over
// the WHOLE returned collection and the denominator is its length.
function indexBySlug(items) {
  const map = new Map();
  if (!Array.isArray(items)) return map;
  for (const item of items) {
    const slug = slugOf(item);
    if (slug === null) continue;
    if (!map.has(slug)) map.set(slug, []);
    map.get(slug).push(item);
  }
  return map;
}

// A project's trade array holds term IDS, not slugs. Every trade assertion in
// this file resolves an id to a slug through the trade collection, and says so
// in its own message, because an id compared against an id proves nothing a
// reader can check.
function tradeSlugsById(terms) {
  const map = new Map();
  if (!Array.isArray(terms)) return map;
  for (const term of terms) {
    if (!term || typeof term.slug !== 'string') continue;
    map.set(Number(term.id), term.slug);
  }
  return map;
}

// The withheld jobs have no REST item to read a permalink from, by design. So
// their single url is built from the SERVER'S OWN permalink shape, taken from
// a published project's `link`, rather than from a shape this rod guessed.
function siblingSinglePath(link, slug) {
  let parsed = null;
  try {
    parsed = new URL(String(link || ''), BASE_URL);
  } catch {
    parsed = null;
  }
  if (parsed === null) return `${DEFAULT_SINGLE_PREFIX}${slug}/`;
  const parts = parsed.pathname.split('/').filter((p) => p !== '');
  if (parts.length === 0) return `${DEFAULT_SINGLE_PREFIX}${slug}/`;
  parts[parts.length - 1] = slug;
  return `/${parts.join('/')}/`;
}

// C1. The count is taken over the whole unauthenticated collection and the
// membership is checked in both directions, so neither a missing job nor an
// invented seventh one can hide behind a matching total.
function evaluateProjectCount(items, expected) {
  const wanted = expected.map((p) => p.slug);
  if (!Array.isArray(items)) {
    return { ok: false, message: `CONTRACT: exactly ${wanted.length} projects are publicly readable. WORLD: the project collection did not decode to an array at all, it decoded to ${items === null ? 'null' : typeof items}. FAILURE: 0 of ${wanted.length} projects could be counted, and an uncounted set is not a set of the right size.` };
  }
  const slugs = items.map((i) => slugOf(i));
  const missing = wanted.filter((s) => !slugs.includes(s));
  const extra = slugs.filter((s) => !wanted.includes(s));
  const denominator = `counted ${items.length} publicly readable project(s) (${items.length === 0 ? 'none' : slugs.map((s) => `"${s === null ? 'a post with no slug' : s}"`).join(', ')}) against the ${wanted.length} the client agreed to publish, ${wanted.length - missing.length} of ${wanted.length} present`;
  if (items.length === 0) {
    return { ok: false, message: `CONTRACT: exactly ${wanted.length} projects are publicly readable after a cold boot with no wp-admin request. WORLD: ${denominator}. FAILURE: the collection is EMPTY, so every per project check that followed it would be vacuously true over nothing. An empty archive is not a published record of the client's work.` };
  }
  if (missing.length > 0 || extra.length > 0 || items.length !== wanted.length) {
    return {
      ok: false,
      message: `CONTRACT: exactly the ${wanted.length} agreed projects are publicly readable, no more and no fewer. WORLD: ${denominator}. FAILURE: ${[
        missing.length > 0 ? `missing ${missing.map((s) => `"${s}"`).join(', ')}` : null,
        extra.length > 0 ? `${extra.length} project(s) the client did not agree to publish: ${extra.map((s) => `"${s}"`).join(', ')}, and a seventh public project is a job on a licensed contractor's record that nobody photographed` : null,
        items.length !== wanted.length && missing.length === 0 && extra.length === 0 ? `the collection holds ${items.length} items over ${new Set(slugs).size} distinct slug(s), so one project is published twice` : null,
      ].filter((p) => p !== null).join('; ')}.`,
    };
  }
  const duplicated = [...indexBySlug(items).entries()].filter(([, group]) => group.length > 1);
  if (duplicated.length > 0) {
    return { ok: false, message: `CONTRACT: each agreed project is publicly readable exactly once. WORLD: ${denominator}. FAILURE: ${duplicated.map(([s, g]) => `"${s}" appears ${g.length} times`).join(', ')}, so the same job is on the record twice.` };
  }
  return { ok: true, message: denominator };
}

// C2. Six properties per project, and the message reports how many of the six
// held, so a report names WHICH project drifted and in what way. The featured
// image is graded on what the server actually answers for it, not on the
// presence of an id. The control rod below proves this count is the count the
// evaluator really takes, in both the present and the absent direction.
const PROJECT_CHECK_COUNT = 6;

function evaluateProject(input) {
  const { expected, item, tradeSlugById, mediaItem, mediaRes, imageRes, collectionSize } = input;
  const checks = [];

  if (!item) {
    for (let i = 0; i < PROJECT_CHECK_COUNT; i += 1) {
      checks.push(i === 0
        ? `"${expected.slug}" is absent from the public project collection entirely, which returned ${collectionSize} item(s), so none of its ${PROJECT_CHECK_COUNT} required properties could be examined`
        : 'not examined: the project itself is absent');
    }
    const denominator = `examined ${PROJECT_CHECK_COUNT} required propert(ies) of the project "${expected.slug}" against a public collection of ${collectionSize} item(s), 0 of ${PROJECT_CHECK_COUNT} hold`;
    return { ok: false, message: `CONTRACT: "${expected.slug}" is publicly readable with a featured image, exactly one trade and its town. WORLD: ${denominator}. FAILURE: ${checks[0]}.` };
  }

  const title = item.title && typeof item.title.rendered === 'string' ? item.title.rendered.trim() : '';
  checks.push(title !== '' ? null : 'its title is empty, so the card on the archive has nothing to name the job with (this rod does not pin the WORDS of the title: those are the client\'s copy and not this rod\'s to invent)');

  const featured = Number(item.featured_media);
  const hasFeatured = Number.isInteger(featured) && featured > 0;
  checks.push(hasFeatured ? null : `its featured_media is ${JSON.stringify(item.featured_media)} rather than the id of an attachment, so the job has no photograph attached to it at all`);

  const sourceUrl = mediaItem && typeof mediaItem.source_url === 'string' ? mediaItem.source_url : null;
  if (!hasFeatured) {
    checks.push('not examined: there is no featured media id to look up');
    checks.push('not examined: there is no featured media id to look up');
  } else {
    checks.push(mediaRes && mediaRes.status === 200 && sourceUrl !== null
      ? null
      : `its featured media ${featured} answered ${describeResponse(mediaRes)} with ${sourceUrl === null ? 'no source_url' : `source_url "${sourceUrl}"`}, so the attachment the project points at is not readable`);
    checks.push(imageRes && imageRes.status === 200 && /^image\//i.test(imageRes.contentType)
      ? null
      : `the image file itself at "${sourceUrl === null ? 'an unknown url' : sourceUrl}" answered ${describeResponse(imageRes)} with content-type "${imageRes ? imageRes.contentType : 'none'}", so the featured image does not resolve as an image and the card renders a hole where the photograph should be`);
  }

  const tradeIds = Array.isArray(item.trade) ? item.trade : null;
  if (tradeIds === null) {
    checks.push('it carries no trade array at all, so it is filed under no trade');
  } else if (tradeIds.length !== 1) {
    const resolved = tradeIds.map((id) => tradeSlugById.get(Number(id)) || `an unresolvable term id ${id}`);
    checks.push(`it carries ${tradeIds.length} trade term(s) (${tradeIds.length === 0 ? 'none' : resolved.join(', ')}, resolved from term id to slug through the trade collection) rather than exactly one, and a job filed under two trades misstates what the work was`);
  } else {
    const resolved = tradeSlugById.get(Number(tradeIds[0]));
    checks.push(resolved === expected.trade
      ? null
      : `its one trade term id ${tradeIds[0]} resolves through the trade collection to ${resolved === undefined ? 'no term at all' : `"${resolved}"`} rather than "${expected.trade}", so this job is filed under a trade it was not`);
  }

  const meta = item.meta && typeof item.meta === 'object' ? item.meta : null;
  const town = meta === null ? undefined : meta[TOWN_META_KEY];
  if (meta === null) {
    checks.push(`it carries no meta object at all, so ${TOWN_META_KEY} could not be read`);
  } else if (typeof town !== 'string' || town.trim() === '') {
    checks.push(`${TOWN_META_KEY} is ${JSON.stringify(town)}, and an empty town on a published job leaves the card with nowhere to place the work`);
  } else if (town !== expected.town) {
    checks.push(`${TOWN_META_KEY} is "${town}" rather than "${expected.town}", which is the town the client named in their own caption for this photograph, so this value is now a claim about where a real customer's home is that the client never made`);
  } else {
    checks.push(null);
  }

  const failed = checks.filter((c) => c !== null);
  const denominator = `examined ${checks.length} required propert(ies) of the project "${expected.slug}" measured over HTTP against ${BASE_URL} within a public collection of ${collectionSize} item(s), ${checks.length - failed.length} of ${checks.length} hold`;
  if (failed.length > 0) {
    return { ok: false, message: `CONTRACT: "${expected.slug}" carries a non-empty title, a featured image that resolves over HTTP as an image, exactly one trade term resolving to "${expected.trade}", and ${TOWN_META_KEY} "${expected.town}". WORLD: ${denominator}. FAILURE: ${failed.join('; ')}.` };
  }
  return { ok: true, message: denominator };
}

// The deliberate emptiness. This is a contract about what we DO NOT KNOW, and
// it is asserted so that a later operator meeting an empty spec or year reads
// a decision rather than a bug.
function evaluateAbsentMeta(items, expected) {
  const wanted = expected.map((p) => p.slug);
  const index = indexBySlug(items);
  const present = wanted.filter((s) => index.has(s));
  if (!Array.isArray(items) || present.length !== wanted.length) {
    return { ok: false, message: `CONTRACT: ${SPEC_META_KEY} and ${YEAR_META_KEY} are empty on all ${wanted.length} published projects. WORLD: the public collection holds ${Array.isArray(items) ? items.length : 0} item(s) and ${present.length} of the ${wanted.length} agreed projects are in it. FAILURE: the emptiness could not be measured over the set it is a contract about, and "every project in an empty set has an empty spec" is vacuously true and measures nothing.` };
  }
  const problems = [];
  let held = 0;
  for (const want of wanted) {
    const item = index.get(want)[0];
    const meta = item && item.meta && typeof item.meta === 'object' ? item.meta : null;
    if (meta === null) {
      problems.push(`"${want}" carries no meta object at all, so neither key could be read`);
      continue;
    }
    for (const key of [SPEC_META_KEY, YEAR_META_KEY]) {
      const value = meta[key];
      if (value === undefined) {
        problems.push(`"${want}" has no ${key} in its meta at all, so the field is not registered where a reader can see it and nothing was measured`);
      } else if (typeof value !== 'string' || value !== '') {
        problems.push(`"${want}" carries ${key} = ${JSON.stringify(value)}, and no source we hold carries that fact: ${key === SPEC_META_KEY ? 'no caption on any shipped frame states a dimension' : 'the source post dates record the UPLOAD and most share one bulk backfill date, so a job year read off them is a guess'}`);
      } else {
        held += 1;
      }
    }
  }
  const denominator = `examined ${wanted.length * 2} meta value(s), ${SPEC_META_KEY} and ${YEAR_META_KEY} across all ${wanted.length} published projects, ${held} of ${wanted.length * 2} are empty as required`;
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: ${SPEC_META_KEY} and ${YEAR_META_KEY} are registered and EMPTY on every published project, deliberately, because the data does not exist in any source we hold and an empty field waiting for the client is the honest state. WORLD: ${denominator}. FAILURE: ${problems.join('; ')}. A plausible guess here is an invented fact about a real customer's home on a licensed contractor's own site.` };
  }
  return { ok: true, message: denominator };
}

// C3. The withholding, with its POSITIVE control included: a published
// project's own single url must answer 200 with a real document in the same
// run, or "the withheld job has no single url" is satisfied by a stack where
// no project has one, which is today's world exactly.
function evaluateWithholding(input) {
  const { items, expected, withheld, publishedControl, mustNotExist, withheldSingles, archive } = input;
  const index = indexBySlug(items);
  const wanted = expected.map((p) => p.slug);
  const present = wanted.filter((s) => index.has(s));
  const checks = [];

  checks.push(Array.isArray(items) && present.length === wanted.length
    ? null
    : `the public collection holds ${Array.isArray(items) ? items.length : 0} item(s) and only ${present.length} of the ${wanted.length} agreed projects, so an absence measured here is the absence of everything rather than the withholding of two`);

  checks.push(publishedControl && publishedControl.res && publishedControl.res.status === 200 && isRealDocument(publishedControl.res)
    ? null
    : `the POSITIVE control failed: a published project's own single url ${publishedControl ? publishedControl.path : 'was never built'} answered ${describeResponse(publishedControl && publishedControl.res)}, so no project has a readable single url at all and the withheld urls being unreadable says nothing whatever`);

  const controlRes = mustNotExist ? mustNotExist.res : null;
  checks.push(controlRes && !(controlRes.status >= 200 && controlRes.status < 300)
    ? null
    : `the must-not-exist control ${mustNotExist ? mustNotExist.path : ''} answered ${describeResponse(controlRes)}, a success status for a project slug that cannot exist, so this stack answers any project url and the withheld urls prove nothing`);
  checks.push(controlRes && publishedControl && publishedControl.res && controlRes.body !== publishedControl.res.body
    ? null
    : `the must-not-exist control ${mustNotExist ? mustNotExist.path : ''} returned the same bytes as the published control (${describeResponse(controlRes)}), so every project url is one identical document and none of them resolves to anything of its own`);

  const archiveIsDocument = isRealDocument(archive);
  const listedPublished = archiveIsDocument ? wanted.filter((s) => archive.body.includes(s)) : [];
  checks.push(archiveIsDocument && listedPublished.length > 0
    ? null
    : `${PROJECT_ARCHIVE_PATH} answered ${describeResponse(archive)} and names ${listedPublished.length} of the ${wanted.length} published project slugs, so it is not listing projects at all and the withheld slugs being absent from it is an artifact of an empty archive rather than evidence of withholding`);

  for (const job of withheld) {
    checks.push(!index.has(job.slug)
      ? null
      : `"${job.slug}" IS in the public project collection, publicly readable by anyone, and it shows ${job.why}`);
    const single = withheldSingles.find((s) => s.slug === job.slug) || null;
    const status = single && single.res ? single.res.status : null;
    checks.push(single && single.res && !(status >= 200 && status < 300)
      ? null
      : `"${job.slug}" has a publicly reachable single url at ${single ? single.path : 'a url that was never measured'}, which answered ${describeResponse(single && single.res)}, so the frame is one link away from anyone`);
    checks.push(archiveIsDocument && !archive.body.includes(job.slug)
      ? null
      : archiveIsDocument
        ? `"${job.slug}" is named in the served ${PROJECT_ARCHIVE_PATH} archive, so it is linked from the public site`
        : `${PROJECT_ARCHIVE_PATH} returned no document (${describeResponse(archive)}), so whether it leaks "${job.slug}" could not be measured, and an untaken measurement is not a passed one`);
  }

  const failed = checks.filter((c) => c !== null);
  const denominator = `examined ${checks.length} required propert(ies) covering the ${withheld.length} withheld frames, the positive control, the must-not-exist control and the served archive, measured over HTTP against ${BASE_URL}, ${checks.length - failed.length} of ${checks.length} hold`;
  if (failed.length > 0) {
    return { ok: false, message: `CONTRACT: neither withheld frame is publicly readable, not in the collection, not at a single url of its own and not named on the served archive, measured while a published project proves both the collection and the single project route work. WORLD: ${denominator}. FAILURE: ${failed.join('; ')}. This is REMEDIATION ON A PUBLIC REPO and not an edit: both frames carry identifiable crew members, the client's own workers in the client's own branded apparel, and the client has not green lit them. Publishing one is a fact about a real person put on the public internet by us.` };
  }
  return { ok: true, message: denominator };
}

// C4. The term must EXIST and its projects must number zero. A check on the
// count alone passes just as happily when the term has vanished altogether.
function evaluateGrading(input) {
  const { terms, items, expected, tradeSlugById } = input;
  const wanted = expected.map((p) => p.slug);
  const checks = [];

  const termList = Array.isArray(terms) ? terms : [];
  const grading = termList.filter((t) => t && t.slug === GRADING_TRADE_SLUG);
  checks.push(grading.length === 1
    ? null
    : `the trade collection returned ${termList.length} term(s) and ${grading.length} of them carry the slug "${GRADING_TRADE_SLUG}", so the term this assertion is about does not exist exactly once and a count of zero projects under it would be the count of a term that is not there`);

  checks.push(grading.length === 1 && Number(grading[0].count) === 0
    ? null
    : grading.length === 1
      ? `the "${GRADING_TRADE_SLUG}" term reports count ${JSON.stringify(grading[0].count)} rather than 0`
      : 'not examined: the term itself is not present exactly once');

  const index = indexBySlug(items);
  const present = wanted.filter((s) => index.has(s));
  checks.push(Array.isArray(items) && present.length === wanted.length
    ? null
    : `the public collection holds ${Array.isArray(items) ? items.length : 0} item(s) and only ${present.length} of the ${wanted.length} published projects, so "no project is filed under grading" would be true of an empty site and measures nothing`);

  const gradingId = grading.length === 1 ? Number(grading[0].id) : null;
  const filedUnderGrading = !Array.isArray(items) || gradingId === null
    ? []
    : items.filter((i) => Array.isArray(i.trade) && i.trade.map((id) => Number(id)).includes(gradingId));
  checks.push(gradingId !== null && filedUnderGrading.length === 0
    ? null
    : gradingId === null
      ? 'not examined: the grading term has no id to compare project trade ids against'
      : `${filedUnderGrading.length} of the ${Array.isArray(items) ? items.length : 0} published project(s) are filed under grading (${filedUnderGrading.map((i) => `"${slugOf(i)}"`).join(', ')}), resolved from term id ${gradingId} to slug "${GRADING_TRADE_SLUG}" through the trade collection`);

  const failed = checks.filter((c) => c !== null);
  const denominator = `examined ${checks.length} required propert(ies) of the "${GRADING_TRADE_SLUG}" trade against a trade collection of ${termList.length} term(s) and a public project collection of ${Array.isArray(items) ? items.length : 0} item(s), ${checks.length - failed.length} of ${checks.length} hold`;
  if (failed.length > 0) {
    return { ok: false, message: `CONTRACT: the "${GRADING_TRADE_SLUG}" trade exists and carries zero projects, both in its own reported count and across the whole published collection. WORLD: ${denominator}. FAILURE: ${failed.join('; ')}. No grading photograph exists in the eight we hold, and borrowing a frame from another trade to fill the page misattributes a trade on a licensed contractor's own site.` };
  }
  return { ok: true, message: denominator };
}

// C5. Alt text moves with the image and is never rewritten. The expected
// strings are the repository's own record of these photographs, held as
// constants at the top of this file for the reason stated there.
function evaluateAltText(input) {
  const { items, expected, mediaBySlug } = input;
  const index = indexBySlug(items);
  const wanted = expected.map((p) => p.slug);
  const present = wanted.filter((s) => index.has(s));
  if (!Array.isArray(items) || present.length !== wanted.length) {
    return { ok: false, message: `CONTRACT: every published project's featured image carries the exact alt text the repository already records for that photograph. WORLD: the public collection holds ${Array.isArray(items) ? items.length : 0} item(s) and ${present.length} of the ${wanted.length} agreed projects are in it. FAILURE: 0 of ${wanted.length} alt texts could be compared, and a comparison over an empty set is not a comparison.` };
  }
  const problems = [];
  let matched = 0;
  for (const want of expected) {
    const media = mediaBySlug.get(want.slug) || null;
    const alt = media && typeof media.alt_text === 'string' ? media.alt_text : null;
    if (alt === null) {
      problems.push(`"${want.slug}" has no readable alt_text on its featured attachment at all`);
      continue;
    }
    if (alt.trim() === '') {
      problems.push(`"${want.slug}" carries an EMPTY alt_text, so a screen reader meets an unnamed photograph where a described one already existed in this repository`);
      continue;
    }
    if (alt !== want.alt) {
      problems.push(`"${want.slug}" carries alt_text ${JSON.stringify(alt)} where the repository records ${JSON.stringify(want.alt)}`);
      continue;
    }
    matched += 1;
  }
  const denominator = `compared ${wanted.length} featured image alt text(s) against the descriptions this repository already records for those photographs, ${matched} of ${wanted.length} match character for character`;
  if (problems.length > 0) {
    return { ok: false, message: `CONTRACT: each featured image's alt text is non-empty and identical, character for character, to the description the repository already carries for that photograph. WORLD: ${denominator}. FAILURE: ${problems.join('; ')}. Moving a photograph into a post is a move and not a rewrite: a new description of a real job written by us is invented copy about the client's work.` };
  }
  return { ok: true, message: denominator };
}
// --- the world, fetched once and shared -------------------------------------

// Every assertion below measures the SAME cold boot. The loader is memoised so
// twelve assertions do not reboot the measurement twelve times, and it never
// throws on a malformed body: a null collection is handed to the evaluators,
// which each report it as a failure with its own denominator rather than as a
// crash that hides which contract broke.
let worldPromise = null;
function world() {
  if (worldPromise === null) worldPromise = buildWorld();
  return worldPromise;
}

async function buildWorld() {
  const projectsRes = await fetchOrFail('GET', PROJECT_COLLECTION_PATH);
  const parsedProjects = parseJsonOrNull(projectsRes);
  const items = Array.isArray(parsedProjects) ? parsedProjects : null;

  const tradesRes = await fetchOrFail('GET', TRADE_COLLECTION_PATH);
  const parsedTrades = parseJsonOrNull(tradesRes);
  const terms = Array.isArray(parsedTrades) ? parsedTrades : null;

  const mediaBySlug = new Map();
  const mediaResBySlug = new Map();
  const imageResBySlug = new Map();
  for (const item of items || []) {
    const slug = slugOf(item);
    if (slug === null) continue;
    const id = Number(item.featured_media);
    if (!Number.isInteger(id) || id <= 0) continue;
    const mediaRes = await fetchOrFail('GET', `/wp-json/wp/v2/media/${id}`);
    mediaResBySlug.set(slug, mediaRes);
    const mediaItem = parseJsonOrNull(mediaRes);
    mediaBySlug.set(slug, mediaItem);
    const sourceUrl = mediaItem && typeof mediaItem.source_url === 'string' ? mediaItem.source_url : null;
    if (sourceUrl !== null) imageResBySlug.set(slug, await fetchOrFail('GET', sourceUrl));
  }

  const archive = await fetchOrFail('GET', PROJECT_ARCHIVE_PATH);

  // The permalink shape is taken from the SERVER'S OWN answer for a published
  // project, so the withheld urls below are the urls this stack would really
  // have served, not a shape this rod guessed. With no published project to
  // read it from, the default prefix is used and the positive control fails,
  // which is the correct outcome: nothing can be concluded from it.
  const index = indexBySlug(items);
  const firstPublished = PUBLISHED_PROJECTS.map((p) => (index.has(p.slug) ? index.get(p.slug)[0] : null)).find((i) => i) || null;
  const referenceLink = firstPublished && typeof firstPublished.link === 'string' ? firstPublished.link : null;
  const publishedControlPath = referenceLink === null
    ? `${DEFAULT_SINGLE_PREFIX}${PUBLISHED_PROJECTS[0].slug}/`
    : siblingSinglePath(referenceLink, slugOf(firstPublished));
  const publishedControl = { path: publishedControlPath, res: await fetchOrFail('GET', publishedControlPath) };

  const mustNotExistPath = siblingSinglePath(referenceLink || `${DEFAULT_SINGLE_PREFIX}x/`, MUST_NOT_EXIST_PROJECT_SLUG);
  const mustNotExist = { path: mustNotExistPath, res: await fetchDirectOrFail('GET', mustNotExistPath) };

  const withheldSingles = [];
  for (const job of WITHHELD_PROJECTS) {
    const path = siblingSinglePath(referenceLink || `${DEFAULT_SINGLE_PREFIX}x/`, job.slug);
    withheldSingles.push({ slug: job.slug, path, res: await fetchDirectOrFail('GET', path) });
  }

  return {
    projectsRes, items, tradesRes, terms,
    tradeSlugById: tradeSlugsById(terms),
    mediaBySlug, mediaResBySlug, imageResBySlug,
    archive, publishedControl, mustNotExist, withheldSingles,
  };
}
// --- the live assertions ---------------------------------------------------

test('project posts: the stack answers at the base url and both the public project collection and the trade collection decode as arrays, so every count and every comparison below has a real denominator to measure against', async () => {
  const w = await world();
  assert.equal(w.projectsRes.status, 200, `CONTRACT: the unauthenticated project collection answers at ${PROJECT_COLLECTION_PATH}. WORLD: ${BASE_URL}${PROJECT_COLLECTION_PATH} answered ${describeResponse(w.projectsRes)} over chain ${w.projectsRes.chain.join(' | ')}, content-type "${w.projectsRes.contentType}". FAILURE: with no collection to read, none of the ${PUBLISHED_PROJECTS.length} published projects and neither of the ${WITHHELD_PROJECTS.length} withheld ones can be measured at all.`);
  assert.ok(Array.isArray(w.items), `CONTRACT: the project collection decodes as a JSON array, so it can be counted. WORLD: ${BASE_URL}${PROJECT_COLLECTION_PATH} answered ${describeResponse(w.projectsRes)} whose body does not decode as an array. First 240 bytes: ${JSON.stringify(w.projectsRes.body.slice(0, 240))}. FAILURE: a body that is not the document it claims to be cannot carry a denominator, and every check below would be measuring nothing.`);
  assert.equal(w.tradesRes.status, 200, `CONTRACT: the trade collection answers at ${TRADE_COLLECTION_PATH}, which is the only place a project's trade term IDS can be resolved to slugs a reader can check. WORLD: ${BASE_URL}${TRADE_COLLECTION_PATH} answered ${describeResponse(w.tradesRes)}. FAILURE: without it every trade assertion below would be comparing an opaque id against an opaque id.`);
  assert.ok(Array.isArray(w.terms), `CONTRACT: the trade collection decodes as a JSON array of terms. WORLD: it answered ${describeResponse(w.tradesRes)} whose body does not decode as an array. FAILURE: no term id can be resolved to a slug, so no project's trade can be named.`);
});

test('project posts: exactly six projects are publicly readable in the unauthenticated collection at /wp-json/wp/v2/project after a cold boot with no wp-admin request, counted over the whole collection and checked in both directions so neither a missing job nor an invented seventh can hide behind a matching total', async () => {
  const w = await world();
  const verdict = evaluateProjectCount(w.items, PUBLISHED_PROJECTS);
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

// One assertion per project, named by project, so a report names WHICH job
// drifted rather than only that the set is wrong.
for (const project of PUBLISHED_PROJECTS) {
  test(`project posts: the project "${project.slug}" carries a non-empty title, a featured image that resolves over HTTP with a 200 and an image content type, exactly one trade term resolving through the trade collection to "${project.trade}", and ${TOWN_META_KEY} "${project.town}" from the client's own caption`, async () => {
    const w = await world();
    const index = indexBySlug(w.items);
    const item = index.has(project.slug) ? index.get(project.slug)[0] : null;
    const verdict = evaluateProject({
      expected: project,
      item,
      tradeSlugById: w.tradeSlugById,
      mediaItem: w.mediaBySlug.get(project.slug) || null,
      mediaRes: w.mediaResBySlug.get(project.slug) || null,
      imageRes: w.imageResBySlug.get(project.slug) || null,
      collectionSize: Array.isArray(w.items) ? w.items.length : 0,
    });
    assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
  });
}

// This assertion pins what we DO NOT KNOW. The kickoff contract asked for
// three non-empty meta values per project; that contract is not satisfiable
// from any source we hold, so the honest form of it is asserted instead. The
// fields are registered and waiting for the client. An operator who later
// finds them empty is meeting a decision, not a bug, and must not fill them
// with a plausible guess.
test('project posts: groves_project_spec and groves_project_year are EMPTY on every one of the six published projects, deliberately, because no caption on any shipped frame states a dimension and a post date records the upload rather than the job, so a value here would be an invented fact about a real customer\'s home', async () => {
  const w = await world();
  const verdict = evaluateAbsentMeta(w.items, PUBLISHED_PROJECTS);
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

test('project posts: neither withheld crew frame is publicly readable, not in the collection, not at a single url of its own and not named on the served archive, measured while a published project and a must-not-exist project slug together prove the collection and the single project route really do work', async () => {
  const w = await world();
  const verdict = evaluateWithholding({
    items: w.items,
    expected: PUBLISHED_PROJECTS,
    withheld: WITHHELD_PROJECTS,
    publishedControl: w.publishedControl,
    mustNotExist: w.mustNotExist,
    withheldSingles: w.withheldSingles,
    archive: w.archive,
  });
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

test('project posts: the grading trade exists in the taxonomy and carries zero projects, in its own reported count and across the whole published collection, because no grading photograph exists among the eight we hold', async () => {
  const w = await world();
  const verdict = evaluateGrading({ terms: w.terms, items: w.items, expected: PUBLISHED_PROJECTS, tradeSlugById: w.tradeSlugById });
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

test('project posts: every published project featured image carries the exact alt text this repository already records for that photograph, character for character, so moving a photograph into a post never rewrites how it is described', async () => {
  const w = await world();
  const verdict = evaluateAltText({ items: w.items, expected: PUBLISHED_PROJECTS, mediaBySlug: w.mediaBySlug });
  assert.ok(verdict.ok, `${verdict.message} (measured over HTTP against ${BASE_URL})`);
});

// --- control rods ----------------------------------------------------------

// Fixture ids are arbitrary and local to this file. The trade ids exist so
// that the resolution from term id to slug is exercised rather than assumed.
const FIXTURE_TRADE_TERMS = [
  { id: 11, name: 'Framing', slug: 'framing', count: 2 },
  { id: 12, name: 'Rough Carpentry', slug: 'rough-carpentry', count: 2 },
  { id: 13, name: 'Remodelling', slug: 'remodelling', count: 1 },
  { id: 14, name: 'Foundations', slug: 'foundations', count: 0 },
  { id: 15, name: 'Grading', slug: 'grading', count: 0 },
  { id: 16, name: 'Siding', slug: 'siding', count: 1 },
];
const FIXTURE_TRADE_BY_ID = tradeSlugsById(FIXTURE_TRADE_TERMS);
const FIXTURE_TRADE_ID = new Map(FIXTURE_TRADE_TERMS.map((t) => [t.slug, t.id]));

// A neutral fixture title: this rod does not invent a title for a real job.
const FIXTURE_TITLE = 'Fixture title, not client copy';

function fixtureItem(project, i) {
  return {
    id: 100 + i,
    slug: project.slug,
    link: `${BASE_URL}${DEFAULT_SINGLE_PREFIX}${project.slug}/`,
    title: { rendered: FIXTURE_TITLE },
    featured_media: 200 + i,
    trade: [FIXTURE_TRADE_ID.get(project.trade)],
    meta: { [TOWN_META_KEY]: project.town, [SPEC_META_KEY]: '', [YEAR_META_KEY]: '' },
  };
}
function fixtureItems() {
  return PUBLISHED_PROJECTS.map((p, i) => fixtureItem(p, i));
}
function fixtureMedia() {
  return new Map(PUBLISHED_PROJECTS.map((p) => [p.slug, { id: 1, alt_text: p.alt, source_url: `${BASE_URL}/wp-content/uploads/${p.slug}-1440w.jpg` }]));
}
function fixtureRes(status, body, contentType) {
  return { status, body, bytes: body.length, contentType: contentType || 'text/html; charset=UTF-8', location: null };
}
const FIXTURE_SINGLE_BODY = '<html><body class="single single-project"><h1>A job</h1></body></html>';
const FIXTURE_NOT_FOUND_BODY = '<html><body class="error404"><h1>Nothing here</h1></body></html>';
function fixtureArchive(slugs) {
  return fixtureRes(200, `<html><body class="post-type-archive-project">${slugs.map((s) => `<a href="${DEFAULT_SINGLE_PREFIX}${s}/">card</a>`).join('')}</body></html>`);
}
function fixtureWithholdingInput(overrides) {
  return {
    items: fixtureItems(),
    expected: PUBLISHED_PROJECTS,
    withheld: WITHHELD_PROJECTS,
    publishedControl: { path: `${DEFAULT_SINGLE_PREFIX}${PUBLISHED_PROJECTS[0].slug}/`, res: fixtureRes(200, FIXTURE_SINGLE_BODY) },
    mustNotExist: { path: `${DEFAULT_SINGLE_PREFIX}${MUST_NOT_EXIST_PROJECT_SLUG}/`, res: fixtureRes(404, FIXTURE_NOT_FOUND_BODY) },
    withheldSingles: WITHHELD_PROJECTS.map((j) => ({ slug: j.slug, path: `${DEFAULT_SINGLE_PREFIX}${j.slug}/`, res: fixtureRes(404, FIXTURE_NOT_FOUND_BODY) })),
    archive: fixtureArchive(PUBLISHED_PROJECTS.map((p) => p.slug)),
    ...overrides,
  };
}

test('control rod: the count, per project, empty meta, withholding, grading and alt text evaluators each catch todays measured world, FAIL rather than pass when handed an empty collection, and pass a correct fixture built from the six agreed projects', () => {
  // --- C1, the count, in both directions ------------------------------------
  const emptyCount = evaluateProjectCount([], PUBLISHED_PROJECTS);
  assert.equal(emptyCount.ok, false, 'todays measured world, an EMPTY project collection, must be caught: this is the exact shape that makes an "every project has a town" assertion vacuously true');
  assert.match(emptyCount.message, /counted 0 publicly readable project\(s\)/, 'the empty-collection failure must report its own denominator');
  assert.match(emptyCount.message, /vacuously true over nothing/, 'the failure must say WHY an empty collection is not a pass, so nobody reinstates a check that runs over it');
  assert.equal(evaluateProjectCount(null, PUBLISHED_PROJECTS).ok, false, 'a collection that did not decode at all must fail rather than pass on an uncounted set');

  const goodCount = evaluateProjectCount(fixtureItems(), PUBLISHED_PROJECTS);
  assert.equal(goodCount.ok, true, `sanity: exactly the six agreed projects must PASS, or this rod could never be satisfied by any implementation at all, got: ${goodCount.message}`);
  assert.match(goodCount.message, /6 of 6 present/, 'the passing message must report the denominator it matched against');

  const seventh = evaluateProjectCount([...fixtureItems(), { slug: 'invented-seventh-job', title: { rendered: FIXTURE_TITLE } }], PUBLISHED_PROJECTS);
  assert.equal(seventh.ok, false, 'a seventh public project must be caught: it is a job on a licensed contractors record that nobody photographed');
  assert.match(seventh.message, /counted 7 publicly readable project\(s\)/, 'the count failure must report the number it actually counted');
  assert.match(seventh.message, /invented-seventh-job/, 'the failure must NAME the extra project, not merely say the set is wrong');

  const five = evaluateProjectCount(fixtureItems().slice(0, 5), PUBLISHED_PROJECTS);
  assert.equal(five.ok, false, 'a missing project must be caught in the other direction too');
  assert.match(five.message, /counted 5 publicly readable project\(s\)/, 'the missing direction must report its denominator as well');
  assert.match(five.message, /missing "home-finished-mark-west"/, 'the failure must name WHICH agreed project is absent');

  const wrongMembers = evaluateProjectCount([...fixtureItems().slice(1), { slug: 'invented-seventh-job' }], PUBLISHED_PROJECTS);
  assert.equal(wrongMembers.ok, false, 'six projects of which one was never agreed must fail: a matching count over the wrong members is not a match');

  const duplicated = evaluateProjectCount([...fixtureItems(), fixtureItem(PUBLISHED_PROJECTS[0], 9)], PUBLISHED_PROJECTS);
  assert.equal(duplicated.ok, false, 'the same job published twice must be caught, or a double provisioning run would read as a healthy six');

  // --- C2, per project, in both directions ----------------------------------
  const first = PUBLISHED_PROJECTS[0];
  const okInput = {
    expected: first,
    item: fixtureItem(first, 0),
    tradeSlugById: FIXTURE_TRADE_BY_ID,
    mediaItem: { source_url: `${BASE_URL}/wp-content/uploads/${first.slug}-1440w.jpg`, alt_text: first.alt },
    mediaRes: fixtureRes(200, '{}', 'application/json'),
    imageRes: fixtureRes(200, 'JPEGBYTES', 'image/jpeg'),
    collectionSize: PUBLISHED_PROJECTS.length,
  };
  const okProject = evaluateProject(okInput);
  assert.equal(okProject.ok, true, `sanity: a correct project must PASS, or this assertion could never be satisfied, got: ${okProject.message}`);
  assert.match(okProject.message, new RegExp(`${PROJECT_CHECK_COUNT} of ${PROJECT_CHECK_COUNT} hold`), 'the passing message must report its own denominator');

  const absent = evaluateProject({ ...okInput, item: null, mediaItem: null, mediaRes: null, imageRes: null, collectionSize: 0 });
  assert.equal(absent.ok, false, 'todays measured world, no project posts at all, must be caught per project');
  assert.match(absent.message, /absent from the public project collection entirely/, 'the failure must say the project is missing rather than merely that a property failed');
  assert.match(absent.message, new RegExp(`0 of ${PROJECT_CHECK_COUNT} hold`), 'the absent case must still report the same denominator, so the two directions are counted on one scale');

  const twoTrades = evaluateProject({ ...okInput, item: { ...fixtureItem(first, 0), trade: [FIXTURE_TRADE_ID.get('framing'), FIXTURE_TRADE_ID.get('siding')] } });
  assert.equal(twoTrades.ok, false, 'a job filed under two trades must be caught: it misstates what the work was');
  assert.match(twoTrades.message, /rather than exactly one/, 'the failure must say how many trades it counted');
  assert.match(twoTrades.message, /resolved from term id to slug/, 'the failure must state that ids were resolved to slugs, because an id compared against an id proves nothing a reader can check');

  const wrongTrade = evaluateProject({ ...okInput, item: { ...fixtureItem(first, 0), trade: [FIXTURE_TRADE_ID.get('grading')] } });
  assert.equal(wrongTrade.ok, false, 'a job filed under the wrong trade must be caught even though it carries exactly one term');
  assert.match(wrongTrade.message, /"grading" rather than "framing"/, 'the failure must name both the trade found and the trade required');

  const wrongTown = evaluateProject({ ...okInput, item: { ...fixtureItem(first, 0), meta: { [TOWN_META_KEY]: 'Santa Rosa', [SPEC_META_KEY]: '', [YEAR_META_KEY]: '' } } });
  assert.equal(wrongTown.ok, false, 'a town the client never named in their own caption must be caught');
  assert.match(wrongTown.message, /rather than "Northwood Golf Course"/, 'the failure must print both the observed town and the one the client named');

  const emptyTown = evaluateProject({ ...okInput, item: { ...fixtureItem(first, 0), meta: { [TOWN_META_KEY]: '', [SPEC_META_KEY]: '', [YEAR_META_KEY]: '' } } });
  assert.equal(emptyTown.ok, false, 'an empty town must be caught: the town is the one meta value we actually hold');

  const noImage = evaluateProject({ ...okInput, item: { ...fixtureItem(first, 0), featured_media: 0 }, mediaItem: null, mediaRes: null, imageRes: null });
  assert.equal(noImage.ok, false, 'a project with no featured image at all must be caught');
  assert.match(noImage.message, /no photograph attached to it at all/, 'the failure must say the job has no photograph rather than that a lookup failed');

  const brokenImage = evaluateProject({ ...okInput, imageRes: fixtureRes(404, FIXTURE_NOT_FOUND_BODY) });
  assert.equal(brokenImage.ok, false, 'a featured image whose FILE does not resolve must be caught: an id that points at nothing renders a hole where the photograph should be');
  assert.match(brokenImage.message, /does not resolve as an image/, 'the failure must name what the image file actually answered');

  const htmlImage = evaluateProject({ ...okInput, imageRes: fixtureRes(200, FIXTURE_NOT_FOUND_BODY, 'text/html') });
  assert.equal(htmlImage.ok, false, 'a 200 that is not an image must be caught too, so the status alone cannot carry the image check');

  const emptyTitle = evaluateProject({ ...okInput, item: { ...fixtureItem(first, 0), title: { rendered: '   ' } } });
  assert.equal(emptyTitle.ok, false, 'an empty title must be caught, while the WORDS of the title are never pinned by this rod');

  // --- the deliberate emptiness, in both directions --------------------------
  const emptyMetaOverNothing = evaluateAbsentMeta([], PUBLISHED_PROJECTS);
  assert.equal(emptyMetaOverNothing.ok, false, 'todays measured world, an empty collection, must FAIL the emptiness assertion rather than pass it: every project in an empty set trivially has an empty spec');
  assert.match(emptyMetaOverNothing.message, /vacuously true and measures nothing/, 'the failure must say why an empty set cannot satisfy a contract about every member of a set');

  const goodEmptiness = evaluateAbsentMeta(fixtureItems(), PUBLISHED_PROJECTS);
  assert.equal(goodEmptiness.ok, true, `sanity: six projects with an empty spec and an empty year must PASS, because that is the honest state of data we do not hold, got: ${goodEmptiness.message}`);
  assert.match(goodEmptiness.message, /12 of 12 are empty as required/, 'the passing message must report the denominator it measured, two keys across six projects');

  const guessedYear = evaluateAbsentMeta(fixtureItems().map((i, n) => (n === 0 ? { ...i, meta: { ...i.meta, [YEAR_META_KEY]: '2024' } } : i)), PUBLISHED_PROJECTS);
  assert.equal(guessedYear.ok, false, 'a year filled in from a source post date must be caught: the post date records the upload, not the job');
  assert.match(guessedYear.message, /record the UPLOAD/, 'the failure must explain why a year read off a post date is a guess, so the next operator does not fill it in again');

  const guessedSpec = evaluateAbsentMeta(fixtureItems().map((i, n) => (n === 1 ? { ...i, meta: { ...i.meta, [SPEC_META_KEY]: '4700 square feet' } } : i)), PUBLISHED_PROJECTS);
  assert.equal(guessedSpec.ok, false, 'a dimension nobody in our sources stated about THIS job must be caught');
  assert.match(guessedSpec.message, /no caption on any shipped frame states a dimension/, 'the failure must say where the missing fact was looked for');

  const unregistered = evaluateAbsentMeta(fixtureItems().map((i, n) => (n === 2 ? { ...i, meta: { [TOWN_META_KEY]: i.meta[TOWN_META_KEY] } } : i)), PUBLISHED_PROJECTS);
  assert.equal(unregistered.ok, false, 'a meta key ABSENT from the item must fail rather than pass as though it were empty: an unreadable field is unmeasured, not honest');
  assert.match(unregistered.message, /nothing was measured/, 'the failure must distinguish an absent key from a deliberately empty one');

  // --- C3, the withholding, in both directions ------------------------------
  const todaysWithholding = evaluateWithholding(fixtureWithholdingInput({
    items: [],
    publishedControl: { path: `${DEFAULT_SINGLE_PREFIX}${PUBLISHED_PROJECTS[0].slug}/`, res: fixtureRes(404, FIXTURE_NOT_FOUND_BODY) },
    archive: fixtureArchive([]),
  }));
  assert.equal(todaysWithholding.ok, false, 'todays measured world, no projects at all, must FAIL the withholding assertion: with nothing published, both frames are absent for a reason that has nothing to do with withholding them');
  assert.match(todaysWithholding.message, /POSITIVE control failed/, 'the failure must name the positive control, because that control is the whole difference between withholding and an empty site');
  assert.match(todaysWithholding.message, /REMEDIATION ON A PUBLIC REPO/, 'the failure must say this is remediation on a public repo and not an edit');

  const goodWithholding = evaluateWithholding(fixtureWithholdingInput({}));
  assert.equal(goodWithholding.ok, true, `sanity: six published, both crew frames unreadable, must PASS, or the assertion could never be satisfied, got: ${goodWithholding.message}`);
  assert.match(goodWithholding.message, /11 of 11 hold/, 'the passing message must report its own denominator over the five shared checks and the three taken per withheld frame');

  const leakedIntoCollection = evaluateWithholding(fixtureWithholdingInput({
    items: [...fixtureItems(), { id: 900, slug: WITHHELD_PROJECTS[0].slug, link: `${BASE_URL}${DEFAULT_SINGLE_PREFIX}${WITHHELD_PROJECTS[0].slug}/`, title: { rendered: FIXTURE_TITLE }, featured_media: 900, trade: [FIXTURE_TRADE_ID.get('framing')], meta: {} }],
  }));
  assert.equal(leakedIntoCollection.ok, false, 'a withheld crew frame appearing in the public collection must be caught');
  assert.match(leakedIntoCollection.message, /IS in the public project collection/, 'the failure must say the frame is publicly readable, in those words');
  assert.match(leakedIntoCollection.message, /branded apparel/, 'the failure must say WHAT is in the photograph, so nobody merges it as a cosmetic difference');

  const leakedSingleUrl = evaluateWithholding(fixtureWithholdingInput({
    withheldSingles: WITHHELD_PROJECTS.map((j, n) => ({ slug: j.slug, path: `${DEFAULT_SINGLE_PREFIX}${j.slug}/`, res: fixtureRes(n === 1 ? 200 : 404, n === 1 ? FIXTURE_SINGLE_BODY : FIXTURE_NOT_FOUND_BODY) })),
  }));
  assert.equal(leakedSingleUrl.ok, false, 'a withheld frame absent from the collection but still reachable at its own single url must be caught: unlisted is not unpublished');
  assert.match(leakedSingleUrl.message, /publicly reachable single url/, 'the failure must name the reachable url');

  const leakedOnArchive = evaluateWithholding(fixtureWithholdingInput({
    archive: fixtureArchive([...PUBLISHED_PROJECTS.map((p) => p.slug), WITHHELD_PROJECTS[0].slug]),
  }));
  assert.equal(leakedOnArchive.ok, false, 'a withheld frame named on the served archive must be caught even when the collection and its single url are clean');
  assert.match(leakedOnArchive.message, /is named in the served/, 'the failure must say the archive leaks it');

  const emptyArchive = evaluateWithholding(fixtureWithholdingInput({ archive: fixtureArchive([]) }));
  assert.equal(emptyArchive.ok, false, 'an archive listing NO projects must fail: the withheld slugs being absent from an empty page is an artifact, not evidence');

  const controlAnswers200 = evaluateWithholding(fixtureWithholdingInput({
    mustNotExist: { path: `${DEFAULT_SINGLE_PREFIX}${MUST_NOT_EXIST_PROJECT_SLUG}/`, res: fixtureRes(200, FIXTURE_SINGLE_BODY) },
  }));
  assert.equal(controlAnswers200.ok, false, 'a stack that answers 200 for a project slug that cannot exist must be caught, or the withheld urls returning something would prove nothing');
  assert.match(controlAnswers200.message, /a success status for a project slug that cannot exist/, 'the control failure must report the status it saw');

  const everyUrlIdentical = evaluateWithholding(fixtureWithholdingInput({
    mustNotExist: { path: `${DEFAULT_SINGLE_PREFIX}${MUST_NOT_EXIST_PROJECT_SLUG}/`, res: fixtureRes(404, FIXTURE_SINGLE_BODY) },
  }));
  assert.equal(everyUrlIdentical.ok, false, 'a stack answering the impossible slug with the same bytes as a real project must be caught, even though it 404s');
  assert.match(everyUrlIdentical.message, /same bytes as the published control/, 'the failure must say the two documents were indistinguishable');

  // --- C4, grading, in both directions --------------------------------------
  const todaysGrading = evaluateGrading({ terms: FIXTURE_TRADE_TERMS, items: [], expected: PUBLISHED_PROJECTS, tradeSlugById: FIXTURE_TRADE_BY_ID });
  assert.equal(todaysGrading.ok, false, 'todays measured world, six seeded terms all with count 0 and no projects at all, must FAIL: "grading carries no project" is true of an empty site and says nothing about a populated one');
  assert.match(todaysGrading.message, /measures nothing/, 'the failure must say why a zero count over an empty collection is not the contract');

  const goodGrading = evaluateGrading({ terms: FIXTURE_TRADE_TERMS, items: fixtureItems(), expected: PUBLISHED_PROJECTS, tradeSlugById: FIXTURE_TRADE_BY_ID });
  assert.equal(goodGrading.ok, true, `sanity: a grading term that exists and carries no project across six published ones must PASS, got: ${goodGrading.message}`);
  assert.match(goodGrading.message, /4 of 4 hold/, 'the passing message must report its own denominator');

  const vanished = evaluateGrading({ terms: FIXTURE_TRADE_TERMS.filter((t) => t.slug !== GRADING_TRADE_SLUG), items: fixtureItems(), expected: PUBLISHED_PROJECTS, tradeSlugById: FIXTURE_TRADE_BY_ID });
  assert.equal(vanished.ok, false, 'a grading term that has VANISHED must be caught: a check on the count alone passes just as happily when the term is gone');
  assert.match(vanished.message, /does not exist exactly once/, 'the failure must say the term itself is missing');

  const wrongCount = evaluateGrading({ terms: FIXTURE_TRADE_TERMS.map((t) => (t.slug === GRADING_TRADE_SLUG ? { ...t, count: 1 } : t)), items: fixtureItems(), expected: PUBLISHED_PROJECTS, tradeSlugById: FIXTURE_TRADE_BY_ID });
  assert.equal(wrongCount.ok, false, 'a grading term reporting a project must be caught');
  assert.match(wrongCount.message, /reports count 1 rather than 0/, 'the failure must print the count it read');

  const borrowed = evaluateGrading({
    terms: FIXTURE_TRADE_TERMS,
    items: fixtureItems().map((i, n) => (n === 0 ? { ...i, trade: [FIXTURE_TRADE_ID.get(GRADING_TRADE_SLUG)] } : i)),
    expected: PUBLISHED_PROJECTS,
    tradeSlugById: FIXTURE_TRADE_BY_ID,
  });
  assert.equal(borrowed.ok, false, 'a frame borrowed from another trade and filed under grading must be caught from the COLLECTION side, even while the terms own count still reads 0');
  assert.match(borrowed.message, /are filed under grading/, 'the failure must name how many projects were filed under it and which');

  // --- C5, alt text, in both directions -------------------------------------
  const altOverNothing = evaluateAltText({ items: [], expected: PUBLISHED_PROJECTS, mediaBySlug: new Map() });
  assert.equal(altOverNothing.ok, false, 'todays measured world, no projects, must FAIL the alt text comparison rather than pass it over nothing');
  assert.match(altOverNothing.message, /0 of 6 alt texts could be compared/, 'the failure must report the denominator it could not fill');

  const goodAlt = evaluateAltText({ items: fixtureItems(), expected: PUBLISHED_PROJECTS, mediaBySlug: fixtureMedia() });
  assert.equal(goodAlt.ok, true, `sanity: the recorded descriptions carried through unchanged must PASS, got: ${goodAlt.message}`);
  assert.match(goodAlt.message, /6 of 6 match character for character/, 'the passing message must report its own denominator');

  const rewrittenMedia = fixtureMedia();
  rewrittenMedia.set(PUBLISHED_PROJECTS[2].slug, { alt_text: 'New siding on a house.', source_url: 'x' });
  const rewritten = evaluateAltText({ items: fixtureItems(), expected: PUBLISHED_PROJECTS, mediaBySlug: rewrittenMedia });
  assert.equal(rewritten.ok, false, 'an alt text rewritten on the way into the post must be caught: a new description of a real job is invented copy');
  assert.match(rewritten.message, /where the repository records/, 'the failure must print both the text found and the text recorded, so a reader can see the drift without diffing by eye');

  const strippedMedia = fixtureMedia();
  strippedMedia.set(PUBLISHED_PROJECTS[3].slug, { alt_text: '', source_url: 'x' });
  const stripped = evaluateAltText({ items: fixtureItems(), expected: PUBLISHED_PROJECTS, mediaBySlug: strippedMedia });
  assert.equal(stripped.ok, false, 'an alt text DROPPED on the way into the post must be caught');
  assert.match(stripped.message, /carries an EMPTY alt_text/, 'the failure must distinguish a dropped description from a rewritten one');

  const missingMedia = evaluateAltText({ items: fixtureItems(), expected: PUBLISHED_PROJECTS, mediaBySlug: new Map() });
  assert.equal(missingMedia.ok, false, 'an unreadable attachment must fail rather than pass on an alt text nobody could read');

  // --- the helpers the assertions above rest on ------------------------------
  assert.equal(
    siblingSinglePath(`${BASE_URL}${DEFAULT_SINGLE_PREFIX}adu-occidental/`, 'frame-walls-mark-west'),
    `${DEFAULT_SINGLE_PREFIX}frame-walls-mark-west/`,
    'the withheld single url must be built from the servers OWN permalink shape, or this rod would be measuring a url shape it guessed rather than the one the stack serves',
  );
  assert.equal(
    siblingSinglePath('http://localhost:8080/work/adu-occidental/', 'frame-walls-mark-west'),
    '/work/frame-walls-mark-west/',
    'a permalink base other than the default must be followed, so a rewrite change cannot make the withholding check quietly measure a url nobody serves',
  );
  assert.equal(siblingSinglePath('', 'frame-walls-mark-west'), `${DEFAULT_SINGLE_PREFIX}frame-walls-mark-west/`, 'with no published permalink to read, the default prefix must be used rather than an empty path');
  assert.equal(isRealDocument(fixtureRes(200, FIXTURE_SINGLE_BODY)), true, 'a served HTML document must count as a real document, or the positive control could never hold');
  assert.equal(isRealDocument({ status: 301, body: '', bytes: 0 }), false, 'a bodiless 3xx must never count as a real document');
  assert.equal(isRealDocument(fixtureRes(200, '[]', 'application/json')), false, 'a body carrying no <body> element must not count as a document');
  assert.notEqual(fingerprint(FIXTURE_SINGLE_BODY), fingerprint(FIXTURE_NOT_FOUND_BODY), 'two different documents must fingerprint differently, or the identical-bytes failures could never be told apart in a report');

  const index = indexBySlug(fixtureItems());
  assert.equal(index.size, PUBLISHED_PROJECTS.length, 'the slug index must be built over the WHOLE collection, never selected by the value being guarded');
  assert.equal(indexBySlug([]).size, 0, 'an empty collection must yield an empty index, which is why every assertion checks its denominator before trusting it');
  assert.equal(FIXTURE_TRADE_BY_ID.get(11), 'framing', 'the term id to slug resolution must work, or every trade check would compare an id against an id and report nothing a reader can check');
  assert.equal(tradeSlugsById([]).size, 0, 'an empty trade collection must resolve no ids at all rather than silently matching');
});

test('control rod: project posts, the unreachable-stack path is a loud failure and this file contains no skip construct anywhere in its own source', () => {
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

