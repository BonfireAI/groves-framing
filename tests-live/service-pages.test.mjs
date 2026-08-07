// LIVE rod (RED) for the SIX SERVICE PAGES: /framing/, /rough-carpentry/,
// /remodelling/, /foundations/, /grading/ and /siding/. Measured over real
// HTTP and in a REAL BROWSER, at stated viewports, against a RUNNING stack.
// Nothing here reads a template and calls that a measurement of what a visitor
// sees.
//
// Why this file lives outside tests/: "npm test" is
// "node --test --test-reporter=tap tests/*.test.mjs" and must keep running
// cold on a box with no docker, no browser and no network. This file is
// deliberately outside that glob and runs under "npm run test:live". Base url
// comes from GROVES_BASE_URL, defaulting to http://localhost:8080. Browser
// binary comes from CHROME_BIN, defaulting to /usr/bin/google-chrome.
// node:test, node:assert, node:child_process, node:fs, node:http, node:os,
// node:path, node:url and Node 22's global WebSocket only. No dependencies,
// no Playwright, no Puppeteer: the whole CDP driver is inlined below, because
// every test file in this repo imports only from node: builtins, and because
// importing the driver out of a sibling live file would make that file's
// contracts run again inside this one.
//
// THIS ROD NEVER SKIPS. If the stack is unreachable, or Chrome will not
// launch, every assertion here FAILS LOUDLY. A skip records no measurement and
// prints next to a pass. An assertion at the bottom reads this file's own
// source and proves no skip construct was smuggled in.
//
// ---------------------------------------------------------------------------
// WHY THIS ROD EXISTS, AND WHY IT IS THE ONE THAT MATTERS
// ---------------------------------------------------------------------------
//
// ONE: A CONTRACT ABOUT ONE URL IS A CONTRACT ABOUT ONE URL. This site once
// carried roughly 190 assertions, every one true and every one structural, and
// the client opened it and said it looked horrible in four seconds. A design
// pass then authored eleven contracts that really did measure the rendered
// look, and scoped ALL ELEVEN to the homepage. These six pages inherited none
// of them and are still broken today. So every LOOK contract below is stated
// over the SET OF SIX, iterates it, reports the size of the set it measured,
// and fails if that set is not six. A set that quietly shrank is a visible
// failure here and never a quieter green.
//
// TWO: WHAT THE CONDUCTOR MEASURED ON THIS TREE, AT BOTH VIEWPORTS.
//
//                     1440x900                 1920x1080
//   page              h1Left imgLeft gap       h1Left imgLeft gap   paragraphs
//   framing             416     112    0         656     352    0        0
//   rough-carpentry     416     112   48         656     352   48        0
//   remodelling         416     416    0         656     656    0        0
//   foundations         416     112    0         656     352    0        0
//   grading             416     416    0         656     656    0        0
//   siding              416     112    0         656     352    0        0
//
// Three defects, all real, all measured. Not one word of body copy on any of
// the six. A gap of exactly 0px on five of the six, so the heading sits flush
// on the photograph. And the pages do not agree with each other: the heading
// stands on one edge everywhere while the photograph stands on two.
//
// THREE: GEOMETRY IS NOT PAINT. A rect exists for an image that decodes
// nothing, and the design bundle's own service page fragment ships an img
// carrying an alt attribute and NO src. That is correct for a pattern an
// editor fills in and it is a hole in the page if it ever renders unedited.
// The paint contract reads naturalWidth after an explicit decode and treats
// zero as unpainted. It is not softened to accommodate that fragment.
//
// FOUR: NO GATE SELECTS BY THE VALUE IT GUARDS. The gap contract forms its
// pairs by DOCUMENT ORDER and horizontal overlap, both independent of the gap,
// so a heading painted on top of what is beneath it measures a NEGATIVE gap
// here rather than being filtered out. The edge contract selects the primary
// plate by whether it has a box and judges its LEFT edge. The measure contract
// selects a paragraph by how many characters it holds, which is independent of
// how those characters wrap. The contrast contract does not select text by its
// own ratio.
//
// FIVE: EVERY COUNT REPORTS ITS DENOMINATOR AND EVERY EXEMPTION IS COUNTED. An
// assertion over an empty set is vacuously true, and today all six of these
// pages render nothing at all worth counting.
//
// SIX: WE DO NOT HAVE THE CLIENT'S WORDS FOR THESE SIX TRADES, AND WE WILL NOT
// WRITE THEM. What this section used to say, kept verbatim because the
// reasoning was right and only the medium was traded:
//
//   "SIX: WE DO NOT HAVE THE CLIENT'S WORDS FOR THESE SIX TRADES, AND WE WILL
//   NOT WRITE THEM. The design bundle's service page pattern carries the
//   placeholder "One sentence naming what this trade covers, in the client's
//   own words." We do not have that sentence. Writing a plausible one about
//   what a licensed contractor's trade covers is exactly what this suite
//   exists to stop. So the body copy contract is satisfied HONESTLY, the way
//   the pages and blocks rung already proved on two other pages: a VISIBLY
//   LABELLED draft lede carrying the literal "DRAFT COPY, needs the client's
//   sign off:", pinned by a contract of its own so it cannot be polished away
//   and forgotten, plus content that is SOURCED and needs no label at all: the
//   trade's own name, the jobs really filed under it, the three counties, both
//   telephone numbers and the licence number through the plugin block."
//
// THE OPERATOR TRADED THE VISIBLE LABEL ON 2026-08-06, IN HIS OWN WORDS: "we
// are not breaking any rules on client or truth because this is all a POC and
// not being published so this is not to be considered as production but the
// POC for Darren". The premise the paragraph above rests on, that nothing is
// deployed and the client reads this repository directly, was traded for a
// demo he READS as finished.
//
// EVERYTHING ELSE IN IT STANDS. We still do not have his sentence, we still
// will not invent one about a regulated trade, and the lede these six carry
// still says only what this project holds a source for. What moved is where
// the admission lives: the marker is now the HTML comment
// "<!-- POC PLACEHOLDER: client copy owed -->" in the pattern that draws the
// lede, sitting with it, invisible on screen and one grep away in the source.
//
//   WHAT THE EXCHANGE BOUGHT: the six sheets read finished at a demo.
//   WHAT IT COST: a reader of the SCREEN can no longer tell our sentence from
//   the client's. Only a reader of the SOURCE can. That is priced against "not
//   published", and the day this is published the trade must be re-argued
//   rather than inherited.
//
// The licence is RECENT and the trade experience is thirty years. The client's
// own bio reads "30 Years | Licensed", which is two facts. Fusing them into
// "thirty years licensed" is a false claim about a regulated credential and it
// is caught below in BOTH word orders, on what the pages RENDER.
//
// WHAT THIS ROD STILL CANNOT SETTLE. It measures geometry, paint, text and
// contrast. It does not measure taste, and it cannot tell a true sentence from
// a plausible one. These are floors under a design, not a substitute for the
// client reading his own pages.
//
// ---------------------------------------------------------------------------
// THE SIX SHEETS: WHAT THIS RUNG ADDED, AND WHAT THE MEASUREMENT SAYS
// ---------------------------------------------------------------------------
//
// THE OPENING. A trade sheet has an OVERTURE: everything a reader meets above
// the first section heading. Measured on this tree, at both viewports, all six
// sheets open with the IDENTICAL block, because one pattern is drawn six times
// and it varies nothing. A reader paging from Framing to Rough Carpentry to
// Remodelling cannot tell one sheet from the next by looking at the top of it,
// and six sheets that open the same way are one sheet shown six times.
//
// The opening brief for this rung said a rotation table at service-page.php:70
// collapsed at sheets three, four and five. THAT ACCOUNT OF THE CAUSE IS
// WRONG and it is recorded here so nobody re-derives it: there is no rotation
// on this tree at all, so the collapse is total rather than partial. The rod
// is unchanged by the correction; only the story was.
//
// THE SIGNATURE IS AUTHORED FROM THE READER, NEVER FROM THE CODE. An opening
// is signed by five things a reader can tell apart across a room, and each is
// argued rather than assumed:
//
//   1 whether the opening carries a PHOTOGRAPH at all. The single loudest
//     difference between two openings, and the only one that survives being
//     seen out of the corner of an eye.
//   2 whether that photograph runs FULL BLEED. A plate touching both edges of
//     the window and a plate sitting inside the reading column are two
//     different kinds of page, not two sizes of the same one. Bucketed against
//     the viewport width READ FROM THE PAGE, so the buckets do not depend on a
//     number this file chose.
//   3 where the HEADING STANDS relative to that photograph: on it, above it,
//     below it, beside it. This is the compositional decision a designer would
//     name first.
//   4 whether the opening PAINTS ITS OWN BAND, that is, whether it sits on a
//     ground different from the page's. A band is what makes an opening read
//     as a masthead rather than as the first paragraph.
//   5 the HEADING COLUMN'S WIDTH, quantised into eighths of the viewport. A
//     full width heading and a half width heading are different pages; a
//     heading three pixels wider than another is the same page, and the
//     quantisation is what stops this rod from inventing a distinction no
//     reader could see.
//
// All five components the original brief named are kept, none is added, and
// none is dropped. Every one of them is read off the rendered page and NOT off
// a class name, a template path or an attribute, because a signature built out
// of whatever the implementation happens to vary is a signature that can be
// satisfied by varying a class name and changing nothing a reader sees.
//
// ADJACENCY IS THE CLIENT'S ORDER AND IS NOT THIS ROD'S TO CHOOSE. The sheets
// are adjacent in the order the client's own navigation presents them, and
// that order is DERIVED AT RUN TIME from the provisioner's own menu loop in
// compose.yaml rather than typed here. It matters: the cheapest way to make
// three identical openings non adjacent is to reorder the trades, and that is
// a decision about how a licensed contractor presents his own services. Read
// from the provisioner, a reorder is a deliberate, visible edit somebody made
// on the client's behalf, and never a quiet way to close a red.
//
// THE SHEET MARK. Each sheet carries a distinct mark, S-01 to S-06, as real
// selectable text. It is read from TEXT NODES and from nothing else, and the
// diagnostic says where a mark was found if it was found somewhere that is not
// text: measured on this project, innerText applies text-transform AND
// includes inline SVG <text>, and a mark painted by a ::before rule or living
// in an alt attribute is a mark no reader can select, copy or search for.
//
// WHAT WAS RE-CUT RATHER THAN ADDED. The two edge rods below used to pin the
// primary HEADING and the primary PLATE against one left edge across the whole
// page and across the whole set. The new overture breaks the top of the sheet
// ON PURPOSE, so those contracts would now forbid the thing this rung exists
// to build. They are rewritten in place to pin the agreement BELOW the
// overture, and the contract they used to carry is quoted at each of them so
// the exchange is visible rather than lost in a diff.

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

// The two viewports every LOOK contract is stated at. The wide one matters
// because the client reads this site on a wide monitor, and the defects this
// rung exists to close were measured on a wide monitor.
const NARROW = { width: 1440, height: 900 };
const WIDE = { width: 1920, height: 1080 };
const VIEWPORTS = [NARROW, WIDE];
const vpLabel = (v) => `${v.width}x${v.height}`;

// ---------------------------------------------------------------------------
// THE WORLD THIS RUNG IS STATED OVER. Held as constants ON PURPOSE rather than
// read back out of the site at measurement time: a check that reads its
// expectation from the same source the implementer edits accepts any rewrite
// at all.
//
// name: the client's own spelling, including the double L in Remodelling.
// jobs: the PUBLISHED jobs really filed under that trade. Verified against the
//   trade archives the gallery rung built. foundations and grading carry ZERO,
//   and both are real client visible states rather than errors: foundations
//   has one photograph and it is withheld pending the client's approval of a
//   crew member's likeness in a public repository, and no grading photograph
//   exists on the record at all.
// photographs: the frames recorded for that trade, by the basename they are
//   served under. This is the only thing that can tell a borrowed plate from
//   an honest one, and a service page showing another trade's work is a false
//   statement about a licensed contractor's own jobs.
// ---------------------------------------------------------------------------

const SERVICES = [
  {
    slug: 'framing',
    name: 'Framing',
    path: '/framing/',
    jobs: ['frame-trusses-northwood-golf-course', 'home-finished-mark-west'],
    photographs: ['frame-trusses-northwood-golf-course', 'home-finished-mark-west', 'frame-walls-mark-west'],
  },
  {
    slug: 'rough-carpentry',
    name: 'Rough Carpentry',
    path: '/rough-carpentry/',
    jobs: ['deck-enclosure-forestville', 'pergola-occidental'],
    photographs: ['deck-enclosure-forestville', 'pergola-occidental'],
  },
  {
    slug: 'remodelling',
    name: 'Remodelling',
    path: '/remodelling/',
    jobs: ['adu-occidental'],
    photographs: ['adu-occidental'],
  },
  {
    slug: 'foundations',
    name: 'Foundations',
    path: '/foundations/',
    jobs: [],
    photographs: ['foundation-forestville'],
  },
  {
    slug: 'grading',
    name: 'Grading',
    path: '/grading/',
    jobs: [],
    photographs: [],
  },
  {
    slug: 'siding',
    name: 'Siding',
    path: '/siding/',
    jobs: ['siding-t1-11-rincon-valley'],
    photographs: ['siding-t1-11-rincon-valley'],
  },
];

const SERVICE_SET_SIZE = 6;
const PUBLISHED_JOB_TOTAL = 6;
const POPULATED_SERVICES = SERVICES.filter((s) => s.jobs.length > 0);
const EMPTY_SERVICES = SERVICES.filter((s) => s.jobs.length === 0);
const SERVICE_NAMES = SERVICES.map((s) => s.name);

// Withheld pending the client's approval of a crew member's likeness, in a
// PUBLIC repository. Neither may be linked as a job from any of these pages.
const WITHHELD_SLUGS = ['frame-walls-mark-west', 'foundation-forestville'];

// The labelled empty frame the theme ships for a slot with no photograph on
// the record. It is honest and it is allowed on any page.
const PLACEHOLDER_SOURCE = 'placeholder-hero.svg';

// ---------------------------------------------------------------------------
// THE PROVISIONER, READ AT RUN TIME. compose.yaml is what actually seeds this
// stack, so two things this rung must not choose for itself are read out of
// it: which frames are WITHHELD, and the ORDER the client's own navigation
// presents the six trades in.
//
// BOTH DERIVATIONS FAIL CLOSED. A rod that cannot derive the withheld set and
// carries on anyway is checking six pages against an empty list of forbidden
// names, which is a scan that cannot fail. A rod that cannot derive the order
// and falls back to the order it was written with is choosing the adjacency it
// is about to judge.
// ---------------------------------------------------------------------------

const COMPOSE_PATH = fileURLToPath(new URL('../compose.yaml', import.meta.url));
const THEME_ASSETS = fileURLToPath(new URL('../themes/groves/assets/', import.meta.url));

function readComposeText() {
  try {
    return { ok: true, text: fs.readFileSync(COMPOSE_PATH, 'utf8'), label: COMPOSE_PATH };
  } catch (err) {
    return { ok: false, text: '', label: `${COMPOSE_PATH} (${err.code || err.message})` };
  }
}

// The withheld frames, derived from the provisioner's own project rows. Each
// row declares post_status=publish or post_status=draft as its first column;
// the draft rows ARE the withheld frames. Law 6 is then measured against what
// the stack really seeds rather than against two names somebody remembered,
// and a third frame withheld tomorrow is covered the day it is withheld.
//
// A ROD THAT ONLY CHECKED THE PUBLISHED SET WOULD PASS VACUOUSLY. Both frames
// are drafts today, so nothing queries them and nothing renders them. The
// contract below is therefore stated over SERVED BYTES, which a template that
// pastes a literal plate would carry whether the record publishes it or not.
function withheldFrom(composeText, sourceLabel) {
  if (typeof composeText !== 'string' || composeText.length === 0) {
    return { ok: false, reason: `${sourceLabel} could not be read, or held 0 byte(s)`, rows: [], drafts: [], tokens: [] };
  }
  const rows = [];
  const re = /groves_project\s+post_status=(publish|draft)\s+(\S+)\s+(\S+)\s/g;
  let m = re.exec(composeText);
  while (m !== null) {
    rows.push({ status: m[1], image: m[2], slug: m[3] });
    m = re.exec(composeText);
  }
  if (rows.length === 0) {
    return { ok: false, reason: `${sourceLabel} (${composeText.length} bytes) parsed into 0 project row(s)`, rows: [], drafts: [], tokens: [] };
  }
  const drafts = rows.filter((r) => r.status === 'draft');
  if (drafts.length === 0) {
    return { ok: false, reason: `${sourceLabel} parsed into ${rows.length} project row(s) of which 0 declare post_status=draft`, rows, drafts: [], tokens: [] };
  }
  // Every string a served page could carry a withheld frame by: the post slug,
  // the seeded filename, and the filename with its width suffix and extension
  // stripped, because WordPress serves resized derivatives named
  // <stem>-800x450.jpg off the same stem.
  const tokens = [];
  for (const d of drafts) {
    const stem = d.image.replace(/\.[a-z0-9]+$/i, '').replace(/-\d+w$/i, '');
    for (const t of [d.slug, d.image, stem]) if (!tokens.includes(t)) tokens.push(t);
  }
  return { ok: true, reason: `${sourceLabel} parsed into ${rows.length} project row(s), ${drafts.length} of them post_status=draft, yielding ${tokens.length} forbidden token(s)`, rows, drafts, tokens };
}

// The order the client's own navigation presents the six trades in, derived
// from the provisioner's menu loop. This is the adjacency every rotation
// judgement below is stated over, and it is deliberately not this rod's to
// choose.
function clientOrderFrom(composeText, sourceLabel) {
  if (typeof composeText !== 'string' || composeText.length === 0) {
    return { ok: false, reason: `${sourceLabel} could not be read, or held 0 byte(s)`, order: [] };
  }
  const m = /for\s+s\s+in\s+((?:[a-z0-9-]+\s+)*[a-z0-9-]+)\s*;\s*do/.exec(composeText);
  if (m === null) {
    return { ok: false, reason: `${sourceLabel} (${composeText.length} bytes) carries no trade loop this rod can read`, order: [] };
  }
  const order = m[1].split(/\s+/).filter((s) => s !== '');
  if (order.length === 0) {
    return { ok: false, reason: `${sourceLabel} carries a trade loop over 0 slug(s)`, order: [] };
  }
  return { ok: true, reason: `${sourceLabel} declares the trades in the order ${order.join(', ')}`, order };
}

// ---------------------------------------------------------------------------
// THE FIXTURE PLATE, INLINED FROM THE SHIPPED FILE'S OWN BYTES.
//
// THIS BURN HAS ALREADY PAID FOR THE OTHER WAY. A fixture is a data: url, so
// its origin is not the site's; an <img> on it pointing at a real asset over
// http is CROSS ORIGIN, and a cross origin SVG reports naturalWidth 0 while
// decode() rejects with EncodingError. A control rod built that way fails on
// the instrument and reads exactly like the defect it was written to catch.
//
// So the asset's own bytes are read off disk and inlined, and the filename is
// carried as a fragment so a judgement that recognises a plate by its basename
// still recognises this one. If the file cannot be read the constant carries
// the reason and every control rod built on it fails loudly rather than
// quietly drawing nothing.
// ---------------------------------------------------------------------------
function inlineAsset(filename) {
  try {
    const text = fs.readFileSync(join(THEME_ASSETS, filename), 'utf8');
    return { ok: true, url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}#${filename}`, bytes: Buffer.byteLength(text) };
  } catch (err) {
    return { ok: false, url: `about:blank#${filename}-could-not-be-read`, bytes: 0, error: err.code || err.message };
  }
}
const PLACEHOLDER_ASSET = inlineAsset(PLACEHOLDER_SOURCE);
const PLACEHOLDER_URL = PLACEHOLDER_ASSET.url;

const FRONT_PATH = '/';
const jobPath = (slug) => `/projects/${slug}/`;

// A service slug and a job slug no record on this site can ever carry. They are
// the must-not-exist controls every routing assertion below is made against:
// without them, "the framing page answers 200" is satisfied by a server that
// answers 200 to everything, which proves nothing about routing at all.
const MUST_NOT_EXIST_SERVICE = '/zzz-this-service-cannot-exist-4471/';
const MUST_NOT_EXIST_JOB = 'zzz-this-job-cannot-exist-4471';

// The label the design bundle put on its own unsourced lines, verbatim. It is
// RETIRED by the operator's ruling of 2026-08-06 and it is kept here because a
// retired label is only retired if something still looks for it: the contract
// below now requires it to appear NEITHER in the pattern source NOR as visible
// text on any of the six served sheets.
const DRAFT_MARKER = "DRAFT COPY, needs the client's sign off:";

// The operator's own marker, verbatim, and an HTML comment on purpose:
// invisible to the client reading the demo, greppable by anybody asking which
// sentences on this site the client has not signed off.
const POC_MARKER = '<!-- POC PLACEHOLDER: client copy owed -->';

// THE FILE THAT DRAWS THE LEDE OF ALL SIX. One shape, six pages: the sheets
// are a single pattern rendered six times, which is why one marker in one file
// covers the set and why this rod still measures the set of SIX rather than
// the one file. Held as a declaration rather than discovered, for the reason
// every other constant in this section is held that way: a check that goes
// looking for whichever file happens to carry the marker accepts a marker
// moved anywhere at all. tests-live/routes-and-duplication.test.mjs already
// scans the THEME AS A SET and fails closed on an empty union; it never asks
// whether the sentence the marker labels is the one all six sheets really
// serve. That per-page limb is this one.
const LEDE_SOURCE_REL = 'themes/groves/patterns/service-page.php';

// The three numbers the marked lede contract is stated at, together so none of
// them can be softened quietly somewhere in the middle.
const MARKER_LINE_WINDOW = 3;  // a marker further than this above the paragraph it labels is a
                               // marker sitting somewhere in a five hundred line pattern rather
                               // than beside its own sentence. It is the same number
                               // tests-live/routes-and-duplication.test.mjs states, and the
                               // agreement is deliberate: two rods disagreeing about how close
                               // "beside" is would leave a marker that passes one and fails the
                               // other.
const LEDE_TAIL_LINES = 8;     // how far under the marker the closing </p> may stand before this
                               // rod says it cannot read the sentence rather than guessing at it
const MIN_LEDE_CHARS = 40;     // a labelled lede shorter than this, counted over letters and
                               // digits only, is a stub or a label rather than a sentence a
                               // reader takes as the opening line of a trade sheet

// The designed empty state the trade archives already render, verbatim. A
// trade with no photograph is a real state of this site and it was designed
// once; a second sentence invented for these pages would be a second thing to
// keep true.
const EMPTY_STATE_MARK = 'No photograph on the record yet';

// The generic index fallback's own sentence. A page rendering it has fallen
// through to templates/index.html rather than being designed.
const INDEX_FALLBACK_MARK = 'Nothing on the record matches this';

// Sourced, and stated plainly with no label: the contractor licence number,
// the three counties and both telephone numbers. All four come from the
// plugin's options table through the groves-details block rather than from
// typed text, which is why they may be stated at all.
const LICENCE_NUMBER = '1052930';
const COUNTIES = ['Sonoma', 'Marin', 'Napa'];
const PHONES = ['(707) 295-0069', '(707) 696-5582'];

// Contract numbers, in one place, so nothing below can quietly soften one.
const MIN_BODY_PARAGRAPHS = 3;    // a page carrying a heading and a plate fails
const MIN_BODY_WORDS = 40;        // and a page carrying three fragments fails too
const MIN_GAP_PX = 0;             // a heading and the plate under it must not touch
const EDGE_TOLERANCE_PX = 4;      // the primary heading and the primary plate agree within this
const EDGE_CLUSTER_PX = 2;        // two left edges closer than this are the same edge
const MIN_CHARS_PER_LINE = 45;
const MAX_CHARS_PER_LINE = 90;
const BODY_COPY_MIN_CHARS = 80;   // shorter than this is a label, not a reading column
const BODY_COPY_MAX_PX = 20;      // larger than this is a lede or a display line
const AA_NORMAL = 4.5;            // WCAG AA, normal text
const AA_LARGE = 3;               // WCAG AA, large text
const LARGE_PX = 24;              // at or above this, text is large
const LARGE_BOLD_PX = 18.66;      // at or above this AND bold, text is large

// The opening signature's buckets. Every one is a FRACTION OF THE VIEWPORT
// WIDTH THE PAGE ITSELF REPORTS, never a pixel count, so the same signature is
// read at 1440 and at 1920 and a sheet cannot change its signature by being
// looked at on a wider monitor.
const BLEED_FULL = 0.98;          // a plate touching both edges of the window
const BLEED_WIDE = 0.75;          // wider than the reading column, short of the window
const COLUMN_BUCKETS = 8;         // the heading column, quantised into eighths

// The sheet marks, one per sheet. Read case insensitively, because a renderer
// may upper case them and the number is still in plain sight to a reader.
const SHEET_MARKS = ['S-01', 'S-02', 'S-03', 'S-04', 'S-05', 'S-06'];
const SHEET_MARK_SOURCE = '\\bS-0[1-6]\\b';

// The claims and inventions this rod refuses to let these six pages carry. The
// licence is RECENT and the trade experience is thirty years: they are two
// facts, and one sentence carrying both as one is a false statement about a
// regulated credential. The scan is stated PER RUN OF TEXT and never over the
// whole page, because two true sentences in two different blocks are not one
// false one.
const FUSED_CLAIM_FORWARD = /\b(30|thirty)\s+years?\b[\s\S]{0,20}?\blicen[sc]ed\b/i;
const FUSED_CLAIM_REVERSE = /\blicen[sc]ed\b[\s\S]{0,20}?\b(30|thirty)\s+years?\b/i;

const INVENTIONS = [
  {
    label: 'a price',
    re: /(^|[^A-Za-z0-9])(\$|USD\s*)[0-9]/,
    why: 'no price for any trade was ever supplied, and a framing bid is not a shelf item',
  },
  {
    label: 'a calendar year',
    re: /\b(19|20)\d{2}\b/,
    why: 'thirty four of the fifty three source posts share one bulk backfill date, so no year on this record states when a job was done',
  },
  {
    label: 'a measured dimension',
    re: /\b\d[\d,.]*\s*(sq\.?\s?ft\.?|square feet|square foot|linear feet|acres?|bedrooms?|bathrooms?)\b/i,
    why: 'no caption on any shipped frame states a dimension, and a dimension guessed at is a false statement about a real customer home',
  },
  {
    label: 'an address for electronic mail',
    re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/,
    why: 'the client gave two telephone numbers and no such address, and one invented here would take enquiries nowhere',
  },
  {
    label: 'a named crew member',
    re: /\b(foreman|superintendent|project manager|lead framer|owner|founder)\b[^.]{0,14}?\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/,
    why: 'no crew member name is on this record, and two frames are withheld precisely because a likeness needs the client approval first',
  },
];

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
  const profile = await mkdtemp(join(tmpdir(), 'groves-services-'));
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
    assert.fail(`could not launch headless Chrome at ${CHROME}: ${failure.message}. This rod does not skip: a service page that was never rendered is a failed measurement, not an excused one. Install Chrome or point CHROME_BIN at a binary, then run this file again.`);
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
// paint assertion taken on load is a claim about a page that has not been
// drawn. Anything that will not decode is reported by name.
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
      headers: { 'user-agent': 'groves-live-service-rod' },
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
    assert.fail(`the stack at ${BASE_URL} did not answer ${target}: ${failure.message}. This rod does not skip: an unmeasured service page is a failed measurement, not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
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

const SERVICE_SNAPSHOT = (config) => {
  window.scrollTo(0, 0);
  const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  // WordPress runs template markup through wptexturize, so a straight
  // apostrophe typed in a template renders as a curly one. A rod comparing the
  // rendered page against a string it holds must fold them, or it fails on
  // typography rather than on the contract it is about.
  const fold = (s) => String(s).replace(/[‘’ʼ]/g, "'").replace(/[“”]/g, '"');
  const round1 = (n) => Math.round(n * 10) / 10;
  const tagOf = (el) => String(el.tagName || '').toLowerCase();
  const classOf = (el) => String(el.className || '').slice(0, 60);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) !== 0;
  };
  // The text an element owns ITSELF, not the text of everything inside it. The
  // difference is load bearing for the trade naming contract below: a sentence
  // reading "See also" with a link to another trade inside it must be read as
  // two runs, the sentence and the link, or an honest cross reference would be
  // condemned as a claim about work this page does not do.
  const ownTextOf = (el) => norm([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(' '));
  const hasOwnText = (el) => ownTextOf(el) !== '';

  const main = document.querySelector('main');
  const root = main || document.body;

  // --- colours, and the pair the page actually PAINTS ----------------------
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
    // The walk STARTS at the element itself: a run of text painted on its own
    // background colour is painted on that colour, and a rod that skipped to
    // the parent would grade cream on near black and print a confident pass
    // over a heading rendering cream on cream at 1:1.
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
    .filter((el) => hasOwnText(el) && visible(el));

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

  // --- every run of text the page paints, with the link it sits in ---------
  const siteOrigin = String(config.origin || '');
  const samePath = (href) => {
    let u = null;
    try { u = new URL(href, document.baseURI); } catch { return null; }
    if (u.origin !== siteOrigin && u.origin !== window.location.origin) return null;
    return u.pathname;
  };
  const linkPathOf = (el) => {
    const a = el.closest('a[href]');
    if (a === null) return null;
    return samePath(a.getAttribute('href') || '');
  };
  const runs = textElements.map((el) => ({
    tag: tagOf(el),
    text: fold(norm(el.textContent)).slice(0, 300),
    own: fold(ownTextOf(el)).slice(0, 300),
    href: linkPathOf(el),
    inMain: main !== null && main.contains(el),
  }));

  // --- images, and whether they PAINTED ------------------------------------
  const imgEls = [...root.querySelectorAll('img')];
  const images = imgEls.map((img, index) => {
    const r = img.getBoundingClientRect();
    return {
      index,
      src: String(img.currentSrc || img.getAttribute('src') || '(no source at all)').slice(-96),
      naturalWidth: Number(img.naturalWidth) || 0,
      naturalHeight: Number(img.naturalHeight) || 0,
      complete: Boolean(img.complete),
      width: round1(r.width),
      height: round1(r.height),
      top: round1(r.top),
      left: round1(r.left),
      alt: String(img.getAttribute('alt') === null ? '(no alt attribute)' : img.getAttribute('alt')).slice(0, 80),
    };
  });
  // THE PRIMARY PLATE. Selected by being the first image under main that has a
  // box at all, which is a different quantity from the LEFT EDGE this rod is
  // about to judge it on. A rod that picked the plate by its edge could never
  // catch an edge that disagreed.
  const primaryPlate = images.find((i) => i.width > 0 && i.height > 0) || null;

  // --- the page's own ground, and what counts as a band --------------------
  const bgOf = (el) => getComputedStyle(el).backgroundColor;
  const isTransparent = (c) => { const s = String(c).replace(/\s+/g, ''); return s === 'transparent' || s === 'rgba(0,0,0,0)'; };
  let pageBackground = 'rgba(0, 0, 0, 0)';
  for (const r of [document.body, document.documentElement]) {
    if (r === null) continue;
    const c = bgOf(r);
    if (!isTransparent(c)) { pageBackground = c; break; }
  }
  const bandOf = (el) => {
    for (let n = el.parentElement; n !== null && n !== document.documentElement; n = n.parentElement) {
      const c = bgOf(n);
      if (!isTransparent(c) && c !== pageBackground) return { tag: tagOf(n), className: classOf(n), color: String(c) };
    }
    return null;
  };

  // --- headings, and the spine they stand on -------------------------------
  //
  // WHAT COUNTS AS A SECTION HEADING, argued rather than assumed: h1 and h2.
  // Those are the elements that START a section, so their left edge is the
  // page's spine and a reader reads them as a column. h3 and below sit INSIDE
  // a component, in a card, where the left edge belongs to that component.
  // Selection is by tag name and by nothing else.
  const sectionEls = main === null ? [] : [...main.querySelectorAll('h1, h2')].filter((h) => visible(h) && norm(h.textContent) !== '');
  const headings = sectionEls.map((h, index) => {
    const r = h.getBoundingClientRect();
    const cs = getComputedStyle(h);
    const boxLeft = round1(r.left + parseFloat(cs.borderLeftWidth || '0') + parseFloat(cs.paddingLeft || '0'));
    return {
      index,
      level: tagOf(h),
      text: norm(h.textContent).slice(0, 44),
      own: fold(ownTextOf(h)).slice(0, 120),
      boxLeft,
      width: round1(r.width),
      top: round1(r.top),
      bottom: round1(r.bottom),
      band: bandOf(h),
    };
  });

  const h1El = main === null ? null : [...main.querySelectorAll('h1')].find((h) => visible(h) && norm(h.textContent) !== '') || null;
  const h1 = h1El === null ? null : (() => {
    const r = h1El.getBoundingClientRect();
    const cs = getComputedStyle(h1El);
    return {
      text: fold(norm(h1El.textContent)).slice(0, 80),
      left: round1(r.left + parseFloat(cs.borderLeftWidth || '0') + parseFloat(cs.paddingLeft || '0')),
      width: round1(r.width),
      bottom: round1(r.bottom),
    };
  })();

  // --- heading to plate pairs, formed WITHOUT looking at the gap -----------
  //
  // A pair is (a heading, the FIRST element after it in DOCUMENT ORDER that is
  // not one of its own descendants, is big enough for a reader to see, and
  // overlaps it horizontally). Document order and horizontal overlap are both
  // independent of the vertical gap, so a heading painted on top of the thing
  // beneath it yields a NEGATIVE gap here and is caught. Filtering candidates
  // by "sits below the heading" would have made every gap non negative by
  // construction, which is a gate selecting by the value it guards.
  const MIN_PARTNER_PX = 8;
  const inDocOrder = main === null ? [] : [...main.querySelectorAll('*')];
  const headingAll = main === null ? [] : [...main.querySelectorAll('h1, h2, h3, h4')].filter((h) => visible(h) && norm(h.textContent) !== '');
  const pairs = [];
  const unpairedHeadings = [];
  for (const h of headingAll) {
    const hr = h.getBoundingClientRect();
    const start = inDocOrder.indexOf(h);
    let partner = null;
    for (let i = start + 1; i < inDocOrder.length && partner === null; i += 1) {
      const el = inDocOrder[i];
      if (h.contains(el) || el.contains(h)) continue;
      if (['script', 'style', 'noscript', 'template', 'br'].includes(tagOf(el))) continue;
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < MIN_PARTNER_PX || r.height < MIN_PARTNER_PX) continue;
      const overlap = Math.min(hr.right, r.right) - Math.max(hr.left, r.left);
      if (overlap <= 0) continue;
      partner = {
        tag: tagOf(el),
        className: classOf(el),
        sample: norm(el.textContent).slice(0, 40) || `<${tagOf(el)}>`,
        gap: round1(r.top - hr.bottom),
        overlap: round1(overlap),
      };
    }
    if (partner === null) { unpairedHeadings.push(`${tagOf(h)} "${norm(h.textContent).slice(0, 40)}"`); continue; }
    pairs.push({ heading: norm(h.textContent).slice(0, 40), level: tagOf(h), ...partner });
  }

  // --- the body copy, counted and measured ---------------------------------
  //
  // TWO DIFFERENT POPULATIONS, AND THE DIFFERENCE IS THE WHOLE POINT. The
  // paragraphs COUNTED are every one the document lays out and does not hide,
  // whatever their height. The paragraphs MEASURED for line length are the
  // ones with a visible box. A paragraph carrying only whitespace has a full
  // width and a height of ZERO, because its inline content collapses away and
  // no line box is generated, so counting through the visibility filter would
  // make the empty paragraph limb unable to fire at all. That empty line is
  // exactly what a binding over a key this project holds no value for renders
  // as.
  const paragraphAll = main === null ? [] : [...main.querySelectorAll('p')].filter((p) => {
    const cs = getComputedStyle(p);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  });
  const paragraphTexts = paragraphAll.map((p) => norm(p.textContent));
  const paragraphEls = paragraphAll.filter((p) => visible(p));
  const measures = [];
  for (const p of paragraphEls) {
    const text = norm(p.textContent);
    const cs = getComputedStyle(p);
    const px = round1(parseFloat(cs.fontSize));
    if (text.length < config.bodyCopyMinChars || px > config.bodyCopyMaxPx) continue;
    const range = document.createRange();
    range.selectNodeContents(p);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0);
    range.detach();
    if (rects.length === 0) continue;
    const totalWidth = rects.reduce((sum, r) => sum + r.width, 0);
    const maxWidth = rects.reduce((max, r) => Math.max(max, r.width), 0);
    const tops = [...new Set(rects.map((r) => Math.round(r.top)))];
    const avgCharWidth = totalWidth / text.length;
    // Chars per line is the WIDEST line box over the mean character advance,
    // and NOT the character count over the number of lines. The second prints
    // a false red on every paragraph whose last line is a two word widow.
    measures.push({
      sample: text.slice(0, 44),
      chars: text.length,
      px,
      lines: tops.length,
      maxLineWidth: round1(maxWidth),
      avgCharWidth: Math.round(avgCharWidth * 100) / 100,
      charsPerLine: avgCharWidth > 0 ? Math.round((maxWidth / avgCharWidth) * 10) / 10 : 0,
    });
  }

  const mainInner = main === null ? '' : norm(main.innerText || main.textContent || '');
  const mainWords = mainInner === '' ? 0 : mainInner.split(' ').filter((w) => /[A-Za-z0-9]/.test(w)).length;

  // --- the jobs this page shows -------------------------------------------
  //
  // A CARD is defined structurally, never by a class name this rod invented:
  // it is the smallest ancestor of a link to a job url that contains BOTH an
  // image AND a heading carrying text. That is what a reader recognises as a
  // job on the page, and it is what a bare list of titles is NOT. The site's
  // own origin is handed in rather than read off window.location, because a
  // control rod is navigated to a data: url whose origin is not the site's.
  const slugFrom = (href) => {
    const path = samePath(href);
    if (path === null) return null;
    const m = path.match(/^\/projects\/([^/]+)\/?$/);
    return m === null ? null : m[1];
  };
  const anchors = main === null ? [] : [...main.querySelectorAll('a[href]')];
  const jobLinks = [];
  for (const a of anchors) {
    const slug = slugFrom(a.getAttribute('href') || '');
    if (slug !== null) jobLinks.push({ slug, text: norm(a.textContent).slice(0, 44) });
  }
  const containerOf = (a) => {
    for (let el = a.parentElement; el !== null && el !== document.body; el = el.parentElement) {
      // The whole main region is never a card. A page whose job links sit
      // loose under <main> beside the hero photograph would otherwise report
      // one enormous card and satisfy a count it should fail.
      if (el === main) return null;
      const hasImg = el.querySelector('img') !== null;
      const hasHeading = [...el.querySelectorAll('h1, h2, h3, h4, h5, h6')].some((h) => norm(h.textContent) !== '');
      if (hasImg && hasHeading) return el;
    }
    return null;
  };
  const jobCards = [];
  const seenCards = [];
  const linksWithNoCard = [];
  for (const a of anchors) {
    const slug = slugFrom(a.getAttribute('href') || '');
    if (slug === null) continue;
    const el = containerOf(a);
    if (el === null) { linksWithNoCard.push({ slug, text: norm(a.textContent).slice(0, 44) }); continue; }
    if (seenCards.includes(el)) continue;
    seenCards.push(el);
    const imgs = [...el.querySelectorAll('img')].map((img) => ({
      src: String(img.currentSrc || img.getAttribute('src') || '(no source at all)').slice(-96),
      naturalWidth: Number(img.naturalWidth) || 0,
      width: round1(img.getBoundingClientRect().width),
      height: round1(img.getBoundingClientRect().height),
    }));
    const heading = [...el.querySelectorAll('h1, h2, h3, h4, h5, h6')].find((h) => norm(h.textContent) !== '');
    jobCards.push({
      slug,
      tag: tagOf(el),
      className: classOf(el),
      headingText: heading ? norm(heading.textContent).slice(0, 60) : '(no heading with text)',
      images: imgs,
      linkedSlugs: [...new Set([...el.querySelectorAll('a[href]')].map((x) => slugFrom(x.getAttribute('href') || '')).filter((s) => s !== null))],
    });
  }

  // --- the service index, wherever it is drawn from ------------------------
  //
  // The SMALLEST element under main that links at least two of the six service
  // paths. That is a structural definition and not a class name this rod
  // invented, so it finds the index whether it is the inline list that ships
  // today or the single pattern that replaces it. Every same origin link
  // inside it is then listed, which is what makes a SEVENTH service visible:
  // an index of seven links fails a contract stated over six.
  const servicePaths = Array.isArray(config.servicePaths) ? config.servicePaths.map(String) : [];
  const indexContainerOf = () => {
    if (main === null || servicePaths.length === 0) return null;
    const candidates = [...main.querySelectorAll('*')].filter((el) => {
      const hit = new Set();
      for (const a of el.querySelectorAll('a[href]')) {
        const p = samePath(a.getAttribute('href') || '');
        if (p !== null && servicePaths.includes(p)) hit.add(p);
      }
      return hit.size >= 2;
    });
    if (candidates.length === 0) return null;
    // The smallest by node count, which is the innermost container holding the
    // set rather than the whole page that also holds it.
    return candidates.sort((a, b) => a.querySelectorAll('*').length - b.querySelectorAll('*').length)[0];
  };
  const indexEl = indexContainerOf();
  const serviceIndex = indexEl === null ? null : {
    tag: tagOf(indexEl),
    className: classOf(indexEl),
    links: [...indexEl.querySelectorAll('a[href]')]
      .map((a) => ({ path: samePath(a.getAttribute('href') || ''), text: fold(norm(a.textContent)).slice(0, 60), raw: String(a.getAttribute('href') || '').slice(0, 80) }))
      .filter((l) => l.path !== null),
    foreignLinks: [...indexEl.querySelectorAll('a[href]')].filter((a) => samePath(a.getAttribute('href') || '') === null).length,
  };

  // A customer statement nobody supplied would arrive as one of these, so they
  // are counted rather than read.
  const quoteElements = main === null ? [] : [...main.querySelectorAll('blockquote, q, cite')].map((el) => ({
    tag: tagOf(el),
    sample: norm(el.textContent).slice(0, 60),
  }));

  // =========================================================================
  // THE OVERTURE, THE SECTIONS BELOW IT, AND THE SHEET MARK.
  //
  // Everything from here down is RAW: it reports rectangles, sources, colours
  // and strings, and it decides nothing. Every threshold and every bucket
  // lives in a pure function on the node side, so a control rod can drive the
  // same judgement over a fixture page in this same real browser.
  // =========================================================================

  // THE REPAIRED VISIBILITY PREDICATE. visibility is inherited, so a computed
  // style already carries an ancestor's hidden down onto the element, and
  // display:none collapses the box to nothing. OPACITY IS NOT INHERITED: a
  // wrapper at opacity:0 leaves every descendant reporting opacity 1 and a
  // full rectangle, so the chain is walked. A predicate built on
  // getBoundingClientRect alone counts an invisible sheet mark as rendered.
  const opaqueChain = (el) => {
    for (let n = el; n !== null && n !== document.documentElement.parentElement; n = n.parentElement) {
      if (Number(getComputedStyle(n).opacity) === 0) return false;
    }
    return true;
  };
  const visibleStrict = (el) => visible(el) && opaqueChain(el);
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { left: round1(r.left), right: round1(r.right), top: round1(r.top), bottom: round1(r.bottom), width: round1(r.width), height: round1(r.height) };
  };
  // CONDUCTOR REPAIR (Catrina, 2026-08-06). This compared EVERY class, which made the skeleton limb
  // unable to pass across two different pages no matter how identically they were built.
  // MEASURED on the served tree: /framing/ emits wp-container-core-group-is-layout-1..18,
  // /remodelling/ 1..15, /grading/ 1..12. WordPress numbers that class per RENDER, counting the
  // layout-supporting blocks it has already emitted on that page, so section 1 of framing was
  // "-14" while the byte-identical section 1 of remodelling was "-11" and the rod read them as
  // "a different thing". The count encodes RENDER ORDER, not structure, and it necessarily differs
  // the moment two pages differ anywhere ABOVE the sections being compared -- which is exactly what
  // this rung's varying overture is for.
  // Dropped, and nothing structural goes with it: wp-block-group, wp-block-group-is-layout-flow,
  // is-layout-flow, has-background and has-surface-background-color all survive, so a section that
  // really is a different kind of block still reads as one. The control rod below
  // ("catches ... a section of the same rank that is a different block") is what proves that, and
  // it must keep firing; if this filter ever swallows a real difference, that control goes green
  // and the repair is wrong.
  const VOLATILE_CLASS = /^wp-container-.*-is-layout-\d+$/;
  const classListOf = (el) => String(el.className || '').trim().split(/\s+/).filter((c) => c !== '' && !VOLATILE_CLASS.test(c)).sort().join(' ').slice(0, 160);

  // THE BOUNDARY BETWEEN THE OPENING AND THE REST, defined by what a reader
  // sees and not by a class name: the overture is everything above the first
  // SECTION HEADING under <main>. A sheet with no section heading at all has
  // no boundary, and that is reported rather than guessed at.
  const mainChildren = main === null ? [] : [...main.children].filter((el) => !['script', 'style', 'noscript', 'template', 'link'].includes(tagOf(el)));
  const isSectionHeading = (el) => tagOf(el) === 'h2' && visibleStrict(el) && norm(el.textContent) !== '';
  const carriesSectionHeading = (el) => isSectionHeading(el) || [...el.querySelectorAll('h2')].some((h) => isSectionHeading(h));
  let overtureCount = mainChildren.length;
  let boundaryFound = false;
  for (let i = 0; i < mainChildren.length; i += 1) {
    if (carriesSectionHeading(mainChildren[i])) { overtureCount = i; boundaryFound = true; break; }
  }

  const overtureEls = mainChildren.slice(0, overtureCount).filter((el) => visibleStrict(el));
  const belowEls = mainChildren.slice(overtureCount);

  const imgsUnder = (els) => els.flatMap((el) => [...(tagOf(el) === 'img' ? [el] : []), ...el.querySelectorAll('img')]);
  const describeImg = (img) => ({
    src: String(img.currentSrc || img.getAttribute('src') || '(no source at all)').slice(-96),
    alt: String(img.getAttribute('alt') === null ? '(no alt attribute)' : img.getAttribute('alt')).slice(0, 120),
    naturalWidth: Number(img.naturalWidth) || 0,
    naturalHeight: Number(img.naturalHeight) || 0,
    seen: visibleStrict(img),
    ...rectOf(img),
  });

  // A BAND IS A GROUND OF ITS OWN. Walked DOWNWARD from the overture rather
  // than upward from a heading, because what is being asked is whether the
  // opening paints itself, not what the opening happens to sit on.
  const paintsOwnGround = (el) => {
    const cs = getComputedStyle(el);
    if (cs.backgroundImage && cs.backgroundImage !== 'none') return true;
    const c = parseColor(cs.backgroundColor);
    if (c === null || c.a === 0) return false;
    return String(cs.backgroundColor).replace(/\s+/g, '') !== String(pageBackground).replace(/\s+/g, '');
  };
  const overtureBandEls = [];
  for (const el of overtureEls) {
    for (const n of [el, ...el.querySelectorAll('*')]) {
      if (!visibleStrict(n)) continue;
      if (!paintsOwnGround(n)) continue;
      overtureBandEls.push({ tag: tagOf(n), className: classOf(n), color: String(getComputedStyle(n).backgroundColor) });
      break;
    }
    if (overtureBandEls.length > 0) break;
  }

  const overtureHeadingEl = overtureEls.map((el) => (tagOf(el) === 'h1' ? el : el.querySelector('h1'))).find((h) => h !== null && h !== undefined && visibleStrict(h) && norm(h.textContent) !== '') || null;
  const overture = {
    mainPresent: main !== null,
    boundaryFound,
    sectionsInOpening: overtureEls.length,
    sectionsUnderMain: mainChildren.length,
    pageBackground: String(pageBackground),
    band: overtureBandEls.length > 0 ? overtureBandEls[0] : null,
    images: imgsUnder(overtureEls).map(describeImg),
    heading: overtureHeadingEl === null ? null : { text: fold(norm(overtureHeadingEl.textContent)).slice(0, 80), ...rectOf(overtureHeadingEl) },
    headingOutsideOpening: overtureHeadingEl === null && h1El !== null,
  };

  const sectionsBelow = belowEls.filter((el) => visibleStrict(el)).map((el, k) => ({
    k,
    tag: tagOf(el),
    classes: classListOf(el),
    carriesHeading: carriesSectionHeading(el),
    ...rectOf(el),
  }));

  const sectionHeadings = main === null ? [] : [...main.querySelectorAll('h2')]
    .filter((h) => isSectionHeading(h))
    .map((h, index) => {
      const r = h.getBoundingClientRect();
      const cs = getComputedStyle(h);
      return {
        index,
        text: norm(h.textContent).slice(0, 44),
        boxLeft: round1(r.left + parseFloat(cs.borderLeftWidth || '0') + parseFloat(cs.paddingLeft || '0')),
        width: round1(r.width),
        top: round1(r.top),
        band: bandOf(h),
      };
    });

  // THE PLATE BELOW THE OVERTURE, selected by HAVING A BOX and by nothing
  // else. Its LEFT EDGE is the quantity about to be judged, so selecting it by
  // that edge would build a gate that can never catch a plate off the spine.
  const belowPlateEl = imgsUnder(belowEls).find((img) => {
    const r = img.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && visibleStrict(img);
  }) || null;
  const belowPlate = belowPlateEl === null ? null : describeImg(belowPlateEl);
  const belowImages = imgsUnder(belowEls).map(describeImg);

  // --- the sheet mark, read from TEXT NODES and from nothing else ----------
  //
  // Measured on this project: innerText APPLIES text-transform and INCLUDES
  // inline SVG <text>. A mark drawn inside an <svg>, painted by a ::before
  // rule, or parked in an alt attribute is a mark no reader can select, copy
  // or search for, and a rod reading innerText would count all three as real
  // text. Each is collected SEPARATELY so the failure can say exactly where
  // the mark went, which is the difference between a diagnostic and a label.
  const markSource = String(config.sheetMarkSource || '');
  const markRe = markSource === '' ? null : new RegExp(markSource, 'gi');
  const marksIn = (s) => {
    if (markRe === null) return [];
    markRe.lastIndex = 0;
    const out = [];
    let m = markRe.exec(String(s));
    while (m !== null) { out.push(m[0]); m = markRe.exec(String(s)); }
    return out;
  };
  const selectableMarks = [];
  const marksElsewhere = [];
  if (main !== null && markRe !== null) {
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, null);
    for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
      const parent = n.parentElement;
      if (parent === null) continue;
      const tag = tagOf(parent);
      if (['script', 'style', 'noscript', 'template', 'title'].includes(tag)) continue;
      const hits = marksIn(n.nodeValue);
      if (hits.length === 0) continue;
      const sample = norm(n.nodeValue).slice(0, 60);
      if (parent.closest('svg') !== null) {
        for (const h of hits) marksElsewhere.push({ mark: h, tag, where: 'inside an inline <svg>, which innerText reports as text and no reader can select as text', sample });
        continue;
      }
      if (!visibleStrict(parent)) {
        for (const h of hits) marksElsewhere.push({ mark: h, tag, where: 'in a text node whose element is not visible to a reader', sample });
        continue;
      }
      for (const h of hits) selectableMarks.push({ mark: h, tag, sample });
    }
    for (const el of main.querySelectorAll('*')) {
      for (const attr of ['alt', 'aria-label', 'title', 'data-mark', 'content', 'value']) {
        const v = typeof el.getAttribute === 'function' ? el.getAttribute(attr) : null;
        if (v === null) continue;
        for (const h of marksIn(v)) marksElsewhere.push({ mark: h, tag: tagOf(el), where: `in the ${attr} attribute, which is not text on the page`, sample: String(v).slice(0, 60) });
      }
      for (const pseudo of ['::before', '::after']) {
        const c = getComputedStyle(el, pseudo).content;
        if (typeof c !== 'string' || c === 'none' || c === 'normal') continue;
        for (const h of marksIn(c)) marksElsewhere.push({ mark: h, tag: tagOf(el), where: `drawn by a ${pseudo} rule, which no reader can select, copy or search for`, sample: c.slice(0, 60) });
      }
    }
  }

  return {
    overture,
    sectionsBelow,
    sectionHeadings,
    belowPlate,
    belowImages,
    selectableMarks,
    marksElsewhere,
    viewport: { innerWidth: window.innerWidth, innerHeight: window.innerHeight, scrollY: window.scrollY, documentHeight: document.documentElement.scrollHeight },
    mainPresent: main !== null,
    documentTitle: String(document.title || '').slice(0, 120),
    mainText: fold(mainInner).slice(0, 8000),
    mainWords,
    bodyText: fold(norm(document.body ? (document.body.innerText || '') : '')).slice(0, 10000),
    runs,
    images,
    primaryPlate,
    headings,
    h1,
    pairs,
    unpairedHeadings,
    paragraphTotal: paragraphTexts.length,
    paragraphsNonEmpty: paragraphTexts.filter((t) => t !== '').length,
    paragraphsEmpty: paragraphTexts.filter((t) => t === '').length,
    paragraphSamples: paragraphTexts.filter((t) => t !== '').slice(0, 8).map((t) => t.slice(0, 60)),
    measures,
    jobLinks,
    jobCards,
    linksWithNoCard,
    serviceIndex,
    quoteElements,
    contrast,
  };
};

// ===========================================================================
// One door to every reading. Navigate, settle the images, snapshot, and refuse
// to return anything measured at a viewport nobody asked for. The returned
// viewport carries BOTH what was asked for and what the page reported, under
// names that cannot be confused, because a threshold derived from a value that
// did not survive the trip out of the page is a comparison against a non
// number, and such a comparison is false in both directions: it cannot go red
// on a broken page and it cannot go green on a fixed one.
// ===========================================================================

async function snapshotAt(url, viewport, label, config = {}) {
  const browser = await browserOrFail();
  await browser.viewport(viewport.width, viewport.height);
  await browser.goto(url);
  const settle = await browser.evaluate(SETTLE_IMAGES);
  const snapshot = await browser.evaluate(SERVICE_SNAPSHOT, {
    origin: new URL(BASE_URL).origin,
    bodyCopyMinChars: BODY_COPY_MIN_CHARS,
    bodyCopyMaxPx: BODY_COPY_MAX_PX,
    // The paths handed in are the six this rod is stated over. A control rod
    // hands its own list so it can drive the same judgement over a fixture
    // whose index it controls.
    servicePaths: Array.isArray(config.servicePaths) ? config.servicePaths : SERVICES.map((s) => s.path),
    // The mark pattern is handed IN rather than typed in the page function, so
    // the one place it is stated is the one place a control rod can vary it.
    sheetMarkSource: SHEET_MARK_SOURCE,
  });
  const where = `${label} at ${vpLabel(viewport)}`;
  assertViewportMatches(snapshot.viewport, viewport, where);
  const reported = await browser.evaluate(REPORT_VIEWPORT);
  assertViewportMatches(reported, viewport, `${where}, re-read after the snapshot`);
  return {
    ...snapshot,
    settle,
    label,
    path: config.path || null,
    service: config.service || null,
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

// The six service pages, at both viewports, read ONCE and shared by every
// contract below. Twelve navigations is the price of stating a contract over a
// set instead of over one url, and it is the price this rung exists to pay.
let SERVICE_READINGS = null;
let FRONT_READINGS = null;

async function readServiceSet() {
  if (SERVICE_READINGS !== null) return SERVICE_READINGS;
  const readings = [];
  for (const service of SERVICES) {
    for (const viewport of VIEWPORTS) {
      readings.push(await snapshotAt(`${BASE_URL}${service.path}`, viewport, `the ${service.slug} service page (${service.path})`, {
        path: service.path,
        service,
      }));
    }
  }
  SERVICE_READINGS = readings;
  return readings;
}

// The front page is read for ONE contract, that the two surfaces agree on the
// six trade names, and it is NOT a member of the look set. Its look is already
// measured by the design rung, and dragging it in here would restate contracts
// that already hold rather than covering the six pages that do not.
async function readFront() {
  if (FRONT_READINGS !== null) return FRONT_READINGS;
  FRONT_READINGS = await snapshotAt(`${BASE_URL}${FRONT_PATH}`, NARROW, `the front page (${FRONT_PATH})`, { path: FRONT_PATH });
  return FRONT_READINGS;
}

// Every judgement takes the set through this door, so a set that quietly
// shrank is a failure and never a quieter green.
function assertSetShape(readings) {
  const paths = [...new Set(SERVICES.map((s) => s.path))];
  assert.equal(paths.length, SERVICE_SET_SIZE, `CONTRACT: the set every contract in this file is stated over is exactly ${SERVICE_SET_SIZE} distinct service pages. WORLD: it declares ${paths.length} distinct path(s): ${paths.join(', ')}. FAILURE: a contract measured over a set that shrank prints the same green as one measured over all six, and a design pass that scoped eleven contracts to one page is why these six shipped broken.`);
  assert.equal(readings.length, SERVICE_SET_SIZE * VIEWPORTS.length, `CONTRACT: every one of the ${SERVICE_SET_SIZE} service pages is read at both ${vpLabel(NARROW)} and ${vpLabel(WIDE)}, so ${SERVICE_SET_SIZE * VIEWPORTS.length} readings exist. WORLD: ${readings.length} reading(s) were taken. FAILURE: a page or a viewport that was never read cannot fail, and an untaken measurement is not a passed one.`);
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
// that prints the size of the intended set while measuring a smaller one is
// how a shrunken set stays invisible.
const scopeOf = (readings) => `${readings.length} reading(s) over ${new Set(readings.map((r) => r.label)).size} distinct page(s) at ${[...new Set(readings.map((r) => vpLabel(viewportOf(r))))].join(' and ')}`;

const cap = (list, n) => `${list.slice(0, n).join('; ')}${list.length > n ? `; and ${list.length - n} more` : ''}`;

const PUBLISHED_SLUGS = SERVICES.flatMap((s) => s.jobs);
const PHOTOGRAPH_OWNERS = SERVICES.flatMap((s) => s.photographs.map((basename) => ({ basename, trade: s.slug })));
const escapeForRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// The trade name matched as a CAPITALISED proper noun, on purpose. "framing"
// is also an ordinary word for what a carpenter does, and a rod matching it
// case insensitively would condemn an honest sentence for using the language
// of the trade. What this contract is about is a page presenting ANOTHER trade
// as a service, and a service is named with a capital.
const tradeNameRe = (name) => new RegExp(`\\b${escapeForRegExp(name)}\\b`);

// ===========================================================================
// Pure judgements. Every one reports its own denominator, every one fails
// loudly when it examined nothing, and not one of them selects the things it
// examines by the value it is guarding.
// ===========================================================================

// --- S1: the front page and the six pages agree on the six names ------------

function judgeNameAgreementRaw(front, serviceReadings, services) {
  const failures = [];
  const index = front && front.serviceIndex ? front.serviceIndex : null;
  const links = index === null ? [] : (Array.isArray(index.links) ? index.links : []);
  const expectedPaths = services.map((s) => s.path);

  if (index === null) {
    failures.push(`the front page renders no element under <main> linking two or more of the ${services.length} service page(s), so it carries no service index at all and nothing on it points a reader at these six pages`);
  } else {
    // Compared as a set of DESTINATIONS rather than as a count of anchors. A
    // card that links the same trade from its plate and again from its title
    // is one trade in the index, and failing that would be a rod dictating a
    // markup shape rather than measuring the six names.
    for (const service of services) {
      const hits = links.filter((l) => l.path === service.path);
      if (hits.length === 0) {
        failures.push(`the front page service index links no ${service.path}, so the trade ${JSON.stringify(service.name)} has a page and nothing on the front page reaches it`);
        continue;
      }
      const named = hits.filter((l) => l.text === service.name);
      if (named.length === 0) {
        failures.push(`the front page links ${service.path} as ${hits.map((h) => JSON.stringify(h.text)).join(', ')}, where the client spells that trade ${JSON.stringify(service.name)}`);
      }
    }
    const strayPaths = [...new Set(links.map((l) => l.path))].filter((p) => !expectedPaths.includes(p));
    if (strayPaths.length > 0) {
      const shown = strayPaths.map((p) => `${links.filter((l) => l.path === p).map((l) => JSON.stringify(l.text)).join(' and ')} to ${p}`);
      failures.push(`the front page service index links ${strayPaths.length} destination(s) that are not one of the ${services.length} trades: ${shown.join(', ')}, which reads to a visitor as a service this business never said it sells`);
    }
    if (Number(index.foreignLinks) > 0) {
      failures.push(`the front page service index carries ${index.foreignLinks} link(s) that leave this site, so a reader clicking a trade may land somewhere this project does not control`);
    }
  }

  let headingsRead = 0;
  for (const reading of serviceReadings) {
    viewportOf(reading);
    const service = reading.service;
    if (service === null || service === undefined) {
      failures.push(`${at(reading)} carries no declared trade, so its heading cannot be compared against a name`);
      continue;
    }
    const h1 = reading.h1;
    if (h1 === null || h1 === undefined) {
      failures.push(`${at(reading)} renders no primary heading carrying text under <main>, so the page never says which trade it is`);
      continue;
    }
    headingsRead += 1;
    if (h1.text !== service.name) {
      failures.push(`${at(reading)} renders its primary heading as ${JSON.stringify(h1.text)}, where the client spells that trade ${JSON.stringify(service.name)}`);
    }
  }

  const destinations = [...new Set(links.map((l) => l.path))];
  const denominator = `examined 1 front page service index carrying ${links.length} same origin link(s) to ${destinations.length} distinct destination(s) against ${services.length} declared trade(s), and ${headingsRead} of ${serviceReadings.length} service page reading(s) that rendered a primary heading`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: the front page and the six service pages name the SAME six trades, in the client's own spelling, including the double L in Remodelling. Stated in both directions and with a denominator, so a seventh trade on either surface fails and a missing one fails. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (destinations.length !== services.length) {
    return { ok: false, message: `CONTRACT: the front page service index points at exactly ${services.length} destination(s), one per trade. WORLD: ${denominator}. FAILURE: an index reaching a different number of pages than there are trades is either advertising a service the business does not sell or hiding one it does.` };
  }
  if (headingsRead !== serviceReadings.length || headingsRead === 0) {
    return { ok: false, message: `CONTRACT: every service page reading contributes its primary heading to this comparison. WORLD: ${denominator}. FAILURE: a page whose heading was never read cannot disagree with anything, and an untaken measurement is not a passed one.` };
  }
  return { ok: true, message: `${denominator}: both surfaces name the same ${services.length} trade(s), spelled the same way, in both directions` };
}
const judgeNameAgreement = sealed('judgeNameAgreement', judgeNameAgreementRaw);

// --- S3: the jobs really filed under this trade, and no others ---------------

function judgeJobSetRaw(reading, expected, where) {
  const cards = Array.isArray(reading.jobCards) ? reading.jobCards : [];
  const links = Array.isArray(reading.jobLinks) ? reading.jobLinks : [];
  const bare = Array.isArray(reading.linksWithNoCard) ? reading.linksWithNoCard : [];
  const slugs = cards.map((c) => c.slug);
  const missing = expected.filter((s) => !slugs.includes(s));
  const extra = slugs.filter((s) => !expected.includes(s));
  const duplicated = expected.filter((s) => slugs.filter((x) => x === s).length > 1);
  const leaked = [...new Set(links.map((l) => l.slug))].filter((s) => WITHHELD_SLUGS.includes(s));
  const unknown = [...new Set(links.map((l) => l.slug))].filter((s) => !PUBLISHED_SLUGS.includes(s) && !WITHHELD_SLUGS.includes(s));
  const imageless = cards.filter((c) => c.images.length === 0).map((c) => c.slug);
  const hollow = cards.filter((c) => c.images.length > 0 && !c.images.some((i) => i.naturalWidth > 0 && i.width > 0 && i.height > 0)).map((c) => c.slug);
  const mixed = cards.filter((c) => c.linkedSlugs.length > 1).map((c) => `${c.slug} (also links ${c.linkedSlugs.filter((s) => s !== c.slug).join(', ')})`);

  const denominator = `examined ${where}: ${links.length} link(s) to a job url, ${cards.length} card container(s) resolved from them, ${bare.length} job link(s) that resolve to no card at all, against ${expected.length} job(s) really filed under this trade`;

  const failures = [];
  if (cards.length !== expected.length) failures.push(`${cards.length} job(s) render where ${expected.length} are filed under this trade`);
  if (missing.length > 0) failures.push(`${missing.length} job(s) filed under this trade render nowhere on its own page: ${missing.join(', ')}`);
  if (extra.length > 0) failures.push(`${extra.length} job(s) render on a trade they are not filed under: ${extra.join(', ')}`);
  if (duplicated.length > 0) failures.push(`${duplicated.length} job(s) render more than once: ${duplicated.join(', ')}`);
  if (leaked.length > 0) failures.push(`${leaked.length} withheld job(s) are linked from this page: ${leaked.join(', ')}, and both are withheld pending the client's approval of a crew member's likeness in a public repository`);
  if (unknown.length > 0) failures.push(`${unknown.length} job url(s) point at a slug this rod does not know: ${unknown.join(', ')}`);
  if (bare.length > 0) failures.push(`${bare.length} job link(s) sit inside no element carrying both a photograph and a heading, so they render as a bare list rather than as work: ${bare.map((b) => `"${b.slug}"`).join(', ')}`);
  if (imageless.length > 0) failures.push(`${imageless.length} job(s) render with no photograph at all: ${imageless.join(', ')}`);
  if (hollow.length > 0) failures.push(`${hollow.length} job(s) render a photograph box that decoded nothing: ${hollow.join(', ')}`);
  if (mixed.length > 0) failures.push(`${mixed.length} card container(s) link more than one job, so the card boundary is not a card: ${mixed.join(', ')}`);

  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: a service page shows the jobs really filed under its trade (${expected.join(', ')}) and shows only those, each as a card carrying a painted photograph and a heading. The trade archives are the source of that truth, and a page showing another trade's work is a false statement about a licensed contractor's own jobs. WORLD: ${denominator}. FAILURE: ${cap(failures, 12)}.` };
  }
  return { ok: true, message: `${denominator}: all ${expected.length} job(s) render exactly one card each, every card carries a painted photograph, and no other job is linked` };
}
const judgeJobSet = sealed('judgeJobSet', judgeJobSetRaw);

// --- S3: the two trades that carry no work ----------------------------------
//
// foundations is empty because its only photograph is withheld pending the
// client's approval of a crew member's likeness, and grading is empty because
// no grading photograph exists on the record at all. Both are real client
// visible states and both must be DESIGNED rather than accidental: not a
// broken region, not the generic index fallback, and never a photograph
// borrowed from another trade to fill the hole.

function judgeEmptyStateRaw(readings, marker, fallbackMark) {
  if (readings.length === 0) return { ok: false, message: 'an empty state check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  let imagesRead = 0;
  let linksRead = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const service = reading.service;
    if (service === null || service === undefined) {
      failures.push(`${at(reading)} carries no declared trade, so there is nothing to state an empty state about`);
      continue;
    }
    examined += 1;
    const mainText = String(reading.mainText || '');
    const links = Array.isArray(reading.jobLinks) ? reading.jobLinks : [];
    linksRead += links.length;
    if (!reading.mainPresent) failures.push(`${at(reading)} renders no <main> region at all`);
    if (!mainText.includes(service.name)) failures.push(`${at(reading)} renders ${mainText.length} character(s) under <main> and none of them name the trade ${JSON.stringify(service.name)}, so a reader cannot tell which trade they are looking at`);
    if (!mainText.includes(marker)) failures.push(`${at(reading)} renders ${mainText.length} character(s) under <main> and none of them is the designed empty state ${JSON.stringify(marker)}, so a trade with no photograph reads as a broken region rather than an honest one: ${JSON.stringify(mainText.slice(0, 160))}`);
    if (mainText.includes(fallbackMark)) failures.push(`${at(reading)} renders the generic index fallback sentence ${JSON.stringify(fallbackMark)}, so this page fell through to templates/index.html rather than being designed`);
    if (links.length !== 0) failures.push(`${at(reading)} links ${links.length} job(s) (${links.map((l) => l.slug).join(', ')}) on a trade that carries no work at all`);
    const images = Array.isArray(reading.images) ? reading.images : [];
    imagesRead += images.length;
    for (const img of images) {
      const owner = PHOTOGRAPH_OWNERS.find((p) => img.src.includes(p.basename));
      if (owner !== undefined && owner.trade !== service.slug) {
        failures.push(`${at(reading)} renders ${img.src}, which is a photograph recorded under the trade ${JSON.stringify(owner.trade)}, so this page fills its empty slot with another trade's work`);
      }
    }
  }
  const denominator = `examined ${examined} of ${readings.length} reading(s) across ${scopeOf(readings)}, over ${imagesRead} rendered image(s) and ${linksRead} job link(s)`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: a trade that carries no work renders the DESIGNED empty state ${JSON.stringify(marker)} inside <main>, names its own trade, links no job, carries no photograph recorded under another trade, and never falls through to the generic index copy. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0) {
    return { ok: false, message: `CONTRACT: an empty state check reads real rendered pages. WORLD: ${denominator}. FAILURE: it examined nothing, and a check over nothing is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every one names its trade, carries the designed empty state, links no job and borrows no photograph` };
}
const judgeEmptyState = sealed('judgeEmptyState', judgeEmptyStateRaw);

// --- L3: real body copy, counted in paragraphs AND in words -----------------
//
// Counted in BOTH because either alone is gameable from the wrong direction:
// three empty fragments satisfy a paragraph count, and one enormous paragraph
// satisfies a word count while the page still reads as a heading over a photo.

function judgeBodyContentRaw(readings, minParagraphs, minWords) {
  if (readings.length === 0) return { ok: false, message: 'a body content check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  let paragraphsSeen = 0;
  let wordsSeen = 0;
  for (const reading of readings) {
    viewportOf(reading);
    examined += 1;
    if (!reading.mainPresent) {
      failures.push(`${at(reading)} renders no <main> region at all, so it carries no body copy anywhere a reader would look for it`);
      continue;
    }
    const nonEmpty = Number(reading.paragraphsNonEmpty) || 0;
    const total = Number(reading.paragraphTotal) || 0;
    const empty = Number(reading.paragraphsEmpty) || 0;
    const words = Number(reading.mainWords) || 0;
    paragraphsSeen += total;
    wordsSeen += words;
    if (nonEmpty < minParagraphs) {
      const shown = nonEmpty === 0 ? 'not one line of body copy' : `only ${nonEmpty}: ${reading.paragraphSamples.map((s) => JSON.stringify(s)).join(', ')}`;
      failures.push(`${at(reading)} renders ${total} paragraph(s) under <main>, ${shown}, where ${minParagraphs} non empty paragraph(s) are the floor`);
    }
    if (words < minWords) {
      failures.push(`${at(reading)} renders ${words} word(s) under <main>, where ${minWords} are the floor, so a reader who clicked a trade lands on a heading over a photograph and learns nothing about the trade`);
    }
    if (empty > 0) {
      failures.push(`${at(reading)} renders ${empty} of its ${total} paragraph(s) as whitespace only, which is what a binding over a key this project holds no value for looks like to a reader`);
    }
  }
  const denominator = `examined ${examined} reading(s) over ${new Set(readings.map((r) => r.label)).size} distinct page(s), across ${paragraphsSeen} rendered paragraph(s) and ${wordsSeen} rendered word(s) under <main>`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every service page carries REAL BODY COPY and not a title over a plate: at least ${minParagraphs} non empty paragraph(s) and at least ${minWords} word(s) inside <main>, with no paragraph rendering whitespace only. All six render ZERO of both today. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0 || paragraphsSeen === 0) {
    return { ok: false, message: `CONTRACT: a body content check reads real rendered paragraphs. WORLD: ${denominator}. FAILURE: nothing was counted, and a count over nothing is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every page carries at least ${minParagraphs} non empty paragraph(s) and ${minWords} word(s), and none renders a whitespace only one` };
}
const judgeBodyContent = sealed('judgeBodyContent', judgeBodyContentRaw);

// --- the facts that ARE sourced and need no label ---------------------------
//
// These are the words this rung may put on a service page without asking
// anybody: the licence number, the three counties and both telephone numbers,
// all four read from the plugin's options table through the groves-details
// block rather than typed. They are checked inside <main> and not merely
// somewhere on the page, because the footer already carries them on every url
// and a contract satisfied by the footer measures the footer.

function judgeSourcedFactsRaw(readings, licence, counties, phones) {
  if (readings.length === 0) return { ok: false, message: 'a sourced facts check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const wanted = [licence, ...counties, ...phones];
  const failures = [];
  let examined = 0;
  let found = 0;
  for (const reading of readings) {
    viewportOf(reading);
    examined += 1;
    const mainText = String(reading.mainText || '');
    const missing = wanted.filter((w) => !mainText.includes(w));
    found += wanted.length - missing.length;
    if (missing.length > 0) {
      failures.push(`${at(reading)} renders ${mainText.length} character(s) under <main> carrying ${wanted.length - missing.length} of the ${wanted.length} sourced fact(s), missing ${missing.map((m) => JSON.stringify(m)).join(', ')}`);
    }
  }
  const denominator = `examined ${examined} reading(s) across ${scopeOf(readings)} against ${wanted.length} sourced fact(s) each, ${found} of ${examined * wanted.length} present`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every service page states inside <main> the facts this project really holds: the contractor licence number, all ${counties.length} counties and both telephone numbers. California requires a licensed contractor to carry the licence number in advertising, the conversion on a framing job is the telephone, and all four values come from the plugin's options table rather than from typed text, which is why they may be stated plainly and without a draft label. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  return { ok: true, message: `${denominator}: every page carries all ${wanted.length} of them` };
}
const judgeSourcedFacts = sealed('judgeSourcedFacts', judgeSourcedFactsRaw);

// --- the honest gap, RE-CUT --------------------------------------------------
//
// THE CONTRACT THIS REPLACES, QUOTED VERBATIM so the exchange is visible in the
// diff and nobody has to go and find it:
//
//   "CONTRACT: every service page carrying a lede we did not source renders
//   the marker "DRAFT COPY, needs the client's sign off:" as VISIBLE TEXT
//   inside <main>, on the line it labels. THIS IS A DELIBERATE HONEST GAP AND
//   NOT A DEFECT: nothing is deployed, the client reads this repository
//   directly, and an unsourced sentence that says it is unsourced is worth
//   more than a plausible one he would never think to question. Removing the
//   label without sourcing the words is the failure."
//
// and the prose that stood over it:
//
//   "WE DO NOT HAVE THE CLIENT'S WORDS FOR THESE SIX TRADES. The design
//   bundle's service page pattern carries the placeholder "One sentence naming
//   what this trade covers, in the client's own words." and we do not have
//   that sentence. A plausible one written here about what a licensed
//   contractor's trade covers is the exact failure this suite exists to stop.
//   So the lede ships LABELLED, and this judgement exists so the label cannot
//   be silently polished away by anybody who mistakes it for a defect."
//
// THAT REASONING WAS RIGHT AND AN OPERATOR RULING TRADED IT, on 2026-08-06:
// "we are not breaking any rules on client or truth because this is all a POC
// and not being published so this is not to be considered as production but
// the POC for Darren". The premise the old contract rested on, that nothing is
// deployed and the client reads the repository rather than the screen, was
// traded for a demo he reads as finished.
//
// THE PURPOSE SURVIVES AND ONLY THE MEDIUM MOVED. Nothing this factory wrote
// may ever be mistaken for the client's own words, and the mark that says so
// is now an HTML COMMENT in the pattern source sitting with the lede it
// labels, rather than visible text under <main>.
//
//   WHAT THE EXCHANGE BOUGHT: six sheets that read finished at a demo.
//   WHAT IT COST: a reader of the SCREEN can no longer tell our sentence from
//   the client's; only a reader of the SOURCE can, with one grep. That cost is
//   priced against "not published" and must be re-argued the day it is.
//
// EVERY LIMB OF THE OLD ROD SURVIVES, MOVED TO WHERE IT IS NOW TRUE:
//
//   the old "the page renders the marker"    -> the pattern that draws these
//                                               ledes carries the marker
//   the old "in one single run of text"      -> the labelled sentence is
//                                               rendered as one run of text
//   the old "with copy after it, not a       -> the labelled paragraph is a real
//   label with nothing to label"                sentence, and it is the one all
//                                               six sheets really serve
//   NEW, because the medium moved             -> neither the retired label nor
//                                               the marker itself is visible on
//                                               any of the six
//
// AND IT IS STILL A CONTRACT OVER THE SET OF SIX, not over one file: the
// sentence read out of the pattern must be found on every one of the twelve
// readings, so a sheet that stopped drawing the pattern fails here rather than
// disappearing from the denominator.

// Letters and digits only, lowercased. BOTH sides of every sentence comparison
// below go through this, and the reason is measured rather than stylistic:
// WordPress texturises a straight apostrophe into a curly one, renders an
// entity as a character, and collapses the whitespace of a template into the
// whitespace of a paragraph. A comparison carrying punctuation fails on
// typography while the sentence under contract sits in plain sight on the page.
const flatten = (s) => String(s === null || s === undefined ? '' : s)
  .toLowerCase()
  .replace(/&[a-z0-9#]+;/g, ' ')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

// One door onto a source file, reporting whether it could be read rather than
// throwing: a file this rod cannot open must fail the contract loudly and not
// abort the run before the six pages are judged.
function readTemplateSource(rel) {
  const abs = fileURLToPath(new URL(`../${rel}`, import.meta.url));
  try {
    return { rel, abs, text: fs.readFileSync(abs, 'utf8'), read: true, why: '' };
  } catch (err) {
    return { rel, abs, text: '', read: false, why: err && err.message ? err.message : 'no reason was given' };
  }
}

// THE LEDE A MARKER LABELS, read out of source. Pure, so a control rod can
// drive it over markup it wrote itself. It returns one entry per marker in the
// file, saying what that marker labels or why it labels nothing at all: a
// marker at the top of a five hundred line pattern labels the pattern rather
// than a sentence, and a marker with nothing under it labels nothing.
function ledesUnderMarker(text, marker, window, tail) {
  const lines = String(text).split('\n');
  const found = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (!lines[i].includes(marker)) continue;
    const line = i + 1;
    let opener = null;
    for (let j = i + 1; j < Math.min(lines.length, i + 1 + window); j += 1) {
      const t = lines[j].trim();
      if (t === '') continue;
      opener = t;
      break;
    }
    if (opener === null || !(/^<!--\s*wp:paragraph\b/.test(opener) || /^<p[\s>]/.test(opener))) {
      const what = opener === null ? 'nothing at all stands under it before the end of the file' : `what stands there is ${JSON.stringify(opener.slice(0, 120))}`;
      found.push({ line, ok: false, why: `the first non empty line within ${window} line(s) below it opens no paragraph block, so it labels no sentence: ${what}`, text: '' });
      continue;
    }
    const slice = lines.slice(i, Math.min(lines.length, i + tail)).join('\n');
    const paragraph = /<p\b[^>]*>([\s\S]*?)<\/p>/.exec(slice);
    if (paragraph === null) {
      found.push({ line, ok: false, why: `it opens a paragraph block and no closing paragraph tag stands within the ${tail} line(s) under it, so this rod cannot read the sentence it is supposed to be labelling and refuses to guess at one`, text: '' });
      continue;
    }
    if (paragraph[1].includes('<?php') || paragraph[1].includes('<?=')) {
      found.push({ line, ok: false, why: 'the paragraph it labels is assembled by PHP, so the sentence a reader is served cannot be read out of this file and any comparison against the page would be a comparison against a template fragment', text: '' });
      continue;
    }
    found.push({ line, ok: true, why: '', text: paragraph[1].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() });
  }
  return found;
}

function judgeMarkedLedeRaw(readings, sources, marker, retired, window, tail, minChars) {
  if (!Array.isArray(readings) || readings.length === 0) {
    return { ok: false, message: `CONTRACT: the marked lede is judged on the six sheets a reader is really served. WORLD: ${Array.isArray(readings) ? readings.length : 0} reading(s) were handed to this check. FAILURE: a page nobody read cannot carry a lede and cannot fail, and an untaken measurement is not a passed one.` };
  }
  if (!Array.isArray(sources) || sources.length === 0) {
    return { ok: false, message: `CONTRACT: the file that draws these ledes is paired here with the pages it draws them for. WORLD: ${Array.isArray(sources) ? sources.length : 0} source file(s) were handed to this check. FAILURE: this rod FAILS CLOSED. A scan over no source file finds no unmarked lede and cannot fail, which is indistinguishable from a tree where every marker was deleted.` };
  }
  if (typeof marker !== 'string' || marker.length === 0 || typeof retired !== 'string' || retired.length === 0) {
    return { ok: false, message: 'CONTRACT: this rod looks for a real marker and a real retired label. WORLD: one of the two was handed to it empty or as something that is not a string. FAILURE: a scan for an empty needle matches everything, which is a failure that means nothing, or nothing, which is a pass that means nothing.' };
  }

  const flatRetired = flatten(retired);
  const flatMarker = flatten(marker);
  const failures = [];
  const evidence = [];
  let markersRead = 0;
  let ledesRead = 0;
  let readingsExamined = 0;

  for (const source of sources) {
    if (source.read !== true) {
      failures.push(`${source.rel} draws the lede of ${source.paths.length} page(s) and could not be read: ${source.why}`);
      continue;
    }
    const mine = readings.filter((r) => source.paths.includes(r.path));
    if (mine.length === 0) {
      failures.push(`${source.rel} is declared to draw the lede of ${source.paths.join(', ')} and not one reading of those path(s) reached this check, so whatever it marks was never looked at on a page`);
      continue;
    }
    if (source.text.includes(retired)) {
      const where = source.text.split('\n').map((l, i) => (l.includes(retired) ? i + 1 : 0)).filter((n) => n > 0);
      failures.push(`${source.rel} still types the retired visible label at line(s) ${where.join(', ')}, which the operator's ruling replaced with prose plus a source comment`);
    }
    const marks = ledesUnderMarker(source.text, marker, window, tail);
    if (marks.length === 0) {
      failures.push(`${source.rel} draws the lede of ${source.paths.length} page(s) and carries NO marker of any kind, so the sentence those sheets open with is indistinguishable from the client's own words to everybody who did not write it`);
      continue;
    }
    for (const mark of marks) {
      markersRead += 1;
      if (mark.ok !== true) {
        failures.push(`${source.rel} line ${mark.line} carries the marker and ${mark.why}`);
        continue;
      }
      const flatLede = flatten(mark.text);
      if (flatLede.length < minChars) {
        failures.push(`${source.rel} line ${mark.line} labels a paragraph carrying ${flatLede.length} letter(s) and digit(s) against a floor of ${minChars}, which is a stub rather than a sentence: ${JSON.stringify(mark.text.slice(0, 120))}. A marker that labels nothing labels nothing`);
        continue;
      }
      if (flatLede.includes(flatRetired)) {
        failures.push(`${source.rel} line ${mark.line} labels a paragraph that is itself the retired visible label: ${JSON.stringify(mark.text.slice(0, 120))}`);
        continue;
      }
      ledesRead += 1;
      for (const reading of mine) {
        viewportOf(reading);
        const flatMain = flatten(reading.mainText);
        if (!flatMain.includes(flatLede)) {
          failures.push(`${at(reading)} renders ${String(reading.mainText || '').length} character(s) under <main> and the sentence ${source.rel} line ${mark.line} marks as ours is not among them: ${JSON.stringify(mark.text.slice(0, 90))}. A marker beside a sentence nobody is served labels nothing a reader ever reads`);
          continue;
        }
        const runs = Array.isArray(reading.runs) ? reading.runs : [];
        const carrier = runs.find((r) => flatten(r.text).includes(flatLede));
        if (carrier === null || carrier === undefined) {
          failures.push(`${at(reading)} carries the marked sentence somewhere in the page text but in no single run of text a reader sees as one line, so it is assembled out of fragments rather than read as the sheet's opening line`);
          continue;
        }
        evidence.push(`${at(reading)} renders it in a <${carrier.tag}>`);
      }
    }

    for (const reading of mine) {
      readingsExamined += 1;
      const flatMain = flatten(reading.mainText);
      if (flatMain.includes(flatRetired)) {
        failures.push(`${at(reading)} still renders the RETIRED label as visible text under <main>, which is the thing the ruling traded away: ${JSON.stringify(String(reading.mainText || '').slice(0, 160))}`);
      }
      if (flatMain.includes(flatMarker)) {
        failures.push(`${at(reading)} renders the MARKER itself as visible text under <main>. It is an HTML comment precisely so that it is invisible on screen, and a marker a reader can see is the retired label wearing new words`);
      }
    }
  }

  const denominator = `examined ${readingsExamined} reading(s) over ${new Set(readings.map((r) => r.label)).size} distinct page(s) whose lede nobody sourced from the client, against ${sources.length} source file(s) carrying ${markersRead} marker(s), ${ledesRead} of which label a readable sentence`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: the marker ${JSON.stringify(marker)} stands in the SOURCE of the file that draws these ledes, within ${window} line(s) above the paragraph it labels; that paragraph is a real sentence of at least ${minChars} letters and digits; every one of the sheets it is drawn for renders exactly that sentence as one run of text under <main>; and NEITHER the retired label ${JSON.stringify(retired)} NOR the marker itself is visible anywhere on any of them. THIS REPLACES A VISIBLE LABEL BY AN OPERATOR RULING OF 2026-08-06, quoted at the head of this file: it bought six sheets that read finished at a demo and it cost the reader of the SCREEN the ability to tell our sentence from the client's, leaving only the reader of the SOURCE, one grep away. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 8)}.` };
  }
  if (ledesRead === 0) {
    return { ok: false, message: `CONTRACT: a marked lede contract is stated over at least one marker labelling at least one real sentence. WORLD: ${denominator}. FAILURE: this rod FAILS CLOSED rather than passing over a set in which nothing was actually compared.` };
  }
  return { ok: true, message: `${denominator}: ${cap(evidence, 6)}, and no reading shows the retired label or the marker as visible text` };
}
const judgeMarkedLede = sealed('judgeMarkedLede', judgeMarkedLedeRaw);

// --- nothing invented about the client, their customers or their jobs -------

function judgeClaimsRaw(readings, inventions) {
  if (readings.length === 0) return { ok: false, message: 'a claims check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let runsRead = 0;
  let quotesRead = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const runs = Array.isArray(reading.runs) ? reading.runs : [];
    for (const run of runs) {
      runsRead += 1;
      if (FUSED_CLAIM_FORWARD.test(run.text) || FUSED_CLAIM_REVERSE.test(run.text)) {
        failures.push(`${at(reading)}: <${run.tag}> renders ${JSON.stringify(run.text.slice(0, 120))}, which fuses the years in the trade with the licence into one claim, and that is a FALSE STATEMENT ABOUT A REGULATED CREDENTIAL: the licence is recent and the experience is thirty years, they are two separate facts on this record, and no material this project holds says the licence has been held for thirty years`);
      }
      for (const invention of inventions) {
        if (invention.re.test(run.text)) {
          failures.push(`${at(reading)}: <${run.tag}> renders ${JSON.stringify(run.text.slice(0, 120))}, which states ${invention.label} NOBODY SUPPLIED, so the page asserts as fact something no material this project holds records, which is an invented fact about the client or a real customer: ${invention.why}`);
        }
      }
    }
    const quotes = Array.isArray(reading.quoteElements) ? reading.quoteElements : [];
    quotesRead += quotes.length;
    for (const q of quotes) {
      failures.push(`${at(reading)} quotes ${JSON.stringify(q.sample)} in a <${q.tag}>, and THAT QUOTATION HAS NO SOURCE: it is attributed to nobody, no material this project holds records anybody saying it, and the customers of this business never supplied a statement for this site to quote, so a testimonial nobody said is an invented fact about a real customer of a licensed contractor`);
    }
  }
  const denominator = `read ${runsRead} rendered run(s) of text across ${scopeOf(readings)}, against 2 fused claim orders and ${inventions.length} kind(s) of invented fact, and found ${quotesRead} quotation or citation element(s) under <main>`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: no run of text these pages render invents a fact about the client, their customers or their jobs: no price, no calendar year, no measured dimension, no address for electronic mail, no named crew member, and no quoted testimonial, because this site quotes nobody it cannot source; and no sentence fuses the thirty years in the trade with the licence in either word order, because the licence is recent and fusing them misstates a regulated credential. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 10)}.` };
  }
  if (runsRead === 0) {
    return { ok: false, message: `CONTRACT: a claims scan reads real rendered text. WORLD: ${denominator}. FAILURE: it read nothing, and a scan over no text is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: not one invents a fact and not one fuses the two claims` };
}
const judgeClaims = sealed('judgeClaims', judgeClaimsRaw);

// --- no page claims another trade's work ------------------------------------
//
// Three limbs, because a trade can be borrowed three ways: by naming it, by
// showing its photograph, and by listing its jobs. Naming it is allowed in
// exactly one shape, as the text of a link to that trade's OWN page, because a
// cross reference a reader can follow claims nothing.

function judgeTradeScopeRaw(readings, services) {
  if (readings.length === 0) return { ok: false, message: 'a trade scope check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let runsRead = 0;
  let imagesRead = 0;
  let linksRead = 0;
  let attributed = 0;
  let unattributed = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const service = reading.service;
    if (service === null || service === undefined) {
      failures.push(`${at(reading)} carries no declared trade, so nothing on it can be told apart from another trade's work`);
      continue;
    }
    const others = services.filter((s) => s.slug !== service.slug);

    for (const run of (Array.isArray(reading.runs) ? reading.runs : [])) {
      if (run.inMain !== true) continue;
      runsRead += 1;
      for (const other of others) {
        if (!tradeNameRe(other.name).test(String(run.own || ''))) continue;
        if (run.href === other.path) continue;
        failures.push(`${at(reading)}: <${run.tag}> renders ${JSON.stringify(String(run.own).slice(0, 100))}, which names the trade ${JSON.stringify(other.name)} outside a link to ${other.path}, so this page presents work it is not the page for`);
      }
    }

    for (const img of (Array.isArray(reading.images) ? reading.images : [])) {
      imagesRead += 1;
      const owner = PHOTOGRAPH_OWNERS.find((p) => img.src.includes(p.basename));
      if (owner === undefined) {
        if (!img.src.includes(PLACEHOLDER_SOURCE)) unattributed += 1;
        continue;
      }
      attributed += 1;
      if (owner.trade !== service.slug) {
        failures.push(`${at(reading)} renders ${img.src}, a photograph recorded under the trade ${JSON.stringify(owner.trade)}, alt ${JSON.stringify(img.alt)}, so this page shows another trade's job as its own`);
      }
    }

    for (const link of (Array.isArray(reading.jobLinks) ? reading.jobLinks : [])) {
      linksRead += 1;
      if (!service.jobs.includes(link.slug)) {
        failures.push(`${at(reading)} links the job ${JSON.stringify(link.slug)}, which is not filed under ${JSON.stringify(service.name)} on the record`);
      }
    }
  }
  const denominator = `examined ${runsRead} run(s) of text under <main>, ${imagesRead} rendered image(s) of which ${attributed} match a photograph recorded for a trade and ${unattributed} match none and are neither failed nor credited, and ${linksRead} job link(s), across ${scopeOf(readings)}`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: no service page claims another trade's work. It may NAME another trade only as the text of a link to that trade's own page, it may show only photographs recorded for its own trade or the labelled empty frame, and it may list only jobs filed under it. Grading in particular must never borrow a photograph or a job, because it has neither. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (runsRead === 0 && imagesRead === 0) {
    return { ok: false, message: `CONTRACT: a trade scope check reads real rendered text and real rendered images. WORLD: ${denominator}. FAILURE: it read neither, and a scan over nothing is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every page names, shows and lists only its own trade` };
}
const judgeTradeScope = sealed('judgeTradeScope', judgeTradeScopeRaw);

// --- L4: paint, not geometry ------------------------------------------------
//
// The design bundle's service page fragment ships an img carrying an alt
// attribute and NO src. That is correct for a pattern an editor fills in and
// it is a hole in the page if it ever renders unedited: it occupies a box, it
// satisfies every geometric contract, and it draws nothing. This judgement is
// not softened to accommodate it.

function judgePaintRaw(readings) {
  if (readings.length === 0) return { ok: false, message: 'a paint check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  let pagesWithNoImage = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const images = Array.isArray(reading.images) ? reading.images : [];
    if (images.length === 0) pagesWithNoImage += 1;
    for (const img of images) {
      examined += 1;
      const laidOut = img.width > 0 && img.height > 0;
      const painted = img.naturalWidth > 0 && img.naturalHeight > 0;
      if (!painted) failures.push(`${at(reading)}: ${img.src} occupies a ${img.width}x${img.height} box and decoded 0 pixel(s) of image data (natural size ${img.naturalWidth}x${img.naturalHeight}, complete=${img.complete}, alt ${JSON.stringify(img.alt)}), so the box is a hole rather than a photograph`);
      else if (!laidOut) failures.push(`${at(reading)}: ${img.src} decoded ${img.naturalWidth}x${img.naturalHeight} pixel(s) and renders in a ${img.width}x${img.height} box, so nothing of it reaches the reader`);
    }
    const undecoded = reading.settle && Array.isArray(reading.settle.undecoded) ? reading.settle.undecoded : [];
    for (const u of undecoded) failures.push(`${at(reading)}: the browser refused to decode ${u}`);
  }
  const denominator = `examined ${examined} image(s) under <main> across ${scopeOf(readings)}, ${pagesWithNoImage} of those reading(s) rendering no image at all`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every image across the service page set is PAINTED, not merely laid out: it decodes a non zero natural size and renders in a non zero box. Geometry is not paint, and a featured image with no resolvable source paints nothing while still occupying a box. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0) {
    return { ok: false, message: `CONTRACT: a paint grade is taken over real rendered images. WORLD: ${denominator}. FAILURE: not one image renders anywhere across the six pages, so this contract is vacuously true and six trades are being sold with no photograph at all.` };
  }
  return { ok: true, message: `${denominator}: every one decoded a non zero natural size and renders in a non zero box` };
}
const judgePaint = sealed('judgePaint', judgePaintRaw);

// --- L1: the gap between a heading and the plate beneath it -----------------

function judgeGapRaw(readings, minGap) {
  if (readings.length === 0) return { ok: false, message: 'a gap check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let pairs = 0;
  let pagesWithNoPair = 0;
  let unpaired = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const list = Array.isArray(reading.pairs) ? reading.pairs : [];
    unpaired += Array.isArray(reading.unpairedHeadings) ? reading.unpairedHeadings.length : 0;
    if (list.length === 0) {
      pagesWithNoPair += 1;
      failures.push(`${at(reading)} yields 0 heading and content pair(s) (${Array.isArray(reading.unpairedHeadings) ? reading.unpairedHeadings.length : 0} heading(s) have nothing at all beneath them sharing their horizontal band), so no gap on it was measured and an untaken measurement is not a passed one`);
      continue;
    }
    for (const p of list) {
      pairs += 1;
      if (!(p.gap > minGap)) {
        failures.push(`${at(reading)}: the ${p.level} "${p.heading}" and the <${p.tag}> ${JSON.stringify(p.sample)} beneath it are separated by ${p.gap}px, overlapping horizontally by ${p.overlap}px, so the heading sits flush on the plate`);
      }
    }
  }
  const denominator = `examined ${pairs} heading and content pair(s) across ${scopeOf(readings)}, ${pagesWithNoPair} of those reading(s) yielding no pair at all, and ${unpaired} heading(s) with nothing beneath them to be paired with`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: on every one of the six service pages, at both viewports, the gap between a heading and the plate beneath it is greater than ${minGap}px. Five of the six measure EXACTLY 0px today, so the heading sits flush on the photograph. Pairs are formed by document order and horizontal overlap, never by which element happens to sit below a heading, so a heading painted on its plate measures a negative gap here. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  return { ok: true, message: `${denominator}: every pair is separated by more than ${minGap}px` };
}
const judgeGap = sealed('judgeGap', judgeGapRaw);

// --- L2, first limb, RE-CUT: one left edge BELOW THE OVERTURE ---------------
//
// THE CONTRACT THIS REPLACES, QUOTED SO THE EXCHANGE IS VISIBLE:
//
//   "on every one of the six service pages the primary heading and the primary
//    plate stand on ONE left edge within 4px, and the section headings outside
//    a band stand on one edge too. Four of the six disagree with themselves
//    today: the heading at x=416 over a photograph at x=112."
//
// WHY IT COULD NOT SURVIVE THIS RUNG UNCHANGED. The primary heading is the h1,
// and the h1 lives in the OVERTURE. This rung's whole purpose is that the six
// openings stop being one opening drawn six times: an opening that runs its
// plate full bleed under a heading set half across the window is exactly what
// is being asked for, and the old contract forbids it. A rod that forbids the
// thing the rung exists to build is not a pin, it is a wall.
//
// WHAT IS KEPT, AND IT IS THE PART THAT WAS ALWAYS THE POINT. Below the
// overture the sheets are a SET OF DRAWINGS and must read like one: the
// section headings stand on one left edge, and the first plate below the
// overture stands on that same edge. The top of the sheet may sing; the body
// of it may not wander.
//
// NEITHER LIMB SELECTS BY THE EDGE IT GUARDS. The plate is chosen by having a
// box, the headings by being h2 elements carrying text, and the band exemption
// by an ancestor painting a ground of its own. All three are independent of
// where anything sits.

function clusterEdges(values, tolerance) {
  const sorted = [...values].sort((a, b) => a - b);
  const edges = [];
  for (const v of sorted) if (edges.length === 0 || v - edges[edges.length - 1] > tolerance) edges.push(v);
  return edges;
}

function judgeSectionSpineRaw(readings, tolerance, clusterPx) {
  if (readings.length === 0) return { ok: false, message: 'a section spine check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let spineJudged = 0;
  let spineHeadings = 0;
  let banded = 0;
  let pairJudged = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const headings = Array.isArray(reading.sectionHeadings) ? reading.sectionHeadings : [];
    const free = headings.filter((h) => h.band === null);
    banded += headings.length - free.length;
    // The multi heading limb concludes only where two or more free headings
    // exist, because one heading agrees with itself by construction. It is
    // selected by HOW MANY headings a sheet carries, never by where they stand.
    if (free.length >= 2) {
      spineJudged += 1;
      spineHeadings += free.length;
      const edges = clusterEdges(free.map((h) => h.boxLeft), clusterPx);
      if (edges.length > 1) {
        const home = edges[0];
        const strays = free.filter((h) => Math.abs(h.boxLeft - home) > clusterPx).map((h) => `"${h.text}" left edge ${h.boxLeft}px`);
        failures.push(`${at(reading)}: ${free.length} section heading(s) outside a band stand on ${edges.length} distinct left edge(s) (${edges.join('px, ')}px), with ${strays.join(', ')} away from the ${home}px spine`);
      }
    }

    const first = free.length > 0 ? free[0] : null;
    const plate = reading.belowPlate;
    if (first === null) {
      failures.push(`${at(reading)} renders no section heading outside a band under <main>, so the sheet has no spine below its opening and nothing under the opening is anchored to anything`);
      continue;
    }
    if (plate === null || plate === undefined) {
      failures.push(`${at(reading)} renders no image with a box below its opening, so the section spine has no plate to agree with`);
      continue;
    }
    pairJudged += 1;
    const drift = Math.round(Math.abs(first.boxLeft - plate.left) * 10) / 10;
    if (drift > tolerance) {
      failures.push(`${at(reading)}: the section heading ${JSON.stringify(first.text)} sits at x=${first.boxLeft} and the first plate below the opening ${plate.src} sits at x=${plate.left}, ${drift}px apart, which is two left edges on one sheet below the line where they were supposed to agree`);
    }
  }
  const denominator = `examined ${scopeOf(readings)}: the multi heading limb concluded on ${spineJudged} of them over ${spineHeadings} heading(s) outside a band, exempting ${banded} heading(s) that sit inside a block painting its own background colour, and the heading and plate limb concluded on ${pairJudged} of them`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: BELOW ITS OVERTURE every sheet holds ONE left edge: the section headings outside a band stand on one spine, and the first plate below the opening stands on that spine within ${tolerance}px. The top of a sheet is free to sing, and this rung requires that it does; the body of it may not wander. This REPLACES an earlier contract that pinned the h1 and the primary plate across the WHOLE page, which the new opening breaks on purpose. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (pairJudged !== readings.length) {
    return { ok: false, message: `CONTRACT: the heading and plate limb concludes on every reading of the set. WORLD: ${denominator}. FAILURE: it concluded on ${pairJudged} of ${readings.length} reading(s), and a sheet it could not conclude on is a sheet this contract did not cover.` };
  }
  return { ok: true, message: `${denominator}: every sheet holds one spine below its opening and every first section heading agrees with its plate within ${tolerance}px` };
}
const judgeSectionSpine = sealed('judgeSectionSpine', judgeSectionSpineRaw);

// --- L2, second limb, RE-CUT: the six sheets agree WITH EACH OTHER ----------
//
// THE CONTRACT THIS REPLACES, QUOTED SO THE EXCHANGE IS VISIBLE:
//
//   "the six service pages agree WITH EACH OTHER on one left edge, per
//    viewport, for the primary heading and for the primary plate alike. This
//    is a different quantity from a page agreeing with itself, and the set
//    fails it today: the plate stands at x=112 on four pages and x=416 on two
//    while the heading holds x=416 on all six."
//
// The quantity is unchanged and it is still the reason a reader paging between
// two trades must not watch the page jump. What moved is WHERE the agreement
// is owed: the primary heading now belongs to the opening, which this rung
// requires to differ from sheet to sheet, so the edges compared across the set
// are the SECTION heading and the first plate BELOW the opening.

function judgeSetSectionEdgesRaw(readings, clusterPx) {
  if (readings.length === 0) return { ok: false, message: 'a set section edge check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  const widths = [...new Set(readings.map((r) => viewportOf(r).innerWidth))].sort((a, b) => a - b);
  let contributed = 0;
  const perViewport = [];
  for (const width of widths) {
    const group = readings.filter((r) => viewportOf(r).innerWidth === width);
    const pages = new Set(group.map((r) => r.label));
    const headingEdges = [];
    const plateEdges = [];
    for (const reading of group) {
      const free = (Array.isArray(reading.sectionHeadings) ? reading.sectionHeadings : []).filter((h) => h.band === null);
      const heading = free.length > 0 ? free[0] : null;
      const plate = reading.belowPlate;
      if (heading === null) { failures.push(`${at(reading)} contributes no section heading edge to the comparison across the set`); continue; }
      if (plate === null || plate === undefined) { failures.push(`${at(reading)} contributes no below-the-opening plate edge to the comparison across the set`); continue; }
      contributed += 1;
      headingEdges.push({ label: reading.label, x: heading.boxLeft });
      plateEdges.push({ label: reading.label, x: plate.left });
    }
    perViewport.push(`${width}px wide: ${headingEdges.length} of ${pages.size} sheet(s) contributed both edges`);
    for (const limb of [{ name: 'section heading', list: headingEdges }, { name: 'first plate below the opening', list: plateEdges }]) {
      if (limb.list.length < 2) {
        failures.push(`at ${width}px only ${limb.list.length} sheet(s) offered a ${limb.name} edge, so the sheets were never compared against each other and an untaken comparison is not a passed one`);
        continue;
      }
      const edges = clusterEdges(limb.list.map((e) => e.x), clusterPx);
      if (edges.length > 1) {
        const home = edges[0];
        const strays = limb.list.filter((e) => Math.abs(e.x - home) > clusterPx).map((e) => `${e.label} at x=${e.x}`);
        failures.push(`at ${width}px the ${limb.name} stands on ${edges.length} distinct left edge(s) across the set (${edges.join('px, ')}px), with ${strays.join(', ')} away from the ${home}px edge the rest of the sheets hold`);
      }
    }
  }
  const denominator = `examined ${scopeOf(readings)} grouped into ${widths.length} viewport width(s) (${perViewport.join('; ')}), ${contributed} reading(s) contributing both a section heading edge and a below-the-opening plate edge`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: BELOW THEIR OPENINGS the six sheets agree WITH EACH OTHER on one left edge, per viewport, for the section heading and for the first plate alike. This is a different quantity from a sheet agreeing with itself. This REPLACES an earlier contract that compared the h1 across the set, which the new opening breaks on purpose. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (contributed !== readings.length || contributed === 0) {
    return { ok: false, message: `CONTRACT: every reading contributes both edges to the comparison across the set. WORLD: ${denominator}. FAILURE: ${contributed} of ${readings.length} did, and a sheet left out of the comparison is a sheet free to disagree.` };
  }
  return { ok: true, message: `${denominator}: at every viewport the whole set stands on one section heading edge and one plate edge below its openings` };
}
const judgeSetSectionEdges = sealed('judgeSetSectionEdges', judgeSetSectionEdgesRaw);

// --- the SECTION SKELETON: section N stands where section N stands ----------
//
// The third half of "the sheets agree below the overture", and the one neither
// old rod ever measured. Two sheets can hold one heading edge and one plate
// edge and STILL not be a set of drawings: one can carry three sections where
// the other carries four, or hold its third section in a column half as wide.
// A reader paging between two trades reads the sheets as the same document
// only if the same section stands in the same place carrying the same shape.
//
// THE COMPARISON IS ACROSS SHEETS AND NEVER AGAINST A NUMBER THIS ROD CHOSE.
// The skeleton is whatever the set holds; what is forbidden is DISAGREEING
// about it. So a rung that adds a seventh section to all six sheets passes,
// and a rung that adds it to five of them fails.
//
// VERTICAL POSITION IS DELIBERATELY NOT COMPARED. A trade with two jobs sets a
// taller grid than a trade with one, and demanding that section four begin at
// the same y on both would demand that every trade carry the same amount of
// work. What is compared is the left edge and the width, which is what a
// reader means by two pages being laid out the same way.

function judgeSectionSkeletonRaw(readings, clusterPx) {
  if (readings.length === 0) return { ok: false, message: 'a section skeleton check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  const widths = [...new Set(readings.map((r) => viewportOf(r).innerWidth))].sort((a, b) => a - b);
  const perViewport = [];
  let sectionsCompared = 0;
  for (const width of widths) {
    const group = readings.filter((r) => viewportOf(r).innerWidth === width);
    const shapes = group.map((reading) => ({
      label: reading.label,
      boundaryFound: reading.overture ? reading.overture.boundaryFound === true : false,
      sections: Array.isArray(reading.sectionsBelow) ? reading.sectionsBelow : [],
    }));
    perViewport.push(`${width}px wide: ${shapes.length} sheet(s), holding ${shapes.map((s) => s.sections.length).join('/')} section(s) below their openings`);
    const noBoundary = shapes.filter((s) => !s.boundaryFound).map((s) => s.label);
    if (noBoundary.length > 0) {
      failures.push(`at ${width}px, ${noBoundary.length} of ${shapes.length} sheet(s) render no section heading at all, so there is no line between the opening and the body of them and the skeleton could not be located: ${noBoundary.join('; ')}`);
    }
    if (shapes.length < 2) {
      failures.push(`at ${width}px only ${shapes.length} sheet(s) were read, so no skeleton was compared against another and an untaken comparison is not a passed one`);
      continue;
    }
    const counts = [...new Set(shapes.map((s) => s.sections.length))];
    if (counts.length > 1) {
      failures.push(`at ${width}px the sheets hold ${counts.sort((a, b) => a - b).join(' and ')} section(s) below their openings, so they are not the same document: ${shapes.map((s) => `${s.label} holds ${s.sections.length}`).join('; ')}`);
      continue;
    }
    const depth = counts[0];
    if (depth === 0) {
      failures.push(`at ${width}px every sheet renders 0 section(s) below its opening, so the skeleton comparison had nothing to compare and a comparison over nothing is vacuously true`);
      continue;
    }
    const home = shapes[0];
    for (let k = 0; k < depth; k += 1) {
      sectionsCompared += 1;
      const ref = home.sections[k];
      const shape = `<${ref.tag} class="${ref.classes}">`;
      for (const other of shapes.slice(1)) {
        const got = other.sections[k];
        const gotShape = `<${got.tag} class="${got.classes}">`;
        if (gotShape !== shape) {
          failures.push(`at ${width}px section ${k + 1} of ${other.label} renders ${gotShape} where section ${k + 1} of ${home.label} renders ${shape}, so the same position in the two sheets is a different thing`);
          continue;
        }
        if (Math.abs(got.left - ref.left) > clusterPx) {
          failures.push(`at ${width}px section ${k + 1} of ${other.label} stands at x=${got.left} where section ${k + 1} of ${home.label} stands at x=${ref.left}, ${Math.round(Math.abs(got.left - ref.left) * 10) / 10}px apart`);
        }
        if (Math.abs(got.width - ref.width) > clusterPx) {
          failures.push(`at ${width}px section ${k + 1} of ${other.label} is ${got.width}px wide where section ${k + 1} of ${home.label} is ${ref.width}px wide, ${Math.round(Math.abs(got.width - ref.width) * 10) / 10}px apart`);
        }
      }
    }
  }
  const denominator = `examined ${scopeOf(readings)} grouped into ${widths.length} viewport width(s) (${perViewport.join('; ')}), comparing ${sectionsCompared} section position(s) against the first sheet of each group`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: below their openings the six sheets carry the SAME SECTION SKELETON: the same number of sections, section N of one sheet being the same kind of block as section N of every other, standing on the same left edge and set to the same width within ${clusterPx}px. Vertical position is deliberately not compared, because a trade carrying two jobs sets a taller grid than one carrying a single job and that is the record speaking rather than the layout drifting. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (sectionsCompared === 0) {
    return { ok: false, message: `CONTRACT: a skeleton comparison compares real rendered sections. WORLD: ${denominator}. FAILURE: it compared none, and a comparison over nothing is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every sheet holds the same sections below its opening, each in the same place and at the same width` };
}
const judgeSectionSkeleton = sealed('judgeSectionSkeleton', judgeSectionSkeletonRaw);

// --- L5: the measure, in characters per line --------------------------------

function judgeMeasureRaw(readings, minCpl, maxCpl, minChars, maxPx) {
  if (readings.length === 0) return { ok: false, message: 'a measure check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  const graded = [];
  let pagesWithNoCopy = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const measures = Array.isArray(reading.measures) ? reading.measures : [];
    if (measures.length === 0) {
      pagesWithNoCopy += 1;
      failures.push(`${at(reading)} renders 0 paragraph(s) of at least ${minChars} character(s) at ${maxPx}px or under, out of ${reading.paragraphTotal} paragraph(s) under <main>, so this page sets no reading copy at all and its measure could not be taken`);
      continue;
    }
    for (const m of measures) {
      graded.push(m);
      if (m.charsPerLine < minCpl || m.charsPerLine > maxCpl) {
        failures.push(`${at(reading)}: the paragraph ${JSON.stringify(m.sample)} sets ${m.charsPerLine} characters per line (${m.chars} character(s) over ${m.lines} line(s), widest line ${m.maxLineWidth}px at ${m.avgCharWidth}px a character, ${m.px}px type), outside the ${minCpl} to ${maxCpl} a reader can hold`);
      }
    }
  }
  const denominator = `graded ${graded.length} paragraph(s) of reading copy across ${scopeOf(readings)}, finding ${pagesWithNoCopy} reading(s) that set no reading copy at all`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: body copy sets between ${minCpl} and ${maxCpl} characters per line on every page in the service set. A page of full bleed prose is unreadable and no structural rod can see it. The measure is the WIDEST line box over the mean character advance, not the character count over the line count, because the second prints a false red on every paragraph that ends in a widow. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (graded.length === 0) {
    return { ok: false, message: `CONTRACT: a measure is taken over real reading copy. WORLD: ${denominator}. FAILURE: nothing was graded, and a measure over no copy is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every one sets between ${minCpl} and ${maxCpl} characters a line` };
}
const judgeMeasure = sealed('judgeMeasure', judgeMeasureRaw);

// --- L6: contrast of what the pages actually PAINT --------------------------
//
// A WCAG rod already existed on this project and missed a heading rendering
// cream on cream at 1:1, invisible on the page, because it graded the
// palette's DECLARED pairs. This one asks every rendered run of text what
// colour it is painted in and what colour it is painted ON, and grades that.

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
    return { ok: false, message: `CONTRACT: every run of text the six service pages actually paint meets WCAG AA against the colour it is actually painted on, ${AA_NORMAL}:1 for normal text and ${AA_LARGE}:1 for large. The pairs graded are the ones the page RENDERS and never the ones the palette declares. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (graded === 0) {
    return { ok: false, message: `CONTRACT: a contrast grade is taken over real rendered text. WORLD: ${denominator}. FAILURE: nothing was graded, and a contrast contract over no text is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every graded run meets its floor` };
}
const judgeContrast = sealed('judgeContrast', judgeContrastRaw);

// ===========================================================================
// THE OPENING SIGNATURE. Five components, each argued in the head of this file,
// each read off the RENDERED page, none of them a class name or a template
// path. A signature built out of whatever the implementation happens to vary
// can be satisfied by renaming a class, and this rung exists because a
// previous attempt at it was reverse engineered from an implementation instead
// of authored from what the sheets owe a reader.
//
// EVERY BUCKET IS A FRACTION OF THE VIEWPORT THE PAGE ITSELF REPORTS, so the
// same opening signs the same way at 1440 and at 1920 and a sheet cannot
// change its signature by being looked at on a wider monitor.
//
// THE QUANTISATION CUTS BOTH WAYS AND THAT IS THE POINT. Eighths of the window
// for the heading column and three named bands for the plate mean two openings
// a reader could not tell apart read as the SAME here. A rod that treated a
// three pixel difference as a difference would pass a set of six sheets that
// still all look identical, which is the exact failure this rung is closing.
// ===========================================================================

const OPENING_COMPONENTS = ['photograph', 'bleed', 'heading placement', 'own band', 'heading column'];

function openingSignatureOf(reading) {
  const vp = viewportOf(reading);
  const o = (reading && reading.overture) ? reading.overture : null;
  if (o === null || o.mainPresent !== true) {
    return { ok: false, why: 'renders no <main> region at all, so it has no opening to sign', signature: null, components: null };
  }
  if (o.boundaryFound !== true) {
    return { ok: false, why: `renders no section heading under <main>, so the line between its opening and its body cannot be located and the whole sheet reads as one undivided run of ${o.sectionsUnderMain} child element(s)`, signature: null, components: null };
  }
  const width = vp.innerWidth;
  const painted = (Array.isArray(o.images) ? o.images : []).filter((i) => i.naturalWidth > 0 && i.width > 0 && i.height > 0 && i.seen === true);
  // The plate that signs the opening is the WIDEST painted one, which is what
  // a reader means by the photograph at the top of a page. Selected by width,
  // and the bleed bucket is then read off that same width: that is a
  // measurement of one quantity, not a gate selecting by the value it guards,
  // because there is no threshold in the selection at all.
  const plate = painted.slice().sort((a, b) => b.width - a.width)[0] || null;
  const heading = (o.heading === null || o.heading === undefined) ? null : o.heading;

  const photograph = plate === null ? 'no-photograph' : 'photograph';
  let bleed = 'no-plate';
  if (plate !== null) {
    const ratio = plate.width / width;
    bleed = ratio >= BLEED_FULL ? 'full-bleed-plate' : (ratio >= BLEED_WIDE ? 'wide-plate' : 'column-plate');
  }
  let placement = 'no-heading-in-the-opening';
  if (heading !== null) {
    if (plate === null) {
      placement = 'heading-with-no-plate';
    } else {
      const vOverlap = Math.min(heading.bottom, plate.bottom) - Math.max(heading.top, plate.top);
      const hOverlap = Math.min(heading.right, plate.right) - Math.max(heading.left, plate.left);
      if (hOverlap <= 0) placement = 'heading-beside-the-plate';
      else if (vOverlap > 0) placement = 'heading-on-the-plate';
      else if (heading.bottom <= plate.top) placement = 'heading-above-the-plate';
      else placement = 'heading-below-the-plate';
    }
  }
  const band = (o.band === null || o.band === undefined) ? 'no-band' : 'own-band';
  const column = heading === null ? 'no-heading-column' : `${Math.round((heading.width / width) * COLUMN_BUCKETS)}-of-${COLUMN_BUCKETS}-column`;

  const components = { photograph, bleed, 'heading placement': placement, 'own band': band, 'heading column': column };
  return { ok: true, why: '', components, signature: OPENING_COMPONENTS.map((c) => components[c]).join(' | ') };
}

// --- DRIVING: no two ADJACENT sheets open the same way -----------------------
//
// Adjacency is the client's own order, handed in from the provisioner rather
// than chosen here, so reordering the trades to separate two identical
// openings is a deliberate edit to how a licensed contractor presents his own
// services and never a quiet way to close this red.

function judgeOpeningRotationRaw(readings, order) {
  if (readings.length === 0) return { ok: false, message: 'an opening rotation check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  if (!Array.isArray(order) || order.length < 2) {
    return { ok: false, message: `CONTRACT: adjacency is read from the client's own trade order. WORLD: this check was handed an order of ${Array.isArray(order) ? order.length : 0} trade(s). FAILURE: an order shorter than two forms no adjacent pair at all, and a rod that cannot form a pair cannot fail.` };
  }
  const failures = [];
  const widths = [...new Set(readings.map((r) => viewportOf(r).innerWidth))].sort((a, b) => a - b);
  const observedByViewport = [];
  let pairsCompared = 0;
  let signaturesRead = 0;
  const distinctPerViewport = [];
  for (const width of widths) {
    const group = readings.filter((r) => viewportOf(r).innerWidth === width);
    const row = [];
    for (const slug of order) {
      const found = group.filter((r) => r.service !== null && r.service !== undefined && r.service.slug === slug);
      if (found.length === 0) {
        failures.push(`at ${width}px no reading was taken of the ${slug} sheet, so it signed no opening and the sheets either side of it were never compared through it`);
        row.push(null);
        continue;
      }
      if (found.length > 1) {
        failures.push(`at ${width}px ${found.length} reading(s) claim the ${slug} sheet, so which opening belongs to it is not decided`);
      }
      const sig = openingSignatureOf(found[0]);
      if (sig.ok) signaturesRead += 1; else failures.push(`at ${width}px the ${slug} sheet ${sig.why}`);
      row.push({ slug, label: found[0].label, sig });
    }
    const shown = row.map((e, i) => (e === null || !e.sig.ok
      ? `${i + 1} ${order[i]}: NO SIGNATURE`
      : `${i + 1} ${e.slug}: ${e.sig.signature}`));
    observedByViewport.push(`at ${width}px, in the client's own order -- ${shown.join(' -- ')}`);
    const signed = row.filter((e) => e !== null && e.sig.ok);
    distinctPerViewport.push(`${new Set(signed.map((e) => e.sig.signature)).size} distinct opening(s) across ${signed.length} signed sheet(s) at ${width}px`);
    for (let i = 0; i + 1 < row.length; i += 1) {
      const a = row[i];
      const b = row[i + 1];
      if (a === null || b === null || !a.sig.ok || !b.sig.ok) continue;
      pairsCompared += 1;
      if (a.sig.signature === b.sig.signature) {
        failures.push(`at ${width}px the ${a.slug} sheet and the ${b.slug} sheet stand next to each other in the client's own order and open IDENTICALLY, signing "${a.sig.signature}", so a reader paging from one trade to the next cannot tell that the page changed`);
      }
    }
  }
  const denominator = `signed ${signaturesRead} of ${readings.length} reading(s) over ${order.length} trade(s) in the client's own order at ${widths.length} viewport width(s), compared ${pairsCompared} adjacent pair(s), and observed ${distinctPerViewport.join('; ')}. THE OPENINGS OBSERVED: ${observedByViewport.join(' || ')}`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: no two ADJACENT sheets open the same way. An opening is signed by five things a reader can tell apart: ${OPENING_COMPONENTS.join(', ')}. Every one is read off the rendered page at both viewports, and the signature is quantised so two openings a reader could not tell apart read as the same here. Six sheets that open identically are one sheet shown six times, and a client paging through his own trades learns nothing from the top of any of them. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (pairsCompared === 0) {
    return { ok: false, message: `CONTRACT: an adjacency check compares real adjacent pairs of rendered openings. WORLD: ${denominator}. FAILURE: it compared none, and a comparison over no pair is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: no adjacent pair opens the same way` };
}
const judgeOpeningRotation = sealed('judgeOpeningRotation', judgeOpeningRotationRaw);

// --- DRIVING: every sheet carries its own sheet mark, as real text ----------
//
// A set of drawings is numbered. The mark is what lets the client say "the
// fourth sheet" on the telephone and what lets a reader searching the page for
// S-04 find it, so it is owed as TEXT: selectable, copyable, findable. Marks
// living in an alt attribute, drawn by a ::before rule or set inside an inline
// <svg> are none of those things, and each is reported by name rather than
// simply counted absent, because "the mark is missing" and "the mark is there
// and unreachable" are two different repairs.

function judgeSheetMarksRaw(readings, marks) {
  if (readings.length === 0) return { ok: false, message: 'a sheet mark check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  let selectableSeen = 0;
  let elsewhereSeen = 0;
  const bySheet = new Map();
  for (const reading of readings) {
    const vp = viewportOf(reading);
    const service = reading.service;
    if (service === null || service === undefined) {
      failures.push(`${at(reading)} carries no declared trade, so no sheet mark on it can be attributed to a sheet`);
      continue;
    }
    examined += 1;
    const found = Array.isArray(reading.selectableMarks) ? reading.selectableMarks : [];
    const elsewhere = Array.isArray(reading.marksElsewhere) ? reading.marksElsewhere : [];
    selectableSeen += found.length;
    elsewhereSeen += elsewhere.length;
    const distinct = [...new Set(found.map((f) => String(f.mark).toUpperCase()))].sort();
    if (distinct.length === 0) {
      const hint = elsewhere.length === 0
        ? 'and no mark shaped string appears anywhere on it, in a text node, an attribute, an inline svg or a generated content rule'
        : `and the ${elsewhere.length} mark shaped string(s) that DO appear are not text a reader can select, copy or search for: ${cap(elsewhere.map((e) => `${String(e.mark).toUpperCase()} on <${e.tag}>, ${e.where}`), 4)}`;
      failures.push(`${at(reading)} renders no sheet mark as selectable text inside <main>, ${hint}`);
      continue;
    }
    if (distinct.length > 1) {
      failures.push(`${at(reading)} renders ${distinct.length} different sheet marks inside <main> (${distinct.join(', ')}), so which sheet a reader is on is not stated but guessed at`);
      continue;
    }
    const mark = distinct[0];
    if (!marks.includes(mark)) {
      failures.push(`${at(reading)} renders the mark ${mark}, which is not one of the ${marks.length} marks this set is drawn from (${marks.join(', ')})`);
    }
    if (!bySheet.has(service.slug)) bySheet.set(service.slug, []);
    bySheet.get(service.slug).push({ width: vp.innerWidth, mark, label: reading.label });
  }

  for (const [slug, seen] of bySheet) {
    const stable = [...new Set(seen.map((s) => s.mark))];
    if (stable.length > 1) {
      failures.push(`the ${slug} sheet renders ${seen.map((s) => `${s.mark} at ${s.width}px`).join(' and ')}, so its own mark changes with the width of the window and the sheet a reader is looking at depends on the monitor they read it on`);
    }
  }

  const claimed = [];
  for (const [slug, seen] of bySheet) {
    const mark = seen.length > 0 ? seen[0].mark : null;
    if (mark !== null) claimed.push({ slug, mark });
  }
  for (const mark of [...new Set(claimed.map((c) => c.mark))]) {
    const owners = claimed.filter((c) => c.mark === mark);
    if (owners.length > 1) {
      failures.push(`${owners.length} sheets render the same mark ${mark} (${owners.map((o) => o.slug).join(', ')}), so the marks number nothing`);
    }
  }
  if (claimed.length > 0 && claimed.length < marks.length) {
    failures.push(`${claimed.length} of the ${marks.length} sheet(s) claimed a mark, so ${marks.length - claimed.length} sheet(s) are missing from the numbered set entirely`);
  }

  const denominator = `examined ${examined} of ${readings.length} reading(s) across ${scopeOf(readings)}, reading ${selectableSeen} mark(s) out of real text nodes and ${elsewhereSeen} out of attributes, inline svg or generated content, and attributing ${claimed.length} mark(s) to ${bySheet.size} distinct sheet(s) against the ${marks.length} marks ${marks.join(', ')}`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every sheet renders exactly one sheet mark from ${marks.join(', ')} as REAL SELECTABLE TEXT inside <main>, the same mark at both viewports, and no two sheets share one. Marks are read case insensitively, because a renderer may upper case them and the number is still in plain sight; they are read from text nodes only, because a mark in an attribute, in an inline svg or painted by a generated content rule is a mark nobody can select, copy or search for. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0 || claimed.length === 0) {
    return { ok: false, message: `CONTRACT: a sheet mark check reads real rendered sheets. WORLD: ${denominator}. FAILURE: it attributed no mark to any sheet, and a check over nothing is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every sheet carries one mark, holds it at both viewports, and shares it with no other sheet` };
}
const judgeSheetMarks = sealed('judgeSheetMarks', judgeSheetMarksRaw);

// --- LAW 6: the withheld frames appear in no served byte --------------------
//
// Both frames are post_status=draft today, so a rod stated over the PUBLISHED
// record would pass without looking at anything: nothing queries a draft, so
// nothing can render one. That rod is vacuous and this one is not. This one
// reads the BYTES the server sends for each sheet and looks for the frames by
// every string a page could carry them by, which is what a template pasting a
// literal plate would carry whether the record publishes it or not.
//
// AND IT FAILS CLOSED. The forbidden names are derived from the provisioner's
// draft rows at run time, never typed here, and a derivation that refuses
// takes the whole contract red with it. An undrivable withheld list is an
// empty one, and a scan for zero forbidden names passes over every page on the
// internet.

function judgeWithheldBytesRaw(served, withheld) {
  if (withheld === null || typeof withheld !== 'object' || withheld.ok !== true) {
    const reason = (withheld !== null && typeof withheld === 'object' && typeof withheld.reason === 'string') ? withheld.reason : 'the derivation returned nothing this rod could read';
    return { ok: false, message: `CONTRACT: the withheld set is DERIVED from the provisioner's own draft rows at run time and never typed into this file, so law 6 is measured against what the stack really seeds. WORLD: ${reason}. FAILURE: this rod FAILS CLOSED rather than exempting nothing quietly. A withheld list that could not be derived is an empty list, and a scan for zero forbidden names is a scan that cannot fail.` };
  }
  if (!Array.isArray(served) || served.length === 0) {
    return { ok: false, message: `CONTRACT: law 6 is measured over the bytes the server really sends. WORLD: ${Array.isArray(served) ? served.length : 0} served page(s) were handed to this check against ${withheld.tokens.length} forbidden token(s). FAILURE: an unscanned page cannot carry a withheld frame and cannot fail, and an untaken measurement is not a passed one.` };
  }
  const failures = [];
  let bytesScanned = 0;
  let comparisons = 0;
  for (const page of served) {
    const body = String(page.body || '');
    bytesScanned += body.length;
    if (body.length === 0) {
      failures.push(`${page.path} answered ${page.bytes} byte(s) and this scan read 0 character(s) of it, so nothing on that sheet was looked at`);
      continue;
    }
    const hay = body.toLowerCase();
    for (const token of withheld.tokens) {
      comparisons += 1;
      const at0 = hay.indexOf(String(token).toLowerCase());
      if (at0 >= 0) {
        failures.push(`${page.path} serves ${body.length} character(s) and references the withheld frame ${JSON.stringify(token)} at offset ${at0}: ${JSON.stringify(body.slice(Math.max(0, at0 - 40), at0 + 60))}`);
      }
    }
  }
  const denominator = `scanned ${served.length} served sheet(s) totalling ${bytesScanned} character(s) against ${withheld.tokens.length} forbidden token(s) (${withheld.tokens.join(', ')}) derived at run time from ${withheld.drafts.length} draft row(s) of ${withheld.rows.length} project row(s), making ${comparisons} comparison(s)`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: LAW 6. Zero served bytes on any of the six sheets reference a withheld frame, by post slug, by seeded filename or by the stem WordPress serves its derivatives off. Both frames carry identifiable crew members and the client has not approved publishing them on a public record, so a frame withheld from the record while a page still names it is not withheld at all. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  return { ok: true, message: `${denominator}: not one sheet references a withheld frame` };
}
const judgeWithheldBytes = sealed('judgeWithheldBytes', judgeWithheldBytesRaw);

// --- LAW 7: grading and foundations keep the labelled empty frame -----------
//
// Grading holds no photograph on the record at all and foundations holds one
// that is withheld. Filling either hole with another trade's plate is the
// cheapest repair available and it is a false statement about a licensed
// contractor's own jobs. So the slot keeps the LABELLED empty frame, which
// claims nothing, and the label is checked as well as the file: an unlabelled
// grey rectangle reads to a client as a broken image rather than as an honest
// gap.

function judgeEmptyFrameRaw(readings, placeholderSource, owners) {
  if (readings.length === 0) return { ok: false, message: 'an empty frame check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  let imagesRead = 0;
  let framesFound = 0;
  let comparisons = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const service = reading.service;
    if (service === null || service === undefined) {
      failures.push(`${at(reading)} carries no declared trade, so there is nothing to state an empty frame contract about`);
      continue;
    }
    examined += 1;
    const images = Array.isArray(reading.images) ? reading.images : [];
    imagesRead += images.length;
    const frames = images.filter((i) => String(i.src).includes(placeholderSource));
    framesFound += frames.length;
    if (frames.length === 0) {
      failures.push(`${at(reading)} renders ${images.length} image(s) under <main> and not one of them is the labelled empty frame ${JSON.stringify(placeholderSource)}, so a trade holding no photograph shows a reader nothing at all where the work would stand: ${cap(images.map((i) => i.src), 4) || '(no image at all)'}`);
    }
    for (const frame of frames) {
      if (!(frame.naturalWidth > 0 && frame.width > 0 && frame.height > 0)) {
        failures.push(`${at(reading)} renders the empty frame ${frame.src} in a ${frame.width}x${frame.height} box that decoded ${frame.naturalWidth}x${frame.naturalHeight} pixel(s), so the honest gap is itself a hole`);
      }
      if (!/placeholder|photo needed|client photo/i.test(String(frame.alt))) {
        failures.push(`${at(reading)} renders the empty frame ${frame.src} with the description ${JSON.stringify(frame.alt)}, which does not say it is a placeholder, so a reader meets an unexplained grey rectangle rather than an honest gap`);
      }
    }
    for (const img of images) {
      for (const owner of owners) {
        comparisons += 1;
        if (!String(img.src).includes(owner.basename)) continue;
        failures.push(`${at(reading)} renders ${img.src}, a photograph recorded under the trade ${JSON.stringify(owner.trade)}, on a trade that carries no photograph of its own, so the hole is filled with somebody else's work`);
      }
    }
    const links = Array.isArray(reading.jobLinks) ? reading.jobLinks : [];
    if (links.length !== 0) {
      failures.push(`${at(reading)} links ${links.length} job(s) (${links.map((l) => l.slug).join(', ')}) on a trade that carries none`);
    }
  }
  const denominator = `examined ${examined} of ${readings.length} reading(s) across ${scopeOf(readings)}, over ${imagesRead} rendered image(s), finding ${framesFound} labelled empty frame(s), and making ${comparisons} comparison(s) against ${owners.length} photograph(s) recorded for a trade`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: LAW 7. The two trades that carry no photograph render the LABELLED empty frame ${JSON.stringify(placeholderSource)}, painted rather than merely laid out and described as a placeholder, and borrow no photograph filed under another trade and no job at all. Grading is never filled from another trade. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0 || framesFound === 0 || comparisons === 0) {
    return { ok: false, message: `CONTRACT: an empty frame check reads real rendered images against the real record. WORLD: ${denominator}. FAILURE: it concluded on nothing, and a check over nothing is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every one keeps its labelled empty frame and borrows nothing` };
}
const judgeEmptyFrame = sealed('judgeEmptyFrame', judgeEmptyFrameRaw);

const SEALED_JUDGEMENTS = [
  ['judgeNameAgreement', judgeNameAgreement],
  ['judgeJobSet', judgeJobSet],
  ['judgeEmptyState', judgeEmptyState],
  ['judgeBodyContent', judgeBodyContent],
  ['judgeSourcedFacts', judgeSourcedFacts],
  ['judgeMarkedLede', judgeMarkedLede],
  ['judgeClaims', judgeClaims],
  ['judgeTradeScope', judgeTradeScope],
  ['judgePaint', judgePaint],
  ['judgeGap', judgeGap],
  ['judgeSectionSpine', judgeSectionSpine],
  ['judgeSetSectionEdges', judgeSetSectionEdges],
  ['judgeSectionSkeleton', judgeSectionSkeleton],
  ['judgeMeasure', judgeMeasure],
  ['judgeContrast', judgeContrast],
  ['judgeOpeningRotation', judgeOpeningRotation],
  ['judgeSheetMarks', judgeSheetMarks],
  ['judgeWithheldBytes', judgeWithheldBytes],
  ['judgeEmptyFrame', judgeEmptyFrame],
];

const readingsFor = (readings, path) => readings.filter((r) => r.path === path);

// ===========================================================================
// The contracts. Structure first, over HTTP and over the rendered DOM; then
// look, browser measured, at both viewports, ACROSS ALL SIX PAGES.
// ===========================================================================

test("service pages: the front page and the six service pages name the same six trades in the client's own spelling, in both directions and with a denominator", async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const front = await readFront();
  const verdict = judgeNameAgreement(front, readings, SERVICES);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages: every trade on the front page is a link, each of the six answers 200 with no redirect and no Location header, and an impossible service url still 404s with a body that differs from a real one', async () => {
  const front = await readFront();
  const index = front.serviceIndex;
  assert.ok(index !== null, `CONTRACT: the front page renders a service index a reader can click. WORLD: no element under <main> links two or more of the six service paths, and the page carries ${String(front.mainText || '').length} character(s) of main text. FAILURE: six routed pages with nothing on the front page pointing at them are six pages nobody reaches.`);

  const failures = [];
  const linkedPaths = (Array.isArray(index.links) ? index.links : []).map((l) => l.path);
  for (const service of SERVICES) {
    if (!linkedPaths.includes(service.path)) failures.push(`the front page service index carries no link to ${service.path}, so ${service.name} is named nowhere a reader can click`);
    const res = await fetchOrFail(service.path);
    if (res.status !== 200) failures.push(`${service.path} answered ${describeResponse(res)} rather than 200 directly`);
    if (res.location !== null) failures.push(`${service.path} answered ${describeResponse(res)}: a redirect here reads to a human exactly like a working link, and a missing rewrite rule on this site 301s to a page of the same name rather than refusing`);
  }

  // The must-not-exist control. Without it, "all six answer 200" is satisfied
  // by a server that answers 200 to everything, which proves nothing at all
  // about routing.
  const impossible = await fetchOrFail(MUST_NOT_EXIST_SERVICE);
  const real = await fetchOrFail(SERVICES[0].path);
  if (impossible.status !== 404) failures.push(`the must-not-exist control ${MUST_NOT_EXIST_SERVICE} answered ${describeResponse(impossible)} rather than 404, so every "this service page resolves" measurement here is satisfied by a server that answers anything`);
  if (impossible.body === real.body) failures.push(`${MUST_NOT_EXIST_SERVICE} answered ${describeResponse(impossible)} and ${SERVICES[0].path} answered ${describeResponse(real)} with byte identical bodies, so the routing distinction this control proves does not exist`);

  assert.equal(failures.length, 0, `CONTRACT: every one of the ${SERVICES.length} trades named on the front page is a link, each of the six service urls answers 200 over one hop with no Location header, and a service url no record can carry is still refused with a body that differs from a real one. WORLD: checked ${SERVICES.length} service url(s) over raw single hop HTTP against a front page index carrying ${linkedPaths.length} link(s), plus 1 must-not-exist control, ${failures.length} problem(s) found. FAILURE: ${failures.join('; ')}`);
});

test('service pages: each of the four trades that carry work renders exactly its own jobs by slug and no others, and an impossible job slug still 404s', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdicts = [];
  for (const service of POPULATED_SERVICES) {
    const pageReadings = readingsFor(readings, service.path);
    assert.equal(pageReadings.length, VIEWPORTS.length, `CONTRACT: ${service.path} is read at both viewports. WORLD: ${pageReadings.length} reading(s) of it were taken across ${readings.length}. FAILURE: the page this contract is about was never measured.`);
    for (const reading of pageReadings) {
      verdicts.push({ service, verdict: judgeJobSet(reading, service.jobs, at(reading)) });
    }
  }
  const bad = verdicts.filter((v) => !v.verdict.ok);
  assert.equal(bad.length, 0, `CONTRACT: each of the ${POPULATED_SERVICES.length} trades that carry work shows the jobs really filed under it, named by slug and not merely counted, because two wrong jobs also make a count of two: ${POPULATED_SERVICES.map((s) => `${s.slug} (${s.jobs.length})`).join(', ')}. WORLD: ${verdicts.length - bad.length} of ${verdicts.length} reading(s) hold. FAILURE: ${bad.map((b) => `[${b.service.slug}] ${b.verdict.message}`).join(' || ')}`);

  const impossible = await fetchOrFail(jobPath(MUST_NOT_EXIST_JOB));
  const realJob = await fetchOrFail(jobPath(PUBLISHED_SLUGS[0]));
  assert.equal(impossible.status, 404, `CONTRACT: a job slug that cannot exist is refused. WORLD: ${jobPath(MUST_NOT_EXIST_JOB)} answered ${describeResponse(impossible)}. FAILURE: if the site answers a slug no record carries, then every job link measured above is satisfied by a server that answers anything.`);
  assert.notEqual(impossible.body, realJob.body, `CONTRACT: the refusal of an impossible job differs from a real job page. WORLD: ${jobPath(MUST_NOT_EXIST_JOB)} answered ${describeResponse(impossible)} and ${jobPath(PUBLISHED_SLUGS[0])} answered ${describeResponse(realJob)} with byte identical bodies. FAILURE: two identical bodies mean the routing distinction this control proves does not exist.`);
});

test('service pages: foundations and grading render the designed empty state naming the trade, with no job, no borrowed photograph and none of the generic index copy', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const subjects = EMPTY_SERVICES.flatMap((s) => readingsFor(readings, s.path));
  assert.equal(subjects.length, EMPTY_SERVICES.length * VIEWPORTS.length, `CONTRACT: both trades that carry no work are read at both viewports. WORLD: ${subjects.length} reading(s) were taken of ${EMPTY_SERVICES.map((s) => s.path).join(' and ')}. FAILURE: a page that was never read cannot fail.`);
  const verdict = judgeEmptyState(subjects, EMPTY_STATE_MARK, INDEX_FALLBACK_MARK);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages: every one of the six renders real body copy, at least three non empty paragraphs and forty words inside main, at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeBodyContent(readings, MIN_BODY_PARAGRAPHS, MIN_BODY_WORDS);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages: every one of the six states the licence number, all three counties and both telephone numbers inside main', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeSourcedFacts(readings, LICENCE_NUMBER, COUNTIES, PHONES);
  assert.ok(verdict.ok, verdict.message);
});

// RE-CUT against the operator's ruling of 2026-08-06. The title it replaces,
// verbatim: "service pages: every one of the six carries the client draft copy
// marker as visible text on the lede nobody sourced, which is a deliberate
// honest gap and not a defect".
test('service pages: the pattern that draws all six ledes marks the lede nobody sourced with the POC source comment, and every one of the six serves that same sentence as prose with neither the retired label nor the marker visible on it', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);

  // The pairing is declared and the FILE is read here, at measurement time, so
  // a pattern deleted or renamed out from under this contract is a loud
  // failure rather than a set that quietly shrank to nothing. The paths are
  // ALL SIX: this stays a contract about the set, and a sheet that stopped
  // drawing the pattern fails here rather than vanishing from the denominator.
  const sources = [{ ...readTemplateSource(LEDE_SOURCE_REL), paths: SERVICES.map((s) => s.path) }];
  assert.equal(sources[0].paths.length, SERVICE_SET_SIZE, `CONTRACT: the marked lede is required on all ${SERVICE_SET_SIZE} sheets, not on whichever ones happen to carry it. WORLD: ${sources[0].paths.length} path(s) were paired to ${LEDE_SOURCE_REL}. FAILURE: a set that shrank prints the same green as the whole six.`);

  const verdict = judgeMarkedLede(readings, sources, POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages: no run of text the six pages render invents a price, a year, a dimension, an address for electronic mail, a named crew member or a testimonial, and none fuses the thirty years claim with the licence in either word order', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeClaims(readings, INVENTIONS);
  assert.ok(verdict.ok, verdict.message);
});

test("service pages: no page names, shows or lists another trade's work, except as the text of a link to that trade's own page", async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeTradeScope(readings, SERVICES);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages look: every image across the six page set is painted and not merely laid out, at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgePaint(readings);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages look: every heading across the six page set stands clear of the plate beneath it by more than 0px, at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeGap(readings, MIN_GAP_PX);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages look: on each of the six sheets the section heading and the first plate below the opening stand on one left edge within 4px, at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeSectionSpine(readings, EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages look: below their openings the six sheets agree with each other on one section heading edge and one plate edge, at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeSetSectionEdges(readings, EDGE_CLUSTER_PX);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages look: below their openings the six sheets carry the same section skeleton, section N of one standing where section N of every other stands, at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeSectionSkeleton(readings, EDGE_CLUSTER_PX);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages look: body copy sets between 45 and 90 characters per line on every one of the six pages, at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeMeasure(readings, MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages look: every run of text the six page set actually paints meets WCAG AA against the colour it is actually painted on, at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeContrast(readings);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// THE SIX SHEETS. The two contracts this rung exists for, and the two laws it
// is not allowed to soften on the way.
// ===========================================================================

// The client's own trade order, derived from the provisioner rather than
// chosen here, and refused loudly if it cannot be derived or does not describe
// the same six trades every other contract in this file is stated over.
function clientOrderOrFail() {
  const compose = readComposeText();
  const derived = clientOrderFrom(compose.text, compose.label);
  assert.ok(derived.ok, `CONTRACT: the order the six sheets are ADJACENT in is the order the client's own navigation presents them, read out of the provisioner at run time. WORLD: ${derived.reason}. FAILURE: a rod that falls back to the order it happens to have been written with is choosing the adjacency it is about to judge, and the cheapest repair for two identical openings is to reorder the trades, which is a decision about how a licensed contractor presents his own services and never a way to close a red.`);
  const declared = SERVICES.map((s) => s.slug);
  assert.deepEqual(derived.order, declared, `CONTRACT: the order derived from the provisioner names the same six trades, in an order, that every other contract in this file is stated over. WORLD: ${compose.label} declares ${derived.order.length} trade(s) (${derived.order.join(', ')}) against the ${declared.length} this file iterates (${declared.join(', ')}). FAILURE: an order naming a trade this rod never reads leaves that sheet's opening compared against nothing, and an order missing one makes two sheets adjacent that the client does not present as adjacent.`);
  return derived.order;
}

test('service pages look: no two ADJACENT sheets open the same way, measured on the rendered pages in the client\'s own trade order at 1440x900 and at 1920x1080', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const order = clientOrderOrFail();
  const verdict = judgeOpeningRotation(readings, order);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages: every one of the six renders a distinct sheet mark from S-01 to S-06 as real selectable text inside main, the same mark at both viewports, no two sheets sharing one', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const verdict = judgeSheetMarks(readings, SHEET_MARKS);
  assert.ok(verdict.ok, verdict.message);
});

test('service pages: LAW 6, not one served byte of any of the six sheets references a frame the provisioner holds as a draft, with the withheld set derived at run time and the check failing closed if it cannot be', async () => {
  const compose = readComposeText();
  const withheld = withheldFrom(compose.text, compose.label);
  const served = [];
  for (const service of SERVICES) {
    const res = await fetchOrFail(service.path);
    served.push({ path: service.path, body: res.body, bytes: res.bytes, status: res.status });
  }
  assert.equal(served.length, SERVICE_SET_SIZE, `CONTRACT: all ${SERVICE_SET_SIZE} sheets are fetched and scanned. WORLD: ${served.length} were. FAILURE: a sheet nobody fetched cannot carry a withheld frame and cannot fail.`);
  const verdict = judgeWithheldBytes(served, withheld);
  assert.ok(verdict.ok, verdict.message);

  // The two names this file already carries as constants, for the inherited
  // job set contract, are PINNED AGAINST THE DERIVATION rather than trusted.
  // If the provisioner withholds a different frame tomorrow, the constant that
  // did not move is caught here instead of quietly exempting the wrong one.
  assert.ok(withheld.ok, `CONTRACT: the derivation this contract runs on succeeded. WORLD: ${withheld.reason}. FAILURE: without it there is nothing to pin the typed constants against.`);
  const derivedSlugs = withheld.drafts.map((d) => d.slug).sort();
  assert.deepEqual(derivedSlugs, [...WITHHELD_SLUGS].sort(), `CONTRACT: the withheld slugs this file carries as constants for the inherited job set contract are the slugs the provisioner really holds as drafts. WORLD: ${compose.label} holds ${derivedSlugs.length} draft row(s) (${derivedSlugs.join(', ')}) against the ${WITHHELD_SLUGS.length} typed here (${[...WITHHELD_SLUGS].sort().join(', ')}). FAILURE: a typed list that drifted from the provisioner exempts the wrong frame and asserts the right one should be published.`);
});

test('service pages: LAW 7, grading and foundations render the labelled empty frame, painted and described as a placeholder, and borrow no photograph filed under another trade', async () => {
  const readings = await readServiceSet();
  assertSetShape(readings);
  const subjects = EMPTY_SERVICES.flatMap((s) => readingsFor(readings, s.path));
  assert.equal(subjects.length, EMPTY_SERVICES.length * VIEWPORTS.length, `CONTRACT: both trades that carry no photograph are read at both viewports. WORLD: ${subjects.length} reading(s) were taken of ${EMPTY_SERVICES.map((s) => s.path).join(' and ')}. FAILURE: a sheet that was never read cannot borrow anything and cannot fail.`);
  const verdict = judgeEmptyFrame(subjects, PLACEHOLDER_SOURCE, PHOTOGRAPH_OWNERS);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// Control rods. Every judgement above is driven over fixture pages in the SAME
// real browser, proving it catches the defect shape AND passes the fixed shape.
// A guard that has never been seen to fire is not a guard, and a guard that has
// never been seen to pass can only ever print red.
// ===========================================================================

// A one pixel gif that really decodes, and a source that cannot.
const GIF = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const BROKEN = 'data:image/gif;base64,bm90LWFuLWltYWdlLWF0LWFsbA==';

// The fixtures are painted on this site's own near black ground with its own
// ink, so a control rod that passes is passing on the page this rung ships and
// not on a white document nobody will ever see.
const GROUND = 'background:#131110;margin:0;color:#f4efe6;font-family:"Source Sans 3", sans-serif';
const page = (body, style = GROUND) => fixture(`<body style="${style}"><main>${body}</main>`);
const readFixture = (html, viewport, label, config = {}) => snapshotAt(html, viewport, label, config);

// EVERY LINK ON A FIXTURE IS ABSOLUTE, and that is not a style choice. A
// fixture is a data: url whose origin is not the site's, so a relative href
// resolves to nothing this rod recognises and every link based judgement would
// find an empty page and report a confident green over a control that proved
// nothing.
const FRAMING = SERVICES[0];
const ROUGH = SERVICES[1];
const REMODELLING = SERVICES[2];
const GRADING = SERVICES[4];
const SIDING = SERVICES[5];
const IMAGES_BASE = `${BASE_URL}/wp-content/themes/groves/assets/images`;
const FRAMING_PLATE = `${IMAGES_BASE}/frame-trusses-northwood-golf-course-720w.jpg`;
const SIDING_PLATE = `${IMAGES_BASE}/siding-t1-11-rincon-valley-720w.jpg`;
const LOREM = 'The crew works across three counties, and this sentence is long enough to wrap more than once in any column a reader would call a reading column at all.';

const indexFixture = (entries) => page(`<h1>Groves Residential Framing</h1><ul style="list-style:none;margin:0;padding:0">${entries.map((e) => `<li><a href="${BASE_URL}${e.path}">${e.text}</a></li>`).join('')}</ul>`);
const headingFixture = (text) => page(`<h1 style="margin:0">${text}</h1>`);

test('control rod: the name agreement check catches a seventh trade in the index, a missing one, a misspelling of Remodelling and a heading that does not match, and passes two surfaces that agree', async () => {
  const pair = [FRAMING, ROUGH];
  const paths = pair.map((s) => s.path);
  const front = await readFixture(indexFixture(pair.map((s) => ({ path: s.path, text: s.name }))), NARROW, 'agreeing-index fixture', { servicePaths: paths });
  const pages = [];
  for (const s of pair) pages.push(await readFixture(headingFixture(s.name), NARROW, `${s.slug} heading fixture`, { service: s, servicePaths: paths }));
  const rGood = judgeNameAgreement(front, pages, pair);
  assert.equal(rGood.ok, true, `two surfaces naming the same trades the same way must pass: ${rGood.message}`);
  assert.match(rGood.message, /carrying 2 same origin link\(s\) to 2 distinct destination\(s\) against 2 declared trade\(s\)/, 'the passing message must report its own denominator on both surfaces');

  const seventh = await readFixture(indexFixture([...pair.map((s) => ({ path: s.path, text: s.name })), { path: '/zzz-a-trade-nobody-sells/', text: 'Roofing' }]), NARROW, 'seventh-trade fixture', { servicePaths: paths });
  const rSeventh = judgeNameAgreement(seventh, pages, pair);
  assert.equal(rSeventh.ok, false, `an index carrying one more trade than the business sells must be caught, because a service advertised and never delivered is the worst sentence this site can carry: ${rSeventh.message}`);
  assert.match(rSeventh.message, /reads to a visitor as a service this business never said it sells/, 'the failure must say what the extra link claims');

  const missing = await readFixture(indexFixture([{ path: FRAMING.path, text: FRAMING.name }, { path: SIDING.path, text: SIDING.name }]), NARROW, 'missing-trade fixture', { servicePaths: [...paths, SIDING.path] });
  const rMissing = judgeNameAgreement(missing, pages, pair);
  assert.equal(rMissing.ok, false, `an index that drops a trade the client sells must be caught in the other direction: ${rMissing.message}`);
  assert.match(rMissing.message, /has a page and nothing on the front page reaches it/, 'the failure must say the page is unreachable rather than only that a link is absent');

  const misspelt = await readFixture(indexFixture([{ path: FRAMING.path, text: FRAMING.name }, { path: REMODELLING.path, text: 'Remodeling' }]), NARROW, 'misspelt-trade fixture', { servicePaths: [FRAMING.path, REMODELLING.path] });
  const remPages = [
    await readFixture(headingFixture(FRAMING.name), NARROW, 'framing heading fixture for the spelling control', { service: FRAMING }),
    await readFixture(headingFixture(REMODELLING.name), NARROW, 'remodelling heading fixture', { service: REMODELLING }),
  ];
  const rSpelling = judgeNameAgreement(misspelt, remPages, [FRAMING, REMODELLING]);
  assert.equal(rSpelling.ok, false, `the client spells it with two Ls and a site that spells it two ways is a site nobody proofread: ${rSpelling.message}`);
  assert.match(rSpelling.message, /where the client spells that trade "Remodelling"/, 'the failure must print the client spelling so it can be settled without asking anybody');

  const wrongHeading = await readFixture(headingFixture('Framing Services'), NARROW, 'drifted-heading fixture', { service: FRAMING });
  const rHeading = judgeNameAgreement(front, [wrongHeading, pages[1]], pair);
  assert.equal(rHeading.ok, false, `a service page whose own heading drifts from the name the front page uses must be caught: ${rHeading.message}`);

  const noIndex = await readFixture(page('<h1>Groves Residential Framing</h1><p>no trade is linked anywhere on this page</p>'), NARROW, 'no-index fixture', { servicePaths: paths });
  const rNoIndex = judgeNameAgreement(noIndex, pages, pair);
  assert.equal(rNoIndex.ok, false, `a front page linking none of the trades leaves every routed service page unreachable from the one page a visitor lands on, and that must fail rather than pass on a comparison against nothing: ${rNoIndex.message}`);
  assert.match(rNoIndex.message, /carries no service index at all/, 'the empty failure must say the index was absent rather than reporting the surfaces as agreeing');

  const rEmpty = judgeNameAgreement(front, [], pair);
  assert.equal(rEmpty.ok, false, 'a name agreement check handed no service page reading at all must fail rather than pass on a comparison it never made');
});

const jobCardFixture = (heading, slugs, src = GIF) => page(`<h1 style="margin:0 0 24px 0">${heading}</h1><ul style="list-style:none;margin:0;padding:0">${slugs.map((slug) => `<li><a href="${BASE_URL}${jobPath(slug)}"><img src="${src}" style="display:block;width:200px;height:150px"></a><h3 style="margin:8px 0 0 0"><a href="${BASE_URL}${jobPath(slug)}">A job on the record</a></h3></li>`).join('')}</ul>`);

test('control rod: the job set check catches a trade showing another trade job, a trade showing none of its own, a withheld job, a bare link with no card and a card whose plate decoded nothing, and passes a page showing exactly its own', async () => {
  const good = await readFixture(jobCardFixture(FRAMING.name, FRAMING.jobs), NARROW, 'own-jobs fixture', { service: FRAMING });
  const rGood = judgeJobSet(good, FRAMING.jobs, 'the own-jobs fixture');
  assert.equal(rGood.ok, true, `a page showing exactly the jobs filed under its trade must pass: ${rGood.message}`);
  assert.match(rGood.message, /4 link\(s\) to a job url, 2 card container\(s\) resolved from them/, 'the passing message must report its own denominator, counting the anchors it followed and the cards it resolved them to as two different quantities');

  const borrowed = await readFixture(jobCardFixture(FRAMING.name, [...FRAMING.jobs, SIDING.jobs[0]]), NARROW, 'borrowed-job fixture', { service: FRAMING });
  const rBorrowed = judgeJobSet(borrowed, FRAMING.jobs, 'the borrowed-job fixture');
  assert.equal(rBorrowed.ok, false, `a service page listing a job filed under another trade states something false about a licensed contractor own jobs: ${rBorrowed.message}`);
  assert.match(rBorrowed.message, /render on a trade they are not filed under/, 'the failure must name the borrowed job');

  const barren = await readFixture(page(`<h1>${FRAMING.name}</h1><p>no job renders here at all</p>`), NARROW, 'no-jobs fixture', { service: FRAMING });
  const rBarren = judgeJobSet(barren, FRAMING.jobs, 'the no-jobs fixture');
  assert.equal(rBarren.ok, false, `THIS IS TODAY: a trade page rendering none of the work filed under it: ${rBarren.message}`);
  assert.match(rBarren.message, /render nowhere on its own page/, 'the failure must name the jobs the page failed to show');

  const withheld = await readFixture(jobCardFixture(FRAMING.name, [WITHHELD_SLUGS[0]]), NARROW, 'withheld-job fixture', { service: FRAMING });
  const rWithheld = judgeJobSet(withheld, FRAMING.jobs, 'the withheld-job fixture');
  assert.equal(rWithheld.ok, false, `a withheld job must never be linked from a public surface: ${rWithheld.message}`);
  assert.match(rWithheld.message, /withheld pending the client's approval of a crew member's likeness/, 'the failure must say why the job is withheld, or somebody will publish it to close the red');

  const bare = await readFixture(page(`<h1>${FRAMING.name}</h1><p><a href="${BASE_URL}${jobPath(FRAMING.jobs[0])}">A job on the record</a></p>`), NARROW, 'bare-link fixture', { service: FRAMING });
  const rBare = judgeJobSet(bare, [FRAMING.jobs[0]], 'the bare-link fixture');
  assert.equal(rBare.ok, false, `a bare list of titles is not a page showing work: ${rBare.message}`);
  assert.match(rBare.message, /render as a bare list rather than as work/, 'the failure must say what the reader gets instead of a card');

  const hollow = await readFixture(jobCardFixture(FRAMING.name, [FRAMING.jobs[0]], BROKEN), NARROW, 'hollow-plate fixture', { service: FRAMING });
  const rHollow = judgeJobSet(hollow, [FRAMING.jobs[0]], 'the hollow-plate fixture');
  assert.equal(rHollow.ok, false, `a card whose plate holds a box and decodes nothing is a hole in the grid: ${rHollow.message}`);
  assert.match(rHollow.message, /render a photograph box that decoded nothing/, 'the failure must say the plate painted nothing rather than reporting a layout problem');
});

test('control rod: the empty state check catches a missing designed empty state, the generic index copy, a job linked on a trade that carries none and a borrowed photograph, and passes an honest empty page', async () => {
  const designed = `<h1 style="margin:0 0 24px 0">${GRADING.name}</h1><p style="margin:0">${EMPTY_STATE_MARK}</p><p style="margin:8px 0 0 0">Photographs are added as the client supplies them.</p>`;
  const good = await readFixture(page(designed), NARROW, 'designed-empty fixture', { service: GRADING });
  const rGood = judgeEmptyState([good], EMPTY_STATE_MARK, INDEX_FALLBACK_MARK);
  assert.equal(rGood.ok, true, `a trade that carries no work and says so in the site own designed words must pass: ${rGood.message}`);
  assert.match(rGood.message, /examined 1 of 1 reading\(s\)/, 'the passing message must report its own denominator');

  const silent = await readFixture(page(`<h1>${GRADING.name}</h1><p>a heading over nothing</p>`), NARROW, 'silent-empty fixture', { service: GRADING });
  const rSilent = judgeEmptyState([silent], EMPTY_STATE_MARK, INDEX_FALLBACK_MARK);
  assert.equal(rSilent.ok, false, `a trade with no work and no explanation reads as a broken page, which is what one of the six looks like today: ${rSilent.message}`);
  assert.match(rSilent.message, /reads as a broken region rather than an honest one/, 'the failure must say what a reader takes away');

  const fellThrough = await readFixture(page(`<h1>${GRADING.name}</h1><p>${INDEX_FALLBACK_MARK} search.</p>`), NARROW, 'index-fallback fixture', { service: GRADING });
  assert.equal(judgeEmptyState([fellThrough], EMPTY_STATE_MARK, INDEX_FALLBACK_MARK).ok, false, 'a page carrying the generic index sentence fell through to a template nobody designed for this trade and must be caught');

  const withJob = await readFixture(page(`${designed}<p><a href="${BASE_URL}${jobPath(SIDING.jobs[0])}">A job on the record</a></p>`), NARROW, 'job-on-empty-trade fixture', { service: GRADING });
  const rWithJob = judgeEmptyState([withJob], EMPTY_STATE_MARK, INDEX_FALLBACK_MARK);
  assert.equal(rWithJob.ok, false, `a trade that carries no work must link no job at all: ${rWithJob.message}`);
  assert.match(rWithJob.message, /on a trade that carries no work at all/, 'the failure must name the job it found');

  const borrowedPlate = await readFixture(page(`${designed}<img src="${SIDING_PLATE}" style="display:block;width:400px;height:200px">`), NARROW, 'borrowed-plate fixture', { service: GRADING });
  const rBorrowed = judgeEmptyState([borrowedPlate], EMPTY_STATE_MARK, INDEX_FALLBACK_MARK);
  assert.equal(rBorrowed.ok, false, `filling an empty trade with another trade photograph is the most tempting fix available and it is a false statement about the work: ${rBorrowed.message}`);
  assert.match(rBorrowed.message, /fills its empty slot with another trade's work/, 'the failure must say what the borrowed plate claims');

  assert.equal(judgeEmptyState([], EMPTY_STATE_MARK, INDEX_FALLBACK_MARK).ok, false, 'an empty state check handed zero readings must fail rather than pass quietly');
});

const COPY_BODY = `<h1 style="margin:0 0 24px 0">${FRAMING.name}</h1><div style="width:460px"><p style="font-size:17px;margin:0">${LOREM}</p><p style="margin:8px 0 0 0">Sonoma, Marin and Napa counties.</p><p style="margin:8px 0 0 0">Call (707) 295-0069 or (707) 696-5582.</p><p style="margin:8px 0 0 0">Licence #1052930 (CSLB).</p></div>`;

test('control rod: the body content check catches a page rendering a heading over a plate, catches three fragments that never reach the word floor, catches a whitespace only paragraph, and passes a page carrying real copy', async () => {
  const good = await readFixture(page(COPY_BODY), NARROW, 'real-copy fixture', { service: FRAMING });
  const rGood = judgeBodyContent([good], MIN_BODY_PARAGRAPHS, MIN_BODY_WORDS);
  assert.equal(rGood.ok, true, `a page carrying four real paragraphs must pass: ${rGood.message}`);
  assert.match(rGood.message, /examined 1 reading\(s\)/, 'the passing message must report its own denominator');

  const bare = await readFixture(page(`<h1 style="margin:0 0 24px 0">${FRAMING.name}</h1><img src="${GIF}" style="display:block;width:600px;height:300px">`), NARROW, 'heading-over-plate fixture', { service: FRAMING });
  const rBare = judgeBodyContent([bare], MIN_BODY_PARAGRAPHS, MIN_BODY_WORDS);
  assert.equal(rBare.ok, false, `THIS IS TODAY ON ALL SIX PAGES: a heading, a photograph and not one word: ${rBare.message}`);
  assert.match(rBare.message, /not one line of body copy/, 'the failure must say the page carries no copy at all');
  assert.match(rBare.message, /learns nothing about the trade/, 'the failure must say what the reader is left with');

  const fragments = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Framing.</p><p>Sonoma.</p><p>Call.</p>`), NARROW, 'three-fragments fixture', { service: FRAMING });
  const rFragments = judgeBodyContent([fragments], MIN_BODY_PARAGRAPHS, MIN_BODY_WORDS);
  assert.equal(rFragments.ok, false, `three one word paragraphs satisfy a paragraph count and say nothing, which is why this contract counts words as well: ${rFragments.message}`);
  assert.match(rFragments.message, /word\(s\) under <main>, where 40 are the floor/, 'the failure must report the word count it measured against the floor');

  const blank = await readFixture(page(`${COPY_BODY}<p>   </p>`), NARROW, 'whitespace-paragraph fixture', { service: FRAMING });
  const rBlank = judgeBodyContent([blank], MIN_BODY_PARAGRAPHS, MIN_BODY_WORDS);
  assert.equal(rBlank.ok, false, `a paragraph carrying only whitespace is what a binding over a key this project holds no value for renders as, and it must be caught even on a page that is otherwise full: ${rBlank.message}`);
  assert.match(rBlank.message, /as whitespace only/, 'the failure must name the empty paragraph rather than reporting the page as sound');

  assert.equal(judgeBodyContent([], MIN_BODY_PARAGRAPHS, MIN_BODY_WORDS).ok, false, 'a body content check handed zero readings must fail rather than pass quietly');
});

test('control rod: the sourced facts check catches a page missing a county, catches one missing a telephone number, and passes a page carrying the licence, all three counties and both numbers', async () => {
  const good = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Licence #${LICENCE_NUMBER}</p><p>${COUNTIES.join(', ')}</p><p>${PHONES[0]}</p><p>${PHONES[1]}</p>`), NARROW, 'sourced-facts fixture', { service: FRAMING });
  const rGood = judgeSourcedFacts([good], LICENCE_NUMBER, COUNTIES, PHONES);
  assert.equal(rGood.ok, true, `a page carrying every fact this project really holds must pass: ${rGood.message}`);
  assert.match(rGood.message, /against 6 sourced fact\(s\) each, 6 of 6 present/, 'the passing message must report its own denominator');

  const shortCounty = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Licence #${LICENCE_NUMBER}</p><p>${COUNTIES.slice(0, 2).join(', ')}</p><p>${PHONES[0]}</p><p>${PHONES[1]}</p>`), NARROW, 'missing-county fixture', { service: FRAMING });
  const rCounty = judgeSourcedFacts([shortCounty], LICENCE_NUMBER, COUNTIES, PHONES);
  assert.equal(rCounty.ok, false, `a page naming two of the three counties tells a reader in the third that this crew does not work there: ${rCounty.message}`);
  assert.match(rCounty.message, /missing "Napa"/, 'the failure must name the fact that is absent');

  const onePhone = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Licence #${LICENCE_NUMBER}</p><p>${COUNTIES.join(', ')}</p><p>${PHONES[0]}</p>`), NARROW, 'one-telephone fixture', { service: FRAMING });
  assert.equal(judgeSourcedFacts([onePhone], LICENCE_NUMBER, COUNTIES, PHONES).ok, false, 'both numbers are on the record and neither is marked primary, so a page carrying one of them drops a way to reach the crew');

  assert.equal(judgeSourcedFacts([], LICENCE_NUMBER, COUNTIES, PHONES).ok, false, 'a sourced facts check handed zero readings must fail rather than pass quietly');
});

// RE-CUT alongside the contract it drives. The title it replaces, verbatim:
// "control rod: the draft copy marker check catches a page that dropped the
// label, catches a label with nothing labelled, and passes the marker as
// WordPress really renders it after texturising the apostrophe". Its three
// defect shapes survive the move of medium and are all here: a lede with no
// mark at all, a mark with nothing under it, and a mark over an empty line.
test('control rod: the marked lede check passes a source comment standing over a real sentence the sheets serve, and catches a lede with no marker at all, a marker with nothing under it, a marker over a stub, the retired label left in the source, the retired label still visible on a sheet, the marker itself visible on a sheet, and a marked sentence no sheet serves', async () => {
  // WordPress runs template markup through wptexturize, so the straight
  // apostrophe an author TYPES renders as a curly one on the page. These two
  // constants are the same sentence in the two spellings on purpose, and the
  // fixture is served the curly one: a rod comparing the served sheet against
  // the pattern's own bytes must compare sentences and not typography, or it
  // prints a confident red over six pages that are perfectly correct. This
  // suite has already paid for that instrument failure once.
  const LEDE = "Residential work across the client's three counties, settled on the telephone before any bid.";
  const RENDERED_LEDE = 'Residential work across the client’s three counties, settled on the telephone before any bid.';

  const src = (body) => ({ rel: LEDE_SOURCE_REL, abs: 'fixture', text: body, read: true, why: '', paths: [FRAMING.path] });
  const good = `<!-- wp:post-title {"level":1} /-->\n\n${POC_MARKER}\n<!-- wp:paragraph {"fontSize":"large","textColor":"ink-soft"} -->\n<p class="has-ink-soft-color has-text-color has-large-font-size">${LEDE}</p>\n<!-- /wp:paragraph -->\n`;

  const served = await readFixture(page(`<h1>${FRAMING.name}</h1><p>${RENDERED_LEDE}</p><p>${LOREM}</p>`), NARROW, 'marked-lede fixture', { service: FRAMING, path: FRAMING.path });

  // --- the shape this rung ships must PASS -------------------------------
  const rGood = judgeMarkedLede([served], [src(good)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rGood.ok, true, `a source comment standing over the sentence the sheet really serves is the whole shape of the ruling and must pass: ${rGood.message}`);
  assert.match(rGood.message, /examined 1 reading\(s\)/, 'the passing message must report its own denominator');
  assert.match(rGood.message, /1 marker\(s\), 1 of which label a readable sentence/, 'the passing message must say how many markers it read and how many labelled a sentence, because a pass over zero of either is the vacuous shape this rod refuses');

  // --- THE POINT OF THE CONTRACT: no mark of any kind --------------------
  const unmarked = `<!-- wp:post-title {"level":1} /-->\n\n<!-- wp:paragraph -->\n<p>${LEDE}</p>\n<!-- /wp:paragraph -->\n`;
  const rUnmarked = judgeMarkedLede([served], [src(unmarked)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rUnmarked.ok, false, `THIS IS THE POINT OF THE CONTRACT AND IT SURVIVED THE MOVE OF MEDIUM: a sentence this factory wrote about a regulated trade, carrying no mark of any kind, reads as the client's own words and nobody would ever think to question it: ${rUnmarked.message}`);
  assert.match(rUnmarked.message, /carries NO marker of any kind/, 'the failure must say the mark is missing entirely rather than merely that something was wrong');

  // --- a marker that labels nothing labels nothing ------------------------
  const stranded = `${POC_MARKER}\n\n<!-- wp:group -->\n<div class="wp-block-group">\n<!-- wp:heading -->\n<h2>What this trade covers</h2>\n<!-- /wp:heading -->\n<!-- wp:paragraph -->\n<p>${LEDE}</p>\n<!-- /wp:paragraph -->\n</div>\n`;
  const rStranded = judgeMarkedLede([served], [src(stranded)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rStranded.ok, false, `a marker at the top of a five hundred line pattern labels the pattern rather than a sentence, and a marker that labels nothing labels nothing: ${rStranded.message}`);
  assert.match(rStranded.message, /opens no paragraph block/, 'the failure must say what stood under the marker instead of a sentence');

  const stub = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p>Framing.</p>\n<!-- /wp:paragraph -->\n`;
  const rStub = judgeMarkedLede([served], [src(stub)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rStub.ok, false, `a marker over a one word line is the old bare label in a new medium: the reader learns only that something is missing: ${rStub.message}`);
  assert.match(rStub.message, /which is a stub rather than a sentence/, 'the failure must say the labelled paragraph carried no sentence');

  // --- the retired label, on both sides ----------------------------------
  const kept = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p>${DRAFT_MARKER} one sentence naming what this trade covers is still owed by the client.</p>\n<!-- /wp:paragraph -->\n`;
  const rKept = judgeMarkedLede([served], [src(kept)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rKept.ok, false, `adding the comment while leaving the visible label typed in the pattern is not the exchange the operator ruled for: ${rKept.message}`);
  assert.match(rKept.message, /still types the retired visible label/, 'the failure must name the retired label it found in the source');

  const stale = await readFixture(page(`<h1>${FRAMING.name}</h1><p>DRAFT COPY, needs the client’s sign off: one sentence naming what this trade covers is still owed.</p><p>${RENDERED_LEDE}</p>`), NARROW, 'stale-label fixture', { service: FRAMING, path: FRAMING.path });
  const rStale = judgeMarkedLede([stale], [src(good)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rStale.ok, false, `the label as WordPress really renders it, with a curly apostrophe, must be caught on the served sheet even when the pattern is correct: ${rStale.message}`);
  assert.match(rStale.message, /still renders the RETIRED label as visible text/, 'the failure must say the retired label reached the screen');

  // --- and the marker must never reach the screen ------------------------
  const leaked = await readFixture(page(`<h1>${FRAMING.name}</h1><p>POC PLACEHOLDER: client copy owed</p><p>${RENDERED_LEDE}</p>`), NARROW, 'leaked-marker fixture', { service: FRAMING, path: FRAMING.path });
  const rLeaked = judgeMarkedLede([leaked], [src(good)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rLeaked.ok, false, `a marker a reader can see is the retired label wearing new words, and the whole exchange was that the demo READS finished: ${rLeaked.message}`);
  assert.match(rLeaked.message, /renders the MARKER itself as visible text/, 'the failure must say the comment escaped onto the page');

  // --- a mark beside a sentence no sheet serves --------------------------
  const drifted = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p>A sentence that stands in this pattern and on no sheet any reader will ever open.</p>\n<!-- /wp:paragraph -->\n`;
  const rDrifted = judgeMarkedLede([served], [src(drifted)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rDrifted.ok, false, `THIS IS THE LIMB THE THEME-WIDE SCAN DOES NOT HAVE: a marker correctly placed beside a sentence no sheet serves marks nothing a reader ever reads: ${rDrifted.message}`);
  assert.match(rDrifted.message, /is not among them/, 'the failure must say the marked sentence never reached the page');

  // --- and one sheet of six dropping the sentence is still a failure -----
  const other = await readFixture(page(`<h1>${SIDING.name}</h1><p>${LOREM}</p>`), NARROW, 'sheet-without-the-lede fixture', { service: SIDING, path: SIDING.path });
  const bothPaths = { ...src(good), paths: [FRAMING.path, SIDING.path] };
  const rOneShort = judgeMarkedLede([served, other], [bothPaths], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rOneShort.ok, false, `THIS IS WHY THE CONTRACT IS STATED OVER THE SET: one sheet that stopped drawing the pattern must fail here rather than quietly leave the denominator: ${rOneShort.message}`);
  assert.match(rOneShort.message, /examined 2 reading\(s\)/, 'the failure must report the set it really examined');

  // --- and it must refuse rather than pass on nothing ---------------------
  assert.equal(judgeMarkedLede([], [src(good)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS).ok, false, 'a marked lede check handed zero readings must fail rather than pass quietly');
  assert.equal(judgeMarkedLede([served], [], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS).ok, false, 'a marked lede check handed zero source files must FAIL CLOSED: an empty set of files finds no unmarked lede and is indistinguishable from a tree where every marker was deleted');
  const unreadable = judgeMarkedLede([served], [{ rel: LEDE_SOURCE_REL, abs: 'fixture', text: '', read: false, why: 'no such file or directory', paths: [FRAMING.path] }], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(unreadable.ok, false, 'a pattern this rod cannot open must fail the contract loudly rather than be skipped past');
  assert.match(unreadable.message, /could not be read/, 'the failure must say the file could not be opened');
  const unread = judgeMarkedLede([served], [{ ...src(good), paths: ['/zzz-a-sheet-nobody-read/'] }], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(unread.ok, false, 'a source paired with a page nobody read must fail: an untaken measurement is not a passed one');
  assert.match(unread.message, /never looked at on a page/, 'the failure must say the pairing was never measured');
});

test('control rod: the lede extractor reads the sentence a marker labels out of real block markup, and says why it read none rather than reporting an empty one', () => {
  const marked = `${POC_MARKER}\n<!-- wp:paragraph {"fontSize":"large","textColor":"ink-soft"} -->\n<p class="has-ink-soft-color has-text-color has-large-font-size">Wall and roof framing across Sonoma, Marin and Napa.</p>\n<!-- /wp:paragraph -->\n`;
  const one = ledesUnderMarker(marked, POC_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES);
  assert.equal(one.length, 1, `one marker in the file is one entry out of the extractor, got ${one.length}`);
  assert.equal(one[0].ok, true, `the sentence under a marker in real block markup must be readable: ${one[0].why}`);
  assert.equal(one[0].text, 'Wall and roof framing across Sonoma, Marin and Napa.', 'the extractor must return the sentence a reader sees and none of the markup around it');
  assert.equal(one[0].line, 1, 'the extractor must report the line the marker stands on, because a diagnostic nobody can go and look at is not actionable');

  const two = ledesUnderMarker(`${marked}\n${marked}`, POC_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES);
  assert.equal(two.length, 2, `two markers in one file are two entries, got ${two.length} - a marker this extractor never saw can never fail`);

  const none = ledesUnderMarker('<!-- wp:paragraph -->\n<p>A sentence nobody marked.</p>\n<!-- /wp:paragraph -->\n', POC_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES);
  assert.deepEqual(none, [], 'a file with no marker yields no entry, and the judgement above is what turns that into a failure rather than the extractor');

  // THE PATTERN THIS ROD READS IS PHP, so this refusal is not hypothetical: a
  // lede assembled out of a variable cannot be compared against a served page
  // at all, and reporting a comparison it never made would be worse than a red.
  const php = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p><?php echo esc_html( $groves_lede ); ?></p>\n<!-- /wp:paragraph -->\n`;
  const rPhp = ledesUnderMarker(php, POC_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES);
  assert.equal(rPhp.length, 1, 'a PHP built lede is still one marker and must be reported, not dropped');
  assert.equal(rPhp[0].ok, false, 'a sentence assembled by PHP cannot be read statically, and this rod refuses it rather than comparing the served sheet against a template fragment');
  assert.match(rPhp[0].why, /assembled by PHP/, 'the refusal must say why the sentence could not be read');

  const unclosed = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p>A sentence whose closing tag is far below\n\n\n\n\n\n\n\n\n\n</p>\n`;
  const rUnclosed = ledesUnderMarker(unclosed, POC_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES);
  assert.equal(rUnclosed[0].ok, false, `a paragraph this rod cannot see the end of must be refused rather than guessed at: ${rUnclosed[0].why}`);
  assert.match(rUnclosed[0].why, /no closing paragraph tag/, 'the refusal must say the paragraph never closed within reach');
});

test('control rod: the claims check catches the fused years and licence claim in both word orders, a price, a year, a dimension, an address for electronic mail, a named crew member and a quoted testimonial, and passes the facts stated as separate lines', async () => {
  const separate = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Thirty years in the trade.</p><p>California licence #${LICENCE_NUMBER} (CSLB).</p><p>${COUNTIES.join(', ')} counties.</p>`), NARROW, 'separate-facts fixture', { service: FRAMING });
  const rSeparate = judgeClaims([separate], INVENTIONS);
  assert.equal(rSeparate.ok, true, `THE DISCRIMINATION THAT MATTERS: both facts are true and both may be stated plainly, as two lines. The scan is stated per run of text precisely so it does not condemn them: ${rSeparate.message}`);
  assert.match(rSeparate.message, /read 4 rendered run\(s\) of text/, 'the passing message must report its own denominator');

  const fused = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Thirty years licensed in California.</p>`), NARROW, 'fused-claim fixture', { service: FRAMING });
  const rFused = judgeClaims([fused], INVENTIONS);
  assert.equal(rFused.ok, false, `the licence is recent and the trade experience is thirty years: fusing them is a false claim about a regulated credential: ${rFused.message}`);
  assert.match(rFused.message, /which fuses the years in the trade with the licence into one claim/, 'the failure must say what the fused sentence claims');

  const reversed = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Fully licensed, with 30 years of experience.</p>`), NARROW, 'reversed-claim fixture', { service: FRAMING });
  assert.equal(judgeClaims([reversed], INVENTIONS).ok, false, 'the reversed word order is the same false claim and must be caught the same way');

  const priced = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Framing from $12 a square foot.</p>`), NARROW, 'price fixture', { service: FRAMING });
  const rPriced = judgeClaims([priced], INVENTIONS);
  assert.equal(rPriced.ok, false, `no price for any trade was ever supplied: ${rPriced.message}`);
  assert.match(rPriced.message, /which states a price/, 'the failure must name the kind of invented fact it found');

  const dated = await readFixture(page(`<h1>${FRAMING.name}</h1><p>This job was finished in 2019.</p>`), NARROW, 'year fixture', { service: FRAMING });
  assert.equal(judgeClaims([dated], INVENTIONS).ok, false, 'a post date on this record states when the photograph was uploaded and not when the job was done, so a year on a page is a fact nobody holds');

  const sized = await readFixture(page(`<h1>${FRAMING.name}</h1><p>A 2400 sq ft frame raised in nine days.</p>`), NARROW, 'dimension fixture', { service: FRAMING });
  assert.equal(judgeClaims([sized], INVENTIONS).ok, false, 'no caption on any shipped frame states a dimension, and a dimension guessed at is a false statement about a real customer home');

  const mailed = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Write to crew@example.com for a bid.</p>`), NARROW, 'electronic-mail fixture', { service: FRAMING });
  assert.equal(judgeClaims([mailed], INVENTIONS).ok, false, 'an address for electronic mail that nobody supplied takes an enquiry nowhere, which costs the client the job and never shows up as an error');

  const named = await readFixture(page(`<h1>${FRAMING.name}</h1><p>Ask the foreman, Bill Smith, about the schedule.</p>`), NARROW, 'crew-name fixture', { service: FRAMING });
  assert.equal(judgeClaims([named], INVENTIONS).ok, false, 'no crew member name is on this record, and two frames are withheld precisely because a likeness needs the client approval first');

  const quoted = await readFixture(page(`<h1>${FRAMING.name}</h1><blockquote><p>They framed our home in three weeks.</p></blockquote>`), NARROW, 'testimonial fixture', { service: FRAMING });
  const rQuoted = judgeClaims([quoted], INVENTIONS);
  assert.equal(rQuoted.ok, false, `no customer of this business ever supplied a statement for this site to quote: ${rQuoted.message}`);
  assert.match(rQuoted.message, /never supplied a statement for this site to quote/, 'the failure must say the quotation has no source rather than only that a blockquote rendered');

  const wordless = await readFixture(page(`<img src="${GIF}" style="display:block;width:200px;height:150px">`), NARROW, 'wordless-claims fixture', { service: FRAMING });
  assert.equal(judgeClaims([wordless], INVENTIONS).ok, false, 'a scan that read no text at all must fail rather than pass on an empty scan');

  assert.equal(judgeClaims([], INVENTIONS).ok, false, 'a claims check handed zero readings must fail rather than pass quietly');
});

test("control rod: the trade scope check catches another trade named outside a link, another trade photograph and another trade job, and passes a page that names a sibling trade as a link a reader can follow", async () => {
  const good = await readFixture(page(`<h1 style="margin:0">${FRAMING.name}</h1><img src="${FRAMING_PLATE}" style="display:block;width:400px;height:200px"><p style="margin:0">See <a href="${BASE_URL}${SIDING.path}">${SIDING.name}</a> for that work.</p>`), NARROW, 'own-trade fixture', { service: FRAMING });
  const rGood = judgeTradeScope([good], SERVICES);
  assert.equal(rGood.ok, true, `a page naming a sibling trade as a link to that trade own page claims nothing and must pass, or this contract forbids a site from having navigation: ${rGood.message}`);
  assert.match(rGood.message, /run\(s\) of text under <main>/, 'the passing message must report its own denominator');

  const claimed = await readFixture(page(`<h1 style="margin:0">${FRAMING.name}</h1><p style="margin:0">We also do ${SIDING.name} on the same job.</p>`), NARROW, 'claimed-trade fixture', { service: FRAMING });
  const rClaimed = judgeTradeScope([claimed], SERVICES);
  assert.equal(rClaimed.ok, false, `a sentence presenting another trade as work this page sells is a trade named where it does not belong: ${rClaimed.message}`);
  assert.match(rClaimed.message, /so this page presents work it is not the page for/, 'the failure must say what the sentence claims');

  const borrowedPlate = await readFixture(page(`<h1 style="margin:0">${FRAMING.name}</h1><img src="${SIDING_PLATE}" style="display:block;width:400px;height:200px">`), NARROW, 'borrowed-trade-plate fixture', { service: FRAMING });
  const rPlate = judgeTradeScope([borrowedPlate], SERVICES);
  assert.equal(rPlate.ok, false, `a photograph recorded under another trade shown as this trade work is a false statement about a licensed contractor own jobs: ${rPlate.message}`);
  assert.match(rPlate.message, /so this page shows another trade's job as its own/, 'the failure must name the trade the photograph belongs to');

  const borrowedJob = await readFixture(page(`<h1 style="margin:0">${FRAMING.name}</h1><p style="margin:0"><a href="${BASE_URL}${jobPath(SIDING.jobs[0])}">A job on the record</a></p>`), NARROW, 'borrowed-trade-job fixture', { service: FRAMING });
  const rJob = judgeTradeScope([borrowedJob], SERVICES);
  assert.equal(rJob.ok, false, `a job filed under another trade linked from this one is the same borrowing by a different route: ${rJob.message}`);
  assert.match(rJob.message, /which is not filed under "Framing" on the record/, 'the failure must name the trade the job is really filed under');

  assert.equal(judgeTradeScope([], SERVICES).ok, false, 'a trade scope check handed zero readings must fail rather than pass quietly');
});

test('control rod: the paint check catches an image holding a 200x150 box that decodes nothing, passes a real one pixel gif, and refuses a set in which nothing painted at all', async () => {
  const painted = await readFixture(page(`<h1>${FRAMING.name}</h1><figure style="margin:24px 0"><img src="${GIF}" style="width:200px;height:150px"></figure>`), NARROW, 'painted-image fixture');
  const rPainted = judgePaint([painted]);
  assert.equal(rPainted.ok, true, `an image that really decodes must pass: ${rPainted.message}`);
  assert.match(rPainted.message, /examined 1 image\(s\) under <main>/, 'the passing message must report its own denominator');

  const hollow = await readFixture(page(`<h1>${FRAMING.name}</h1><figure style="margin:24px 0"><img alt="A frame going up" src="${BROKEN}" style="width:200px;height:150px"></figure>`), NARROW, 'hollow-image fixture');
  const rHollow = judgePaint([hollow]);
  assert.equal(rHollow.ok, false, `THE TRAP THIS ROD EXISTS FOR: a 200x150 box that decodes nothing satisfies every geometric contract and is a hole in the page. The design bundle ships exactly this shape, an img with an alt and no resolvable source: ${rHollow.message}`);
  assert.match(rHollow.message, /decoded 0 pixel\(s\) of image data/, 'the failure must say the box painted nothing rather than reporting a layout problem');
  assert.match(rHollow.message, /alt "A frame going up"/, 'the failure must print the alt text, because that is the only thing an editor can use to find which slot was never filled');

  const wordless = await readFixture(page(`<h1>${FRAMING.name}</h1><p>no photograph at all</p>`), NARROW, 'no-image fixture');
  const rWordless = judgePaint([wordless]);
  assert.equal(rWordless.ok, false, 'a set in which not one image renders measured no paint and must fail rather than pass on an empty check');
  assert.match(rWordless.message, /six trades are being sold with no photograph at all/, 'the empty failure must say what the reader is being sold');

  assert.equal(judgePaint([]).ok, false, 'a paint check handed zero readings must fail rather than pass quietly');
});

test('control rod: the gap check catches a heading flush on a photograph at 0px, catches a heading painted on top of it, passes a 24px gap, and refuses a page it could pair nothing on', async () => {
  const flush = await readFixture(page(`<h1 style="margin:0;padding:0">${FRAMING.name}</h1><img src="${GIF}" style="display:block;width:600px;height:300px">`), NARROW, 'flush-heading fixture');
  const rFlush = judgeGap([flush], MIN_GAP_PX);
  assert.equal(rFlush.ok, false, `the exact shape that ships on five of the six pages today, a heading flush on a photograph at a measured gap of 0px, must be caught: ${rFlush.message}`);
  assert.match(rFlush.message, /separated by 0px/, 'the failure must name the measured gap');
  assert.match(rFlush.message, /so the heading sits flush on the plate/, 'the failure must say what the reader sees');

  const clear = await readFixture(page(`<h1 style="margin:0 0 24px 0;padding:0">${FRAMING.name}</h1><img src="${GIF}" style="display:block;width:600px;height:300px">`), NARROW, 'clear-heading fixture');
  const rClear = judgeGap([clear], MIN_GAP_PX);
  assert.equal(rClear.ok, true, `a 24px gap between the same heading and the same photograph must pass, so this contract is about the gap and not about the page: ${rClear.message}`);
  assert.match(rClear.message, /examined 1 heading and content pair\(s\)/, 'the passing message must report its own denominator');

  // The gap is MEASURED, not selected: a heading painted ON TOP of its plate
  // yields a NEGATIVE gap here, which is only possible because pairs are formed
  // by document order and horizontal overlap rather than by which element sits
  // below a heading.
  const overlaid = await readFixture(page(`<div style="position:relative"><h1 style="position:absolute;top:120px;left:0;margin:0">${FRAMING.name}</h1><img src="${GIF}" style="display:block;width:600px;height:300px"></div>`), NARROW, 'overlaid-heading fixture');
  const rOverlaid = judgeGap([overlaid], MIN_GAP_PX);
  assert.equal(rOverlaid.ok, false, `a heading painted on top of its photograph must measure a negative gap and be caught, which proves this judgement does not select its pairs by the value it guards: ${rOverlaid.message}`);
  assert.match(rOverlaid.message, /separated by -/, 'the overlaid failure must report a negative gap, or the pairing silently filtered out the very shape it exists to catch');

  const nothing = await readFixture(page('<p>a page with no heading at all</p>'), NARROW, 'no-pair fixture');
  const rNothing = judgeGap([nothing], MIN_GAP_PX);
  assert.equal(rNothing.ok, false, 'a page yielding no heading and content pair must fail rather than pass on an empty comparison');
  assert.match(rNothing.message, /yields 0 heading and content pair\(s\)/, 'the empty failure must report its own denominator');

  assert.equal(judgeGap([], MIN_GAP_PX).ok, false, 'a gap check handed zero readings must fail rather than pass quietly');
});

// A sheet fixture is an OPENING followed by a BODY, and the body is what makes
// the boundary real: the overture is everything above the first section
// heading, so the body block below carries the h2 and every "below the
// opening" limb is measured from there down.
const sheetBody = (inner) => `<div class="sheet-body" style="padding:0">${inner}</div>`;
const WORK_BODY = sheetBody(`<h2 style="margin:0 0 16px 0">Work on the record</h2><img src="${GIF}" style="display:block;width:600px;height:200px">`);
const bodyAt = (x) => sheetBody(`<h2 style="margin:0 0 16px ${x}px">Work on the record</h2><img src="${GIF}" style="display:block;margin-left:${x}px;width:600px;height:200px">`);
const plainOpening = (name) => `<div class="opening"><h1 style="margin:0 0 24px 0">${name}</h1></div>`;

test('control rod: the section spine check catches a section heading at 416px over a plate at 112px, passes a shared edge, exempts a heading inside a band, ignores a plate that sits in the opening, and refuses a sheet with no section heading', async () => {
  const drifted = await readFixture(page(`${plainOpening(FRAMING.name)}${sheetBody(`<h2 style="margin:0 0 16px 416px">Work on the record</h2><img src="${GIF}" style="display:block;margin-left:112px;width:1000px;height:300px">`)}`), NARROW, 'drifted-section-edge fixture');
  const rDrifted = judgeSectionSpine([drifted], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX);
  assert.equal(rDrifted.ok, false, `a section heading at x=416 over a plate at x=112 is two left edges below the line where the sheets were supposed to agree, and must be caught: ${rDrifted.message}`);
  assert.match(rDrifted.message, /which is two left edges on one sheet below the line where they were supposed to agree/, 'the failure must say what a reader sees rather than only printing coordinates');
  assert.match(rDrifted.message, /304px apart/, 'the failure must name the measured drift');

  const agreed = await readFixture(page(`${plainOpening(FRAMING.name)}${bodyAt(112)}`), NARROW, 'agreed-section-edge fixture');
  const rAgreed = judgeSectionSpine([agreed], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX);
  assert.equal(rAgreed.ok, true, `the same sheet with both edges at 112px must pass, so this contract is about the edge and not about the markup: ${rAgreed.message}`);
  assert.match(rAgreed.message, /the heading and plate limb concluded on 1 of them/, 'the passing message must report how many sheets it actually concluded the pair limb on');

  const banded = await readFixture(page(`${plainOpening(FRAMING.name)}${bodyAt(112)}<div style="background:#1b1817;padding:24px 0"><h2 style="margin-left:40px">Ready to frame the next job?</h2></div>`), NARROW, 'banded-section-edge fixture');
  const rBanded = judgeSectionSpine([banded], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX);
  assert.equal(rBanded.ok, true, `a heading on its own edge inside a block painting its own background colour is a deliberate band and must pass; this rod forbids the unexplained edge, never the designed one: ${rBanded.message}`);
  assert.match(rBanded.message, /exempting 1 heading\(s\) that sit inside a block painting its own background colour/, 'the exemption must be counted out loud, because a silent exemption is a hole');

  const twoSpines = await readFixture(page(`${plainOpening(FRAMING.name)}${bodyAt(112)}<div><h2 style="margin-left:416px">Ready to frame the next job?</h2></div>`), NARROW, 'two-spine fixture');
  const rTwoSpines = judgeSectionSpine([twoSpines], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX);
  assert.equal(rTwoSpines.ok, false, `two section headings on two different edges, neither of them inside a band, is a sheet with two spines and must be caught: ${rTwoSpines.message}`);
  assert.match(rTwoSpines.message, /distinct left edge\(s\)/, 'the multi heading failure must report how many edges it found');

  // THE BOUNDARY IS REAL AND THIS PROVES IT. The plate here sits in the
  // OPENING, above the first section heading, which is exactly where this rung
  // is about to start putting plates. It must not be offered to the spine
  // limb, or the new opening would be judged by the contract it replaced.
  const plateUpstairs = await readFixture(page(`<div class="opening"><h1 style="margin:0 0 24px 0">${FRAMING.name}</h1><img src="${GIF}" style="display:block;margin-left:112px;width:1000px;height:300px"></div>${sheetBody('<h2 style="margin:0">Work on the record</h2><p>no plate below the opening at all</p>')}`), NARROW, 'plate-in-the-opening fixture');
  const rUpstairs = judgeSectionSpine([plateUpstairs], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX);
  assert.equal(rUpstairs.ok, false, `a plate that lives in the opening is not the plate this contract is about, and a sheet with none below the opening must fail rather than borrow the one upstairs: ${rUpstairs.message}`);
  assert.match(rUpstairs.message, /renders no image with a box below its opening/, 'the failure must say the plate it wanted was the one below the opening');

  const headless = await readFixture(page(`${plainOpening(FRAMING.name)}<div><p>no section heading here</p><img src="${GIF}" style="display:block;width:600px;height:300px"></div>`), NARROW, 'no-section-heading fixture');
  const rHeadless = judgeSectionSpine([headless], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX);
  assert.equal(rHeadless.ok, false, 'a sheet with no section heading has no spine below its opening and must fail rather than pass on an empty comparison');
  assert.match(rHeadless.message, /renders no section heading outside a band under <main>/, 'the empty failure must say which half of the pair was missing');

  assert.equal(judgeSectionSpine([], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX).ok, false, 'a section spine check handed zero readings must fail rather than pass quietly');
});

test('control rod: the across the set section edge check catches two sheets that each agree with themselves and not with each other, passes a set standing on one edge, and refuses a set of one sheet it could compare against nothing', async () => {
  const atEdge = (x, label) => readFixture(page(`${plainOpening(FRAMING.name)}${bodyAt(x)}`), NARROW, label);

  const a = await atEdge(112, 'set-section-edge sheet one fixture');
  const b = await atEdge(112, 'set-section-edge sheet two fixture');
  const rTogether = judgeSetSectionEdges([a, b], EDGE_CLUSTER_PX);
  assert.equal(rTogether.ok, true, `two sheets standing on the same edge must pass: ${rTogether.message}`);
  assert.match(rTogether.message, /2 reading\(s\) contributing both a section heading edge and a below-the-opening plate edge/, 'the passing message must report its own denominator');

  const c = await atEdge(416, 'set-section-edge sheet three fixture');
  const rApart = judgeSetSectionEdges([a, c], EDGE_CLUSTER_PX);
  assert.equal(rApart.ok, false, `THE DEFECT THIS LIMB EXISTS FOR: two sheets that each agree with themselves and not with each other, so a reader moving between two trades watches the page jump: ${rApart.message}`);
  assert.match(rApart.message, /distinct left edge\(s\) across the set/, 'the failure must say the disagreement is between sheets rather than inside one');

  const rAlone = judgeSetSectionEdges([a], EDGE_CLUSTER_PX);
  assert.equal(rAlone.ok, false, 'a comparison across a set of one sheet compared nothing, and an untaken comparison is not a passed one');
  assert.match(rAlone.message, /so the sheets were never compared against each other/, 'the empty failure must say the comparison never happened');

  assert.equal(judgeSetSectionEdges([], EDGE_CLUSTER_PX).ok, false, 'a set section edge check handed zero readings must fail rather than pass quietly');
});

test('control rod: the section skeleton check catches a sheet holding one section more than another, a section of the same rank that is a different block, and a section set to a different width, passes two sheets built the same way, and refuses a set of one', async () => {
  const skeleton = (extra = '', width = '600px') => page(`${plainOpening(FRAMING.name)}${sheetBody(`<h2 style="margin:0 0 16px 0">Work on the record</h2><img src="${GIF}" style="display:block;width:${width};height:200px">`)}<div class="sheet-close" style="width:600px"><p style="margin:0">The crew works across three counties.</p></div>${extra}`);

  const a = await readFixture(skeleton(), NARROW, 'skeleton sheet one fixture');
  const b = await readFixture(skeleton(), NARROW, 'skeleton sheet two fixture');
  const rSame = judgeSectionSkeleton([a, b], EDGE_CLUSTER_PX);
  assert.equal(rSame.ok, true, `two sheets built the same way below their openings must pass: ${rSame.message}`);
  assert.match(rSame.message, /comparing \d+ section position\(s\) against the first sheet of each group/, 'the passing message must report how many section positions it actually compared');

  const deeper = await readFixture(skeleton('<div class="sheet-extra" style="width:600px"><p style="margin:0">A seventh section nobody else carries.</p></div>'), NARROW, 'skeleton deeper sheet fixture');
  const rDeeper = judgeSectionSkeleton([a, deeper], EDGE_CLUSTER_PX);
  assert.equal(rDeeper.ok, false, `a sheet carrying one section more than its neighbour is not the same document, and a client paging between the two reads two different drawings: ${rDeeper.message}`);
  assert.match(rDeeper.message, /so they are not the same document/, 'the failure must say the sheets disagree about how many sections they hold');

  const different = await readFixture(page(`${plainOpening(FRAMING.name)}${sheetBody(`<h2 style="margin:0 0 16px 0">Work on the record</h2><img src="${GIF}" style="display:block;width:600px;height:200px">`)}<section class="sheet-close" style="width:600px"><p style="margin:0">The crew works across three counties.</p></section>`), NARROW, 'skeleton different-block fixture');
  const rDifferent = judgeSectionSkeleton([a, different], EDGE_CLUSTER_PX);
  assert.equal(rDifferent.ok, false, `the same position in two sheets holding a different kind of block is a skeleton that disagrees with itself: ${rDifferent.message}`);
  assert.match(rDifferent.message, /is a different thing/, 'the failure must say the same position holds two different blocks');

  const narrower = await readFixture(page(`${plainOpening(FRAMING.name)}${sheetBody(`<h2 style="margin:0 0 16px 0">Work on the record</h2><img src="${GIF}" style="display:block;width:600px;height:200px">`)}<div class="sheet-close" style="width:300px"><p style="margin:0">The crew works across three counties.</p></div>`), NARROW, 'skeleton narrower-section fixture');
  const rNarrower = judgeSectionSkeleton([a, narrower], EDGE_CLUSTER_PX);
  assert.equal(rNarrower.ok, false, `a section set half as wide on one sheet as on the next is the page jumping, which is the whole quantity this limb exists to hold: ${rNarrower.message}`);
  assert.match(rNarrower.message, /px wide where section/, 'the failure must print both widths so it can be settled without opening a browser');

  const rAlone = judgeSectionSkeleton([a], EDGE_CLUSTER_PX);
  assert.equal(rAlone.ok, false, 'a skeleton compared against no other skeleton was never compared at all, and an untaken comparison is not a passed one');
  assert.match(rAlone.message, /so no skeleton was compared against another/, 'the empty failure must say the comparison never happened');

  const boundaryless = await readFixture(page(`${plainOpening(FRAMING.name)}<div><p>no section heading anywhere on this sheet</p></div>`), NARROW, 'skeleton no-boundary fixture');
  const rBoundaryless = judgeSectionSkeleton([a, boundaryless], EDGE_CLUSTER_PX);
  assert.equal(rBoundaryless.ok, false, `a sheet with no section heading has no line between its opening and its body, so where the skeleton starts is a guess and must be refused: ${rBoundaryless.message}`);
  assert.match(rBoundaryless.message, /render no section heading at all/, 'the failure must say the boundary was never found');

  assert.equal(judgeSectionSkeleton([], EDGE_CLUSTER_PX).ok, false, 'a section skeleton check handed zero readings must fail rather than pass quietly');
});

test('control rod: the measure check catches prose set full bleed and prose set in a gutter, passes a reading column and a paragraph ending in a widow, and refuses a page setting no copy', async () => {
  const sound = await readFixture(page(`<h1>${FRAMING.name}</h1><div style="width:460px"><p style="font-size:17px;margin:0">${LOREM}</p></div>`), NARROW, 'reading-column fixture');
  const rSound = judgeMeasure([sound], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rSound.ok, true, `prose set in a 460px column must pass, or this contract condemns every page: ${rSound.message}`);
  assert.match(rSound.message, /graded 1 paragraph\(s\) of reading copy/, 'the passing message must report its own denominator');

  const fullBleed = await readFixture(page(`<h1>${FRAMING.name}</h1><p style="font-size:17px;margin:0;width:1400px">${LOREM}</p>`), NARROW, 'full-bleed-prose fixture');
  const rWide = judgeMeasure([fullBleed], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rWide.ok, false, `a page of full bleed prose is unreadable and no structural rod can see it: ${rWide.message}`);
  assert.match(rWide.message, /characters per line/, 'the failure must report the measure it took');

  const gutter = await readFixture(page(`<h1>${FRAMING.name}</h1><div style="width:110px"><p style="font-size:17px;margin:0">${LOREM}</p></div>`), NARROW, 'gutter-prose fixture');
  assert.equal(judgeMeasure([gutter], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX).ok, false, 'prose set in a column too narrow to read is caught by the same rule from the other side, which is what makes this a band and not a ceiling');

  const widow = await readFixture(page(`<h1>${FRAMING.name}</h1><div style="width:460px"><p style="font-size:17px;margin:0">The crew works across three counties, and this paragraph ends on a very short last line.</p></div>`), NARROW, 'widow fixture');
  const rWidow = judgeMeasure([widow], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rWidow.ok, true, `a paragraph ending in a short last line must PASS: the measure is the widest line box over the mean character advance, and a rod dividing characters by lines would print a false red here: ${rWidow.message}`);

  const noCopy = await readFixture(page(`<h1>${FRAMING.name}</h1><p style="margin:0">Short.</p>`), NARROW, 'no-reading-copy fixture');
  const rNoCopy = judgeMeasure([noCopy], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rNoCopy.ok, false, 'a page setting no reading copy at all must fail rather than pass on a measure it never took, and that is every one of the six today');
  assert.match(rNoCopy.message, /so this page sets no reading copy at all/, 'the empty failure must say the measure was never taken');

  assert.equal(judgeMeasure([], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX).ok, false, 'a measure check handed zero readings must fail rather than pass quietly');
});

test('control rod: the contrast check catches text painted on its own colour at 1:1, catches 4.48:1 as a near miss, passes 4.54:1 and large text at 3:1, and refuses a page carrying no graded text', async () => {
  const WHITE = 'background:#ffffff;margin:0;color:#000000';
  const invisible = await readFixture(page('<p style="color:#cccccc;background:#cccccc;margin:0">A heading nobody can see</p>', WHITE), NARROW, 'same-colour fixture');
  const rInvisible = judgeContrast([invisible]);
  assert.equal(rInvisible.ok, false, `THE DEFECT THE PREVIOUS WCAG ROD MISSED: text rendering on its own colour, invisible on the page, while the palette declared pairs all pass: ${rInvisible.message}`);
  assert.match(rInvisible.message, /at 1:1/, 'the failure must report the measured ratio of the pair the page actually painted');

  const nearMiss = await readFixture(page('<p style="color:#777777;margin:0">Body copy that just misses</p>', WHITE), NARROW, 'near-miss fixture');
  const rNear = judgeContrast([nearMiss]);
  assert.equal(rNear.ok, false, `4.48:1 is below AA and must be caught, or the floor is decorative: ${rNear.message}`);
  assert.match(rNear.message, /at 4.48:1, below the 4.5:1/, 'the near miss failure must print both the measured ratio and the floor it missed');

  const justPasses = await readFixture(page('<p style="color:#767676;margin:0">Body copy that just holds</p>', WHITE), NARROW, 'just-passes fixture');
  const rPasses = judgeContrast([justPasses]);
  assert.equal(rPasses.ok, true, `4.54:1 is at or above AA and must pass, so this contract discriminates rather than condemning every grey: ${rPasses.message}`);
  assert.match(rPasses.message, /graded 1 rendered run\(s\) of text/, 'the passing message must report its own denominator');

  const large = await readFixture(page('<p style="color:#949494;font-size:32px;margin:0">A large heading at 3.1 to 1</p>', WHITE), NARROW, 'large-text fixture');
  assert.equal(judgeContrast([large]).ok, true, `large text is held to ${AA_LARGE}:1 rather than ${AA_NORMAL}:1, which is what WCAG AA says, and a rod that gets that wrong prints a false red`);

  const wordless = await readFixture(page(`<img src="${GIF}" style="display:block;width:200px;height:150px">`), NARROW, 'no-text fixture');
  const rWordless = judgeContrast([wordless]);
  assert.equal(rWordless.ok, false, 'a page rendering no text grades nothing and must fail rather than pass on an empty check');
  assert.match(rWordless.message, /yielded 0 run\(s\) of text/, 'the empty failure must report its own denominator');

  assert.equal(judgeContrast([]).ok, false, 'a contrast check handed zero readings must fail rather than pass quietly');
});

// ===========================================================================
// CONTROL RODS FOR THE TWO DRIVING CONTRACTS AND THE TWO LAWS.
// ===========================================================================

// A sheet fixture is an OPENING over a BODY. Every opening below differs from
// the plain one in exactly ONE component wherever a component can be varied
// alone, which is what proves the signature READS each component rather than
// carrying it as decoration.
const openingSheet = (opening) => page(`${opening}${WORK_BODY}`);
const OPENING_PLAIN = `<div class="opening"><h1 style="margin:0;width:420px">${FRAMING.name}</h1></div>`;
const OPENING_JITTER = `<div class="opening"><h1 style="margin:0;width:423px">${FRAMING.name}</h1></div>`;
const OPENING_BAND = `<div class="opening" style="background:#1b1817"><h1 style="margin:0;width:420px">${FRAMING.name}</h1></div>`;
const OPENING_WIDE_HEADING = `<div class="opening"><h1 style="margin:0;width:1400px">${FRAMING.name}</h1></div>`;
const OPENING_COLUMN_PLATE = `<div class="opening"><h1 style="margin:0;width:420px">${FRAMING.name}</h1><img src="${PLACEHOLDER_URL}" style="display:block;width:420px;height:200px" alt="Placeholder: a plate in the opening"></div>`;
const OPENING_FULL_BLEED = `<div class="opening"><h1 style="margin:0;width:420px">${FRAMING.name}</h1><img src="${PLACEHOLDER_URL}" style="display:block;width:100vw;height:200px" alt="Placeholder: a plate in the opening"></div>`;
const OPENING_HEADING_ON_PLATE = `<div class="opening" style="position:relative"><img src="${PLACEHOLDER_URL}" style="display:block;width:420px;height:200px" alt="Placeholder: a plate in the opening"><h1 style="position:absolute;top:60px;left:0;margin:0;width:420px">${FRAMING.name}</h1></div>`;

const differingComponents = (a, b) => OPENING_COMPONENTS.filter((c) => a.components[c] !== b.components[c]);

test('control rod: the inlined empty frame really paints in a fixture, which is what makes every fixture plate below a measurement rather than an instrument failure', async () => {
  assert.equal(PLACEHOLDER_ASSET.ok, true, `CONTRACT: the labelled empty frame's own bytes are read off disk and inlined into every fixture that needs a plate. WORLD: reading ${PLACEHOLDER_SOURCE} out of the theme's assets ${PLACEHOLDER_ASSET.ok ? 'succeeded' : `failed with ${PLACEHOLDER_ASSET.error}`}. FAILURE: a fixture pointing at a real asset over http from a data: url page is CROSS ORIGIN, and a cross origin svg reports a natural width of zero while decode() rejects. A control rod built that way fails on the instrument and reads exactly like the defect it was written to catch.`);
  const reading = await readFixture(openingSheet(OPENING_COLUMN_PLATE), NARROW, 'inlined-plate fixture');
  const painted = (reading.overture.images || []).filter((i) => i.naturalWidth > 0 && i.width > 0 && i.height > 0);
  assert.equal(painted.length, 1, `CONTRACT: the inlined frame decodes in the fixture. WORLD: the opening rendered ${reading.overture.images.length} image(s) of which ${painted.length} decoded a non zero natural size, and the browser refused to decode ${reading.settle.undecoded.length} source(s) on the page: ${reading.settle.undecoded.join('; ') || 'none'}. FAILURE: if the fixture plate never paints, every opening below signs "no-photograph" and four of the five components collapse, which would print as a healthy set of controls over a rod that measured nothing.`);
});

test('control rod: the opening signature reads each of its five components, tells two openings apart on any one of them alone, and refuses to invent a difference no reader could see', async () => {
  const sigOf = async (opening, label) => {
    const reading = await readFixture(openingSheet(opening), NARROW, label);
    const sig = openingSignatureOf(reading);
    assert.equal(sig.ok, true, `the ${label} must sign an opening at all, or nothing below it is a control: ${sig.ok ? '' : sig.why}`);
    return sig;
  };
  const plain = await sigOf(OPENING_PLAIN, 'plain opening fixture');
  const jitter = await sigOf(OPENING_JITTER, 'three-pixels-wider opening fixture');
  const banded = await sigOf(OPENING_BAND, 'banded opening fixture');
  const wide = await sigOf(OPENING_WIDE_HEADING, 'wide-heading opening fixture');
  const column = await sigOf(OPENING_COLUMN_PLATE, 'column-plate opening fixture');
  const bleed = await sigOf(OPENING_FULL_BLEED, 'full-bleed opening fixture');
  const onPlate = await sigOf(OPENING_HEADING_ON_PLATE, 'heading-on-the-plate opening fixture');

  assert.deepEqual(differingComponents(plain, banded), ['own band'], `CONTRACT: an opening painting a ground of its own signs differently from one that does not, ON THAT COMPONENT AND NO OTHER. WORLD: ${plain.signature} against ${banded.signature}. FAILURE: a component the signature does not read is a component the implementation may vary while every sheet still opens the same way to a reader.`);
  assert.deepEqual(differingComponents(plain, wide), ['heading column'], `CONTRACT: a heading set across the window signs differently from one set in a column. WORLD: ${plain.signature} against ${wide.signature}. FAILURE: as above.`);
  assert.deepEqual(differingComponents(column, bleed), ['bleed'], `CONTRACT: a plate running the full width of the window signs differently from the same plate set in a column, with nothing else changed. WORLD: ${column.signature} against ${bleed.signature}. FAILURE: as above.`);
  assert.deepEqual(differingComponents(column, onPlate), ['heading placement'], `CONTRACT: a heading painted ON the plate signs differently from the same heading standing above the same plate. WORLD: ${column.signature} against ${onPlate.signature}. FAILURE: as above.`);
  // The photograph component cannot be varied alone and that is honest rather
  // than a gap: an opening carrying no photograph has no bleed to bucket and
  // no plate for a heading to stand anywhere relative to, so three components
  // collapse together by construction. What is checked is that the presence of
  // a photograph is one of the things that moved.
  assert.ok(differingComponents(plain, column).includes('photograph'), `CONTRACT: an opening carrying a photograph signs differently from one that does not. WORLD: ${plain.signature} against ${column.signature}, differing on ${differingComponents(plain, column).join(', ') || 'nothing at all'}. FAILURE: the loudest difference between two openings is whether there is a picture at the top, and a signature that missed it would call a photographed opening and a bare one the same page.`);

  assert.deepEqual(differingComponents(plain, jitter), [], `CONTRACT: two openings a reader could not tell apart sign the SAME. WORLD: a heading three pixels wider signs ${jitter.signature} against ${plain.signature}. FAILURE: a rod treating three pixels as a difference would pass a set of six sheets that all still look identical, which is the exact failure this rung exists to close, and it would do it while printing green.`);
});

test('control rod: the opening rotation check catches two ADJACENT sheets opening identically, catches all six opening identically and reports all six openings in order, allows a repeat that is not adjacent, refuses a sheet whose opening cannot be located, and refuses an order with no pair in it', async () => {
  const readOpening = (opening, label) => readFixture(openingSheet(opening), NARROW, label);
  const a = await readOpening(OPENING_PLAIN, 'rotation sheet A fixture');
  const b = await readOpening(OPENING_BAND, 'rotation sheet B fixture');
  const c = await readOpening(OPENING_WIDE_HEADING, 'rotation sheet C fixture');
  // Readings are plain data and the judgement is pure, so a sheet is restaged
  // by relabelling a reading rather than by driving the browser six more
  // times. The signature is a function of what was rendered, and nothing here
  // touches it.
  const as = (reading, i) => ({ ...reading, service: SERVICES[i], label: `the ${SERVICES[i].slug} sheet fixture` });
  const orderOf = (n) => SERVICES.slice(0, n).map((s) => s.slug);

  const varied = judgeOpeningRotation([as(a, 0), as(b, 1), as(c, 2)], orderOf(3));
  assert.equal(varied.ok, true, `three sheets opening three different ways must pass, or this contract forbids a set of drawings from being a set: ${varied.message}`);
  assert.match(varied.message, /compared 2 adjacent pair\(s\)/, 'the passing message must report how many adjacent pairs it actually compared');
  assert.match(varied.message, /THE OPENINGS OBSERVED/, 'every verdict must carry the openings it read, in order, or a reader of the failure cannot see the rotation at all');

  const adjacent = judgeOpeningRotation([as(a, 0), as(b, 1), as(b, 2)], orderOf(3));
  assert.equal(adjacent.ok, false, `two sheets standing next to each other in the client's own order and opening identically must be caught: ${adjacent.message}`);
  assert.match(adjacent.message, /stand next to each other in the client's own order and open IDENTICALLY/, 'the failure must say the two sheets are adjacent and identical rather than only that a signature repeated');
  assert.match(adjacent.message, /cannot tell that the page changed/, 'the failure must say what the reader is left with');

  // NOT A DEFECT, AND THE ROD MUST SAY SO. Six sheets drawn from three
  // openings is a rotation; the contract is about ADJACENCY and never about
  // global distinctness, and a rod that condemned this would force six
  // separate designs on a six page set that has one voice.
  const spaced = judgeOpeningRotation([as(a, 0), as(b, 1), as(a, 2)], orderOf(3));
  assert.equal(spaced.ok, true, `a repeat that is not adjacent is a rotation and must pass: ${spaced.message}`);

  const allSix = judgeOpeningRotation([as(a, 0), as(a, 1), as(a, 2), as(a, 3), as(a, 4), as(a, 5)], orderOf(6));
  assert.equal(allSix.ok, false, `THIS IS TODAY: all six sheets opening with the identical block, which is one sheet shown six times: ${allSix.message}`);
  assert.match(allSix.message, /THE OPENINGS OBSERVED/, 'the failure must carry the openings it read');
  for (const service of SERVICES) {
    assert.ok(allSix.message.includes(service.slug), `CONTRACT: the failure reports all six openings, in order, so the rotation can be read off the failure itself. WORLD: it names ${SERVICES.filter((s) => allSix.message.includes(s.slug)).length} of ${SERVICES.length} sheet(s). FAILURE: ${service.slug} is missing, and a rotation report with a hole in it is a report of a different set.`);
  }
  assert.match(allSix.message, /1 distinct opening\(s\) across 6 signed sheet\(s\)/, 'the failure must report the denominator of distinct openings against sheets signed, or "they are all the same" is a claim with no count behind it');

  const boundaryless = await readFixture(page(`${OPENING_PLAIN}<div><p>no section heading anywhere on this sheet</p></div>`), NARROW, 'rotation no-boundary fixture');
  const rBoundaryless = judgeOpeningRotation([as(a, 0), { ...boundaryless, service: SERVICES[1], label: 'the boundaryless sheet fixture' }], orderOf(2));
  assert.equal(rBoundaryless.ok, false, `a sheet with no section heading has no line between its opening and its body, so its opening cannot be located and must be refused rather than signed: ${rBoundaryless.message}`);
  assert.match(rBoundaryless.message, /the line between its opening and its body cannot be located/, 'the failure must say why the opening could not be signed');
  assert.match(rBoundaryless.message, /NO SIGNATURE/, 'the ordered report must show the sheet that signed nothing, rather than quietly leaving it out of the row');

  const rOne = judgeOpeningRotation([as(a, 0)], orderOf(1));
  assert.equal(rOne.ok, false, 'an order of one trade forms no adjacent pair, and a rod that cannot form a pair cannot fail');
  assert.equal(judgeOpeningRotation([], orderOf(3)).ok, false, 'an opening rotation check handed zero readings must fail rather than pass quietly');
});

const markFixture = (inner) => page(`<h1 style="margin:0">${FRAMING.name}</h1>${inner}`);

test('control rod: the sheet mark check reads a mark out of real text whatever case it is typed in and whatever text-transform paints it, refuses a mark that lives only in an alt attribute, only inside an inline svg or only in a generated content rule, catches two sheets sharing one and a sheet whose mark changes with the window', async () => {
  const s1 = await readFixture(markFixture('<p style="margin:0">S-01</p>'), NARROW, 'mark S-01 fixture', { service: SERVICES[0] });
  const s2 = await readFixture(markFixture('<p style="margin:0;text-transform:uppercase">s-02</p>'), NARROW, 'mark s-02 fixture', { service: SERVICES[1] });
  const s3 = await readFixture(markFixture('<p style="margin:0">S-03</p>'), NARROW, 'mark S-03 fixture', { service: SERVICES[2] });
  const three = ['S-01', 'S-02', 'S-03'];

  const rGood = judgeSheetMarks([s1, s2, s3], three);
  assert.equal(rGood.ok, true, `three sheets each carrying their own mark as real text must pass, and the middle one is typed in lower case and painted upper case by a text-transform, which is exactly what a renderer may do: ${rGood.message}`);
  assert.match(rGood.message, /attributing 3 mark\(s\) to 3 distinct sheet\(s\)/, 'the passing message must report its own denominator');

  const altOnly = await readFixture(markFixture(`<img src="${GIF}" alt="S-04" style="display:block;width:120px;height:60px">`), NARROW, 'mark-in-alt fixture', { service: SERVICES[3] });
  const rAlt = judgeSheetMarks([altOnly], ['S-04']);
  assert.equal(rAlt.ok, false, `a mark that lives in an alt attribute is a mark no reader can select, copy or search for: ${rAlt.message}`);
  assert.match(rAlt.message, /in the alt attribute, which is not text on the page/, 'the failure must say WHERE the mark went, because "missing" and "there and unreachable" are two different repairs');

  const svgOnly = await readFixture(markFixture('<svg width="140" height="24"><text x="0" y="18" fill="#f4efe6">S-05</text></svg>'), NARROW, 'mark-in-svg fixture', { service: SERVICES[4] });
  const rSvg = judgeSheetMarks([svgOnly], ['S-05']);
  assert.equal(rSvg.ok, false, `MEASURED ON THIS PROJECT: innerText INCLUDES inline svg text, so a rod reading innerText would call this drawn mark real text. It is not: ${rSvg.message}`);
  assert.match(rSvg.message, /inside an inline <svg>/, 'the failure must name the svg, or the next author will read the innerText and disagree with the rod');

  const pseudoOnly = await readFixture(markFixture('<style>.mk::before{content:"S-06";}</style><p class="mk" style="margin:0">The record</p>'), NARROW, 'mark-in-generated-content fixture', { service: SERVICES[5] });
  const rPseudo = judgeSheetMarks([pseudoOnly], ['S-06']);
  assert.equal(rPseudo.ok, false, `a mark painted by a generated content rule is drawn on the page and absent from it: ${rPseudo.message}`);
  assert.match(rPseudo.message, /drawn by a ::before rule/, 'the failure must name the rule that painted it');

  const none = await readFixture(markFixture('<p style="margin:0">no mark of any kind on this sheet</p>'), NARROW, 'no-mark fixture', { service: SERVICES[0] });
  const rNone = judgeSheetMarks([none], ['S-01']);
  assert.equal(rNone.ok, false, `THIS IS TODAY ON ALL SIX SHEETS: no mark anywhere: ${rNone.message}`);
  assert.match(rNone.message, /no mark shaped string appears anywhere on it/, 'the empty failure must say the mark is absent rather than unreachable');

  const two = await readFixture(markFixture('<p style="margin:0">S-01</p><p style="margin:0">S-02</p>'), NARROW, 'two-marks fixture', { service: SERVICES[0] });
  const rTwo = judgeSheetMarks([two], ['S-01', 'S-02']);
  assert.equal(rTwo.ok, false, `a sheet carrying two marks does not state which sheet a reader is on, it offers a choice: ${rTwo.message}`);
  assert.match(rTwo.message, /so which sheet a reader is on is not stated but guessed at/, 'the failure must say what the reader is left with');

  const shared = judgeSheetMarks([s1, { ...s1, service: SERVICES[1], label: 'the second sheet sharing a mark' }], ['S-01', 'S-02']);
  assert.equal(shared.ok, false, `two sheets rendering the same mark number nothing at all: ${shared.message}`);
  assert.match(shared.message, /so the marks number nothing/, 'the failure must say what is lost rather than only that a value repeated');

  const unstable = judgeSheetMarks([s1, { ...s2, service: SERVICES[0], label: 'the same sheet read wide', viewport: { ...s2.viewport, innerWidth: WIDE.width, innerHeight: WIDE.height } }], ['S-01', 'S-02']);
  assert.equal(unstable.ok, false, `a sheet whose mark changes with the width of the window tells a reader on a wide monitor they are somewhere else: ${unstable.message}`);
  assert.match(unstable.message, /so its own mark changes with the width of the window/, 'the failure must say the mark is unstable rather than only that two marks were seen');

  assert.equal(judgeSheetMarks([], SHEET_MARKS).ok, false, 'a sheet mark check handed zero readings must fail rather than pass quietly');
});

test('control rod: the withheld set and the client trade order are DERIVED from the provisioner, both refuse an artifact they cannot read, and the withheld derivation refuses a provisioner that holds nothing back', () => {
  const compose = readComposeText();
  assert.equal(compose.ok, true, `CONTRACT: the provisioner is readable from this file. WORLD: ${compose.label}. FAILURE: with no provisioner there is nothing to derive either the withheld set or the trade order from, and both contracts below would be checked against a list this rod chose.`);

  const real = withheldFrom(compose.text, compose.label);
  assert.equal(real.ok, true, `CONTRACT: the real provisioner yields a withheld set. WORLD: ${real.reason}. FAILURE: a derivation that cannot read the file it was pointed at leaves law 6 measured against nothing.`);
  assert.ok(real.drafts.length >= 1, `CONTRACT: the provisioner holds at least one frame back. WORLD: ${real.reason}. FAILURE: a withheld set of zero makes the law 6 scan a scan for nothing.`);
  assert.ok(real.tokens.length >= real.drafts.length, `CONTRACT: every withheld frame contributes at least one string a served page could carry it by. WORLD: ${real.drafts.length} draft row(s) yielded ${real.tokens.length} token(s): ${real.tokens.join(', ')}. FAILURE: a frame with no token is a frame the scan cannot find.`);

  assert.equal(withheldFrom('', 'an empty provisioner').ok, false, 'a derivation handed no provisioner at all must refuse rather than return an empty forbidden list');
  assert.equal(withheldFrom('services:\n  wordpress:\n    image: wordpress:6\n', 'a provisioner with no project rows').ok, false, 'a provisioner carrying no project rows must be refused rather than read as a site that withholds nothing');
  // THE VACUITY CONTROL. A provisioner in which every frame is published is
  // exactly the world in which a careless law 6 rod prints green while looking
  // at nothing, so the derivation refuses it rather than handing back an empty
  // list of forbidden names.
  const allPublished = withheldFrom('groves_project post_status=publish a-1440w.jpg a-slug "A" framing "Town" "alt"; groves_project post_status=publish b-1440w.jpg b-slug "B" siding "Town" "alt";', 'a provisioner that withholds nothing');
  assert.equal(allPublished.ok, false, 'a provisioner in which every frame is published must be refused, because a scan for zero forbidden names passes over every page on the internet');
  assert.match(allPublished.reason, /0 declare post_status=draft/, 'the refusal must say the derivation found no withheld frame rather than reporting a healthy empty set');

  const order = clientOrderFrom(compose.text, compose.label);
  assert.equal(order.ok, true, `CONTRACT: the client's own trade order is readable out of the provisioner. WORLD: ${order.reason}. FAILURE: a rod that cannot derive the order falls back to the order it was written with, and then it is choosing the adjacency it is about to judge.`);
  assert.deepEqual(order.order, SERVICES.map((s) => s.slug), `CONTRACT: the derived order names the same six trades this file iterates. WORLD: ${order.reason}. FAILURE: an order that disagrees with the set makes some sheet adjacent to a sheet the client does not present it beside.`);

  assert.equal(clientOrderFrom('', 'an empty provisioner').ok, false, 'an order derivation handed no provisioner must refuse rather than invent an order');
  assert.equal(clientOrderFrom('nothing in here declares a trade loop at all', 'a provisioner with no loop').ok, false, 'an order derivation that cannot find the loop must refuse rather than return an empty order');
  const twoOnly = clientOrderFrom('p=2; for s in framing siding; do p=$((p+1)); done;', 'a two-trade provisioner');
  assert.equal(twoOnly.ok, true, 'the derivation reads what the provisioner declares rather than what this rod expects');
  assert.deepEqual(twoOnly.order, ['framing', 'siding'], 'a provisioner declaring two trades yields two, which proves the derivation is reading the artifact and not echoing the constant beside it');
});

test('control rod: the law 6 byte scan catches a withheld frame named in a served page in either case, passes a page that names none, fails closed when the withheld set could not be derived, and refuses a set of zero pages', () => {
  const compose = readComposeText();
  const withheld = withheldFrom(compose.text, compose.label);
  assert.equal(withheld.ok, true, `the real derivation must succeed or nothing below is a control: ${withheld.reason}`);
  const token = withheld.tokens[0];

  const clean = judgeWithheldBytes([{ path: '/framing/', body: '<html><main><h1>Framing</h1><p>a sheet naming no withheld frame at all</p></main></html>', bytes: 88 }], withheld);
  assert.equal(clean.ok, true, `a served page naming no withheld frame must pass: ${clean.message}`);
  assert.match(clean.message, /derived at run time from \d+ draft row\(s\) of \d+ project row\(s\)/, 'the passing message must report the denominator it derived, or "zero hits" is a claim with no scan behind it');

  const dirty = judgeWithheldBytes([{ path: '/framing/', body: `<figure><img src="/wp-content/uploads/2026/01/${token}"></figure>`, bytes: 60 }], withheld);
  assert.equal(dirty.ok, false, `a served page carrying a withheld frame by name must be caught, whether the record publishes it or not: ${dirty.message}`);
  assert.match(dirty.message, /references the withheld frame/, 'the failure must name the frame it found and where');

  const shouty = judgeWithheldBytes([{ path: '/framing/', body: `<a href="/PROJECTS/${String(token).toUpperCase()}/">a link somebody upper cased</a>`, bytes: 60 }], withheld);
  assert.equal(shouty.ok, false, 'a withheld frame named in a different case is the same frame, and a case sensitive scan would let it through');

  const failedDerivation = judgeWithheldBytes([{ path: '/framing/', body: 'anything at all', bytes: 15 }], { ok: false, reason: 'the provisioner could not be read', rows: [], drafts: [], tokens: [] });
  assert.equal(failedDerivation.ok, false, 'THE FAIL CLOSED CONTROL: a derivation that refused must take the whole contract red with it, because an underivable withheld list is an empty one and a scan for zero forbidden names cannot fail');
  assert.match(failedDerivation.message, /FAILS CLOSED/, 'the refusal must say out loud that it failed closed rather than reporting a clean scan');

  const noPages = judgeWithheldBytes([], withheld);
  assert.equal(noPages.ok, false, 'a byte scan handed zero served pages scanned nothing, and an unscanned page cannot carry a withheld frame and cannot fail');

  const emptyBody = judgeWithheldBytes([{ path: '/framing/', body: '', bytes: 0 }], withheld);
  assert.equal(emptyBody.ok, false, 'a page whose body this scan read as zero characters was not scanned, and that must fail rather than count as clean');
});

const PLACEHOLDER_PLATE = `<img src="${PLACEHOLDER_URL}" style="display:block;width:400px;height:225px" alt="Placeholder: photo of a job on site for this trade, client photo needed">`;

test('control rod: the law 7 empty frame check passes a trade that keeps its labelled empty frame, catches one that dropped it, one whose frame decoded nothing, one whose frame says nothing, one that borrowed another trade photograph and one that linked a job', async () => {
  const good = await readFixture(page(`<h1 style="margin:0">${GRADING.name}</h1>${PLACEHOLDER_PLATE}<p style="margin:0">${EMPTY_STATE_MARK}</p>`), NARROW, 'law7 honest-gap fixture', { service: GRADING });
  const rGood = judgeEmptyFrame([good], PLACEHOLDER_SOURCE, PHOTOGRAPH_OWNERS);
  assert.equal(rGood.ok, true, `a trade holding no photograph and keeping the labelled empty frame must pass: ${rGood.message}`);
  assert.match(rGood.message, /finding 1 labelled empty frame\(s\)/, 'the passing message must report its own denominator');

  const dropped = await readFixture(page(`<h1 style="margin:0">${GRADING.name}</h1><p style="margin:0">${EMPTY_STATE_MARK}</p>`), NARROW, 'law7 no-frame fixture', { service: GRADING });
  const rDropped = judgeEmptyFrame([dropped], PLACEHOLDER_SOURCE, PHOTOGRAPH_OWNERS);
  assert.equal(rDropped.ok, false, `a trade that dropped its empty frame shows a reader nothing where the work would stand: ${rDropped.message}`);
  assert.match(rDropped.message, /not one of them is the labelled empty frame/, 'the failure must say the frame is absent');

  const hollow = await readFixture(page(`<h1 style="margin:0">${GRADING.name}</h1><img src="${BROKEN}#${PLACEHOLDER_SOURCE}" style="display:block;width:400px;height:225px" alt="Placeholder: photo needed"><p style="margin:0">${EMPTY_STATE_MARK}</p>`), NARROW, 'law7 hollow-frame fixture', { service: GRADING });
  const rHollow = judgeEmptyFrame([hollow], PLACEHOLDER_SOURCE, PHOTOGRAPH_OWNERS);
  assert.equal(rHollow.ok, false, `an empty frame that itself decodes nothing is a hole where an honest gap was meant to be: ${rHollow.message}`);
  assert.match(rHollow.message, /so the honest gap is itself a hole/, 'the failure must say the frame painted nothing rather than reporting a layout problem');

  const mute = await readFixture(page(`<h1 style="margin:0">${GRADING.name}</h1><img src="${PLACEHOLDER_URL}" style="display:block;width:400px;height:225px" alt="A grey rectangle"><p style="margin:0">${EMPTY_STATE_MARK}</p>`), NARROW, 'law7 unlabelled-frame fixture', { service: GRADING });
  const rMute = judgeEmptyFrame([mute], PLACEHOLDER_SOURCE, PHOTOGRAPH_OWNERS);
  assert.equal(rMute.ok, false, `an unexplained grey rectangle reads to a client as a broken image rather than as an honest gap: ${rMute.message}`);
  assert.match(rMute.message, /which does not say it is a placeholder/, 'the failure must say the frame is unlabelled rather than absent');

  // The borrowed plate is a decoding gif carrying the other trade's basename
  // as a fragment, so it is a REAL painted image the judgement recognises by
  // name. A fixture pointing at the real jpeg over http would be cross origin
  // from a data: url page and would decode nothing, which is an instrument
  // failure wearing the costume of a finding.
  const borrowed = await readFixture(page(`<h1 style="margin:0">${GRADING.name}</h1>${PLACEHOLDER_PLATE}<img src="${GIF}#${SIDING.photographs[0]}-720w.jpg" style="display:block;width:400px;height:225px" alt="A siding job"><p style="margin:0">${EMPTY_STATE_MARK}</p>`), NARROW, 'law7 borrowed-plate fixture', { service: GRADING });
  const rBorrowed = judgeEmptyFrame([borrowed], PLACEHOLDER_SOURCE, PHOTOGRAPH_OWNERS);
  assert.equal(rBorrowed.ok, false, `filling an empty trade with another trade photograph is the cheapest repair available and it is a false statement about a licensed contractor own jobs: ${rBorrowed.message}`);
  assert.match(rBorrowed.message, /so the hole is filled with somebody else's work/, 'the failure must say what the borrowed plate claims');

  const linked = await readFixture(page(`<h1 style="margin:0">${GRADING.name}</h1>${PLACEHOLDER_PLATE}<p style="margin:0"><a href="${BASE_URL}${jobPath(SIDING.jobs[0])}">A job on the record</a></p>`), NARROW, 'law7 linked-job fixture', { service: GRADING });
  const rLinked = judgeEmptyFrame([linked], PLACEHOLDER_SOURCE, PHOTOGRAPH_OWNERS);
  assert.equal(rLinked.ok, false, `a trade that carries no work must link no job at all: ${rLinked.message}`);
  assert.match(rLinked.message, /on a trade that carries none/, 'the failure must name the job it found');

  assert.equal(judgeEmptyFrame([], PLACEHOLDER_SOURCE, PHOTOGRAPH_OWNERS).ok, false, 'an empty frame check handed zero readings must fail rather than pass quietly');
});

test('control rod: the service set is exactly six distinct pages carrying six published jobs between them, two trades carry none, and no withheld job is claimed by any of them', () => {
  const paths = SERVICES.map((s) => s.path);
  const distinct = [...new Set(paths)];
  assert.equal(distinct.length, SERVICE_SET_SIZE, `CONTRACT: the set every contract in this file iterates is exactly ${SERVICE_SET_SIZE} distinct service pages. WORLD: it declares ${paths.length} entr(ies) resolving to ${distinct.length} distinct path(s): ${distinct.join(', ')}. FAILURE: a contract stated over one url is a contract about one url, which is exactly the mistake this rung is correcting.`);

  const names = SERVICES.map((s) => s.name);
  assert.deepEqual(names, ['Framing', 'Rough Carpentry', 'Remodelling', 'Foundations', 'Grading', 'Siding'], `CONTRACT: the six trades are named in the client's own spelling, including the double L in Remodelling. WORLD: this rod declares ${names.join(', ')}. FAILURE: a rod holding a different spelling from the client would drive the site to the rod's spelling, and the client would read his own trade misspelt on his own site.`);
  for (const service of SERVICES) {
    assert.equal(service.path, `/${service.slug}/`, `CONTRACT: every trade is served at its own slug. WORLD: ${service.name} declares the path ${service.path} against the slug ${service.slug}. FAILURE: a path and a slug that disagree make every routing assertion above measure a url nobody visits.`);
  }

  const allJobs = SERVICES.flatMap((s) => s.jobs);
  assert.equal(allJobs.length, PUBLISHED_JOB_TOTAL, `CONTRACT: the six trades carry ${PUBLISHED_JOB_TOTAL} published jobs between them, which is every published job on the record. WORLD: this rod declares ${allJobs.length}: ${allJobs.join(', ')}. FAILURE: a job filed under no trade is a job no service page is obliged to show, and a denominator that lost a row cannot fail on it.`);
  assert.equal(new Set(allJobs).size, allJobs.length, `CONTRACT: no job is filed under two trades. WORLD: ${allJobs.length} job(s) resolve to ${new Set(allJobs).size} distinct slug(s). FAILURE: a job counted twice makes two pages correct for showing the same work.`);
  const claimedWithheld = SERVICES.filter((s) => s.jobs.some((j) => WITHHELD_SLUGS.includes(j)));
  assert.deepEqual(claimedWithheld.map((s) => s.slug), [], `CONTRACT: neither withheld job is expected on any service page, because both are withheld pending the client's approval of a crew member's likeness in a public repository. WORLD: ${claimedWithheld.length} trade(s) claim one: ${claimedWithheld.map((s) => s.slug).join(', ')}. FAILURE: a rod that expects a withheld job asserts it should be published.`);

  assert.equal(EMPTY_SERVICES.length, 2, `CONTRACT: exactly two trades carry no work at all and both are designed states rather than errors: foundations because its only photograph is withheld, grading because none exists on the record. WORLD: ${EMPTY_SERVICES.length} trade(s) declare no job. FAILURE: an empty trade treated as a populated one is a red an implementer can only close by inventing work.`);
  assert.deepEqual(EMPTY_SERVICES.map((s) => s.slug), ['foundations', 'grading'], `CONTRACT: the two empty trades are foundations and grading. WORLD: this rod declares ${EMPTY_SERVICES.map((s) => s.slug).join(', ')}. FAILURE: naming the wrong trade empty would demand an empty state on a trade that carries work and jobs on one that carries none.`);
  assert.equal(POPULATED_SERVICES.length, 4, `CONTRACT: four trades carry work. WORLD: ${POPULATED_SERVICES.length} do. FAILURE: a populated trade left out of the job set contract shows whatever it likes.`);

  assert.ok(!paths.includes(FRONT_PATH), `CONTRACT: the front page is read for the name agreement contract only and is deliberately NOT a member of the look set, because its look is already measured by the design rung and restating those contracts here would cover a page that already holds instead of the six that do not. WORLD: ${FRONT_PATH} is in the set. FAILURE: an exemption taken silently is a hole; this one is stated here.`);
  assert.equal(SERVICE_NAMES.length, SERVICE_SET_SIZE, `CONTRACT: one name per page. WORLD: ${SERVICE_NAMES.length} name(s) against ${SERVICE_SET_SIZE} page(s). FAILURE: a name with no page or a page with no name breaks the both directions comparison the front page contract is stated as.`);
});

test('control rod: every judgement in this file is published through the seal that refuses a diagnostic carrying an unresolved quantity', () => {
  const poisoned = sealed('a deliberately poisoned judgement', () => ({ ok: true, message: 'the heading sits 416px from a plate at a budget of NaN' }));
  assert.throws(() => poisoned(), /diagnostic hygiene FAILED/, 'a verdict whose message proves it compared against a non number must be refused rather than printed, whichever way it points');
  const shapeless = sealed('a shapeless judgement', () => 'not a verdict at all');
  assert.throws(() => shapeless(), /is not a verdict/, 'a judgement returning something with no ok and no message must be refused rather than read as a pass');
  assert.equal(SEALED_JUDGEMENTS.length, 19, `CONTRACT: all nineteen judgements in this file are published through the seal. WORLD: ${SEALED_JUDGEMENTS.length} are listed. FAILURE: a guard applied to eighteen of nineteen judgements is not a guard.`);
  for (const [name, judge] of SEALED_JUDGEMENTS) {
    assert.equal(typeof judge, 'function', `CONTRACT: ${name} is a sealed judgement this control rod can exercise. WORLD: it is a ${typeof judge}. FAILURE: an unsealed judgement can print a diagnostic that proves it decided nothing.`);
  }
});

test('control rod: this file contains no skip construct anywhere in its own source, and says out loud that an unmeasured service page is a failed measurement', () => {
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
  assert.ok(ownSource.includes('This rod does not skip'), `checked this file's own source (${ownSource.length} bytes) for the loud unreachable message: it must state, in the failure the reader actually sees, that an unmeasured service page is a failed measurement`);
  assert.ok(ownSource.includes('GROVES_BASE_URL'), `checked this file's own source (${ownSource.length} bytes): every failure must be able to name the base url it measured, because a green run against the wrong stack is worse than no run at all`);
});
