// LIVE rod (RED) for the PAGES AND BLOCKS rung: the four mapped pages that
// today fall through to the generic page template and render a title on an
// empty page, the designed 404, the search results page, and the core blocks
// all six of them introduce. Measured over real HTTP and in a REAL BROWSER, at
// stated viewports, against a RUNNING stack. Nothing here reads a template and
// calls that a measurement of what a visitor sees, with exactly one declared
// exception that names itself out loud.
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
// WHY THIS ROD IS SHAPED THE WAY IT IS
// ---------------------------------------------------------------------------
//
// ONE: THE DEFECT IS A PAGE THAT RENDERS ITS TITLE AND NOTHING ELSE. All four
// of these pages already exist as published posts, all four are already in the
// primary navigation, and all four fall through to templates/page.html, which
// renders a post title and an empty post content. A visitor who clicks a menu
// item lands on a heading floating over nothing. So the first contract below
// is POSITIVE and counted: each page renders at least a stated minimum of non
// empty body paragraphs INSIDE main, per page, named, with a denominator. A
// page carrying a heading and zero paragraphs FAILS. That is today's state and
// it is what this rung exists to end.
//
// TWO: A STATUS CODE IS NOT A TEMPLATE. The generic index fallback answers 404
// for an impossible url exactly as a designed 404 template does, so a contract
// phrased as "an impossible url answers 404" is already green today over the
// undesigned page this rung exists to replace. The 404 contract below is
// therefore stated over what the page CARRIES: a primary heading with text and
// a working search field inside main, neither of which the generic fallback
// has ever rendered, plus the absence of that fallback's own sentence.
//
// THREE: NO CORE BLOCK MAY RENDER AT BROWSER DEFAULT ON A NEAR BLACK GROUND.
// This is the single most expensive failure available to a block theme, and it
// is invisible to a structural rod and to a screenshot taken by an author who
// knows what the page is supposed to say. A block the theme never styled
// inherits user agent defaults: dark text on a dark ground, a white field
// dropped into a dark page, a table ruled in a grey nobody chose. So two
// judgements below grade what RENDERS. One computes, for every run of text the
// page actually paints, the contrast of the resolved painted foreground
// against the resolved painted background, because a WCAG rod already existed
// on this project and missed a heading rendering cream on cream at 1:1,
// invisible, by grading the palette's DECLARED pairs rather than the pairs the
// page renders. The other asks every list, table, control, separator and
// details block on these pages whether the colour it is painted in is one the
// user agent chose rather than one the theme did.
//
// FOUR: NO GATE SELECTS BY THE VALUE IT GUARDS. The gap contract forms its
// pairs by DOCUMENT ORDER and horizontal overlap, both independent of the gap,
// so a heading painted on top of the thing beneath it measures a NEGATIVE gap
// and is caught rather than filtered out. The edge contract selects the
// content column by WIDTH and judges its LEFT edge. The browser default
// contract selects its subjects by TAG NAME and judges their colours. The
// measure contract selects a paragraph by how many characters it holds, which
// is independent of how those characters wrap.
//
// FIVE: EVERY COUNT REPORTS ITS DENOMINATOR, AND EVERY EXEMPTION IS COUNTED.
// An assertion over an empty set is vacuously true, and today five of these
// six pages render nothing at all worth counting. Every judgement below
// refuses to return a pass when it examined nothing, says how many things it
// examined, and names anything it deliberately did not examine.
//
// A REFUSAL TO CONCLUDE ON ZERO IS NOT ENOUGH, AND THIS FILE PAID FOR THAT
// LESSON. An earlier shape of the core block contract counted rendered list,
// table, control, rule and details elements and refused to pass on zero of
// them. Measured on this tree it found TWO across the whole six page set, one
// list and one list item, both inheriting the theme's ink from the body, and
// printed a confident green over a site where five of six pages render
// nothing. The zero guard never fired because the examination was not empty,
// only nearly empty. A denominator that can collapse toward zero and still
// report green measures nothing. The contract was therefore restated over a
// denominator taken from the ARTIFACT: every block type the theme declares a
// style for must actually be exercised somewhere in the set, and every
// rendered instance of one must be painted by the theme rather than by the
// browser. That number cannot be shrunk by the site rendering less.
//
// SIX: THE UNSOURCED LEDE IS STILL MARKED, AND THE MARK MOVED MEDIUM. What
// this section used to say, kept verbatim because the reasoning was right and
// only the medium was traded:
//
//   "SIX: DRAFT COPY IS DELIBERATE AND MUST STAY VISIBLE. We do not have the
//   client's words for two of these pages. The design bundle labelled its own
//   unsourced lines and that labelling is correct: nothing is deployed, the
//   client reads this repository directly, and a visible gap he can act on
//   beats a plausible sentence he would never question. A contract below pins
//   that label so it cannot be silently polished away and forgotten. It is an
//   honest gap, not a defect."
//
// THE OPERATOR TRADED IT ON 2026-08-06, IN HIS OWN WORDS: "we are not breaking
// any rules on client or truth because this is all a POC and not being
// published so this is not to be considered as production but the POC for
// Darren". The premise the paragraph above rests on, "nothing is deployed and
// the client reads this repository directly", was traded for a demo the client
// READS as finished. So the visible label is replaced with natural prose and
// the honesty moves into the template source as the HTML comment
// "<!-- POC PLACEHOLDER: client copy owed -->", sitting with the lede it
// labels.
//
// WHAT THE EXCHANGE BOUGHT: a demo that reads finished, because a page that
// says it is a draft is read as draft work by everybody who sees it, and this
// one is being shown rather than deployed.
//
// WHAT IT COST, stated plainly so nobody has to reconstruct it: a reader of
// the SCREEN can no longer tell our sentence from the client's. Only a reader
// of the SOURCE can, by grepping POC PLACEHOLDER. The day this stops being a
// POC and starts being published, that cost is real and this trade must be
// re-argued rather than inherited.
//
// The contract below therefore holds BOTH halves at once, which is the whole
// point: the marker is in the TEMPLATE SOURCE beside the lede it labels, and
// the SERVED page renders that same sentence as prose with neither the retired
// label nor the marker visible anywhere on it. Deleting the ledes does not
// satisfy it and deleting the marker does not satisfy it.
//
// WHAT THIS ROD STILL CANNOT SETTLE. It measures geometry, paint, text and
// contrast. It does not measure taste, and it cannot tell a true sentence from
// a plausible one. These are floors under a design, not a substitute for the
// client reading his own pages.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE_URL = process.env.GROVES_BASE_URL || 'http://localhost:8080';
const CHROME = process.env.CHROME_BIN || '/usr/bin/google-chrome';

// The two viewports every LOOK contract is stated at. The wide one matters
// because the client reads this site on a wide monitor, and the defects the
// previous design rung closed were measured on a wide monitor.
const NARROW = { width: 1440, height: 900 };
const WIDE = { width: 1920, height: 1080 };
const VIEWPORTS = [NARROW, WIDE];
const vpLabel = (v) => `${v.width}x${v.height}`;

// ---------------------------------------------------------------------------
// The world this rung is stated over. Held as constants ON PURPOSE rather than
// read back out of the site at measurement time: a check that reads its
// expectation from the same source the implementer edits accepts any rewrite
// at all.
// ---------------------------------------------------------------------------

const MAPPED_PAGES = [
  { path: '/the-crew/', title: 'The Crew', label: 'the crew page' },
  { path: '/work-with-us/', title: 'Work With Us', label: 'the work with us page' },
  { path: '/merch/', title: 'Merch', label: 'the merch page' },
  { path: '/licence-and-terms/', title: 'Licence and Terms', label: 'the licence and terms page' },
];

const CREW_PATH = '/the-crew/';
const WORK_PATH = '/work-with-us/';
const MERCH_PATH = '/merch/';
const LICENCE_PATH = '/licence-and-terms/';

// A slug and a query no record on this site can ever carry. They are the
// must-not-exist controls: without them, "the 404 page renders a heading" is
// satisfied by a server that renders the same heading for every url, which
// proves nothing about routing at all.
const MUST_NOT_EXIST_PATH = '/zzz-this-page-cannot-exist-4471/';
const MUST_NOT_EXIST_QUERY = 'zzzqqxnothingonthisrecord4471';

// A word this site really carries: it is one of the client's six trades, it is
// a published page's title and it is in the primary navigation. A limb of the
// search contract proves that independently rather than assuming it.
const SEARCH_HIT_WORD = 'framing';
const SEARCH_HIT_PATH = `/?s=${SEARCH_HIT_WORD}`;
const SEARCH_MISS_PATH = `/?s=${MUST_NOT_EXIST_QUERY}`;
const SEARCH_HIT_EVIDENCE_PATH = '/framing/';

// THE PAGE SET. Six pages: the four mapped pages, the 404 and the search
// results page. Every LOOK contract iterates exactly this list and fails if it
// is not six long, so a set that quietly shrank cannot pass.
const PAGE_SET = [
  ...MAPPED_PAGES.map((p) => ({ path: p.path, kind: 'page', label: p.label, title: p.title })),
  { path: MUST_NOT_EXIST_PATH, kind: 'not-found', label: 'the 404 page', title: null },
  { path: SEARCH_HIT_PATH, kind: 'search', label: 'the search results page', title: null },
];
const PAGE_SET_SIZE = 6;

// The generic index fallback's own sentence. A page rendering it has fallen
// through to templates/index.html rather than being designed.
const INDEX_FALLBACK_MARK = 'Nothing on the record matches this';

// The label the design bundle put on its own unsourced lines, verbatim. It is
// RETIRED by the operator's ruling of 2026-08-06 and it is kept here because a
// retired label is only retired if something still looks for it: the contract
// below now requires it to appear NEITHER in the template source NOR as
// visible text on the served page.
const DRAFT_MARKER = "DRAFT COPY, needs the client's sign off:";

// The operator's own marker, verbatim, and an HTML comment on purpose:
// invisible to the client reading the demo, greppable by anybody asking which
// sentences on this site the client has not signed off.
const POC_MARKER = '<!-- POC PLACEHOLDER: client copy owed -->';

const UNSOURCED_PAGES = [MERCH_PATH, WORK_PATH];

// WHICH FILE DRAWS WHICH PAGE'S LEDE. Held as a declaration rather than
// discovered, for the reason every other constant in this section is held that
// way: a check that goes looking for whichever file happens to carry the
// marker accepts a marker moved anywhere at all, and this rod's whole subject
// is a marker standing beside the sentence it belongs to on the page it
// belongs to. tests-live/routes-and-duplication.test.mjs already scans the
// THEME AS A SET and fails closed on an empty union; it never asks whether the
// merch page's own template marks the merch page's own lede, nor whether that
// sentence is the one a reader is really served. That per-page limb is this.
const LEDE_SOURCES = [
  { path: MERCH_PATH, rel: 'themes/groves/templates/page-merch.html' },
  { path: WORK_PATH, rel: 'themes/groves/templates/page-work-with-us.html' },
];

// A regional nickname that appears in NO source this project holds. The
// client's own phrasing names three counties, and those are what the site says.
const UNSOURCED_NICKNAME = 'North Bay';

// Sourced, and stated plainly without a label: the contractor licence number
// and the three counties. Both come from the plugin's options table through
// the groves-details block, not from typed text.
const LICENCE_NUMBER = '1052930';
const COUNTIES = ['Sonoma', 'Marin', 'Napa'];

// Contract numbers, in one place, so nothing below can quietly soften one.
const MIN_BODY_PARAGRAPHS = 3;    // a page carrying a heading and nothing else fails
const MIN_GAP_PX = 0;             // a heading and the thing under it must not touch
const EDGE_TOLERANCE_PX = 4;      // the primary heading and the content column agree within this
const EDGE_CLUSTER_PX = 2;        // two heading left edges closer than this are the same edge
const COLUMN_WIDTH_TOLERANCE_PX = 12; // a member of the reading column is this close to it in width
const MIN_CHARS_PER_LINE = 45;
const MAX_CHARS_PER_LINE = 90;
const BODY_COPY_MIN_CHARS = 80;   // shorter than this is a label, not a reading column
const BODY_COPY_MAX_PX = 20;      // larger than this is a lede or a display line
const MIN_FIELD_HEIGHT_PX = 24;   // a field a person can actually hit
const AA_NORMAL = 4.5;            // WCAG AA, normal text
const AA_LARGE = 3;               // WCAG AA, large text
const LARGE_PX = 24;              // at or above this, text is large
const LARGE_BOLD_PX = 18.66;      // at or above this AND bold, text is large

// The three numbers the marked-lede contract is stated at, together so none of
// them can be softened quietly somewhere in the middle.
const MARKER_LINE_WINDOW = 3;     // a marker further than this above the paragraph it labels
                                  // is a marker sitting somewhere in the file rather than
                                  // beside its own sentence. It is the same number
                                  // tests-live/routes-and-duplication.test.mjs states, and the
                                  // agreement is deliberate: two rods disagreeing about how
                                  // close "beside" is would leave a marker that passes one and
                                  // fails the other.
const LEDE_TAIL_LINES = 8;        // how far under the marker the closing </p> of the paragraph
                                  // it opened may stand before this rod says it cannot read the
                                  // sentence rather than guessing at it
const MIN_LEDE_CHARS = 40;        // a labelled lede shorter than this, counted over letters and
                                  // digits only, is a stub or a label rather than a sentence a
                                  // reader takes as the opening line of the page

// The first family of each of the three faces this theme declares. A form
// control does NOT inherit a font family, so an unstyled search field renders
// in the user agent's own face while every word around it renders in the
// theme's. Comparing the FIRST family only is deliberate: the theme's body
// stack carries Arial as a late fallback, and a rod comparing whole stacks
// would call the user agent's Arial a match.
const THEME_FIRST_FAMILIES = ['Oswald', 'Source Sans 3', 'IBM Plex Mono'];

// Colours the USER AGENT chooses, none of which any role in this theme's
// thirteen colour palette carries. A rendered core block painted in one of
// these was styled by the browser and not by anybody on this project.
const UA_DEFAULT_COLOURS = [
  { value: 'rgb(0, 0, 0)', why: 'the user agent default text colour, and no role in this palette is pure black' },
  { value: 'rgb(255, 255, 255)', why: 'the user agent default field background, and this site is painted on a near black ground' },
  { value: 'rgb(0, 0, 238)', why: 'the user agent default link colour' },
  { value: 'rgb(85, 26, 139)', why: 'the user agent default visited link colour' },
  { value: 'rgb(239, 239, 239)', why: 'the user agent default button face' },
  { value: 'rgb(118, 118, 118)', why: 'the user agent default control border' },
  { value: 'rgb(128, 128, 128)', why: 'the user agent default rule colour' },
];

// ---------------------------------------------------------------------------
// THE BLOCK TYPES THE THEME SAYS IT STYLES, READ FROM THE ARTIFACT AT RUN TIME.
//
// This is the DENOMINATOR of the exercise contract below and the one quantity
// in this file that is deliberately NOT pinned as a constant. A hardcoded list
// of block types silently stops covering the next block the fragment adds, and
// a check that counts against a number the author chose is a check that can be
// satisfied by choosing a smaller number.
//
// This is not a gate reading its expectation out of the artifact it grades.
// theme.json decides only HOW MANY block types are on the hook. Whether each
// one is exercised, and what colour it is painted in, is decided entirely by
// what the browser renders. A fragment that styles ten blocks and renders none
// of them fails harder here, not easier.
// ---------------------------------------------------------------------------

const THEME_JSON_PATH = resolve(fileURLToPath(new URL('../themes/groves/theme.json', import.meta.url)));

function readStyledBlocks() {
  let text = null;
  try {
    text = fs.readFileSync(THEME_JSON_PATH, 'utf8');
  } catch (err) {
    return { keys: null, source: THEME_JSON_PATH, why: `${THEME_JSON_PATH} could not be read at all: ${err.message}` };
  }
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (err) {
    return { keys: null, source: THEME_JSON_PATH, why: `${THEME_JSON_PATH} is ${text.length} byte(s) and is not valid JSON: ${err.message}` };
  }
  const styles = json !== null && typeof json === 'object' && json.styles !== null && typeof json.styles === 'object' ? json.styles : null;
  const blocks = styles !== null && styles.blocks !== null && typeof styles.blocks === 'object' && !Array.isArray(styles.blocks) ? styles.blocks : null;
  if (blocks === null) {
    return { keys: null, source: THEME_JSON_PATH, why: `${THEME_JSON_PATH} parses as JSON but declares no styles.blocks object, so there is no set of styled block types to count against` };
  }
  return { keys: Object.keys(blocks), source: THEME_JSON_PATH, why: '' };
}

const STYLED_BLOCKS = readStyledBlocks();

// The blocks this theme styled BEFORE this rung. They are EXEMPT from the
// "must be exercised somewhere in this set" limb, and the exemption is counted
// and printed in the denominator rather than taken quietly: a quote, a
// pullquote and a code block may legitimately appear on none of these six
// pages, and failing this rung for that would be a red an implementer can only
// close by pushing a pullquote onto a compliance page.
// They are still GRADED for colour wherever they do render.
//
// NARROWED by the look pass. THE OLD LIST, quoted, carried a fifth name:
//
//   'candypress/sweet-hours',   <- REMOVED
//
// That pass deliberately deletes the `candypress/sweet-hours` block style from
// theme.json, because this theme renders that block nowhere and never could.
// Once the style is gone, an exemption naming it excuses NOTHING: it names a
// block nobody styles, and the control rod at the foot of this file says so in
// exactly those words and fails on it.
//
// THIS NARROWS THE ROD AND CANNOT WIDEN IT, and the direction is worth
// stating plainly because "removing a line from an exemption list" is the
// shape of a great many softenings. An exemption list only ever SUBTRACTS
// from the set a contract counts over. Taking a name out of it puts a block
// BACK into that set, so every block still named here is still excused and
// nothing that was previously judged has stopped being judged. The one block
// affected is one that will no longer exist to judge. If this removal were
// made and the style were NOT deleted, the contract would count over that
// block and fail, which is the opposite of a softening.
const PRE_EXISTING_STYLED_BLOCKS = [
  'core/code',
  'core/pullquote',
  'core/quote',
  'core/separator',
];

// ---------------------------------------------------------------------------
// THE SECOND KIND OF EXEMPTION, AND THE EVIDENCE EVERY ONE OF THEM CARRIES.
//
// The list above excuses blocks by their HISTORY: the theme styled them before
// this rung. This one excuses three blocks by a FACT ABOUT THE WORLD, and it is
// the more dangerous of the two, because "this block is fine really" is what
// every softening sounds like. So no entry here is a sentence. Each one names
// the evidence that makes it true, that evidence is printed in the judgement's
// own denominator so no reader can miss what was excused, and a control rod at
// the foot of this file goes and READS the named artifact. An exemption whose
// evidence stops being true stops being an exemption.
//
// Three kinds, and they are excused for three different reasons:
//
//   kind 'route'      - the block really renders, on a route this six page set
//                       does not cover. The entry names the route AND the file
//                       that declares the block, and the route must NOT be one
//                       the set covers: an exemption for a page the rod already
//                       looks at excuses a block that really did render nowhere.
//
//   kind 'forbidden'  - another rod on this project asserts the block renders
//                       ZERO times, so demanding it be exercised here would ask
//                       the implementer to satisfy two contracts that cannot
//                       both hold. The entry quotes that rod by file and line.
//
//   kind 'empty-data' - the block renders on a route this set DOES cover, it is
//                       in the DOM on that page, and it paints nothing, because
//                       the DATA behind it is empty. This is a live style over
//                       empty content and not a dead style, and the two look
//                       identical to a rod that only counts visible elements.
//                       The entry names the file that declares it and quotes
//                       the MEASUREMENT of the empty data.
//
// THE THIRD KIND IS THE DANGEROUS ONE, so read what stops it swallowing the
// defect this whole judgement exists to catch. A dead style, the thing this
// contract is for, is a style declared over markup NO TEMPLATE RENDERS: nothing
// carrying that block's class reaches the document at all. An empty-data
// exemption is REFUSED unless elements carrying the block's own class are
// really in the DOM across the set, and that count is taken from the reading
// rather than from the entry, so the exemption cannot be written into being
// true. A block that emitted nothing anywhere is caught with this exemption
// exactly as it is caught without it, and a control rod below drives that case
// rather than asserting it.
//
// WHY core/post-excerpt IS EXCUSED THIS WAY AND NOT SOME EASIER WAY. It is
// declared in themes/groves/templates/search.html and this set measures that
// template's route at /?s=framing, so there is no route to name and no rod
// forbidding it: the first two kinds are genuinely unavailable to it, and an
// exemption forced into one of them would have been backed by convenience. The
// measurement below is what settled it. The block is IN the search page's DOM
// and paints nothing because every seeded project post is empty, and the
// obvious alternative, deleting the block's style from theme.json, is REFUSED:
// that style is the only reason the client's first job description will not be
// painted in the user agent's colours on a near black ground, which is the
// exact defect this rod exists to prevent, and it would collide with the theme
// law that the client must be able to add a job without a developer.
const EXERCISED_ELSEWHERE = [
  {
    block: 'core/post-featured-image',
    kind: 'route',
    route: '/projects/{slug}/',
    declaredIn: 'themes/groves/templates/single-project.html',
    why: 'a featured image renders on a job page and on the archive card, and this rung\'s six page set is four compliance and content pages, the 404 and the search results; the job pages are the gallery rung\'s set and are measured there',
  },
  {
    block: 'core/query-pagination',
    kind: 'forbidden',
    rod: 'tests-live/gallery-surfaces.test.mjs:1206',
    quote: 'no pagination renders today, because six jobs do not fill a page',
    why: 'that rod PASSES today by asserting the archive renders zero pagination elements, and it also asserts the template must keep declaring the block so the grid still works when the client adds a seventh job; demanding this rod see one render would ask an implementer to shrink the page size until a control appeared that goes nowhere, which is contorting the design so a contract can watch itself pass',
  },
  {
    block: 'core/post-excerpt',
    kind: 'empty-data',
    declaredIn: 'themes/groves/templates/search.html',
    // The measurement, quoted so a reader can retake it rather than believe it.
    measured: 'every one of the eight seeded project posts carries post_content of exactly 1 byte, read with `wp post list --post_type=project --field=ID | while read id; do wp post get $id --field=post_content | wc -c; done`, which printed 1 for posts 30, 32, 34, 36, 38, 40, 42 and 44; and `curl -s \'http://localhost:8080/?s=framing\' | grep wp-block-post-excerpt` returns `<div class="wp-block-post-excerpt"><p class="wp-block-post-excerpt__excerpt"> </p></div>`, an element that is in the DOM and encloses one collapsing space, so it lays out at zero height and paints nothing',
    why: 'this is a LIVE style over EMPTY DATA and not a dead style: the search results template really renders the block on a route this set measures, and it paints nothing only because no seeded job carries a description yet. It WILL paint the moment the client writes one, and that is precisely why the style must stay: without it the client\'s first job description renders in the user agent\'s colours on a near black ground, which is the defect this contract exists to prevent, and removing the style to close this red would break the theme law that the client can add a job without a developer',
  },
];

// What a block renders as, so the probe can find it in the page. The class is
// DERIVED from the block name, because that is what WordPress emits for every
// core block, and the hints are ADDITIVE ONLY: they widen what counts as an
// instance so that a block WordPress renders without a class of its own (a
// list item, a rule) is still found. Nothing here narrows anything, so no
// styled block can be exempted from the exercise limb by an omission in this
// map, only made harder to miss.
const BLOCK_ELEMENT_HINTS = {
  'core/list': ['ul', 'ol'],
  'core/list-item': ['li'],
  'core/table': ['table'],
  'core/separator': ['hr'],
  'core/details': ['details'],
  'core/button': ['.wp-block-button__link'],
  'core/buttons': ['.wp-block-button'],
  'core/search': ['form[role="search"]'],
  'core/image': ['img'],
  'core/heading': ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  'core/paragraph': ['p'],
  'core/code': ['pre', 'code'],
  'core/preformatted': ['pre'],
  'core/quote': ['blockquote'],
  'core/pullquote': ['blockquote'],
};

const blockClassOf = (name) => {
  const raw = String(name);
  const [ns, slug] = raw.includes('/') ? [raw.slice(0, raw.indexOf('/')), raw.slice(raw.indexOf('/') + 1)] : ['core', raw];
  const part = ns === 'core' ? slug : `${ns}-${slug}`;
  return `.wp-block-${part.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
};

// `classSelector` is the block's OWN class and nothing else. It is carried
// separately from `selectors` because the two are used in two different places:
// inside <main> a block is looked for by class OR by tag hint, and outside
// <main> it is looked for by class alone. See the probe loop for the argument.
const probesFor = (keys) => keys.map((block) => ({
  block,
  classSelector: blockClassOf(block),
  selectors: [blockClassOf(block), ...(Object.prototype.hasOwnProperty.call(BLOCK_ELEMENT_HINTS, block) ? BLOCK_ELEMENT_HINTS[block] : [])],
}));

const BLOCK_PROBES = probesFor(Array.isArray(STYLED_BLOCKS.keys) ? STYLED_BLOCKS.keys : []);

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
  const profile = await mkdtemp(join(tmpdir(), 'groves-pages-'));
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
    assert.fail(`could not launch headless Chrome at ${CHROME}: ${failure.message}. This rod does not skip: a page that was never rendered is a failed measurement, not an excused one. Install Chrome or point CHROME_BIN at a binary, then run this file again.`);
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
// the top before anything is measured. The load event fires BEFORE raster: a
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
// site 301s silently to a page of the same name rather than refusing, and to a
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
      headers: { 'user-agent': 'groves-live-pages-rod' },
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
    assert.fail(`the stack at ${BASE_URL} did not answer ${target}: ${failure.message}. This rod does not skip: an unmeasured page is a failed measurement, not an excused one. Boot the stack ("docker compose up -d") or point GROVES_BASE_URL at a running one, then run this file again.`);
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

const PAGE_SNAPSHOT = (config) => {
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
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && norm(n.nodeValue) !== '');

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
  const backdropOf = (el, includeSelf) => {
    for (let n = includeSelf ? el : el.parentElement; n !== null && n !== document.documentElement.parentElement; n = n.parentElement) {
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
    .filter((el) => ownText(el) && visible(el));
  const contrast = textElements.map((el, index) => {
    const cs = getComputedStyle(el);
    const fg = parseColor(cs.color);
    // The walk STARTS at the element itself: a run of text painted on its own
    // background colour is painted on that colour, and a rod that skipped to
    // the parent would grade cream on near black and print a confident pass
    // over a heading rendering cream on cream at 1:1.
    const back = backdropOf(el, true);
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

  // Every run of text the page paints, kept long enough to read a claim in.
  // The claim scans below are stated PER RUN and never over the whole page,
  // because two true sentences in two different blocks are not one false one.
  const runs = textElements.map((el) => ({ tag: tagOf(el), text: fold(norm(el.textContent)).slice(0, 300) }));

  // --- images, and whether they PAINTED ------------------------------------
  const imgEls = [...root.querySelectorAll('img')];
  const images = imgEls.map((img, index) => {
    const r = img.getBoundingClientRect();
    return {
      index,
      src: String(img.currentSrc || img.getAttribute('src') || '(no source at all)').slice(-72),
      naturalWidth: Number(img.naturalWidth) || 0,
      naturalHeight: Number(img.naturalHeight) || 0,
      complete: Boolean(img.complete),
      width: round1(r.width),
      height: round1(r.height),
      top: round1(r.top),
      left: round1(r.left),
      alt: String(img.getAttribute('alt') === null ? '(no alt attribute)' : img.getAttribute('alt')).slice(0, 60),
    };
  });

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
  // a component, where the left edge belongs to that component. Selection is
  // by tag name and by nothing else: this rod never picks its subjects by the
  // edge it is about to judge them on.
  const sectionEls = main === null ? [] : [...main.querySelectorAll('h1, h2')].filter((h) => visible(h) && norm(h.textContent) !== '');
  const headings = sectionEls.map((h, index) => {
    const r = h.getBoundingClientRect();
    const cs = getComputedStyle(h);
    const boxLeft = round1(r.left + parseFloat(cs.borderLeftWidth || '0') + parseFloat(cs.paddingLeft || '0'));
    return {
      index,
      level: tagOf(h),
      text: norm(h.textContent).slice(0, 44),
      boxLeft,
      width: round1(r.width),
      top: round1(r.top),
      bottom: round1(r.bottom),
      band: bandOf(h),
    };
  });

  // --- heading to plate pairs, formed WITHOUT looking at the gap -----------
  //
  // A pair is (a heading, the FIRST element after it in DOCUMENT ORDER that is
  // not one of its own descendants, is big enough for a reader to see, and
  // overlaps it horizontally). Document order and horizontal overlap are both
  // independent of the vertical gap, so a heading painted on top of the thing
  // beneath it yields a NEGATIVE gap here and is caught. Filtering candidates
  // by "sits below the heading" would have made every gap non negative by
  // construction, which is a gate selecting by the value it guards. The
  // horizontal overlap condition is what keeps a heading in column one from
  // being paired with a card in column two of the same row, and the minimum
  // size is what keeps a one pixel screen reader label from being treated as
  // the thing a reader sees beneath a heading.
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

  // --- the reading column, and whether the primary heading agrees with it ---
  //
  // Members are selected by WIDTH and judged on their LEFT edge, which are
  // different quantities, so this never selects by the value it guards. A wide
  // or full bleed band is a deliberate different measure and is excluded by
  // that width test rather than by a class name this rod invented. The element
  // CONTAINING the primary heading is excluded too: comparing a heading to its
  // own wrapper is a comparison that can only ever agree.
  const h1El = main === null ? null : [...main.querySelectorAll('h1')].find((h) => visible(h) && norm(h.textContent) !== '') || null;
  const h1Box = h1El === null ? null : (() => {
    const r = h1El.getBoundingClientRect();
    const cs = getComputedStyle(h1El);
    return {
      text: norm(h1El.textContent).slice(0, 44),
      left: round1(r.left + parseFloat(cs.borderLeftWidth || '0') + parseFloat(cs.paddingLeft || '0')),
      width: round1(r.width),
    };
  })();
  const columnMembers = main === null ? [] : [...main.children]
    .filter((el) => !['script', 'style', 'noscript', 'template'].includes(tagOf(el)))
    .filter((el) => visible(el))
    .map((el) => {
      const r = el.getBoundingClientRect();
      return {
        tag: tagOf(el),
        className: classOf(el),
        left: round1(r.left),
        width: round1(r.width),
        height: round1(r.height),
        holdsPrimaryHeading: h1El !== null && el.contains(h1El),
        sample: norm(el.textContent).slice(0, 40) || `<${tagOf(el)}>`,
      };
    })
    .filter((m) => m.width >= MIN_PARTNER_PX && m.height >= MIN_PARTNER_PX);

  // --- the measure: characters per line, from the line boxes themselves ----
  //
  // Chars per line is computed as the WIDEST line box divided by the mean
  // character advance, and NOT as the character count divided by the number of
  // lines. The second is what a naive rod does and it prints a false red on
  // every paragraph whose last line is short: three full lines and a two word
  // widow average out well below the floor while the column itself is fine.
  // The first measures the column's capacity, which is what the rule is about.
  // TWO DIFFERENT POPULATIONS, AND THE DIFFERENCE IS THE WHOLE POINT. The
  // paragraphs COUNTED are every one the document lays out and does not hide,
  // whatever their height. The paragraphs MEASURED for line length are the
  // ones with a visible box. Measured on this box: a paragraph carrying only
  // whitespace has a full width and a height of ZERO, because its inline
  // content collapses away and no line box is generated. Counting through the
  // visibility filter therefore made the empty paragraph limb unable to fire
  // at all, which is a limb that looks exactly like a healthy green. That
  // empty line is what a binding over a key this project holds no value for
  // renders as, and it is the shape this rod exists to catch.
  const paragraphAll = main === null ? [] : [...main.querySelectorAll('p')].filter((p) => {
    const cs = getComputedStyle(p);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  });
  const paragraphEls = paragraphAll.filter((p) => visible(p));
  const paragraphs = paragraphAll.map((p) => ({ text: norm(p.textContent) }));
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

  // --- core blocks, and whether the BROWSER coloured them ------------------
  //
  // Subjects are selected by TAG NAME. A list, a table, a control, a rule and
  // a details block are the elements a block theme leaks through, because a
  // form control inherits neither colour nor family and an unstyled rule is
  // ruled in a grey nobody chose. Their colours are then read and compared
  // against the user agent's own, which is a different quantity from the one
  // the subjects were selected on.
  const UA_TAGS = ['ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'button', 'input', 'select', 'textarea', 'hr', 'details', 'summary'];
  const uaSubjects = main === null ? [] : [...main.querySelectorAll(UA_TAGS.join(', '))]
    .filter((el) => visible(el))
    .slice(0, 400)
    .map((el) => {
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      const borders = [
        ['border-top', parseFloat(cs.borderTopWidth || '0'), cs.borderTopColor],
        ['border-bottom', parseFloat(cs.borderBottomWidth || '0'), cs.borderBottomColor],
        ['border-left', parseFloat(cs.borderLeftWidth || '0'), cs.borderLeftColor],
        ['border-right', parseFloat(cs.borderRightWidth || '0'), cs.borderRightColor],
      ].filter(([, w]) => w > 0).map(([side, w, color]) => ({ side, width: round1(w), color: String(color) }));
      return {
        tag: tagOf(el),
        className: classOf(el),
        sample: norm(el.textContent).slice(0, 36) || `<${tagOf(el)}>`,
        color: String(cs.color),
        backgroundColor: String(cs.backgroundColor),
        borders,
        width: round1(r.width),
        height: round1(r.height),
      };
    });

  // --- the blocks the theme declares it styles, and what they render as ----
  //
  // The probe list is HANDED IN, derived from themes/groves/theme.json on the
  // node side, and is never typed here. For each styled block type this counts
  // how many instances the page really renders and reads the colours of each
  // one and of the parts inside it a user agent paints on its own (a list
  // item, a cell, a field, a control, a summary). Selection is by SELECTOR and
  // the judgement is about COLOUR, which are different quantities, so this
  // never selects by the value it guards.
  const PAINTED_PART_TAGS = ['li', 'th', 'td', 'input', 'button', 'select', 'textarea', 'summary', 'a', 'code', 'cite', 'caption'];
  const paintOf = (el, block, role, selector) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const borders = [
      ['border-top', parseFloat(cs.borderTopWidth || '0'), cs.borderTopColor],
      ['border-bottom', parseFloat(cs.borderBottomWidth || '0'), cs.borderBottomColor],
      ['border-left', parseFloat(cs.borderLeftWidth || '0'), cs.borderLeftColor],
      ['border-right', parseFloat(cs.borderRightWidth || '0'), cs.borderRightColor],
    ].filter(([, w]) => w > 0).map(([side, w, color]) => ({ side, width: round1(w), color: String(color) }));
    return {
      block,
      role,
      selector,
      tag: tagOf(el),
      className: classOf(el),
      sample: norm(el.textContent).slice(0, 36) || `<${tagOf(el)}>`,
      color: String(cs.color),
      backgroundColor: String(cs.backgroundColor),
      borders,
      width: round1(r.width),
      height: round1(r.height),
    };
  };
  // TWO POPULATIONS, AND THE DIFFERENCE BETWEEN THEM IS A REPAIR.
  //
  // "Is this block EXERCISED" and "is this rendered block painted by the theme
  // or by the browser" are two different questions, and they were being asked
  // over one population scoped to <main>. That scope is right for the second
  // and WRONG for the first: a header navigation and a site title render on
  // every page in the set, OUTSIDE <main>, and were being reported as blocks
  // that "render NOWHERE". A styled block a reader meets on every single page
  // is the opposite of a dead style, and a rod that calls it dead is measuring
  // the wrong thing.
  //
  //   roots        - inside <main>, matched by the block class OR by the tag
  //                  hints, exactly as before. This is the PAINT population,
  //                  and it is deliberately left exactly where it was: the
  //                  colour limb is not part of this repair, and widening a
  //                  grading population is a separate decision that must be
  //                  argued on its own rather than smuggled in beside a scope
  //                  fix.
  //   outsideRoots - everything OUTSIDE <main>, matched by the block's OWN
  //                  CLASS and never by a tag hint. That restriction is the
  //                  point: the hints exist to catch a block WordPress renders
  //                  without a class of its own, and applied to a whole
  //                  document they would let a header logo answer for
  //                  core/image, a nav list answer for core/list and a masthead
  //                  answer for core/heading. Outside the graded region only
  //                  the unambiguous evidence counts, so this repair widens
  //                  WHERE the rod looks without widening WHAT satisfies it.
  //
  // `inDomAnywhere` counts elements carrying the block's own class WITHOUT the
  // visibility filter, because "the block emitted nothing at all" and "the
  // block emitted an element that paints nothing" send an implementer to two
  // different places, and a rod that collapses them into one zero says neither.
  const probes = Array.isArray(config.blockProbes) ? config.blockProbes : [];
  const blockInstances = [];
  const blockCounts = [];
  for (const probe of probes) {
    const selectors = Array.isArray(probe.selectors) ? probe.selectors.filter((s) => typeof s === 'string' && s !== '') : [];
    const selector = selectors.join(', ');
    const classSelector = typeof probe.classSelector === 'string' && probe.classSelector !== '' ? probe.classSelector : (selectors.length > 0 ? selectors[0] : '');
    let roots = [];
    if (main !== null && selector !== '') {
      try {
        roots = [...main.querySelectorAll(selector)].filter((el) => visible(el));
      } catch {
        roots = [];
      }
    }
    let outsideRoots = [];
    let inDomAnywhere = 0;
    if (classSelector !== '') {
      try {
        const all = [...document.querySelectorAll(classSelector)];
        inDomAnywhere = all.length;
        outsideRoots = all.filter((el) => visible(el) && (main === null || (el !== main && !main.contains(el))));
      } catch {
        outsideRoots = [];
        inDomAnywhere = 0;
      }
    }
    let painted = 0;
    for (const el of roots.slice(0, 120)) {
      blockInstances.push(paintOf(el, probe.block, 'the block itself', selector));
      painted += 1;
      const inner = [...el.querySelectorAll(PAINTED_PART_TAGS.join(', '))].filter((x) => visible(x)).slice(0, 40);
      for (const x of inner) {
        blockInstances.push(paintOf(x, probe.block, 'a part of it the user agent paints on its own', selector));
        painted += 1;
      }
    }
    blockCounts.push({
      block: probe.block,
      selector,
      classSelector,
      rendered: roots.length,
      renderedOutsideMain: outsideRoots.length,
      renderedAnywhere: roots.length + outsideRoots.length,
      inDom: inDomAnywhere,
      painted,
    });
  }

  // --- the search field ----------------------------------------------------
  const fieldEls = [...new Set([
    ...document.querySelectorAll('input[type="search"]'),
    ...document.querySelectorAll('input[name="s"]'),
    ...document.querySelectorAll('form[role="search"] input[type="text"]'),
    ...document.querySelectorAll('.wp-block-search input'),
  ])].filter((el) => visible(el));
  const searchFields = fieldEls.map((el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const fg = parseColor(cs.color);
    const back = backdropOf(el, true);
    const family = String(cs.fontFamily || '').split(',')[0].replace(/["']/g, '').trim();
    return {
      tag: tagOf(el),
      type: String(el.getAttribute('type') || '(no type attribute)'),
      inMain: main !== null && main.contains(el),
      color: String(cs.color),
      backgroundColor: String(cs.backgroundColor),
      resolvedBackground: back.color === null ? null : `rgb(${back.color.r}, ${back.color.g}, ${back.color.b})`,
      resolvedFrom: back.color === null ? back.why : back.source,
      firstFamily: family === '' ? '(no font family at all)' : family,
      width: round1(r.width),
      height: round1(r.height),
      ratio: fg === null || fg.a !== 1 || back.color === null ? null : contrastOf(fg, back.color),
      placeholder: String(el.getAttribute('placeholder') || '').slice(0, 40),
    };
  });

  // --- links out of main, and results that are really results --------------
  const siteOrigin = String(config.origin || '');
  const sameOrigin = (href) => {
    let u = null;
    try { u = new URL(href, document.baseURI); } catch { return null; }
    if (u.origin !== siteOrigin && u.origin !== window.location.origin) return null;
    return `${u.pathname}${u.search}`;
  };
  const anchors = main === null ? [] : [...main.querySelectorAll('a[href]')];
  const mainLinks = [];
  for (const a of anchors) {
    const target = sameOrigin(a.getAttribute('href') || '');
    if (target === null) continue;
    mainLinks.push({ target, text: norm(a.textContent).slice(0, 44), inHeading: a.closest('h1, h2, h3, h4, h5, h6') !== null });
  }

  const paragraphTexts = paragraphs.map((p) => p.text);
  return {
    viewport: { innerWidth: window.innerWidth, innerHeight: window.innerHeight, scrollY: window.scrollY, documentHeight: document.documentElement.scrollHeight },
    mainPresent: main !== null,
    documentTitle: String(document.title || '').slice(0, 120),
    mainText: fold(norm(main === null ? '' : (main.innerText || main.textContent || ''))).slice(0, 6000),
    bodyText: fold(norm(document.body ? (document.body.innerText || '') : '')).slice(0, 8000),
    pageBackground,
    runs,
    images,
    headings,
    h1: h1Box,
    pairs,
    unpairedHeadings,
    columnMembers,
    paragraphTotal: paragraphTexts.length,
    paragraphsNonEmpty: paragraphTexts.filter((t) => t !== '').length,
    paragraphsEmpty: paragraphTexts.filter((t) => t === '').length,
    paragraphSamples: paragraphTexts.filter((t) => t !== '').slice(0, 8).map((t) => t.slice(0, 60)),
    measures,
    uaSubjects,
    blockInstances,
    blockCounts,
    searchFields,
    mainLinks,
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
  const snapshot = await browser.evaluate(PAGE_SNAPSHOT, {
    kind: config.kind || 'page',
    origin: new URL(BASE_URL).origin,
    bodyCopyMinChars: BODY_COPY_MIN_CHARS,
    bodyCopyMaxPx: BODY_COPY_MAX_PX,
    // The real page set is probed with the block types themes/groves/theme.json
    // really declares. A control rod hands its own probe list so it can drive
    // the same judgement over a fixture whose styled set it controls.
    blockProbes: Array.isArray(config.blockProbes) ? config.blockProbes : BLOCK_PROBES,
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
    kind: config.kind || 'page',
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

// The whole page set, at both viewports, read ONCE and shared by every LOOK
// contract below. Twelve navigations is the price of stating a contract over a
// set instead of over one url, and it is the price this rung exists to pay.
let PAGE_SET_READINGS = null;

async function readPageSet() {
  if (PAGE_SET_READINGS !== null) return PAGE_SET_READINGS;
  const readings = [];
  for (const entry of PAGE_SET) {
    for (const viewport of VIEWPORTS) {
      readings.push(await snapshotAt(`${BASE_URL}${entry.path}`, viewport, `${entry.label} (${entry.path})`, {
        kind: entry.kind,
        path: entry.path,
      }));
    }
  }
  PAGE_SET_READINGS = readings;
  return readings;
}

// Every LOOK judgement takes the set through this door, so a set that quietly
// shrank is a failure and never a quieter green.
function assertSetShape(readings) {
  const paths = [...new Set(PAGE_SET.map((p) => p.path))];
  assert.equal(paths.length, PAGE_SET_SIZE, `CONTRACT: the page set this rung's look is stated over is exactly ${PAGE_SET_SIZE} distinct pages, the four mapped pages plus the 404 plus the search results page. WORLD: the set declares ${paths.length} distinct path(s): ${paths.join(', ')}. FAILURE: a look contract measured over a set that shrank prints the same green as one measured over the whole site.`);
  assert.equal(readings.length, PAGE_SET_SIZE * VIEWPORTS.length, `CONTRACT: every one of the ${PAGE_SET_SIZE} pages is read at both ${vpLabel(NARROW)} and ${vpLabel(WIDE)}, so ${PAGE_SET_SIZE * VIEWPORTS.length} readings exist. WORLD: ${readings.length} reading(s) were taken. FAILURE: a page or a viewport that was never read cannot fail, and an untaken measurement is not a passed one.`);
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

// ===========================================================================
// Pure judgements. Every one reports its own denominator, every one fails
// loudly when it examined nothing, and not one of them selects the things it
// examines by the value it is guarding.
// ===========================================================================

// --- S1: a page that renders its title and nothing else ---------------------

function judgeBodyContentRaw(readings, minimum) {
  if (readings.length === 0) return { ok: false, message: 'a body content check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  let paragraphsSeen = 0;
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
    paragraphsSeen += total;
    if (nonEmpty < minimum) {
      const shown = nonEmpty === 0 ? 'not one line of body copy' : `only ${nonEmpty}: ${reading.paragraphSamples.map((s) => JSON.stringify(s)).join(', ')}`;
      failures.push(`${at(reading)} renders ${total} paragraph(s) under <main>, ${shown}, where ${minimum} non empty paragraph(s) are the floor. This is the defect: the page falls through to the generic page template and renders a title on an empty page`);
    }
    if (empty > 0) {
      failures.push(`${at(reading)} renders ${empty} of its ${total} paragraph(s) as whitespace only, which is what a binding over a key this project holds no value for looks like to a reader`);
    }
  }
  const denominator = `examined ${examined} reading(s) over ${new Set(readings.map((r) => r.label)).size} distinct page(s), across ${paragraphsSeen} rendered paragraph(s) under <main>`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: each of these pages renders REAL CONTENT and not a title on an empty page: at least ${minimum} non empty body paragraph(s) inside <main>, and no paragraph rendering whitespace only. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0 || paragraphsSeen === 0) {
    return { ok: false, message: `CONTRACT: a body content check reads real rendered paragraphs. WORLD: ${denominator}. FAILURE: nothing was counted, and a count over nothing is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every page carries at least ${minimum} non empty paragraph(s) and none renders a whitespace only one` };
}
const judgeBodyContent = sealed('judgeBodyContent', judgeBodyContentRaw);

// --- S2: the designed 404, told apart from the generic index fallback -------
//
// NOT BY THE STATUS CODE. The generic fallback answers 404 for an impossible
// url exactly as a designed template does, so a rod that grades the status
// alone is already green over the undesigned page this rung exists to replace.
// It is told apart by what only a designed 404 carries: a primary heading with
// text inside main, a way onward a reader can click, and the ABSENCE of the
// index fallback's own sentence.

function judgeDesignedNotFoundRaw(readings, response, realResponse, fallbackMark, minWaysOnward) {
  if (readings.length === 0) return { ok: false, message: 'a 404 check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  for (const reading of readings) {
    viewportOf(reading);
    examined += 1;
    if (!reading.mainPresent) {
      failures.push(`${at(reading)} renders no <main> region at all`);
      continue;
    }
    const h1 = reading.h1;
    if (h1 === null || h1 === undefined || String(h1.text || '') === '') {
      failures.push(`${at(reading)} renders no h1 carrying text inside <main>, which is exactly what the generic index fallback renders: it lists post titles as h2 links, or a single sentence, and never a primary heading of its own`);
    }
    if (String(reading.mainText || '').includes(fallbackMark)) {
      failures.push(`${at(reading)} renders the generic index fallback's own sentence ${JSON.stringify(fallbackMark)}, so this url fell through to templates/index.html rather than reaching a designed 404`);
    }
    const links = Array.isArray(reading.mainLinks) ? reading.mainLinks : [];
    if (links.length < minWaysOnward) {
      failures.push(`${at(reading)} offers ${links.length} link(s) out of <main> where ${minWaysOnward} are the floor, so a visitor who mistyped a url lands on a page with no road back to the work`);
    }
  }
  const status = response && typeof response.status === 'number' ? response.status : 0;
  if (status !== 404) {
    failures.push(`the impossible url answered HTTP ${status} rather than 404, so a page that does not exist is being served as though it does, and every other limb of this contract is satisfiable for the wrong reason`);
  }
  const realStatus = realResponse && typeof realResponse.status === 'number' ? realResponse.status : 0;
  if (realStatus !== 200) {
    failures.push(`the must-exist control answered HTTP ${realStatus} rather than 200, so this comparison proves nothing about routing: a site refusing everything also refuses an impossible url`);
  }
  if (response && realResponse && response.body === realResponse.body) {
    failures.push('the impossible url and a real page answered byte identical bodies, so there is no routing distinction here to measure at all');
  }
  const denominator = `examined ${examined} reading(s) of the impossible url, its HTTP response (${response ? describeResponse(response) : 'no response at all'}) and one real page's (${realResponse ? describeResponse(realResponse) : 'no response at all'})`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: an impossible url renders the DESIGNED 404 template and not the generic index fallback. The tell is never the status code, because the fallback answers 404 too: it is a primary heading with text, at least ${minWaysOnward} way(s) onward, and none of the fallback's own copy. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  return { ok: true, message: `${denominator}: it answers 404, carries its own primary heading and a way onward, differs from a real page, and none of the generic fallback's copy reaches it` };
}
const judgeDesignedNotFound = sealed('judgeDesignedNotFound', judgeDesignedNotFoundRaw);

// --- S3: search that works ---------------------------------------------------
//
// The must-not-exist half is a comparison rather than a count. An honest no
// results page is allowed to carry links: pointing a reader at the trades is
// the whole job of one. So "the search found something" is stated as "the hit
// page links at least one url the miss page does NOT link", which is true of a
// working search and false of a template that renders the same furniture
// whatever it was asked.

function judgeSearchRaw(hitReadings, missReadings, followed, hitWord) {
  if (hitReadings.length === 0 || missReadings.length === 0) {
    return { ok: false, message: `a search check handed ${hitReadings.length} hit reading(s) and ${missReadings.length} miss reading(s) cannot compare them, and an empty comparison is not a pass` };
  }
  const failures = [];
  let compared = 0;
  let resultsSeen = 0;
  for (const hit of hitReadings) {
    viewportOf(hit);
    const miss = missReadings.find((m) => vpLabel(viewportOf(m)) === vpLabel(viewportOf(hit)));
    if (miss === undefined) {
      failures.push(`${at(hit)} has no miss page reading at the same viewport to be compared against`);
      continue;
    }
    compared += 1;
    if (!hit.mainPresent) failures.push(`${at(hit)} renders no <main> region at all`);
    if (!miss.mainPresent) failures.push(`${at(miss)} renders no <main> region at all`);
    const hitTargets = (Array.isArray(hit.mainLinks) ? hit.mainLinks : []).map((l) => l.target);
    const missTargets = new Set((Array.isArray(miss.mainLinks) ? miss.mainLinks : []).map((l) => l.target));
    const results = [...new Set(hitTargets.filter((t) => !missTargets.has(t)))];
    resultsSeen += results.length;
    if (results.length === 0) {
      failures.push(`${at(hit)} for the word ${JSON.stringify(hitWord)} links ${hitTargets.length} url(s) under <main> and NOT ONE of them is absent from the no results page, so this page is the same furniture whatever it was asked and no result reached the reader`);
    }
    if (miss.paragraphsNonEmpty < 1) {
      failures.push(`${at(miss)} renders ${miss.paragraphTotal} paragraph(s) under <main> and none of them carries a word, so a reader who searched for nothing that exists is told nothing at all`);
    }
    if ((Array.isArray(miss.mainLinks) ? miss.mainLinks : []).length < 1) {
      failures.push(`${at(miss)} offers no link out of <main>, so a search that found nothing is a dead end rather than a designed state`);
    }
    if ((Array.isArray(miss.searchFields) ? miss.searchFields : []).length < 1) {
      failures.push(`${at(miss)} renders no search field, so a reader whose first search missed cannot make a second one without going back`);
    }
  }
  if (followed === null || followed === undefined || typeof followed.status !== 'number') {
    failures.push('no result link was followed at all, so "the search links a real url" was never measured');
  } else if (followed.status !== 200) {
    failures.push(`the first result link ${followed.path} answered ${describeResponse(followed)} rather than 200, so the search returned a link to a page that is not there`);
  }
  const denominator = `compared ${compared} hit and miss reading pair(s) across ${scopeOf(hitReadings)}, over ${resultsSeen} url(s) the hit page links and the miss page does not, and followed ${followed && followed.path ? followed.path : 'no result link'}`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: a search for ${JSON.stringify(hitWord)}, a word this site really carries, returns at least one result linking a url that itself answers 200; and a search for a string no record can carry returns a DESIGNED no results state that tells the reader, offers a way onward and lets them search again, rather than a broken page. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (compared === 0) {
    return { ok: false, message: `CONTRACT: the hit page and the miss page are compared at every viewport. WORLD: ${denominator}. FAILURE: no pair was compared, and an untaken comparison is not a passed one.` };
  }
  return { ok: true, message: `${denominator}: the search returns results that the no results page does not carry, the first of them answers 200, and the miss page is designed rather than broken` };
}
const judgeSearch = sealed('judgeSearch', judgeSearchRaw);

// --- S3 and S4: the field itself, which is where a block theme leaks --------

function judgeSearchFieldRaw(readings, themeFamilies, uaColours, minHeight, floor) {
  if (readings.length === 0) return { ok: false, message: 'a search field check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let examined = 0;
  const uaValues = new Map(uaColours.map((c) => [c.value, c.why]));
  for (const reading of readings) {
    viewportOf(reading);
    const fields = Array.isArray(reading.searchFields) ? reading.searchFields : [];
    if (fields.length === 0) {
      failures.push(`${at(reading)} renders no search field at all, so there is nothing for a reader to search from and nothing here to grade`);
      continue;
    }
    for (const f of fields) {
      examined += 1;
      const who = `${at(reading)}: the <${f.tag} type=${f.type}> search field`;
      if (!themeFamilies.includes(f.firstFamily)) {
        failures.push(`${who} renders in ${JSON.stringify(f.firstFamily)}, which is none of the ${themeFamilies.length} faces this theme declares (${themeFamilies.join(', ')}). A form control inherits no font family, so this is the user agent's own face sitting inside a page set in the theme's`);
      }
      if (uaValues.has(f.color)) {
        failures.push(`${who} paints its text ${f.color}, ${uaValues.get(f.color)}`);
      }
      if (uaValues.has(f.backgroundColor)) {
        failures.push(`${who} paints its background ${f.backgroundColor}, ${uaValues.get(f.backgroundColor)}`);
      }
      if (f.ratio === null) {
        failures.push(`${who} paints text ${f.color} on a background this rod could not resolve (${f.resolvedFrom}), so what a reader can read in it was never measured`);
      } else if (f.ratio < floor) {
        failures.push(`${who} paints ${f.color} on ${f.resolvedBackground} at ${f.ratio}:1, below the ${floor}:1 a person typing into it is owed`);
      }
      if (f.height < minHeight) {
        failures.push(`${who} renders ${f.width}x${f.height}, under the ${minHeight}px of height a field a person has to hit is owed`);
      }
    }
  }
  const denominator = `examined ${examined} rendered search field(s) across ${scopeOf(readings)}`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: the search field renders in one of the theme's own faces, in colours the theme chose rather than the user agent, meets ${floor}:1 against the ground it is painted on, and is at least ${minHeight}px tall. An unstyled field on a near black page is a white box with black text, present in the DOM and obviously wrong to a human. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0) {
    return { ok: false, message: `CONTRACT: at least one real search field is graded. WORLD: ${denominator}. FAILURE: nothing was graded, and a contract over no field is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every one renders in a theme face, in theme colours, above the contrast floor and at a size a person can hit` };
}
const judgeSearchField = sealed('judgeSearchField', judgeSearchFieldRaw);

// --- S4: no core block painted by the browser -------------------------------

function judgeUaDefaultsRaw(readings, uaColours) {
  if (readings.length === 0) return { ok: false, message: 'a browser default check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  const uaValues = new Map(uaColours.map((c) => [c.value, c.why]));
  let examined = 0;
  const perPage = [];
  for (const reading of readings) {
    viewportOf(reading);
    const subjects = Array.isArray(reading.uaSubjects) ? reading.uaSubjects : [];
    perPage.push(`${reading.label}: ${subjects.length}`);
    for (const s of subjects) {
      examined += 1;
      const who = `${at(reading)}: <${s.tag}> ${JSON.stringify(s.sample)}`;
      if (uaValues.has(s.color)) failures.push(`${who} paints its text ${s.color}, ${uaValues.get(s.color)}`);
      if (uaValues.has(s.backgroundColor)) failures.push(`${who} paints its background ${s.backgroundColor}, ${uaValues.get(s.backgroundColor)}`);
      for (const b of Array.isArray(s.borders) ? s.borders : []) {
        if (uaValues.has(b.color)) failures.push(`${who} draws its ${b.side} ${b.width}px in ${b.color}, ${uaValues.get(b.color)}`);
      }
    }
  }
  const denominator = `examined ${examined} rendered list, table, control, rule and details element(s) under <main> across ${scopeOf(readings)} (${perPage.join(', ')}), against ${uaColours.length} colour(s) the user agent chooses and no role in this theme's palette carries`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: no list, table, button, field, rule or details block rendered on these pages carries a user agent default colour. This site's ground is near black, so a block the theme never styled renders dark on dark or drops a white box into the page: present in the DOM, wrong to a human, and invisible to a contract that grades declarations. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0) {
    return { ok: false, message: `CONTRACT: this contract grades real rendered core blocks. WORLD: ${denominator}. FAILURE: not one such block renders anywhere in the set, so this contract is vacuously true. Today that is the honest reading: these pages render a title and nothing else.` };
  }
  return { ok: true, message: `${denominator}: not one of them is painted in a colour the browser chose` };
}
const judgeUaDefaults = sealed('judgeUaDefaults', judgeUaDefaultsRaw);

// --- S5: every block the theme styles is EXERCISED, and painted by the theme -
//
// WHY THIS EXISTS AND WHY THE ONE ABOVE IS NOT ENOUGH. judgeUaDefaults counts
// list, table, control, rule and details elements and refuses to conclude on
// zero of them. Measured on today's tree that guard did not fire and the check
// went green: five of the six pages render nothing at all under <main>, the
// sixth renders one list, and two elements inheriting the theme's ink from the
// body were enough to make a scale report a pass over a site with no content
// on it. A denominator that can collapse toward zero and still print green
// measures nothing, whatever it is measuring.
//
// So the denominator here is taken from the ARTIFACT and not from a number
// anybody chose: every block type themes/groves/theme.json declares a style
// for. The fragment exists precisely BECAUSE no template had ever rendered
// those blocks, so a fragment styling blocks that render nowhere is the defect
// restated rather than closed. Two limbs, and both are needed:
//
//   EXERCISED: every block type this rung adds a style for renders at least
//   once somewhere in the six page set. Any that renders nowhere is NAMED.
//   PAINTED: every rendered instance of any styled block, and every part
//   inside it the user agent paints on its own, carries colours the theme
//   chose rather than colours the browser chose.
//
// It dictates no design. It says only that if the theme bothered to style a
// block, the site uses it, and if the site uses it, it is not left at the
// browser's colours. The five blocks the theme styled BEFORE this rung are
// exempt from the first limb and the exemption is COUNTED OUT LOUD in the
// denominator, because an exemption that shrinks a denominator invisibly is
// the exact bug this judgement was written to replace.

function judgeStyledBlocksExercisedRaw(readings, styled, exempt, uaColours, excused = [], setPaths = []) {
  if (readings.length === 0) return { ok: false, message: 'a styled block check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  if (styled === null || typeof styled !== 'object' || !Array.isArray(styled.keys)) {
    const why = styled !== null && typeof styled === 'object' && typeof styled.why === 'string' && styled.why !== '' ? styled.why : 'no reason was recorded';
    return { ok: false, message: `CONTRACT: this contract counts against the block types the theme really declares a style for, read from the artifact rather than from a number this rod chose. WORLD: that set could not be read: ${why}. FAILURE: a denominator that cannot be read is not a denominator, and a check that cannot say how many block types it is counting against reports nothing about any of them.` };
  }

  const keys = styled.keys;
  const source = typeof styled.source === 'string' && styled.source !== '' ? styled.source : 'the theme declaration';
  const exemptList = Array.isArray(exempt) ? exempt : [];
  const exempted = keys.filter((k) => exemptList.includes(k));
  const required = keys.filter((k) => !exemptList.includes(k));

  const uaValues = new Map(uaColours.map((c) => [c.value, c.why]));
  // THE EXERCISE COUNT IS TAKEN OVER THE WHOLE DOCUMENT, and the count inside
  // <main> is kept beside it, because "renders on every page in the header" and
  // "renders nowhere" are opposite readings and the old <main> scope could not
  // tell them apart.
  const renderedPerBlock = new Map(keys.map((k) => [k, 0]));
  const renderedInMainPerBlock = new Map(keys.map((k) => [k, 0]));
  const inDomPerBlock = new Map(keys.map((k) => [k, 0]));
  const probedBlocks = new Set();
  const selectorFor = new Map();
  const failures = [];
  let instances = 0;
  let readingsWithNoProbe = 0;

  for (const reading of readings) {
    viewportOf(reading);
    const counts = Array.isArray(reading.blockCounts) ? reading.blockCounts : null;
    if (counts === null) {
      readingsWithNoProbe += 1;
      failures.push(`${at(reading)} carries no block probe at all, so no block type was looked for on it and a page nobody looked at cannot fail`);
      continue;
    }
    for (const c of counts) {
      probedBlocks.add(c.block);
      if (!selectorFor.has(c.block)) selectorFor.set(c.block, String(c.selector));
      // A reading taken before the scope repair carries no whole-document
      // count. It falls back to the <main> count rather than to zero, so an
      // older reading is read as the narrower measurement it really is instead
      // of as a page on which nothing rendered.
      const anywhere = Number.isFinite(Number(c.renderedAnywhere)) ? Number(c.renderedAnywhere) : (Number(c.rendered) || 0);
      const inMain = Number(c.rendered) || 0;
      const inDom = Number.isFinite(Number(c.inDom)) ? Number(c.inDom) : anywhere;
      if (renderedPerBlock.has(c.block)) renderedPerBlock.set(c.block, renderedPerBlock.get(c.block) + anywhere);
      if (renderedInMainPerBlock.has(c.block)) renderedInMainPerBlock.set(c.block, renderedInMainPerBlock.get(c.block) + inMain);
      if (inDomPerBlock.has(c.block)) inDomPerBlock.set(c.block, inDomPerBlock.get(c.block) + inDom);
    }
    for (const s of Array.isArray(reading.blockInstances) ? reading.blockInstances : []) {
      instances += 1;
      const who = `${at(reading)}: the ${s.block} block renders <${s.tag}> ${JSON.stringify(s.sample)} (${s.role})`;
      if (uaValues.has(s.color)) failures.push(`${who} painting its text ${s.color}, ${uaValues.get(s.color)}`);
      if (uaValues.has(s.backgroundColor)) failures.push(`${who} painting its background ${s.backgroundColor}, ${uaValues.get(s.backgroundColor)}`);
      for (const b of Array.isArray(s.borders) ? s.borders : []) {
        if (uaValues.has(b.color)) failures.push(`${who} drawing its ${b.side} ${b.width}px in ${b.color}, ${uaValues.get(b.color)}`);
      }
    }
  }

  // --- the evidenced exemptions, validated before they are allowed to excuse
  // anything at all. An exemption is a claim about the world, and an unchecked
  // claim in a rod is worth less than no rod.
  const excusedList = Array.isArray(excused) ? excused : [];
  const paths = Array.isArray(setPaths) ? setPaths.map((p) => String(p)) : [];
  const excusedFor = new Map();
  const excusedProblems = [];
  for (const entry of excusedList) {
    const block = entry && typeof entry.block === 'string' ? entry.block : '';
    const kind = entry && typeof entry.kind === 'string' ? entry.kind : '';
    if (block === '') {
      excusedProblems.push('an exemption entry names no block at all, so it excuses nothing and cannot be checked');
      continue;
    }
    if (!keys.includes(block)) {
      excusedProblems.push(`the exemption for ${block} names a block this theme does not style at all (${source} declares ${keys.length}: ${keys.join(', ')}), and an exemption naming a block nobody styles excuses nothing and reads as a considered allowance`);
      continue;
    }
    if (kind === 'route') {
      const route = typeof entry.route === 'string' ? entry.route : '';
      const declaredIn = typeof entry.declaredIn === 'string' ? entry.declaredIn : '';
      if (route === '' || declaredIn === '') {
        excusedProblems.push(`the route exemption for ${block} names ${route === '' ? 'no route' : `the route ${route}`} and ${declaredIn === '' ? 'no file that declares the block' : `the file ${declaredIn}`}, and an exemption that cannot say WHERE the block renders is an exemption backed by convenience`);
        continue;
      }
      if (paths.length === 0) {
        excusedProblems.push(`the route exemption for ${block} names the route ${route}, and this judgement was handed no page set to check it against, so it cannot be shown that the route is outside the set; an exemption nobody could check is refused rather than granted`);
        continue;
      }
      if (paths.includes(route)) {
        excusedProblems.push(`the route exemption for ${block} names ${route}, which is one of the ${paths.length} page(s) this contract already measures (${paths.join(', ')}); a block excused for rendering on a page the rod looks at is a block that really did render nowhere, and this exemption is void`);
        continue;
      }
    } else if (kind === 'forbidden') {
      const rod = typeof entry.rod === 'string' ? entry.rod : '';
      const quote = typeof entry.quote === 'string' ? entry.quote : '';
      if (rod === '' || quote === '') {
        excusedProblems.push(`the forbidden exemption for ${block} names ${rod === '' ? 'no rod' : `the rod ${rod}`} and ${quote === '' ? 'quotes nothing from it' : `quotes ${JSON.stringify(quote)}`}; an exemption backed by another rod's proof is legitimate, and one backed by nothing is the defect`);
        continue;
      }
    } else if (kind === 'empty-data') {
      // A LIVE STYLE OVER EMPTY DATA, and the one narrowing that stops this
      // kind from covering a DEAD style. The claim is that the block really
      // reaches the document on a page this set measures and paints nothing
      // because the content behind it is empty. The first half of that claim is
      // not taken from the entry: it is READ OFF THE PAGES, from the count of
      // elements carrying the block's own class taken WITHOUT the visibility
      // filter. A style declared over markup no template renders puts zero such
      // elements in the DOM, so this exemption cannot reach it, and the block is
      // named by the exercise limb exactly as it would be with no exemption at
      // all. That is checked below by measurement rather than promised here.
      const declaredIn = typeof entry.declaredIn === 'string' ? entry.declaredIn : '';
      const measured = typeof entry.measured === 'string' ? entry.measured : '';
      if (declaredIn === '' || measured === '') {
        excusedProblems.push(`the empty data exemption for ${block} names ${declaredIn === '' ? 'no file that declares the block' : `the file ${declaredIn}`} and ${measured === '' ? 'quotes no measurement of the data behind it' : `quotes the measurement ${JSON.stringify(measured)}`}; an exemption that cannot say where the block is declared and what was measured of the data is an exemption that says the block is fine really, which is backed by convenience`);
        continue;
      }
      const inDom = inDomPerBlock.get(block) || 0;
      if (inDom === 0) {
        excusedProblems.push(`the empty data exemption for ${block} claims the block reaches the document and paints nothing because the data behind it is empty, and ${inDom} element(s) carrying its class are in the DOM anywhere in the set; a block that emitted NOTHING AT ALL is a style declared over markup no template renders, which is the defect this whole contract exists to catch, and no exemption of this kind reaches it`);
        continue;
      }
    } else {
      excusedProblems.push(`the exemption for ${block} declares the kind ${JSON.stringify(kind)}, which is none of "route", "forbidden" or "empty-data"; an exemption whose grounds nobody stated cannot be checked against anything`);
      continue;
    }
    excusedFor.set(block, entry);
  }

  const unprobed = required.filter((k) => !probedBlocks.has(k));
  const rendersNowhere = required.filter((k) => probedBlocks.has(k) && (renderedPerBlock.get(k) || 0) === 0);
  const never = rendersNowhere.filter((k) => !excusedFor.has(k));
  const excusedAndAbsent = rendersNowhere.filter((k) => excusedFor.has(k));
  const exercised = required.filter((k) => (renderedPerBlock.get(k) || 0) > 0);
  const outsideMainOnly = exercised.filter((k) => (renderedInMainPerBlock.get(k) || 0) === 0);
  const excusedButRendering = [...excusedFor.keys()].filter((k) => (renderedPerBlock.get(k) || 0) > 0);

  const describeExemption = (k) => {
    const e = excusedFor.get(k);
    if (e === undefined) return `${k} (no evidence recorded)`;
    if (e.kind === 'route') return `${k} is excused as EXERCISED ELSEWHERE: it renders on ${e.route}, declared in ${e.declaredIn}, which this six page set does not cover (${e.why})`;
    if (e.kind === 'empty-data') return `${k} is excused as RENDERED ON EMPTY DATA: it is declared in ${e.declaredIn} and ${inDomPerBlock.get(k) || 0} element(s) carrying its class are in the DOM across the set, painting nothing because the content behind it is empty, measured as: ${e.measured}. It WILL paint the moment the client writes that content, which is why the style stays (${e.why})`;
    return `${k} is excused as FORBIDDEN TO RENDER by another rod on this project, ${e.rod}, which asserts and passes: "${e.quote}" (${e.why})`;
  };
  const whereExercised = (k) => `${k} renders ${renderedPerBlock.get(k) || 0} instance(s) across the set, ${renderedInMainPerBlock.get(k) || 0} of them inside <main>${(renderedInMainPerBlock.get(k) || 0) === 0 ? ', all of them OUTSIDE it, which is where a header or footer block renders on every page' : ''}`;

  const denominator = `read ${keys.length} styled block type(s) out of ${source}, exempting ${exempted.length} the theme styled before this rung (${exempted.length === 0 ? 'none' : exempted.join(', ')}) from the must be exercised limb because they may honestly appear on none of these six pages, leaving ${required.length} this rung adds and must exercise (${required.length === 0 ? 'none' : required.join(', ')}), of which ${exercised.length} render somewhere; the exercise count is taken over the WHOLE DOCUMENT and not only under <main>, because a header navigation and a site title render on every page in the set and outside <main>, and the old scope reported them as rendering nowhere: ${exercised.length === 0 ? 'none rendered' : exercised.map(whereExercised).join('; ')}; ${excusedFor.size} further block type(s) are excused on stated evidence${excusedFor.size === 0 ? '' : `: ${[...excusedFor.keys()].map(describeExemption).join('; ')}`}; graded ${instances} rendered element(s) belonging to a styled block, inside <main> only, across ${scopeOf(readings)}${outsideMainOnly.length === 0 ? '' : `, so the ${outsideMainOnly.length} block type(s) that render only outside <main> (${outsideMainOnly.join(', ')}) are counted as exercised and are graded for colour nowhere in this file`}${excusedButRendering.length === 0 ? '' : `; ${excusedButRendering.length} exemption(s) were not needed, because the block renders in the set after all (${excusedButRendering.join(', ')}), and an exemption that excuses nothing should be deleted rather than left to look like a considered allowance`}${excusedAndAbsent.length === 0 ? '' : `; the exemption(s) that really did excuse a block rendering nowhere: ${excusedAndAbsent.join(', ')}`}`;

  if (keys.length === 0) {
    return { ok: false, message: `CONTRACT: the theme declares a style for at least one block. WORLD: ${denominator}. FAILURE: styles.blocks declares no block type at all, so this contract counts against zero and is vacuously satisfied. A gate whose denominator is zero measures nothing.` };
  }
  if (required.length === 0) {
    return { ok: false, message: `CONTRACT: this rung adds styling for the core blocks its new pages render, and every one of them is exercised somewhere in the six page set. WORLD: ${denominator}. FAILURE: the theme styles nothing beyond the ${exempted.length} block type(s) that predate this rung, so the set this contract counts over is EMPTY and an exercise count over zero block types passes whatever the site does. Today that is the honest reading: the fragment does not exist yet.` };
  }
  if (unprobed.length > 0) {
    failures.push(`${unprobed.length} of the ${required.length} block type(s) this rung styles were never looked for on any page (${unprobed.join(', ')}), and a block nobody probed cannot be shown to render anywhere`);
  }
  if (never.length > 0) {
    failures.push(`${never.length} of the ${required.length} block type(s) this rung styles render NOWHERE in the six page set: ${never.map((k) => `${k} (looked for as ${selectorFor.get(k) || 'no selector at all'} under <main> and by its own class anywhere else in the document; ${inDomPerBlock.get(k) || 0} element(s) carrying that class are in the DOM across the set and 0 of them paint anything a reader can see)`).join(', ')}. The fragment exists because no template had ever used these blocks, so styling one that still renders nowhere is the defect restated rather than closed`);
  }
  if (excusedProblems.length > 0) {
    failures.push(`${excusedProblems.length} of the ${excusedList.length} evidenced exemption(s) do not hold: ${excusedProblems.join('; ')}`);
  }
  if (readingsWithNoProbe > 0) {
    failures.push(`${readingsWithNoProbe} of ${readings.length} reading(s) carried no block probe at all`);
  }

  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every core block type the theme declares a style for beyond the ${exempted.length} that predate this rung is EXERCISED at least once somewhere in the six page set, and every rendered instance of any styled block, together with every part inside it the user agent paints on its own, carries colours the theme chose rather than colours the browser chose. This site's ground is near black, so a block left at user agent defaults is dark text on a dark ground or a white box dropped into the page: present in the DOM, wrong to a human, and invisible to any contract that grades a declaration. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (instances === 0) {
    return { ok: false, message: `CONTRACT: this contract grades real rendered blocks. WORLD: ${denominator}. FAILURE: not one instance of any styled block renders anywhere in the set, so the colour limb graded nothing and an empty examination is not a pass.` };
  }
  return { ok: true, message: `${denominator}: every block type this rung styles renders somewhere in the set, and not one rendered instance of any styled block is painted in a colour the browser chose` };
}
const judgeStyledBlocksExercised = sealed('judgeStyledBlocksExercised', judgeStyledBlocksExercisedRaw);

// --- L4: paint, not geometry ------------------------------------------------
//
// A page carrying no photograph is NOT a failure here, and that is a deliberate
// difference from the gallery rod. A licence page with no image is correct, and
// a rod that demanded one would push a photograph onto a compliance page to
// close a red. What fails is an image that occupies a box and paints nothing,
// and a SET in which nothing painted at all.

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
      if (!painted) failures.push(`${at(reading)}: ${img.src} occupies a ${img.width}x${img.height} box and decoded 0 pixel(s) of image data (natural size ${img.naturalWidth}x${img.naturalHeight}, complete=${img.complete}), so the box is a hole rather than a photograph`);
      else if (!laidOut) failures.push(`${at(reading)}: ${img.src} decoded ${img.naturalWidth}x${img.naturalHeight} pixel(s) and renders in a ${img.width}x${img.height} box, so nothing of it reaches the reader`);
    }
    const undecoded = reading.settle && Array.isArray(reading.settle.undecoded) ? reading.settle.undecoded : [];
    for (const u of undecoded) failures.push(`${at(reading)}: the browser refused to decode ${u}`);
  }
  const denominator = `examined ${examined} image(s) under <main> across ${scopeOf(readings)}, ${pagesWithNoImage} of those reading(s) rendering no image at all, which on a compliance or hiring page is correct and is counted rather than failed`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: every image on every page of the set is PAINTED, not merely laid out: it decodes a non zero natural size and renders in a non zero box. Geometry is not paint, and a rect exists for an image that draws nothing. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (examined === 0) {
    return { ok: false, message: `CONTRACT: a paint grade is taken over real rendered images. WORLD: ${denominator}. FAILURE: not one image renders anywhere in the set, so this contract is vacuously true and the merch rack has no plates at all.` };
  }
  return { ok: true, message: `${denominator}: every one decoded a non zero natural size and renders in a non zero box` };
}
const judgePaint = sealed('judgePaint', judgePaintRaw);

// --- L1: the gap between a heading and whatever is beneath it ---------------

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
        failures.push(`${at(reading)}: the ${p.level} "${p.heading}" and the <${p.tag}> ${JSON.stringify(p.sample)} beneath it are separated by ${p.gap}px, overlapping horizontally by ${p.overlap}px, so the heading sits flush on what it introduces`);
      }
    }
  }
  const denominator = `examined ${pairs} heading and content pair(s) across ${scopeOf(readings)}, ${pagesWithNoPair} of those reading(s) yielding no pair at all, and ${unpaired} heading(s) with nothing beneath them to be paired with`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: on every page of the set, the gap between a heading and the thing directly beneath it is greater than ${minGap}px. A gap of exactly 0px shipped on this site once already. Pairs are formed by document order and horizontal overlap, never by which element happens to sit below a heading, so a heading painted on its content measures a negative gap here. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  return { ok: true, message: `${denominator}: every pair is separated by more than ${minGap}px` };
}
const judgeGap = sealed('judgeGap', judgeGapRaw);

// --- L2: one left edge, and the heading agrees with its content column ------

function clusterEdges(values, tolerance) {
  const sorted = [...values].sort((a, b) => a - b);
  const edges = [];
  for (const v of sorted) if (edges.length === 0 || v - edges[edges.length - 1] > tolerance) edges.push(v);
  return edges;
}

function judgeEdgesRaw(readings, tolerance, clusterPx, widthTolerance) {
  if (readings.length === 0) return { ok: false, message: 'an edge check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let spineJudged = 0;
  let spineHeadings = 0;
  let banded = 0;
  let primaryJudged = 0;
  let membersJudged = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const headings = Array.isArray(reading.headings) ? reading.headings : [];
    const free = headings.filter((h) => h.band === null);
    banded += headings.length - free.length;
    if (free.length >= 2) {
      spineJudged += 1;
      spineHeadings += free.length;
      const edges = clusterEdges(free.map((h) => h.boxLeft), clusterPx);
      if (edges.length > 1) {
        const home = edges[0];
        const strays = free.filter((h) => Math.abs(h.boxLeft - home) > clusterPx).map((h) => `"${h.text}" ${h.level} left edge ${h.boxLeft}px`);
        failures.push(`${at(reading)}: ${free.length} section heading(s) outside a band stand on ${edges.length} distinct left edge(s) (${edges.join('px, ')}px), with ${strays.join(', ')} away from the ${home}px spine`);
      }
    }

    const h1 = reading.h1;
    if (h1 === null || h1 === undefined) {
      failures.push(`${at(reading)} renders no h1 carrying text under <main>, so the page has no primary heading to hold an edge with`);
      continue;
    }
    // Members of the reading column are chosen by WIDTH and judged on their
    // LEFT edge. A wide or full bleed band is a deliberate second measure and
    // is excluded here rather than failed. The block holding the heading is
    // excluded because a heading always agrees with its own wrapper.
    const members = (Array.isArray(reading.columnMembers) ? reading.columnMembers : [])
      .filter((m) => !m.holdsPrimaryHeading)
      .filter((m) => Math.abs(m.width - h1.width) <= widthTolerance);
    if (members.length === 0) {
      failures.push(`${at(reading)} renders no block beneath its primary heading standing on the same measure (${(Array.isArray(reading.columnMembers) ? reading.columnMembers : []).length} top level block(s) under <main>, none of them within ${widthTolerance}px of the heading's own ${h1.width}px), so the page has a heading and no content column for it to agree with`);
      continue;
    }
    primaryJudged += 1;
    membersJudged += members.length;
    const lefts = members.map((m) => m.left);
    const clusters = clusterEdges(lefts, clusterPx);
    const counts = clusters.map((c) => ({ edge: c, n: lefts.filter((l) => Math.abs(l - c) <= clusterPx).length }));
    const home = counts.slice().sort((a, b) => b.n - a.n)[0];
    const drift = Math.round(Math.abs(h1.left - home.edge) * 10) / 10;
    if (drift > tolerance) {
      failures.push(`${at(reading)}: the h1 "${h1.text}" sits at x=${h1.left} and the content column beneath it stands at x=${home.edge} (${home.n} of ${members.length} block(s) on that edge), ${drift}px apart, which is two left edges on one page`);
    }
    const strayMembers = members.filter((m) => Math.abs(m.left - home.edge) > clusterPx);
    if (strayMembers.length > 0) {
      failures.push(`${at(reading)}: ${strayMembers.length} of ${members.length} block(s) on the reading measure stand off the ${home.edge}px column: ${strayMembers.map((m) => `<${m.tag}> ${JSON.stringify(m.sample)} at x=${m.left}`).join(', ')}`);
    }
  }
  const denominator = `examined ${scopeOf(readings)}: the spine limb concluded on ${spineJudged} of them over ${spineHeadings} heading(s) outside a band, exempting ${banded} heading(s) sitting inside a block painting its own background colour, and the content column limb concluded on ${primaryJudged} of them over ${membersJudged} block(s) standing on the reading measure`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: on every page of the set the section headings stand on ONE left edge, and the primary heading agrees with the content column beneath it within ${tolerance}px. This site once shipped an h1 at x=416 over a plate at x=112 on one page while a sibling page held both at 416, so the pages did not even agree with each other. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (primaryJudged !== readings.length) {
    return { ok: false, message: `CONTRACT: the content column limb concludes on every page of the set. WORLD: ${denominator}. FAILURE: it concluded on ${primaryJudged} of ${readings.length} reading(s), and a page it could not conclude on is a page this contract did not cover.` };
  }
  return { ok: true, message: `${denominator}: every page holds one spine and every primary heading agrees with its content column within ${tolerance}px` };
}
const judgeEdges = sealed('judgeEdges', judgeEdgesRaw);

// --- L3: the measure, in characters per line --------------------------------
//
// THE SEARCH RESULTS PAGE IS EXEMPT, OUT LOUD, AND HERE IS WHY. Its reading
// copy is the client's own titles and excerpts, whose length this rung neither
// writes nor controls. A measure rule over a list of excerpts would be closed
// by padding them, which is inventing copy about real jobs to satisfy a rod.
// The exemption is counted in the denominator and named in every message,
// because an exemption a reader cannot see is how a gate goes vacuous.

function judgeMeasureRaw(readings, minCpl, maxCpl, minChars, maxPx) {
  if (readings.length === 0) return { ok: false, message: 'a measure check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  const graded = [];
  let exempt = 0;
  let pagesWithNoCopy = 0;
  for (const reading of readings) {
    viewportOf(reading);
    if (reading.kind === 'search') { exempt += 1; continue; }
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
  const denominator = `graded ${graded.length} paragraph(s) of reading copy across ${scopeOf(readings)}, exempting ${exempt} reading(s) of the search results page whose copy is the client's own titles and excerpts, and finding ${pagesWithNoCopy} reading(s) that set no reading copy at all`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: body copy sets between ${minCpl} and ${maxCpl} characters per line on every page in the set. A page of full bleed prose is unreadable and no structural rod can see it. The measure is the WIDEST line box over the mean character advance, not the character count over the line count, because the second prints a false red on every paragraph that ends in a widow. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (graded.length === 0) {
    return { ok: false, message: `CONTRACT: a measure is taken over real reading copy. WORLD: ${denominator}. FAILURE: nothing was graded, and a measure over no copy is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every one sets between ${minCpl} and ${maxCpl} characters a line` };
}
const judgeMeasure = sealed('judgeMeasure', judgeMeasureRaw);

// --- S4: contrast of what the page actually PAINTS --------------------------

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
    return { ok: false, message: `CONTRACT: every run of text these pages actually paint meets WCAG AA against the colour it is actually painted on, ${AA_NORMAL}:1 for normal text and ${AA_LARGE}:1 for large. The pairs are the ones the page RENDERS, not the ones the palette declares: a rod grading declared pairs on this project missed a heading rendering cream on cream at 1:1. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 12)}.` };
  }
  if (graded === 0) {
    return { ok: false, message: `CONTRACT: a contrast grade is taken over real rendered text. WORLD: ${denominator}. FAILURE: nothing was graded, and a contrast contract over no text is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: every graded run meets its floor` };
}
const judgeContrast = sealed('judgeContrast', judgeContrastRaw);

// --- the honest gap, RE-CUT, and the claims that must stay true -------------
//
// THE CONTRACT THIS REPLACES, QUOTED VERBATIM so the exchange is visible in
// the diff and nobody has to go and find it:
//
//   "CONTRACT: every page carrying copy we did not source renders the marker
//   "DRAFT COPY, needs the client's sign off:" as VISIBLE TEXT inside <main>,
//   on the line it labels. THIS IS A DELIBERATE HONEST GAP AND NOT A DEFECT:
//   the client reads this repository directly, and an unsourced sentence that
//   says it is unsourced is worth more than a plausible one he would never
//   think to question. Removing the label without sourcing the words is the
//   failure."
//
// and the prose that stood over it:
//
//   "We do NOT have the client's words for two of these pages. The design
//   bundle labelled its own unsourced lines and R4 keeps that label. Nothing
//   is deployed, the client reads this repository directly, and a visible gap
//   he can act on beats a plausible sentence he would never question. This
//   judgement exists so the label cannot be silently polished away by anybody
//   who mistakes it for a defect."
//
// THAT REASONING WAS RIGHT AND AN OPERATOR RULING TRADED IT, on 2026-08-06, in
// his own words: "we are not breaking any rules on client or truth because
// this is all a POC and not being published so this is not to be considered as
// production but the POC for Darren". The premise the old contract rested on,
// that nothing is deployed and the client reads the repository rather than the
// screen, was traded for a demo he reads as finished.
//
// THE PURPOSE SURVIVES AND ONLY THE MEDIUM MOVED. Nothing this factory wrote
// may ever be mistaken for the client's own words, and the mark that says so
// is now an HTML COMMENT in the template source sitting with the lede it
// labels, rather than visible text under <main>.
//
//   WHAT THE EXCHANGE BOUGHT: the demo reads finished, which is the only thing
//   it is for.
//   WHAT IT COST: a reader of the SCREEN can no longer tell our sentence from
//   the client's; only a reader of the SOURCE can, with one grep. That cost is
//   priced against "not published". The day this is published the trade must
//   be re-argued and not inherited.
//
// SO THE RE-CUT KEEPS EVERY LIMB THE OLD ONE HAD AND MOVES EACH TO WHERE IT IS
// NOW TRUE, and it is stated over the SOURCE and the SCREEN at once, per page:
//
//   the old "the page renders the marker"     -> the page's own template
//                                                carries the marker
//   the old "in one single run of text"       -> the labelled sentence is
//                                                rendered as one run of text
//   the old "with copy after it, not a label  -> the labelled paragraph is a
//   with nothing to label"                       real sentence, and it is the
//                                                one the reader is served
//   NEW, because the medium moved              -> neither the retired label nor
//                                                the marker itself is visible
//                                                anywhere under <main>
//
// A page whose lede nobody sourced and which carries NO mark of any kind fails
// exactly as it did before. Deleting the lede does not satisfy this rod, and
// deleting the marker does not satisfy it.

// Letters and digits only, lowercased. BOTH sides of every sentence comparison
// below go through this, and the reason is measured rather than stylistic:
// WordPress texturises a straight apostrophe into a curly one, renders an
// entity as a character, and collapses the whitespace of a template into the
// whitespace of a paragraph. A comparison carrying punctuation fails on
// typography while the sentence under contract sits in plain sight on the page,
// which is the exact instrument failure this suite has already paid for once.
const flatten = (s) => String(s === null || s === undefined ? '' : s)
  .toLowerCase()
  .replace(/&[a-z0-9#]+;/g, ' ')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

// One door onto a template file, reporting whether it could be read rather
// than throwing: a file this rod cannot open must fail the contract loudly and
// not abort the run before the other page is judged.
function readTemplateSource(rel) {
  const abs = resolve(fileURLToPath(new URL(`../${rel}`, import.meta.url)));
  try {
    return { rel, abs, text: fs.readFileSync(abs, 'utf8'), read: true, why: '' };
  } catch (err) {
    return { rel, abs, text: '', read: false, why: err && err.message ? err.message : 'no reason was given' };
  }
}

// THE LEDE A MARKER LABELS, read out of template source. Pure, so a control rod
// can drive it over markup it wrote itself. It returns one entry per marker in
// the file, saying what that marker labels or why it labels nothing at all: a
// marker at the top of a four hundred line file labels the file rather than a
// sentence, and a marker with nothing under it labels nothing.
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
    return { ok: false, message: `CONTRACT: the marked lede is judged on the pages a reader is really served. WORLD: ${Array.isArray(readings) ? readings.length : 0} reading(s) were handed to this check. FAILURE: a page nobody read cannot carry a lede and cannot fail, and an untaken measurement is not a passed one.` };
  }
  if (!Array.isArray(sources) || sources.length === 0) {
    return { ok: false, message: `CONTRACT: every page whose lede nobody sourced is paired here with the template file that draws it. WORLD: ${Array.isArray(sources) ? sources.length : 0} source file(s) were handed to this check. FAILURE: this rod FAILS CLOSED. A scan over no source file finds no unmarked lede and cannot fail, which is indistinguishable from a tree where every marker was deleted.` };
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
      failures.push(`${source.rel} draws the lede of ${source.paths.join(' and ')} and could not be read: ${source.why}`);
      continue;
    }
    const mine = readings.filter((r) => source.paths.includes(r.path));
    if (mine.length === 0) {
      failures.push(`${source.rel} is declared to draw the lede of ${source.paths.join(' and ')} and not one reading of those path(s) reached this check, so whatever it marks was never looked at on a page`);
      continue;
    }
    if (source.text.includes(retired)) {
      const where = source.text.split('\n').map((l, i) => (l.includes(retired) ? i + 1 : 0)).filter((n) => n > 0);
      failures.push(`${source.rel} still types the retired visible label at line(s) ${where.join(', ')}, which the operator's ruling replaced with prose plus a source comment`);
    }
    const marks = ledesUnderMarker(source.text, marker, window, tail);
    if (marks.length === 0) {
      failures.push(`${source.rel} draws the lede of ${source.paths.join(' and ')} and carries NO marker of any kind, so the sentence it opens with is indistinguishable from the client's own words to everybody who did not write it`);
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
          failures.push(`${at(reading)} carries the marked sentence somewhere in the page text but in no single run of text a reader sees as one line, so it is assembled out of fragments rather than read as the page's opening line`);
          continue;
        }
        evidence.push(`${source.rel} line ${mark.line} marks the sentence ${at(reading)} renders in a <${carrier.tag}>`);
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

  const denominator = `examined ${readingsExamined} reading(s) over ${new Set(readings.map((r) => r.label)).size} distinct page(s) whose lede nobody sourced from the client, against ${sources.length} template source file(s) carrying ${markersRead} marker(s), ${ledesRead} of which label a readable sentence`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: for every page whose lede nobody sourced, the marker ${JSON.stringify(marker)} stands in that page's OWN TEMPLATE SOURCE within ${window} line(s) above the paragraph it labels, that paragraph is a real sentence of at least ${minChars} letters and digits, the served page renders exactly that sentence as one run of text under <main>, and NEITHER the retired label ${JSON.stringify(retired)} NOR the marker itself is visible anywhere on it. THIS REPLACES A VISIBLE LABEL BY AN OPERATOR RULING OF 2026-08-06, quoted at the head of this file: it bought a demo that reads finished and it cost the reader of the SCREEN the ability to tell our sentence from the client's, leaving only the reader of the SOURCE, one grep away. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 8)}.` };
  }
  if (ledesRead === 0) {
    return { ok: false, message: `CONTRACT: a marked lede contract is stated over at least one marker labelling at least one real sentence. WORLD: ${denominator}. FAILURE: this rod FAILS CLOSED rather than passing over a set in which nothing was actually compared.` };
  }
  return { ok: true, message: `${denominator}: ${cap(evidence, 6)}, and no reading shows the retired label or the marker as visible text` };
}
const judgeMarkedLede = sealed('judgeMarkedLede', judgeMarkedLedeRaw);

// The licence is RECENT and the trade experience is thirty years. Fusing them
// into "thirty years licensed" is a false claim about a regulated credential,
// and it is the highest risk sentence this site can carry. An inherited rod
// catches the fusion in the theme's FILES, in both word orders; this one
// catches it in what a page RENDERS, which is where a claim assembled at
// render time out of an option value would appear and a file scan would not
// see it. It is stated PER RUN OF TEXT and never over the whole page, because
// two true sentences in two different blocks are not one false one.
const FUSED_CLAIM_FORWARD = /\b(30|thirty)\s+years?\b[\s\S]{0,20}?\blicen[sc]ed\b/i;
const FUSED_CLAIM_REVERSE = /\blicen[sc]ed\b[\s\S]{0,20}?\b(30|thirty)\s+years?\b/i;

function judgeClaimsRaw(readings, nickname) {
  if (readings.length === 0) return { ok: false, message: 'a claims check handed 0 reading(s) examined nothing, and an empty measurement is not a pass' };
  const failures = [];
  let runsRead = 0;
  for (const reading of readings) {
    viewportOf(reading);
    const runs = Array.isArray(reading.runs) ? reading.runs : [];
    for (const run of runs) {
      runsRead += 1;
      if (FUSED_CLAIM_FORWARD.test(run.text) || FUSED_CLAIM_REVERSE.test(run.text)) {
        failures.push(`${at(reading)}: <${run.tag}> renders ${JSON.stringify(run.text.slice(0, 120))}, which fuses the years in the trade with the licence into one claim`);
      }
      if (run.text.includes(nickname)) {
        failures.push(`${at(reading)}: <${run.tag}> renders ${JSON.stringify(run.text.slice(0, 120))}, which names a region by a nickname that appears in no source this project holds; the client's own phrasing names the counties`);
      }
    }
  }
  const denominator = `read ${runsRead} rendered run(s) of text across ${scopeOf(readings)}, against 2 fused claim orders and 1 unsourced nickname`;
  if (failures.length > 0) {
    return { ok: false, message: `CONTRACT: no run of text these pages render fuses a thirty years claim with the licence, in either word order, and none names a region by a nickname no source carries. The licence is recent and the trade experience is thirty years: they are two facts and one sentence carrying both as one is a false statement about a regulated credential. WORLD: ${denominator}. FAILURE: ${failures.length} problem(s): ${cap(failures, 8)}.` };
  }
  if (runsRead === 0) {
    return { ok: false, message: `CONTRACT: a claims scan reads real rendered text. WORLD: ${denominator}. FAILURE: it read nothing, and a scan over no text is vacuously true.` };
  }
  return { ok: true, message: `${denominator}: not one fuses the two claims and not one carries the nickname` };
}
const judgeClaims = sealed('judgeClaims', judgeClaimsRaw);

const SEALED_JUDGEMENTS = [
  ['judgeBodyContent', judgeBodyContent],
  ['judgeDesignedNotFound', judgeDesignedNotFound],
  ['judgeSearch', judgeSearch],
  ['judgeSearchField', judgeSearchField],
  ['judgeUaDefaults', judgeUaDefaults],
  ['judgeStyledBlocksExercised', judgeStyledBlocksExercised],
  ['judgePaint', judgePaint],
  ['judgeGap', judgeGap],
  ['judgeEdges', judgeEdges],
  ['judgeMeasure', judgeMeasure],
  ['judgeContrast', judgeContrast],
  ['judgeMarkedLede', judgeMarkedLede],
  ['judgeClaims', judgeClaims],
];

const readingsFor = (readings, path) => readings.filter((r) => r.path === path);

// ===========================================================================
// The contracts. Structure first, over HTTP and over the rendered DOM; then
// look, browser measured, at both viewports, ACROSS THE WHOLE PAGE SET.
// ===========================================================================

test('pages and blocks: each of the four mapped pages answers 200 at its own url with no redirect and renders at least three non empty body paragraphs inside main, and an impossible url is still refused', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);

  const failures = [];
  for (const page of MAPPED_PAGES) {
    const res = await fetchOrFail(page.path);
    if (res.status !== 200) failures.push(`${page.path} answered ${describeResponse(res)} rather than 200, so a page already sitting in the primary navigation reads as a broken link`);
    if (res.location !== null) failures.push(`${page.path} answered ${describeResponse(res)}: a redirect here reads to a human exactly like a working link`);
  }
  assert.equal(failures.length, 0, `CONTRACT: all ${MAPPED_PAGES.length} mapped pages answer 200 at their own url with no 3xx and no Location header. WORLD: checked ${MAPPED_PAGES.length} url(s) over raw single hop HTTP, ${failures.length} problem(s). FAILURE: ${failures.join('; ')}`);

  const mapped = readings.filter((r) => MAPPED_PAGES.some((p) => p.path === r.path));
  assert.equal(mapped.length, MAPPED_PAGES.length * VIEWPORTS.length, `CONTRACT: all ${MAPPED_PAGES.length} mapped pages are read at both viewports. WORLD: ${mapped.length} of the ${readings.length} reading(s) taken are of a mapped page. FAILURE: a page that was never read cannot fail.`);
  const verdict = judgeBodyContent(mapped, MIN_BODY_PARAGRAPHS);
  assert.ok(verdict.ok, verdict.message);

  // The must-not-exist control. Without it, "these four pages render content"
  // is compatible with a server answering every url with the same document.
  const impossible = await fetchOrFail(MUST_NOT_EXIST_PATH);
  const real = await fetchOrFail(MAPPED_PAGES[0].path);
  assert.equal(impossible.status, 404, `CONTRACT: a page slug that cannot exist is refused. WORLD: ${MUST_NOT_EXIST_PATH} answered ${describeResponse(impossible)}. FAILURE: if the site answers a slug no record carries, every "this page resolves" measurement in this file is satisfied by a server that answers anything.`);
  assert.notEqual(impossible.body, real.body, `CONTRACT: the refusal of an impossible url differs from a real page. WORLD: ${MUST_NOT_EXIST_PATH} answered ${describeResponse(impossible)} and ${MAPPED_PAGES[0].path} answered ${describeResponse(real)} with byte identical bodies. FAILURE: two identical bodies mean the routing distinction this control proves does not exist.`);
});

test('pages and blocks: an impossible url renders the designed 404 template rather than the generic index fallback, told apart by what the page carries and never by the status code alone', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const notFound = readingsFor(readings, MUST_NOT_EXIST_PATH);
  assert.equal(notFound.length, VIEWPORTS.length, `CONTRACT: the impossible url is read at both viewports. WORLD: ${notFound.length} reading(s) of ${MUST_NOT_EXIST_PATH} were taken. FAILURE: the page this contract is about was never measured.`);

  const response = await fetchOrFail(MUST_NOT_EXIST_PATH);
  const realResponse = await fetchOrFail(LICENCE_PATH);
  const verdict = judgeDesignedNotFound(notFound, response, realResponse, INDEX_FALLBACK_MARK, 3);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks: a search for a word this site really carries returns a result linking a url that itself answers 200, and an impossible query returns a designed no results state rather than a broken page', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const hit = readingsFor(readings, SEARCH_HIT_PATH);
  assert.equal(hit.length, VIEWPORTS.length, `CONTRACT: the search results page is read at both viewports. WORLD: ${hit.length} reading(s) of ${SEARCH_HIT_PATH} were taken. FAILURE: the page this contract is about was never measured.`);

  // The word is proven to exist on this site rather than assumed to: a search
  // contract stated over a word nothing carries is red for the wrong reason.
  const evidence = await fetchOrFail(SEARCH_HIT_EVIDENCE_PATH);
  assert.equal(evidence.status, 200, `CONTRACT: ${SEARCH_HIT_EVIDENCE_PATH} exists, so ${JSON.stringify(SEARCH_HIT_WORD)} is a word this site really carries. WORLD: it answered ${describeResponse(evidence)}. FAILURE: a search contract stated over a word no page carries fails for a reason that has nothing to do with search.`);
  assert.ok(evidence.body.toLowerCase().includes(SEARCH_HIT_WORD.toLowerCase()), `CONTRACT: the word this rod searches for really appears on a page of this site. WORLD: ${SEARCH_HIT_EVIDENCE_PATH} answered ${describeResponse(evidence)} and its ${evidence.bytes} byte(s) do not contain ${JSON.stringify(SEARCH_HIT_WORD)}. FAILURE: searching for a word nothing carries measures nothing about search.`);

  const miss = [];
  for (const viewport of VIEWPORTS) {
    miss.push(await snapshotAt(`${BASE_URL}${SEARCH_MISS_PATH}`, viewport, `the no results page (${SEARCH_MISS_PATH})`, { kind: 'search-miss', path: SEARCH_MISS_PATH }));
  }
  const missResponse = await fetchOrFail(SEARCH_MISS_PATH);
  assert.equal(missResponse.status, 200, `CONTRACT: a search that finds nothing is a designed state and answers 200, because a query is not a missing page. WORLD: ${SEARCH_MISS_PATH} answered ${describeResponse(missResponse)}. FAILURE: a 404 here tells a reader their search broke the site.`);

  const missTargets = new Set(miss[0].mainLinks.map((l) => l.target));
  const candidate = hit[0].mainLinks.map((l) => l.target).find((t) => !missTargets.has(t) && t !== SEARCH_HIT_PATH);
  const followed = candidate === undefined ? null : await fetchOrFail(candidate);

  const verdict = judgeSearch(hit, miss, followed, SEARCH_HIT_WORD);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks: the search field on the 404 and on the search results page renders in the theme own face and colours rather than at browser default, and meets AA against the ground it is painted on', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const subjects = [...readingsFor(readings, MUST_NOT_EXIST_PATH), ...readingsFor(readings, SEARCH_HIT_PATH)];
  assert.equal(subjects.length, 2 * VIEWPORTS.length, `CONTRACT: both pages that must carry a search field are read at both viewports. WORLD: ${subjects.length} reading(s) were taken of them. FAILURE: a page that was never read cannot fail.`);
  const verdict = judgeSearchField(subjects, THEME_FIRST_FAMILIES, UA_DEFAULT_COLOURS, MIN_FIELD_HEIGHT_PX, AA_NORMAL);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks: every core block type the theme styles beyond the four that predate this rung and survive the look pass is exercised somewhere in the six page set, and every rendered instance of a styled block is painted in colours the theme chose rather than the user agent', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);

  // THE DENOMINATOR COMES OUT OF THE ARTIFACT. An earlier shape of this
  // contract counted rendered list, table, control, rule and details elements
  // and printed a pass over TWO of them across six pages, five of which render
  // nothing at all. A scale that reports green at any value of the data,
  // including almost none, is not a scale. The set on the hook here is every
  // block type themes/groves/theme.json declares a style for.
  //
  // AND THE EXERCISE COUNT IS TAKEN OVER THE WHOLE DOCUMENT. A header
  // navigation and a site title render on every page in this set, outside
  // <main>, and the earlier <main> scoped probe reported both as blocks that
  // "render NOWHERE". The three evidenced exemptions are handed in here rather
  // than hidden inside the judgement, and the page set is handed in with them
  // so a route exemption naming a page this rod already measures is refused
  // rather than granted. The third of them, the empty data exemption over
  // core/post-excerpt, is checked against these very readings: it is refused
  // unless elements carrying that block's class really are in the DOM across
  // this set, so it cannot be stretched over a block no template renders.
  const verdict = judgeStyledBlocksExercised(readings, STYLED_BLOCKS, PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, EXERCISED_ELSEWHERE, PAGE_SET.map((p) => p.path));
  assert.ok(verdict.ok, verdict.message);

  // The second limb, kept and stated separately: the tag level sweep. It
  // selects by TAG NAME rather than by block class, so a list, a cell, a
  // control or a rule that renders OUTSIDE any block WordPress labels is
  // graded too. It cannot go vacuous here, because the limb above has already
  // refused to conclude unless every block type this rung styles renders.
  const sweep = judgeUaDefaults(readings, UA_DEFAULT_COLOURS);
  assert.ok(sweep.ok, sweep.message);
});

test('pages and blocks: the licence page renders the contractor licence number and all three counties inside main, and its template types neither of them', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const licence = readingsFor(readings, LICENCE_PATH);
  assert.equal(licence.length, VIEWPORTS.length, `CONTRACT: the licence page is read at both viewports. WORLD: ${licence.length} reading(s) of ${LICENCE_PATH} were taken. FAILURE: the page this contract is about was never measured.`);

  const failures = [];
  for (const reading of licence) {
    const mainText = String(reading.mainText || '');
    if (!mainText.includes(LICENCE_NUMBER)) failures.push(`${at(reading)} renders ${mainText.length} character(s) under <main> and none of them is the licence number ${LICENCE_NUMBER}`);
    const missing = COUNTIES.filter((c) => !mainText.includes(c));
    if (missing.length > 0) failures.push(`${at(reading)} names ${COUNTIES.length - missing.length} of the ${COUNTIES.length} counties the client works under <main>, missing ${missing.join(', ')}`);
  }
  assert.equal(failures.length, 0, `CONTRACT: the compliance page states the regulated facts where a reader is sent to find them: the contractor licence number and all ${COUNTIES.length} counties, inside <main>. California requires a licensed contractor to carry the licence number in advertising, and this is the page that answers that in full. WORLD: examined ${licence.length} reading(s) of ${LICENCE_PATH}, ${failures.length} problem(s). FAILURE: ${failures.join('; ')}`);

  // THIS LIMB GRADES A DECLARATION, ON PURPOSE, AND SAYS SO. Everywhere else
  // in this file the contract is what RENDERS. Here the contract is about
  // WHERE a rendered fact came from, and a rendered page cannot tell a number
  // read from the options table apart from the same number typed into the
  // template. Retyping it would create a second source of truth for a legally
  // load bearing number, which is the one thing the plugin exists to prevent,
  // so the template is read as a file and the reason is stated here.
  const templatePath = resolve(fileURLToPath(new URL('../themes/groves/templates/page-licence-and-terms.html', import.meta.url)));
  let source = null;
  let readFailure = null;
  try {
    source = fs.readFileSync(templatePath, 'utf8');
  } catch (err) {
    readFailure = err;
  }
  assert.ok(source !== null, `CONTRACT: the licence page has a template of its own at ${templatePath}. WORLD: it could not be read: ${readFailure ? readFailure.message : 'no reason given'}. FAILURE: without one this page falls through to the generic page template, which is the defect this rung exists to end.`);
  assert.ok(!source.includes(LICENCE_NUMBER), `CONTRACT: the licence number is not typed into the template. WORLD: ${templatePath} is ${source.length} byte(s) and contains the literal ${LICENCE_NUMBER}. FAILURE: a second copy of a legally load bearing number is a second thing to forget when it changes, and the plugin's options table exists precisely so there is one.`);
});

// RE-CUT against the operator's ruling of 2026-08-06. The title it replaces,
// verbatim: "pages and blocks: the two pages whose lede nobody sourced carry
// the client draft copy marker as visible text, which is a deliberate honest
// gap and not a defect".
test('pages and blocks: for each of the two pages whose lede nobody sourced, that page own template marks the lede with the POC source comment and the page serves that same sentence as prose, with neither the retired label nor the marker visible on it', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const subjects = UNSOURCED_PAGES.flatMap((p) => readingsFor(readings, p));
  assert.equal(subjects.length, UNSOURCED_PAGES.length * VIEWPORTS.length, `CONTRACT: both unsourced pages are read at both viewports. WORLD: ${subjects.length} reading(s) were taken of ${UNSOURCED_PAGES.join(' and ')}. FAILURE: a page that was never read cannot fail.`);

  // The pairing is declared and the FILES are read here, at measurement time,
  // so a template deleted or renamed out from under this contract is a loud
  // failure rather than a set that quietly shrank to nothing.
  const sources = LEDE_SOURCES.map((entry) => ({ ...readTemplateSource(entry.rel), paths: [entry.path] }));
  assert.equal(sources.length, UNSOURCED_PAGES.length, `CONTRACT: every page whose lede nobody sourced is paired with exactly one template file that draws it. WORLD: ${UNSOURCED_PAGES.length} unsourced page(s) are declared and ${sources.length} source pairing(s) exist. FAILURE: an unpaired page is a page whose marker nothing looks for.`);

  const verdict = judgeMarkedLede(subjects, sources, POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks: no run of text the six page set renders fuses the thirty years claim with the licence in either word order, and none names the region by a nickname no source carries', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeClaims(readings, UNSOURCED_NICKNAME);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks: the merch page renders no price and no control that reads as a checkout, because this site has no cart and never promises one', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const merch = readingsFor(readings, MERCH_PATH);
  assert.equal(merch.length, VIEWPORTS.length, `CONTRACT: the merch page is read at both viewports. WORLD: ${merch.length} reading(s) of ${MERCH_PATH} were taken. FAILURE: the page this contract is about was never measured.`);

  const PRICE_RE = /(^|[^A-Za-z0-9])(\$|USD\s*)[0-9]/;
  const CHECKOUT_RE = /\b(add to (the )?cart|buy now|check ?out|order online|shop now|proceed to payment)\b/i;
  const failures = [];
  for (const reading of merch) {
    const mainText = String(reading.mainText || '');
    if (PRICE_RE.test(mainText)) failures.push(`${at(reading)} renders what reads as a price: ${JSON.stringify(mainText.slice(0, 200))}`);
    if (CHECKOUT_RE.test(mainText)) failures.push(`${at(reading)} renders a control that reads as a checkout: ${JSON.stringify(mainText.slice(0, 200))}`);
  }
  assert.equal(failures.length, 0, `CONTRACT: the merch page shows what exists and says how to get one, and it renders no price and nothing that reads as a checkout. No price for any item was ever supplied by the client, and a button that looks like checkout on a site with no cart costs more trust than the page earns. WORLD: examined ${merch.length} reading(s) of ${MERCH_PATH}, ${failures.length} problem(s). FAILURE: ${failures.join('; ')}`);
});

test('pages and blocks look: every image across the six page set is painted and not merely laid out, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgePaint(readings);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks look: every heading across the six page set stands clear of what is beneath it by more than 0px, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeGap(readings, MIN_GAP_PX);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks look: section headings across the six page set stand on one left edge and each primary heading agrees with its content column within 4px, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeEdges(readings, EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX, COLUMN_WIDTH_TOLERANCE_PX);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks look: body copy sets between 45 and 90 characters per line on every page in the set that this rung writes copy for, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeMeasure(readings, MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.ok(verdict.ok, verdict.message);
});

test('pages and blocks look: every run of text the six page set actually paints meets WCAG AA against the colour it is actually painted on, at 1440x900 and at 1920x1080', async () => {
  const readings = await readPageSet();
  assertSetShape(readings);
  const verdict = judgeContrast(readings);
  assert.ok(verdict.ok, verdict.message);
});

// ===========================================================================
// Control rods. Every judgement above is driven over fixture pages in the SAME
// real browser, proving it catches the defect shape AND passes the fixed shape.
// A guard that has never been seen to fire is not a guard, and a guard that
// has never been seen to pass can only ever print red.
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
// fixture is navigated to as a data: url, whose base cannot be resolved
// against, so a relative href throws inside the page reader and the link
// silently vanishes from the reading. A control rod built on relative hrefs
// would report zero links on every fixture and pass its own empty check.

const LOREM = 'The crew frames houses and barns, and this sentence is long enough to wrap more than once in any column a reader would call a reading column at all.';
const response = (status, body) => ({ status, location: null, body, bytes: body.length, path: '/a-fixture-response' });

test('control rod: the body content check catches a page rendering a title and nothing else, catches a whitespace only paragraph, passes a page carrying three real ones, and refuses a page it read nothing on', async () => {
  const sound = await readFixture(page('<h1>The Crew</h1><p>One.</p><p>Two.</p><p>Three.</p>'), NARROW, 'three-paragraph fixture');
  const rSound = judgeBodyContent([sound], MIN_BODY_PARAGRAPHS);
  assert.equal(rSound.ok, true, `a page carrying three real paragraphs must pass: ${rSound.message}`);
  assert.match(rSound.message, /across 3 rendered paragraph\(s\) under <main>/, 'the passing message must report its own denominator');

  const titleOnly = await readFixture(page('<h1>The Crew</h1>'), NARROW, 'title-only fixture');
  const rTitle = judgeBodyContent([titleOnly], MIN_BODY_PARAGRAPHS);
  assert.equal(rTitle.ok, false, `THE DEFECT THIS RUNG EXISTS TO END, and today's measured shape: a page in the primary navigation rendering its title over nothing: ${rTitle.message}`);
  assert.match(rTitle.message, /not one line of body copy/, 'the failure must say the page is empty rather than reporting a count nobody can read');

  const thin = await readFixture(page('<h1>The Crew</h1><p>One.</p><p>Two.</p>'), NARROW, 'two-paragraph fixture');
  assert.equal(judgeBodyContent([thin], MIN_BODY_PARAGRAPHS).ok, false, 'a page one paragraph under the floor must be caught, or the floor is decorative');

  const blank = await readFixture(page('<h1>The Crew</h1><p>One.</p><p>Two.</p><p>Three.</p><p>   </p>'), NARROW, 'whitespace-paragraph fixture');
  const rBlank = judgeBodyContent([blank], MIN_BODY_PARAGRAPHS);
  assert.equal(rBlank.ok, false, `a paragraph carrying only whitespace is what an empty binding looks like to a reader and must be caught even beside three good ones: ${rBlank.message}`);
  assert.match(rBlank.message, /renders 1 of its 4 paragraph\(s\) as whitespace only/, 'the failure must report how many of how many rendered empty');

  assert.equal(judgeBodyContent([], MIN_BODY_PARAGRAPHS).ok, false, 'a body content check handed zero readings must fail rather than pass quietly');
});

test('control rod: the 404 check catches the generic index fallback shape, catches a 200 answer and an identical body, and passes a designed 404 carrying its own heading and a way onward', async () => {
  const designed = await readFixture(page(`<h1>That page is not on the record</h1><p>The address may have changed.</p><ul><li><a href="${BASE_URL}/framing/">Framing</a></li><li><a href="${BASE_URL}/siding/">Siding</a></li><li><a href="${BASE_URL}/projects/">Projects</a></li></ul>`), NARROW, 'designed-404 fixture');
  const rDesigned = judgeDesignedNotFound([designed], response(404, 'the refusal'), response(200, 'a real page'), INDEX_FALLBACK_MARK, 3);
  assert.equal(rDesigned.ok, true, `a 404 carrying its own heading and three ways onward must pass: ${rDesigned.message}`);
  assert.match(rDesigned.message, /examined 1 reading\(s\) of the impossible url/, 'the passing message must report its own denominator');

  const fallback = await readFixture(page(`<h2><a href="${BASE_URL}/projects/">Projects</a></h2><p>${INDEX_FALLBACK_MARK}. Try the projects page.</p>`), NARROW, 'index-fallback fixture');
  const rFallback = judgeDesignedNotFound([fallback], response(404, 'the refusal'), response(200, 'a real page'), INDEX_FALLBACK_MARK, 3);
  assert.equal(rFallback.ok, false, `THE TRAP: the generic index fallback answers 404 exactly as a designed template does, so it must be caught on what it carries: ${rFallback.message}`);
  assert.match(rFallback.message, /renders no h1 carrying text inside <main>/, 'the failure must name the tell rather than the status code');
  assert.match(rFallback.message, /renders the generic index fallback's own sentence/, 'the failure must name the fallback copy it found');

  const answered200 = judgeDesignedNotFound([designed], response(200, 'the refusal'), response(200, 'a real page'), INDEX_FALLBACK_MARK, 3);
  assert.equal(answered200.ok, false, 'an impossible url answering 200 must be caught: a designed page served for a url that does not exist is a site that answers anything');

  const identical = judgeDesignedNotFound([designed], response(404, 'one document'), response(200, 'one document'), INDEX_FALLBACK_MARK, 3);
  assert.equal(identical.ok, false, 'a refusal byte identical to a real page proves there is no routing distinction here at all');

  const deadEnd = await readFixture(page('<h1>That page is not on the record</h1><p>Nothing here.</p>'), NARROW, 'dead-end-404 fixture');
  assert.equal(judgeDesignedNotFound([deadEnd], response(404, 'the refusal'), response(200, 'a real page'), INDEX_FALLBACK_MARK, 3).ok, false, 'a 404 with no road back to the work must be caught: putting the reader back on a road is the whole job of one');

  assert.equal(judgeDesignedNotFound([], response(404, 'a'), response(200, 'b'), INDEX_FALLBACK_MARK, 3).ok, false, 'a 404 check handed zero readings must fail rather than pass quietly');
});

test('control rod: the search check catches a results page carrying nothing the no results page does not, catches a dead no results page and a result link that 404s, and passes a working pair', async () => {
  const hit = await readFixture(page(`<h1>Search results</h1><form role="search"><input type="search" name="s"></form><h2><a href="${BASE_URL}/projects/adu-occidental/">A second unit in Occidental</a></h2><p>An excerpt of the job.</p>`), NARROW, 'search-hit fixture', { kind: 'search' });
  const miss = await readFixture(page(`<h1>Search results</h1><form role="search"><input type="search" name="s"></form><p>Nothing on the record matches that. The six trades are below.</p><ul><li><a href="${BASE_URL}/framing/">Framing</a></li></ul>`), NARROW, 'search-miss fixture', { kind: 'search-miss' });
  const rGood = judgeSearch([hit], [miss], response(200, 'the job page'), SEARCH_HIT_WORD);
  assert.equal(rGood.ok, true, `a search that returns a job the no results page does not carry, and whose link answers 200, must pass: ${rGood.message}`);
  assert.match(rGood.message, /compared 1 hit and miss reading pair\(s\)/, 'the passing message must report its own denominator');

  const furniture = await readFixture(page(`<h1>Search results</h1><form role="search"><input type="search" name="s"></form><ul><li><a href="${BASE_URL}/framing/">Framing</a></li></ul>`), NARROW, 'same-furniture fixture', { kind: 'search' });
  const rFurniture = judgeSearch([furniture], [miss], response(200, 'the job page'), SEARCH_HIT_WORD);
  assert.equal(rFurniture.ok, false, `a results page linking only what the no results page already links returned nothing to the reader, whatever it was asked: ${rFurniture.message}`);
  assert.match(rFurniture.message, /NOT ONE of them is absent from the no results page/, 'the failure must say the comparison found no result rather than reporting a count');

  const dead = await readFixture(page('<h1>Search results</h1>'), NARROW, 'dead-miss fixture', { kind: 'search-miss' });
  const rDead = judgeSearch([hit], [dead], response(200, 'the job page'), SEARCH_HIT_WORD);
  assert.equal(rDead.ok, false, `a no results page that tells the reader nothing, offers no way onward and carries no field to search again from is a broken page, not a designed state: ${rDead.message}`);

  const broken = judgeSearch([hit], [miss], response(404, 'not there'), SEARCH_HIT_WORD);
  assert.equal(broken.ok, false, 'a result linking a url that answers 404 is a search that hands the reader a broken link');

  const unfollowed = judgeSearch([hit], [miss], null, SEARCH_HIT_WORD);
  assert.equal(unfollowed.ok, false, 'if no result link was followed at all then "the search links a real url" was never measured, and an untaken measurement is not a passed one');

  assert.equal(judgeSearch([], [miss], response(200, 'x'), SEARCH_HIT_WORD).ok, false, 'a search check handed no hit reading must fail rather than pass quietly');
});

test('control rod: the search field check catches a field left at browser defaults, catches one too short to hit, catches a page with no field at all, and passes a field in the theme own face and colours', async () => {
  const themed = await readFixture(page('<h1>Search</h1><form role="search"><input type="search" name="s" style="font-family:\'Source Sans 3\', sans-serif;background:#1b1817;color:#f4efe6;border:1px solid #3a3430;padding:12px;font-size:17px"></form>'), NARROW, 'themed-field fixture');
  const rThemed = judgeSearchField([themed], THEME_FIRST_FAMILIES, UA_DEFAULT_COLOURS, MIN_FIELD_HEIGHT_PX, AA_NORMAL);
  assert.equal(rThemed.ok, true, `a field in the theme's own face, on the theme's own surface, must pass: ${rThemed.message}`);
  assert.match(rThemed.message, /examined 1 rendered search field\(s\)/, 'the passing message must report its own denominator');

  const bare = await readFixture(page('<h1>Search</h1><form role="search"><input type="search" name="s"></form>'), NARROW, 'browser-default-field fixture');
  const rBare = judgeSearchField([bare], THEME_FIRST_FAMILIES, UA_DEFAULT_COLOURS, MIN_FIELD_HEIGHT_PX, AA_NORMAL);
  assert.equal(rBare.ok, false, `THE LEAK THIS CONTRACT EXISTS FOR: a form control inherits neither colour nor family, so an unstyled field is the browser's own white box in the theme's own page: ${rBare.message}`);
  assert.match(rBare.message, /which is none of the 3 faces this theme declares/, 'the failure must say the face is the user agent\'s rather than reporting a colour');

  const tiny = await readFixture(page('<h1>Search</h1><form role="search"><input type="search" name="s" style="font-family:\'Source Sans 3\', sans-serif;background:#1b1817;color:#f4efe6;border:0;padding:0;height:14px;font-size:10px"></form>'), NARROW, 'tiny-field fixture');
  const rTiny = judgeSearchField([tiny], THEME_FIRST_FAMILIES, UA_DEFAULT_COLOURS, MIN_FIELD_HEIGHT_PX, AA_NORMAL);
  assert.equal(rTiny.ok, false, `a field a person cannot hit is a field nobody uses: ${rTiny.message}`);
  assert.match(rTiny.message, /under the 24px of height a field a person has to hit is owed/, 'the failure must name the floor it missed');

  const none = await readFixture(page('<h1>Search</h1><p>No field at all.</p>'), NARROW, 'no-field fixture');
  const rNone = judgeSearchField([none], THEME_FIRST_FAMILIES, UA_DEFAULT_COLOURS, MIN_FIELD_HEIGHT_PX, AA_NORMAL);
  assert.equal(rNone.ok, false, 'a page rendering no search field must fail rather than pass on an empty check, because today no page on this site renders one at all');
  assert.match(rNone.message, /renders no search field at all/, 'the empty failure must say the field was absent rather than reporting it as sound');

  assert.equal(judgeSearchField([], THEME_FIRST_FAMILIES, UA_DEFAULT_COLOURS, MIN_FIELD_HEIGHT_PX, AA_NORMAL).ok, false, 'a search field check handed zero readings must fail rather than pass quietly');
});

test('control rod: the browser default check catches an unstyled button and text painted in the user agent black, passes core blocks painted in the theme own colours, and refuses a page carrying no such block', async () => {
  const themed = await readFixture(page('<h1>Roles</h1><ul style="color:#c7bfb2"><li>Framer</li></ul><table style="color:#f4efe6;border:1px solid #3a3430"><tbody><tr><td style="color:#f4efe6;border:1px solid #3a3430">Sonoma</td></tr></tbody></table><button style="background:#7e2026;color:#f4efe6;border:none;padding:12px">Call</button>'), NARROW, 'themed-blocks fixture');
  const rThemed = judgeUaDefaults([themed], UA_DEFAULT_COLOURS);
  assert.equal(rThemed.ok, true, `core blocks painted in the theme's own colours must pass: ${rThemed.message}`);
  assert.match(rThemed.message, /examined 7 rendered list, table, control, rule and details element\(s\)/, 'the passing message must report its own denominator');

  const bare = await readFixture(page('<h1>Roles</h1><ul><li>Framer</li></ul><button>Call</button>'), NARROW, 'browser-default-blocks fixture');
  const rBare = judgeUaDefaults([bare], UA_DEFAULT_COLOURS);
  assert.equal(rBare.ok, false, `an unstyled button paints itself in the user agent's own button face, which is a light grey control dropped into a near black page: ${rBare.message}`);
  assert.match(rBare.message, /the user agent default button face/, 'the failure must name whose colour it is');

  const blackInk = await readFixture(page('<h1>Roles</h1><table><tbody><tr><td style="color:rgb(0, 0, 0)">Sonoma</td></tr></tbody></table>'), NARROW, 'black-ink fixture');
  const rBlack = judgeUaDefaults([blackInk], UA_DEFAULT_COLOURS);
  assert.equal(rBlack.ok, false, `text painted in the user agent's black on a near black ground is present in the DOM and invisible to a human: ${rBlack.message}`);
  assert.match(rBlack.message, /the user agent default text colour, and no role in this palette is pure black/, 'the failure must say why that colour cannot have come from this theme');

  const none = await readFixture(page('<h1>Roles</h1><p>A page carrying no core block at all.</p>'), NARROW, 'no-core-block fixture');
  const rNone = judgeUaDefaults([none], UA_DEFAULT_COLOURS);
  assert.equal(rNone.ok, false, "a page rendering no list, table, control or rule must fail rather than pass on an empty check, because that is exactly today's shape");
  assert.match(rNone.message, /not one such block renders anywhere in the set/, 'the empty failure must report its own denominator');

  assert.equal(judgeUaDefaults([], UA_DEFAULT_COLOURS).ok, false, 'a browser default check handed zero readings must fail rather than pass quietly');
});

// The styled set a control rod controls: the five this theme carried before
// this rung, plus two the fragment is standing in for. The probe list is built
// from it by the SAME derivation the real page set is probed with, so this rod
// drives the instrument the contract really uses and not a second one written
// to agree with it.
const FIXTURE_STYLED_KEYS = [...PRE_EXISTING_STYLED_BLOCKS, 'core/list', 'core/table'];
const FIXTURE_PROBES = probesFor(FIXTURE_STYLED_KEYS);
const fixtureStyled = (keys) => ({ keys, source: 'a fixture theme declaration', why: keys === null ? 'a fixture theme declaration could not be read at all' : '' });
const THEMED_BLOCKS = '<h1>Roles</h1><ul class="wp-block-list" style="color:#c7bfb2"><li style="color:#c7bfb2">Framer</li></ul><figure class="wp-block-table" style="color:#f4efe6"><table style="color:#f4efe6;border:1px solid #3a3430"><tbody><tr><td style="color:#f4efe6;border:1px solid #3a3430">Sonoma</td></tr></tbody></table></figure>';
const UA_PAINTED_BLOCKS = '<h1>Roles</h1><ul class="wp-block-list" style="color:#c7bfb2"><li style="color:#c7bfb2">Framer</li></ul><figure class="wp-block-table" style="color:#f4efe6"><table style="color:#f4efe6"><tbody><tr><td style="color:rgb(0, 0, 0)">Sonoma</td></tr></tbody></table></figure>';

test('control rod: the styled block check catches a fragment whose blocks render nowhere, catches a rendered instance painted in the user agent black, passes a set where every styled block is exercised in theme colours, and refuses a styled set that is empty, exempt only or unreadable', async () => {
  const exercised = await readFixture(page(THEMED_BLOCKS), NARROW, 'exercised-styled-blocks fixture', { blockProbes: FIXTURE_PROBES });
  const rGood = judgeStyledBlocksExercised([exercised], fixtureStyled(FIXTURE_STYLED_KEYS), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS);
  assert.equal(rGood.ok, true, `a set in which every newly styled block really renders, in the theme's own colours, must pass, or this rod can only ever print red: ${rGood.message}`);
  assert.match(rGood.message, /read 6 styled block type\(s\) out of a fixture theme declaration/, 'the passing message must report the denominator it took from the artifact');
  assert.match(rGood.message, /exempting 4 the theme styled before this rung/, 'the exemption must be counted out loud, because an exemption that shrinks a denominator invisibly is the bug this judgement replaced');
  assert.match(rGood.message, /leaving 2 this rung adds and must exercise \(core\/list, core\/table\), of which 2 render somewhere/, 'the passing message must say how many of how many styled blocks were actually exercised');

  const barren = await readFixture(page('<h1>Roles</h1><p>A page carrying no core block at all, over a theme that styles two.</p>'), NARROW, 'styled-but-unrendered fixture', { blockProbes: FIXTURE_PROBES });
  const rBarren = judgeStyledBlocksExercised([barren], fixtureStyled(FIXTURE_STYLED_KEYS), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS);
  assert.equal(rBarren.ok, false, `THE VACUITY THIS LIMB EXISTS FOR: a theme that declares styles for blocks no template renders. The declaration grades green, the pages are empty, and the earlier shape of this contract passed on exactly that: ${rBarren.message}`);
  assert.match(rBarren.message, /2 of the 2 block type\(s\) this rung styles render NOWHERE in the six page set/, 'the failure must name how many of how many styled blocks render nowhere');
  assert.match(rBarren.message, /core\/list \(looked for as/, 'the failure must name each unexercised block and the selector it was looked for as, or an implementer cannot close it');

  const uaPainted = await readFixture(page(UA_PAINTED_BLOCKS), NARROW, 'ua-painted-styled-block fixture', { blockProbes: FIXTURE_PROBES });
  const rUa = judgeStyledBlocksExercised([uaPainted], fixtureStyled(FIXTURE_STYLED_KEYS), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS);
  assert.equal(rUa.ok, false, `a styled block that renders everywhere it should and paints one cell in the user agent's black on a near black ground is present in the DOM and invisible to a human: ${rUa.message}`);
  assert.match(rUa.message, /the user agent default text colour, and no role in this palette is pure black/, 'the failure must say whose colour it is and why it cannot have come from this theme');
  assert.match(rUa.message, /a part of it the user agent paints on its own/, 'the failure must say the offending element is a part inside the block, because that is where a block theme leaks');

  const exemptOnly = judgeStyledBlocksExercised([exercised], fixtureStyled([...PRE_EXISTING_STYLED_BLOCKS]), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS);
  assert.equal(exemptOnly.ok, false, 'a theme styling nothing beyond the entries that predate this rung must FAIL: the set this contract counts over would be empty and an exercise count over zero block types passes whatever the site does');
  assert.match(exemptOnly.message, /the set this contract counts over is EMPTY/, 'the empty failure must say the denominator collapsed rather than reporting the site as clean');

  const noStyles = judgeStyledBlocksExercised([exercised], fixtureStyled([]), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS);
  assert.equal(noStyles.ok, false, 'a theme declaring no styled block at all must fail rather than pass on a contract counting against zero');
  assert.match(noStyles.message, /counts against zero and is vacuously satisfied/, 'a zero denominator must be reported as a zero denominator');

  const unreadable = judgeStyledBlocksExercised([exercised], fixtureStyled(null), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS);
  assert.equal(unreadable.ok, false, 'a styled set that cannot be read at all must fail rather than pass, because a denominator nobody could read is not a denominator');
  assert.match(unreadable.message, /a denominator that cannot be read is not a denominator/, 'the unreadable failure must say the artifact could not be read rather than reporting a colour problem');

  assert.equal(judgeStyledBlocksExercised([], fixtureStyled(FIXTURE_STYLED_KEYS), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS).ok, false, 'a styled block check handed zero readings must fail rather than pass quietly');

  // The exemption list is checked against the artifact rather than trusted. An
  // exemption naming a block the theme no longer carries would quietly excuse
  // nothing while looking like a considered allowance.
  assert.ok(Array.isArray(STYLED_BLOCKS.keys), `CONTRACT: ${THEME_JSON_PATH} declares a styles.blocks object this rod can count. WORLD: it could not be read: ${STYLED_BLOCKS.why === '' ? 'no reason was recorded' : STYLED_BLOCKS.why}. FAILURE: the contract above counts against that set, and a set nobody could read is a contract counting against nothing.`);
  const strayExemptions = PRE_EXISTING_STYLED_BLOCKS.filter((k) => !STYLED_BLOCKS.keys.includes(k));
  assert.deepEqual(strayExemptions, [], `CONTRACT: every block type this rod exempts from the must be exercised limb is one the theme really styled before this rung. WORLD: ${STYLED_BLOCKS.keys.length} styled block type(s) are declared and ${strayExemptions.length} of the ${PRE_EXISTING_STYLED_BLOCKS.length} exemptions name none of them: ${strayExemptions.join(', ')}. FAILURE: an exemption naming a block nobody styles excuses nothing and reads as a considered allowance.`);

  // The narrowing, proven in the direction that matters. The list above
  // lost `candypress/sweet-hours`, and the only way that can be a softening is
  // if it let something stop being judged. It cannot: an exemption SUBTRACTS
  // from the counted set, so removing one only ever puts a block back into it.
  // Driven here rather than argued: the same fixture set, judged against the
  // old five-name list and against the new four-name list, and the old one is
  // the one that counts over LESS.
  const oldExemptions = ['candypress/sweet-hours', ...PRE_EXISTING_STYLED_BLOCKS];
  const oldFixtureKeys = [...oldExemptions, 'core/list', 'core/table'];
  const exercisedOld = await readFixture(page(THEMED_BLOCKS), NARROW, 'exercised-styled-blocks fixture, probed for the pre-pass set', { blockProbes: probesFor(oldFixtureKeys) });
  const withOld = judgeStyledBlocksExercised([exercisedOld], fixtureStyled(oldFixtureKeys), oldExemptions, UA_DEFAULT_COLOURS);
  const withNew = judgeStyledBlocksExercised([exercisedOld], fixtureStyled(oldFixtureKeys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS);
  assert.match(withOld.message, /exempting 5 the theme styled before this rung/, 'sanity: the old list must really excuse five, or this comparison proves nothing');
  assert.match(withNew.message, /exempting 4 the theme styled before this rung/, 'and the new list must excuse four, one fewer, over the same declaration and the same reading');
  assert.equal(withOld.ok, true, `sanity: under the OLD list the fixture set passes, because the retired block was excused from being exercised: ${withOld.message}`);
  assert.equal(withNew.ok, false, 'and under the NEW list that same declaration and that same page FAIL, because the retired block is now counted and renders nowhere. That is the direction this change moves the rod: a block that was excused is now judged. A softening moves it the other way.');
  assert.match(withNew.message, /candypress\/sweet-hours \(looked for as/, 'and the failure must name the block that came back into the counted set and the selector it was looked for as, so the narrowing is legible in the output rather than only in this comment');
});

// A page with something OUTSIDE <main>, which the helper above cannot build:
// page() wraps everything it is given in <main>, and a header is the whole
// point of the rod below.
const pageWithHeader = (header, body, style = GROUND) => fixture(`<body style="${style}">${header}<main>${body}</main>`);

// A header carrying a real navigation block and a plain list that is NOT one.
// The nav carries the block's own class; the <ul> inside it carries nothing,
// which is what lets one fixture prove two opposite things at once.
const HEADER_NAV = '<header style="padding:12px"><nav class="wp-block-navigation" style="color:#c7bfb2"><ul style="list-style:none;margin:0;padding:0;display:flex;gap:8px"><li><a href="https://example.test/framing/" style="color:#c7bfb2">Framing</a></li><li><a href="https://example.test/siding/" style="color:#c7bfb2">Siding</a></li></ul></nav></header>';
// One styled block inside <main>, so the colour limb has something to grade
// and the "nothing rendered anywhere" guard is not the thing being tested.
//
// THE RULE CARRIES A THEME `color` AND NOT ONLY A THEME BORDER, and that is a
// fixture repair rather than a softening. An <hr> left without one computes
// `color: rgb(128, 128, 128)` from the user agent stylesheet, which is one of
// the seven values UA_DEFAULT_COLOURS names, so this fixture tripped the COLOUR
// limb of the very judgement the rod below is exercising for its SCOPE limb.
// The reading was correct: a rule painted in the browser's grey on a near black
// ground is exactly the defect that limb exists to catch. What was wrong was
// this page. The limb is untouched, core/separator is exempted from nothing
// here, the fixture is not special cased inside the judge, and the population
// the colour limb grades is not narrowed by one element: the rule is simply
// painted, in the same line colour it already draws its own border in.
const MAIN_RULE = '<h1>The Crew</h1><p>The crew framed the whole house in eleven working days.</p><hr class="wp-block-separator" style="color:#3a3430;border:1px solid #3a3430;background-color:#131110">';

test('control rod: the exercise limb reads the WHOLE DOCUMENT, so a navigation block that renders in the header of every page counts as exercised where the main scoped probe reported it as rendering nowhere, and a plain list in that same header still does not answer for a styled list block', async () => {
  const keys = [...PRE_EXISTING_STYLED_BLOCKS, 'core/navigation'];
  const reading = await readFixture(pageWithHeader(HEADER_NAV, MAIN_RULE), NARROW, 'header-navigation fixture', { blockProbes: probesFor(keys) });

  const navCount = reading.blockCounts.find((c) => c.block === 'core/navigation');
  assert.ok(navCount !== undefined, 'the fixture must really have been probed for the navigation block, or nothing below it measures anything');
  assert.equal(navCount.rendered, 0, `THE OLD MEASURE, ON THIS VERY FIXTURE: scoped to <main>, the navigation block renders ${navCount.rendered} time(s). That zero is what the live rod reported as "core/navigation renders NOWHERE in the six page set" over a header a reader meets on every page.`);
  assert.equal(navCount.renderedOutsideMain, 1, `and the repaired measure finds it outside <main>, once; it found ${navCount.renderedOutsideMain}`);
  assert.equal(navCount.renderedAnywhere, 1, `so the whole document count is 1 and not 0; it is ${navCount.renderedAnywhere}`);

  const verdict = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [], []);
  assert.equal(verdict.ok, true, `THE ASSERTION THAT FAILS AGAINST THE MAIN SCOPED PROBE, and the whole proof that this repair is real: a block that renders in the header of every page in the set is EXERCISED. Under the old scope this same reading produced "renders NOWHERE": ${verdict.message}`);
  assert.match(verdict.message, /core\/navigation renders 1 instance\(s\) across the set, 0 of them inside <main>, all of them OUTSIDE it/, 'and the verdict must say WHERE it rendered, so a reader can tell a header block from a block under main rather than being told only that the count was not zero');
  assert.match(verdict.message, /are counted as exercised and are graded for colour nowhere in this file/, 'and it must state the hole this leaves out loud: the colour limb still grades only what renders under <main>, so a block exercised only in the header is graded by no contract here');

  // AND THE COLOUR LIMB REALLY RAN ON THIS PAGE. The rule inside <main> was
  // once left at the user agent's grey here, and this fixture failed on the
  // colour limb while proving its point about scope perfectly. The fixture was
  // repaired and the limb was not, so this pair of assertions stands where that
  // confusion was: the pass above is a pass over a page the colour limb GRADED,
  // and the same page with the same rule left at the browser's grey is still
  // caught by the same judgement with nothing else changed.
  assert.match(verdict.message, /graded 1 rendered element\(s\) belonging to a styled block, inside <main> only/, 'the pass must report that the colour limb graded the rule under <main>; a green over zero graded elements would be this rod passing because it looked at nothing');
  const uaRule = '<h1>The Crew</h1><p>The crew framed the whole house in eleven working days.</p><hr class="wp-block-separator">';
  const greyReading = await readFixture(pageWithHeader(HEADER_NAV, uaRule), NARROW, 'header-navigation fixture, rule left at the user agent grey', { blockProbes: probesFor(keys) });
  const rGrey = judgeStyledBlocksExercised([greyReading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [], []);
  assert.equal(rGrey.ok, false, `THE LIMB THE FIXTURE ABOVE WAS REPAIRED AGAINST, PROVED STILL LIVE: an <hr> with no colour of its own computes the user agent's grey, which on a near black ground is a rule a reader can barely see, and it must still be caught: ${rGrey.message}`);
  assert.match(rGrey.message, /the user agent default rule colour/, 'and the failure must name the browser default it found, so the repair to the fixture cannot be mistaken for a repair to the judgement');

  // THE HINT TAGS DO NOT TRAVEL. Inside <main> a block is looked for by its
  // class OR by the tags it renders as, because WordPress renders some blocks
  // with no class of its own. Applied to a whole document that widening would
  // let this header's plain <ul> answer for core/list, a header logo answer for
  // core/image and a masthead answer for core/heading. Outside <main> only the
  // block's own class counts, and this is where that is proven.
  const withList = [...keys, 'core/list'];
  const listReading = await readFixture(pageWithHeader(HEADER_NAV, MAIN_RULE), NARROW, 'header-navigation fixture, probed for a list nobody renders', { blockProbes: probesFor(withList) });
  const listCount = listReading.blockCounts.find((c) => c.block === 'core/list');
  assert.equal(listCount.renderedOutsideMain, 0, `the header's plain <ul> carries no wp-block-list class and must NOT count as a rendered list block; ${listCount.renderedOutsideMain} did`);
  const rList = judgeStyledBlocksExercised([listReading], fixtureStyled(withList), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [], []);
  assert.equal(rList.ok, false, `THE POINT OF THE WHOLE ROD, WHICH MUST SURVIVE THE REPAIR: a theme that styles a block nothing renders is still caught: ${rList.message}`);
  assert.match(rList.message, /1 of the 2 block type\(s\) this rung styles render NOWHERE in the six page set: core\/list/, 'and the failure must name it');
  assert.match(rList.message, /element\(s\) carrying that class are in the DOM across the set and 0 of them paint anything a reader can see/, 'and it must separate "the block emitted nothing at all" from "the block emitted something that paints nothing", because those send an implementer to two different places');
});

test('control rod: an exemption excuses a block only on stated evidence that this rod can check, it is printed in the denominator whenever it is taken, it never excuses a colour defect, and an exemption naming a block nobody styles, naming a route this set already measures, naming nothing at all, or handed no set to check against is REFUSED', async () => {
  // A styled set in which core/list really renders and core/post-featured-image
  // renders nowhere, which is the shape every case below is stated over.
  const keys = [...PRE_EXISTING_STYLED_BLOCKS, 'core/list', 'core/post-featured-image'];
  const setPaths = PAGE_SET.map((p) => p.path);
  const reading = await readFixture(page(THEMED_BLOCKS), NARROW, 'exemption fixture', { blockProbes: probesFor(keys) });
  const routeEvidence = {
    block: 'core/post-featured-image',
    kind: 'route',
    route: '/projects/{slug}/',
    declaredIn: 'themes/groves/templates/single-project.html',
    why: 'a featured image renders on a job page, and the job pages are the gallery rung\'s set',
  };

  // WITHOUT the exemption the block is caught, which is what makes the
  // exemption a decision rather than a default.
  const bare = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [], setPaths);
  assert.equal(bare.ok, false, `with no exemption at all the unrendered block must be caught: ${bare.message}`);
  assert.match(bare.message, /core\/post-featured-image \(looked for as/, 'and named');

  const excused = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [routeEvidence], setPaths);
  assert.equal(excused.ok, true, `and with the route named, the file that declares it named, and the route shown to be outside the measured set, the exemption holds: ${excused.message}`);
  assert.match(excused.message, /core\/post-featured-image is excused as EXERCISED ELSEWHERE: it renders on \/projects\/\{slug\}\/, declared in themes\/groves\/templates\/single-project\.html/, 'and the exemption must print the route AND the file in the denominator, so no reader can miss what was excused or on what grounds');
  assert.match(excused.message, /1 further block type\(s\) are excused on stated evidence/, 'and the exemptions must be COUNTED, because an exemption that shrinks a denominator invisibly is the bug this whole judgement was written to replace');

  // AN EXEMPTION BACKED BY ANOTHER ROD, which is the second legitimate kind.
  const forbidden = {
    block: 'core/post-featured-image',
    kind: 'forbidden',
    rod: 'tests-live/gallery-surfaces.test.mjs:1206',
    quote: 'no pagination renders today, because six jobs do not fill a page',
    why: 'a fixture standing in for the real pagination exemption',
  };
  const rForbidden = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [forbidden], setPaths);
  assert.equal(rForbidden.ok, true, `an exemption quoting another rod that forbids the block from rendering holds: ${rForbidden.message}`);
  assert.match(rForbidden.message, /is excused as FORBIDDEN TO RENDER by another rod on this project, tests-live\/gallery-surfaces\.test\.mjs:1206, which asserts and passes: "no pagination renders today/, 'and it must quote that rod by file, by line and by its own words, or a reader cannot go and check it');

  // AND EVERY WAY AN EXEMPTION CAN BE HOLLOW, each refused on its own.
  const strayBlock = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [{ ...routeEvidence, block: 'core/table' }], setPaths);
  assert.equal(strayBlock.ok, false, 'an exemption naming a block this theme does not style at all must be refused: it excuses nothing and reads as a considered allowance');
  assert.match(strayBlock.message, /names a block this theme does not style at all/, 'and the refusal must say so');

  const noEvidence = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [{ block: 'core/post-featured-image', kind: 'route', route: '', declaredIn: '' }], setPaths);
  assert.equal(noEvidence.ok, false, 'AN EXEMPTION BACKED BY CONVENIENCE IS THE DEFECT THIS CELL EXISTS TO AVOID: one that names no route and no file must be refused');
  assert.match(noEvidence.message, /an exemption that cannot say WHERE the block renders is an exemption backed by convenience/, 'and the refusal must say why');

  const insideSet = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [{ ...routeEvidence, route: SEARCH_HIT_PATH, declaredIn: 'themes/groves/templates/search.html' }], setPaths);
  assert.equal(insideSet.ok, false, `THE CASE THAT KEEPS THIS REPAIR HONEST: a block excused for rendering on ${SEARCH_HIT_PATH}, which this set already measures, really did render nowhere. The exemption is void and must be refused rather than granted.`);
  assert.match(insideSet.message, /which is one of the 6 page\(s\) this contract already measures/, 'and the refusal must name the set it checked the route against');

  const uncheckable = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [routeEvidence], []);
  assert.equal(uncheckable.ok, false, 'an exemption this judgement was handed no page set to check against must be refused: a claim nobody could check is not evidence');
  assert.match(uncheckable.message, /an exemption nobody could check is refused rather than granted/, 'and the refusal must say it could not check rather than reporting the block as fine');

  const quoteless = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [{ block: 'core/post-featured-image', kind: 'forbidden', rod: 'tests-live/gallery-surfaces.test.mjs:1206', quote: '' }], setPaths);
  assert.equal(quoteless.ok, false, 'a forbidden exemption that quotes nothing from the rod it leans on must be refused');
  assert.match(quoteless.message, /an exemption backed by another rod's proof is legitimate, and one backed by nothing is the defect/, 'and the refusal must draw exactly that line');

  const kindless = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [{ block: 'core/post-featured-image', kind: 'because it is fine' }], setPaths);
  assert.equal(kindless.ok, false, 'an exemption whose grounds are neither a route, nor another rod, nor a measured emptiness in the data must be refused, because there is nothing there for this judgement to check');
  assert.match(kindless.message, /which is none of "route", "forbidden" or "empty-data"/, 'and the refusal must name every kind of evidence this rod accepts, so a reader learns what would have been checkable rather than only that this was not');

  // A STALE EXEMPTION IS REPORTED. It excuses nothing, so it does not fail the
  // contract, but it is dead weight and must not sit there reading as a
  // considered allowance for a block that renders perfectly well.
  const stale = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [routeEvidence, { ...routeEvidence, block: 'core/list' }], setPaths);
  assert.match(stale.message, /1 exemption\(s\) were not needed, because the block renders in the set after all \(core\/list\)/, 'an exemption for a block that really renders must be reported as unnecessary rather than sitting silently in the list');

  // AND AN EXEMPTION NEVER EXCUSES A COLOUR. The user agent limb is untouched
  // by this repair and must still fire through an exemption that covers the
  // very block being painted in the browser's own black.
  const uaKeys = [...PRE_EXISTING_STYLED_BLOCKS, 'core/list', 'core/table'];
  const uaPainted = await readFixture(page(UA_PAINTED_BLOCKS), NARROW, 'ua-painted block under an exemption fixture', { blockProbes: probesFor(uaKeys) });
  const rUa = judgeStyledBlocksExercised([uaPainted], fixtureStyled(uaKeys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [{ block: 'core/table', kind: 'route', route: '/projects/{slug}/', declaredIn: 'themes/groves/templates/single-project.html', why: 'a fixture exemption over a block that is painted wrong' }], setPaths);
  assert.equal(rUa.ok, false, `an exemption excuses a block from being EXERCISED and never from being PAINTED by the theme: a cell rendering in the user agent's black on a near black ground must still be caught: ${rUa.message}`);
  assert.match(rUa.message, /the user agent default text colour, and no role in this palette is pure black/, 'and the failure must still be the colour failure, not a changed one');
});

// The search results page's post excerpt as the live stack really serves it:
// the block's own wrapper, enclosing one paragraph holding a single space.
// Quoted from `curl -s 'http://localhost:8080/?s=framing' | grep
// wp-block-post-excerpt` rather than invented, because a fixture standing in
// for a live shape is only worth what its resemblance is worth. The space
// collapses away, the paragraph gets no line box, the wrapper lays out at zero
// height, and the block is therefore IN THE DOM and paints nothing.
const EMPTY_EXCERPT = '<div class="wp-block-post-excerpt"><p class="wp-block-post-excerpt__excerpt"> </p></div>';

test('control rod: a block that reaches the DOM and paints nothing because the DATA behind it is empty is excused on measured evidence, and the SAME exemption handed to a block that emitted nothing at all anywhere is REFUSED, so an empty data exemption can never cover a style declared over markup no template renders', async () => {
  // Two blocks that both "render nowhere" to a rod counting only what a reader
  // can see, and that are two completely different facts about a site:
  //
  //   core/post-excerpt         - the template renders it on a page in this
  //                               set. It is in the DOM. It paints nothing
  //                               because the post it draws from is empty.
  //   core/post-featured-image  - nothing carrying that class reaches the
  //                               document at all. This is the DEAD STYLE this
  //                               whole judgement was written to catch.
  //
  // The exemption below is written for the first. Everything in this rod is
  // about proving it cannot be stretched over the second.
  const keys = [...PRE_EXISTING_STYLED_BLOCKS, 'core/list', 'core/table', 'core/post-excerpt', 'core/post-featured-image'];
  const setPaths = PAGE_SET.map((p) => p.path);
  const reading = await readFixture(page(`${THEMED_BLOCKS}${EMPTY_EXCERPT}`), NARROW, 'empty-excerpt fixture', { blockProbes: probesFor(keys) });

  // THE FIXTURE IS MEASURED BEFORE IT IS USED, so a fixture that stopped
  // resembling the live page fails HERE, naming the limb that drifted, rather
  // than quietly turning the proof below into a proof about a different shape.
  const excerpt = reading.blockCounts.find((c) => c.block === 'core/post-excerpt');
  assert.ok(excerpt !== undefined, 'the fixture must really have been probed for the post excerpt block, or nothing below it measures anything');
  assert.equal(excerpt.inDom, 1, `the empty excerpt wrapper must be IN THE DOM, which is the whole basis of the exemption; ${excerpt.inDom} element(s) carrying its class were found`);
  assert.equal(excerpt.renderedAnywhere, 0, `and it must paint NOTHING a reader can see, anywhere in the document, which is why the exercise limb reports it as rendering nowhere; ${excerpt.renderedAnywhere} rendered visibly`);
  const featured = reading.blockCounts.find((c) => c.block === 'core/post-featured-image');
  assert.equal(featured.inDom, 0, `and the dead style beside it must put NOTHING in the DOM at all, or the contrast this rod is built on does not exist; ${featured.inDom} element(s) carrying its class were found`);

  const excerptEvidence = {
    block: 'core/post-excerpt',
    kind: 'empty-data',
    declaredIn: 'themes/groves/templates/search.html',
    measured: 'every seeded project post carries post_content of exactly 1 byte',
    why: 'a live style over empty content, which will paint the moment the client writes a job description',
  };
  const routeEvidence = {
    block: 'core/post-featured-image',
    kind: 'route',
    route: '/projects/{slug}/',
    declaredIn: 'themes/groves/templates/single-project.html',
    why: 'a featured image renders on a job page, and the job pages are the gallery rung\'s set',
  };

  // WITHOUT the exemption the block is caught, and caught in the words that
  // distinguish it: in the DOM, painting nothing. That distinction is what the
  // exemption is answering, and if the failure could not draw it the exemption
  // would be answering a reading nobody took.
  const bare = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [routeEvidence], setPaths);
  assert.equal(bare.ok, false, `with no exemption for it at all, a block that paints nothing must still be caught, or this exemption is excusing a red nobody could have got: ${bare.message}`);
  assert.match(bare.message, /core\/post-excerpt \(looked for as/, 'and it must be named');
  assert.match(bare.message, /1 element\(s\) carrying that class are in the DOM across the set and 0 of them paint anything a reader can see/, 'and the failure must separate "in the DOM, painting nothing" from "emitted nothing at all", because that difference is the entire ground of the exemption granted below');

  // AND WITH IT, on stated and measured evidence, printed in the denominator.
  const excused = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [routeEvidence, excerptEvidence], setPaths);
  assert.equal(excused.ok, true, `a live style over empty data, with the file that declares it named and the emptiness of the data measured, is excused: ${excused.message}`);
  assert.match(excused.message, /core\/post-excerpt is excused as RENDERED ON EMPTY DATA: it is declared in themes\/groves\/templates\/search\.html and 1 element\(s\) carrying its class are in the DOM across the set, painting nothing because the content behind it is empty, measured as: every seeded project post carries post_content of exactly 1 byte/, 'the exemption must print the file, the measured DOM count and the measurement of the data in the denominator, so no reader can take it on trust');
  assert.match(excused.message, /It WILL paint the moment the client writes that content, which is why the style stays/, 'and it must say why the style is not simply deleted, because deleting it is the obvious cheaper move and it would ship the client\'s first job description in the browser\'s colours');
  assert.match(excused.message, /2 further block type\(s\) are excused on stated evidence/, 'and every exemption must be COUNTED, because an exemption that shrinks a denominator invisibly is the bug this judgement was written to replace');

  // ===== THE CONTROL THE EXEMPTION OWES =====================================
  // The same exemption, worded identically, handed to the block that emitted
  // NOTHING AT ALL. If it were granted here the exemption would excuse a
  // genuinely dead style, which is the defect this contract exists for, and it
  // would be too wide. It is refused, and refused on a count taken off the
  // page rather than on anything the entry says about itself.
  const deadStyle = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [excerptEvidence, { ...excerptEvidence, block: 'core/post-featured-image' }], setPaths);
  assert.equal(deadStyle.ok, false, 'THE WHOLE POINT: an empty data exemption handed to a block nothing in the document carries the class of must be REFUSED. If this passed, every dead style in the theme could be excused by claiming its data was empty, and the exemption would have swallowed the defect');
  assert.match(deadStyle.message, /0 element\(s\) carrying its class are in the DOM anywhere in the set/, 'and the refusal must be stated as the measurement that refused it, not as a rule');
  assert.match(deadStyle.message, /a style declared over markup no template renders, which is the defect this whole contract exists to catch, and no exemption of this kind reaches it/, 'and it must say what that measurement means, so an implementer reading it learns the exemption is unavailable rather than that the wording was wrong');

  // AND THE BLOCK IS STILL NAMED BY THE EXERCISE LIMB when the exemption is
  // refused, which is the second half of the same control: a refused exemption
  // must leave the red exactly as it found it rather than merely adding a
  // complaint of its own beside a block that has quietly stopped being counted.
  assert.match(deadStyle.message, /core\/post-featured-image \(looked for as/, 'the dead style must still be named by the exercise limb under a refused exemption; a rod that only complained about the exemption would let the block itself pass unmentioned');

  // AND THE TWO WAYS THIS KIND CAN BE HOLLOW, each refused on its own.
  const noFile = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [routeEvidence, { ...excerptEvidence, declaredIn: '' }], setPaths);
  assert.equal(noFile.ok, false, 'an empty data exemption that cannot say which authored file declares the block must be refused: a block declared nowhere is a dead style however it got into the DOM');
  assert.match(noFile.message, /names no file that declares the block/, 'and the refusal must say which half of the evidence was missing');

  const noMeasure = judgeStyledBlocksExercised([reading], fixtureStyled(keys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [routeEvidence, { ...excerptEvidence, measured: '' }], setPaths);
  assert.equal(noMeasure.ok, false, 'AN EXEMPTION BACKED BY CONVENIENCE IS THE DEFECT THIS CELL EXISTS TO AVOID: one asserting the data is empty without quoting a measurement of it must be refused');
  assert.match(noMeasure.message, /quotes no measurement of the data behind it/, 'and the refusal must say so');

  // AND IT NEVER EXCUSES A COLOUR, exactly like the other two kinds. The
  // block being excused here paints nothing, so the case is stated over a
  // DIFFERENT block that is painted in the browser's own black while an empty
  // data exemption sits in the list.
  const uaKeys = [...keys];
  const uaPainted = await readFixture(page(`${UA_PAINTED_BLOCKS}${EMPTY_EXCERPT}`), NARROW, 'ua-painted block under an empty data exemption fixture', { blockProbes: probesFor(uaKeys) });
  const rUaColour = judgeStyledBlocksExercised([uaPainted], fixtureStyled(uaKeys), PRE_EXISTING_STYLED_BLOCKS, UA_DEFAULT_COLOURS, [routeEvidence, excerptEvidence], setPaths);
  assert.equal(rUaColour.ok, false, `an empty data exemption excuses a block from being EXERCISED and never excuses anything from being PAINTED by the browser: ${rUaColour.message}`);
  assert.match(rUaColour.message, /the user agent default text colour, and no role in this palette is pure black/, 'and the failure must still be the colour failure, unchanged by the new kind of exemption standing beside it');
});

test('control rod: every exemption this file grants is true of THIS tree - the block is one the theme really styles, the file named really declares it, the route named is really outside the measured set, the rod quoted really carries that sentence at that line, and the empty data exemption names an authored file that really declares the block on a route this set really measures', () => {
  const repoFile = (rel) => resolve(fileURLToPath(new URL(`../${rel}`, import.meta.url)));
  const readOrNull = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };
  const blockToken = (block) => `wp:${String(block).replace(/^core\//, '')}`;
  const setPaths = PAGE_SET.map((p) => p.path);

  assert.ok(Array.isArray(STYLED_BLOCKS.keys), `CONTRACT: ${THEME_JSON_PATH} declares a styles.blocks object this rod can count. WORLD: it could not be read: ${STYLED_BLOCKS.why === '' ? 'no reason was recorded' : STYLED_BLOCKS.why}. FAILURE: an exemption cannot be checked against a set nobody could read.`);
  assert.ok(EXERCISED_ELSEWHERE.length > 0, 'CONTRACT: this rod grants at least one evidenced exemption, and every one of them is checked here. WORLD: the list is empty. FAILURE: a control rod over an empty list fires on nothing and prints the same green as one over a list that holds.');

  for (const entry of EXERCISED_ELSEWHERE) {
    assert.ok(STYLED_BLOCKS.keys.includes(entry.block), `CONTRACT: every exemption names a block the theme really styles. WORLD: ${entry.block} is not among the ${STYLED_BLOCKS.keys.length} styled block type(s): ${STYLED_BLOCKS.keys.join(', ')}. FAILURE: an exemption naming a block nobody styles excuses nothing and reads as a considered allowance.`);

    if (entry.kind === 'route') {
      assert.ok(!setPaths.includes(entry.route), `CONTRACT: a route exemption names a route this six page set does NOT cover, because a block excused for rendering on a page this rod already measures really did render nowhere. WORLD: ${entry.block} is excused for ${entry.route} and the set covers ${setPaths.join(', ')}. FAILURE: the exemption would excuse the very failure it is standing in front of.`);
      const source = readOrNull(repoFile(entry.declaredIn));
      assert.ok(source !== null, `CONTRACT: the file an exemption names really exists. WORLD: ${entry.declaredIn} could not be read. FAILURE: an exemption pointing at a file nobody can open is a sentence, not evidence.`);
      assert.ok(source.includes(blockToken(entry.block)), `CONTRACT: the file an exemption names really declares the block it excuses. WORLD: ${entry.declaredIn} is ${source.length} byte(s) and carries no ${blockToken(entry.block)}. FAILURE: the exemption claims the block renders on ${entry.route}; if the template that would render it does not declare it, the block renders nowhere at all and the exemption is hiding that.`);
      continue;
    }

    if (entry.kind === 'empty-data') {
      // THE KIND WHOSE EVIDENCE LIVES IN TWO PLACES, and both halves are
      // checked. The judgement itself checks the half that is a fact about the
      // RENDERED PAGES: elements carrying the block's class really are in the
      // DOM across the set, which is what stops this kind reaching a dead
      // style. This rod checks the half that is a fact about the TREE: an
      // authored file really declares the block, and the route that file serves
      // really is one this set measures, because a block whose route were
      // OUTSIDE the set would be a route exemption and would have to say so.
      assert.ok(typeof entry.measured === 'string' && entry.measured !== '', `CONTRACT: an empty data exemption quotes the measurement that showed the data empty. WORLD: ${entry.block} quotes ${JSON.stringify(entry.measured)}. FAILURE: "the data is empty" is a claim, and a claim with no measurement behind it is the convenience this whole list exists to refuse.`);
      const source = readOrNull(repoFile(entry.declaredIn));
      assert.ok(source !== null, `CONTRACT: the authored file an empty data exemption names really exists. WORLD: ${entry.declaredIn} could not be read. FAILURE: this exemption's entire ground is that the block is a LIVE style waiting on content; a block no authored file declares is a dead style, and that is the defect rather than the exception.`);
      assert.ok(source.includes(blockToken(entry.block)), `CONTRACT: the file an empty data exemption names really declares the block. WORLD: ${entry.declaredIn} is ${source.length} byte(s) and carries no ${blockToken(entry.block)}. FAILURE: if the declaration moved or was deleted, the block is styled and rendered by nothing, the exemption is standing in front of a genuinely dead style, and it must be argued again from wherever the block now lives or dropped with the style.`);
      assert.ok(setPaths.includes(SEARCH_HIT_PATH), `CONTRACT: the route ${entry.declaredIn} serves, ${SEARCH_HIT_PATH}, is one this contract measures, which is exactly why no ROUTE exemption was available to ${entry.block} and why this kind had to be argued from the data instead. WORLD: the set covers ${setPaths.join(', ')}. FAILURE: if that page ever leaves this set, the block is excused for a page nobody looks at and its exemption status has to be decided again.`);
      continue;
    }

    assert.equal(entry.kind, 'forbidden', `CONTRACT: every exemption is a route exemption, one backed by another rod, or one backed by a measured emptiness in the data. WORLD: ${entry.block} declares the kind ${JSON.stringify(entry.kind)}. FAILURE: grounds nobody stated cannot be checked by anybody.`);
    const cited = /^(.+):(\d+)$/.exec(String(entry.rod));
    assert.ok(cited !== null, `CONTRACT: an exemption backed by another rod cites it as file:line. WORLD: ${entry.block} cites ${JSON.stringify(entry.rod)}. FAILURE: a citation nobody can follow is not a citation.`);
    const source = readOrNull(repoFile(cited[1]));
    assert.ok(source !== null, `CONTRACT: the rod an exemption leans on really exists at ${cited[1]}. WORLD: it could not be read. FAILURE: an exemption backed by a file that is not there is backed by nothing.`);
    const lines = source.split('\n');
    const lineNumber = Number(cited[2]);
    const line = lineNumber >= 1 && lineNumber <= lines.length ? lines[lineNumber - 1] : '';
    assert.ok(line.includes(entry.quote), `CONTRACT: the line an exemption cites really carries the sentence it quotes. WORLD: ${entry.rod} reads ${JSON.stringify(line.trim().slice(0, 160))} and the exemption quotes ${JSON.stringify(entry.quote)}. FAILURE: this exemption stands entirely on that other rod's proof. If the sentence moved, re-read the rod, satisfy yourself it still forbids ${entry.block} from rendering, and update the citation; if it is gone, the exemption is gone with it.`);
    assert.ok(line.includes('paginationElements, 0'), `CONTRACT: the cited line does not merely mention pagination, it ASSERTS that zero pagination elements render, which is what makes the two contracts impossible to satisfy together. WORLD: ${entry.rod} reads ${JSON.stringify(line.trim().slice(0, 160))}. FAILURE: an exemption leaning on a comment rather than on an assertion leans on nothing that fires.`);
  }

  // AND THE ONE EXEMPTION THAT WAS ARGUED TWICE, pinned so the grounds it
  // finally stands on are on the record and the grounds it was REFUSED are on
  // the record beside them.
  //
  // core/post-excerpt was first granted nothing at all, and that refusal was
  // right on the evidence then available: it is declared in the search
  // template, this set MEASURES that template's route, so there is no route to
  // name and no rod forbidding it, and the only exemption reachable would have
  // been a sentence saying the block is fine really.
  //
  // What changed is a MEASUREMENT, not an argument. Every seeded project post
  // carries one byte of post_content, so the search page renders the block over
  // an empty string: the wrapper is in the DOM and lays out at zero height. A
  // live style over empty DATA is not a dead style, and the exemption it is now
  // granted is the kind that says exactly that and can be checked in both
  // halves - the DOM count by the judgement, the authored declaration here.
  //
  // The pin below is therefore INVERTED rather than dropped, and it is wider
  // than the one it replaces: the exemption must exist, it must be of the kind
  // whose evidence a rod can take, and it must NOT be either of the two kinds
  // that were unavailable to it. A route or forbidden exemption appearing here
  // would mean somebody reached for the easier wording after all.
  const excerptEntries = EXERCISED_ELSEWHERE.filter((e) => e.block === 'core/post-excerpt');
  assert.equal(excerptEntries.length, 1, `CONTRACT: core/post-excerpt carries exactly one exemption. WORLD: ${excerptEntries.length} entr(ies) name it out of ${EXERCISED_ELSEWHERE.length}. FAILURE: none means the block is judged with no grounds stated for or against it; more than one means two different stories are being told about the same block and a reader cannot tell which one the judgement took.`);
  assert.equal(excerptEntries[0].kind, 'empty-data', `CONTRACT: core/post-excerpt is excused as a LIVE style over EMPTY DATA and on no other grounds. WORLD: it is excused as ${JSON.stringify(excerptEntries[0].kind)}. FAILURE: a route exemption would be false, because ${SEARCH_HIT_PATH} is a page this rod measures; a forbidden exemption would be false, because no rod on this project forbids an excerpt from rendering. Either wording would be an exemption backed by convenience wearing the clothes of one backed by evidence.`);
  const searchTemplate = readOrNull(repoFile('themes/groves/templates/search.html'));
  assert.ok(searchTemplate !== null, 'CONTRACT: the search template exists, because the argument above is about what it declares. WORLD: it could not be read. FAILURE: a pin over a file nobody can open pins nothing.');
  assert.ok(searchTemplate.includes('wp:post-excerpt'), `CONTRACT: templates/search.html is where core/post-excerpt is declared. WORLD: it is ${searchTemplate.length} byte(s) and declares no post excerpt block. FAILURE: if the declaration moved, this pin and the reasoning above it are both stale and the block's exemption status has to be argued again from where it now lives.`);
  assert.ok(setPaths.includes(SEARCH_HIT_PATH), `CONTRACT: the route templates/search.html serves, ${SEARCH_HIT_PATH}, is one this contract measures, which is exactly why no route exemption is available to the blocks it declares. WORLD: the set covers ${setPaths.join(', ')}. FAILURE: if the search results page ever leaves this set, this block's exemption status changes and the argument has to be made again.`);

  // AND THE STYLE ITSELF IS STILL THERE. The cheap way to close this red was
  // always to delete the block's style from theme.json, and this rod refuses
  // that reading of it out loud: the style is the only reason the client's
  // first job description will not render in the user agent's colours on a
  // near black ground, which is the exact defect this file exists to catch.
  assert.ok(STYLED_BLOCKS.keys.includes('core/post-excerpt'), `CONTRACT: the theme still declares a style for core/post-excerpt. WORLD: ${THEME_JSON_PATH} declares ${STYLED_BLOCKS.keys.length} styled block type(s) and none of them is it: ${STYLED_BLOCKS.keys.join(', ')}. FAILURE: dropping the style makes this rod green by removing the block from its own denominator, and it ships the client's first job description painted by the browser. If the block really is never to be rendered again, delete the DECLARATION in templates/search.html too and delete this exemption with it; a style deleted while the template still renders it is the defect wearing a green.`);
});

test('control rod: the paint check catches an image holding a 200x150 box that decodes nothing, passes a real one pixel gif, and refuses a set in which nothing painted at all', async () => {
  const painted = await readFixture(page(`<h1>Merch</h1><figure style="margin:24px 0"><img src="${GIF}" style="width:200px;height:150px"></figure>`), NARROW, 'painted-image fixture');
  const rPainted = judgePaint([painted]);
  assert.equal(rPainted.ok, true, `an image that really decodes must pass: ${rPainted.message}`);
  assert.match(rPainted.message, /examined 1 image\(s\) under <main>/, 'the passing message must report its own denominator');

  const hollow = await readFixture(page(`<h1>Merch</h1><figure style="margin:24px 0"><img src="${BROKEN}" style="width:200px;height:150px"></figure>`), NARROW, 'hollow-image fixture');
  const rHollow = judgePaint([hollow]);
  assert.equal(rHollow.ok, false, `THE TRAP: a 200x150 box that decodes nothing satisfies every geometric contract and is a hole in the page: ${rHollow.message}`);
  assert.match(rHollow.message, /decoded 0 pixel\(s\) of image data/, 'the failure must say the box painted nothing rather than reporting a layout problem');

  const textOnly = await readFixture(page('<h1>Licence and Terms</h1><p>A page that carries no photograph, correctly.</p>'), NARROW, 'no-image fixture');
  const rMixed = judgePaint([painted, textOnly]);
  assert.equal(rMixed.ok, true, `a page with no photograph beside one that has a real photograph must PASS: a compliance page with no image is correct and a rod that failed it would push a photograph onto it to close a red: ${rMixed.message}`);
  assert.match(rMixed.message, /1 of those reading\(s\) rendering no image at all/, 'the exemption must be counted out loud, because a silent exemption is a hole');

  const rEmptySet = judgePaint([textOnly]);
  assert.equal(rEmptySet.ok, false, 'a set in which not one image painted anywhere must fail rather than pass on an empty check');
  assert.match(rEmptySet.message, /not one image renders anywhere in the set/, 'the empty failure must report its own denominator');

  assert.equal(judgePaint([]).ok, false, 'a paint check handed zero readings must fail rather than pass quietly');
});

test('control rod: the gap check catches a heading flush on what is beneath it at 0px, catches a heading painted on top of it, passes a 24px gap, and refuses a page it could pair nothing on', async () => {
  const flush = await readFixture(page(`<h1 style="margin:0;padding:0">The Crew</h1><img src="${GIF}" style="display:block;width:600px;height:300px">`), NARROW, 'flush-heading fixture');
  const rFlush = judgeGap([flush], MIN_GAP_PX);
  assert.equal(rFlush.ok, false, `the exact shape that shipped on this site once, a heading flush on the thing beneath it at a measured gap of 0px, must be caught: ${rFlush.message}`);
  assert.match(rFlush.message, /separated by 0px/, 'the failure must name the measured gap');
  assert.match(rFlush.message, /sits flush on what it introduces/, 'the failure must say what the reader sees');

  const clear = await readFixture(page(`<h1 style="margin:0 0 24px 0;padding:0">The Crew</h1><img src="${GIF}" style="display:block;width:600px;height:300px">`), NARROW, 'clear-heading fixture');
  const rClear = judgeGap([clear], MIN_GAP_PX);
  assert.equal(rClear.ok, true, `a 24px gap between the same heading and the same plate must pass, so this contract is about the gap and not about the page: ${rClear.message}`);
  assert.match(rClear.message, /examined 1 heading and content pair\(s\)/, 'the passing message must report its own denominator');

  // The gap is MEASURED, not selected: a heading painted ON TOP of what it
  // introduces yields a NEGATIVE gap here, which is only possible because
  // pairs are formed by document order and horizontal overlap rather than by
  // which element sits below a heading.
  const overlaid = await readFixture(page(`<div style="position:relative"><h1 style="position:absolute;top:120px;left:0;margin:0">The Crew</h1><img src="${GIF}" style="display:block;width:600px;height:300px"></div>`), NARROW, 'overlaid-heading fixture');
  const rOverlaid = judgeGap([overlaid], MIN_GAP_PX);
  assert.equal(rOverlaid.ok, false, `a heading painted on top of what it introduces must measure a negative gap and be caught, which proves this judgement does not select its pairs by the value it guards: ${rOverlaid.message}`);
  assert.match(rOverlaid.message, /separated by -/, 'the overlaid failure must report a negative gap, or the pairing silently filtered out the very shape it exists to catch');

  const none = await readFixture(page('<h1 style="margin:0">The Crew</h1>'), NARROW, 'no-pair fixture');
  const rNone = judgeGap([none], MIN_GAP_PX);
  assert.equal(rNone.ok, false, 'a page yielding no heading and content pair must fail rather than pass on an empty comparison');
  assert.match(rNone.message, /yields 0 heading and content pair\(s\)/, 'the empty failure must report its own denominator');

  assert.equal(judgeGap([], MIN_GAP_PX).ok, false, 'a gap check handed zero readings must fail rather than pass quietly');
});

test('control rod: the edge check catches a heading at 416px over a content column at 112px, passes a shared edge, and refuses a page with no heading or no column to compare', async () => {
  const drifted = await readFixture(page('<h1 style="margin:0 0 24px 416px;width:600px">Work With Us</h1><div style="margin-left:112px;width:600px"><p>A block of copy standing on its own left edge.</p></div>'), NARROW, 'drifted-edge fixture');
  const rDrifted = judgeEdges([drifted], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX, COLUMN_WIDTH_TOLERANCE_PX);
  assert.equal(rDrifted.ok, false, `the exact shape that shipped, an h1 at x=416 over its content at x=112, must be caught: ${rDrifted.message}`);
  assert.match(rDrifted.message, /which is two left edges on one page/, 'the failure must say what a reader sees rather than only printing coordinates');
  assert.match(rDrifted.message, /304px apart/, 'the failure must name the measured drift');

  const agreed = await readFixture(page('<h1 style="margin:0 0 24px 112px;width:600px">Work With Us</h1><div style="margin-left:112px;width:600px"><p>A block of copy standing on the same left edge.</p></div>'), NARROW, 'agreed-edge fixture');
  const rAgreed = judgeEdges([agreed], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX, COLUMN_WIDTH_TOLERANCE_PX);
  assert.equal(rAgreed.ok, true, `the same page with both edges at 112px must pass, so this contract is about the edge and not about the markup: ${rAgreed.message}`);
  assert.match(rAgreed.message, /the content column limb concluded on 1 of them/, 'the passing message must report how many pages it actually concluded the column limb on');

  const wideBand = await readFixture(page('<h1 style="margin:0 0 24px 112px;width:600px">Work With Us</h1><div style="margin-left:0;width:1440px"><p>A full bleed band, which is a deliberate second measure and not a drifted edge.</p></div>'), NARROW, 'wide-band fixture');
  const rWide = judgeEdges([wideBand], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX, COLUMN_WIDTH_TOLERANCE_PX);
  assert.equal(rWide.ok, false, 'a page whose only block beneath the heading is a full bleed band offers no reading column to agree with, and that must be reported rather than passed');
  assert.match(rWide.message, /none of them within 12px of the heading's own 600px/, 'the failure must say the column members were excluded by WIDTH, which is a different quantity from the left edge being judged');

  const headless = await readFixture(page('<p>No primary heading here at all.</p><div style="width:600px"><p>Some copy.</p></div>'), NARROW, 'no-h1 fixture');
  const rHeadless = judgeEdges([headless], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX, COLUMN_WIDTH_TOLERANCE_PX);
  assert.equal(rHeadless.ok, false, 'a page with no h1 has no primary heading to hold an edge and must fail rather than pass on an empty comparison');
  assert.match(rHeadless.message, /renders no h1 carrying text under <main>/, 'the empty failure must say which half of the pair was missing');

  const twoSpines = await readFixture(page('<h1 style="margin:0 0 24px 112px;width:600px">Work With Us</h1><div style="margin-left:112px;width:600px"><p>Copy.</p></div><h2 style="margin-left:416px">How to apply</h2>'), NARROW, 'two-spine fixture');
  const rTwo = judgeEdges([twoSpines], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX, COLUMN_WIDTH_TOLERANCE_PX);
  assert.equal(rTwo.ok, false, `two section headings on two different left edges is what made the service pages disagree with each other, and it must be caught: ${rTwo.message}`);
  assert.match(rTwo.message, /stand on 2 distinct left edge\(s\)/, 'the failure must report how many edges it found');

  assert.equal(judgeEdges([], EDGE_TOLERANCE_PX, EDGE_CLUSTER_PX, COLUMN_WIDTH_TOLERANCE_PX).ok, false, 'an edge check handed zero readings must fail rather than pass quietly');
});

test('control rod: the measure check catches prose set full bleed and prose set in a gutter, passes a reading column, exempts the search results page out loud, and refuses a page setting no copy', async () => {
  const sound = await readFixture(page(`<h1>The Crew</h1><div style="width:460px"><p style="font-size:17px;margin:0">${LOREM}</p></div>`), NARROW, 'reading-column fixture');
  const rSound = judgeMeasure([sound], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rSound.ok, true, `prose set in a 460px column must pass, or this contract condemns every page: ${rSound.message}`);
  assert.match(rSound.message, /graded 1 paragraph\(s\) of reading copy/, 'the passing message must report its own denominator');

  const fullBleed = await readFixture(page(`<h1>The Crew</h1><p style="font-size:17px;margin:0;width:1400px">${LOREM}</p>`), NARROW, 'full-bleed-prose fixture');
  const rWide = judgeMeasure([fullBleed], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rWide.ok, false, `a page of full bleed prose is unreadable and no structural rod can see it: ${rWide.message}`);
  assert.match(rWide.message, /characters per line/, 'the failure must report the measure it took');

  const gutter = await readFixture(page(`<h1>The Crew</h1><div style="width:110px"><p style="font-size:17px;margin:0">${LOREM}</p></div>`), NARROW, 'gutter-prose fixture');
  assert.equal(judgeMeasure([gutter], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX).ok, false, 'prose set in a column too narrow to read is caught by the same rule from the other side, which is what makes this a band and not a ceiling');

  const widow = await readFixture(page('<h1>The Crew</h1><div style="width:460px"><p style="font-size:17px;margin:0">The crew frames houses and barns across three counties, and this paragraph ends on a very short last line.</p></div>'), NARROW, 'widow fixture');
  const rWidow = judgeMeasure([widow], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rWidow.ok, true, `a paragraph ending in a short last line must PASS: the measure is the widest line box over the mean character advance, and a rod dividing characters by lines would print a false red here: ${rWidow.message}`);

  const noCopy = await readFixture(page('<h1>The Crew</h1><p style="margin:0">Short.</p>'), NARROW, 'no-reading-copy fixture');
  const rNoCopy = judgeMeasure([noCopy], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rNoCopy.ok, false, 'a page setting no reading copy at all must fail rather than pass on a measure it never took');
  assert.match(rNoCopy.message, /so this page sets no reading copy at all/, 'the empty failure must say the measure was never taken');

  const searchLike = await readFixture(page('<h1>Search results</h1><p style="margin:0">Short.</p>'), NARROW, 'search-exemption fixture', { kind: 'search' });
  const rExempt = judgeMeasure([sound, searchLike], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX);
  assert.equal(rExempt.ok, true, `the search results page is exempt, because its copy is the client's own titles and excerpts and this rung neither writes nor controls their length: ${rExempt.message}`);
  assert.match(rExempt.message, /exempting 1 reading\(s\) of the search results page/, 'the exemption must be counted in the denominator, because an exemption a reader cannot see is how a gate goes vacuous');

  assert.equal(judgeMeasure([], MIN_CHARS_PER_LINE, MAX_CHARS_PER_LINE, BODY_COPY_MIN_CHARS, BODY_COPY_MAX_PX).ok, false, 'a measure check handed zero readings must fail rather than pass quietly');
});

test('control rod: the contrast check catches text painted on its own colour at 1:1, catches 4.48:1 as a near miss, passes 4.54:1 and large text at 3:1, and refuses a page carrying no graded text', async () => {
  const invisible = await readFixture(page('<p style="color:#cccccc;background:#cccccc;margin:0">A heading nobody can see</p>', 'background:#ffffff;margin:0;color:#000000'), NARROW, 'same-colour fixture');
  const rInvisible = judgeContrast([invisible]);
  assert.equal(rInvisible.ok, false, `THE DEFECT THE PREVIOUS WCAG ROD MISSED: text rendering on its own colour, invisible on the page, while the palette's declared pairs all pass: ${rInvisible.message}`);
  assert.match(rInvisible.message, /at 1:1/, 'the failure must report the measured ratio of the pair the page actually painted');

  const nearMiss = await readFixture(page('<p style="color:#777777;margin:0">Body copy that just misses</p>', 'background:#ffffff;margin:0;color:#000000'), NARROW, 'near-miss fixture');
  const rNear = judgeContrast([nearMiss]);
  assert.equal(rNear.ok, false, `4.48:1 is below AA and must be caught, or the floor is decorative: ${rNear.message}`);
  assert.match(rNear.message, /at 4.48:1, below the 4.5:1/, 'the near miss failure must print both the measured ratio and the floor it missed');

  const justPasses = await readFixture(page('<p style="color:#767676;margin:0">Body copy that just holds</p>', 'background:#ffffff;margin:0;color:#000000'), NARROW, 'just-passes fixture');
  const rPasses = judgeContrast([justPasses]);
  assert.equal(rPasses.ok, true, `4.54:1 is at or above AA and must pass, so this contract discriminates rather than condemning every grey: ${rPasses.message}`);
  assert.match(rPasses.message, /graded 1 rendered run\(s\) of text/, 'the passing message must report its own denominator');

  const large = await readFixture(page('<p style="color:#949494;font-size:32px;margin:0">A large heading at 3.1 to 1</p>', 'background:#ffffff;margin:0;color:#000000'), NARROW, 'large-text fixture');
  assert.equal(judgeContrast([large]).ok, true, `large text is held to ${AA_LARGE}:1 rather than ${AA_NORMAL}:1, which is what WCAG AA says, and a rod that gets that wrong prints a false red`);

  const wordless = await readFixture(page(`<img src="${GIF}" style="display:block;width:200px;height:150px">`), NARROW, 'no-text fixture');
  const rWordless = judgeContrast([wordless]);
  assert.equal(rWordless.ok, false, 'a page rendering no text grades nothing and must fail rather than pass on an empty check');
  assert.match(rWordless.message, /yielded 0 run\(s\) of text/, 'the empty failure must report its own denominator');

  assert.equal(judgeContrast([]).ok, false, 'a contrast check handed zero readings must fail rather than pass quietly');
});

// RE-CUT alongside the contract it drives. The title it replaces, verbatim:
// "control rod: the draft copy marker check catches a page that dropped the
// label, catches a label with nothing labelled, and passes the marker as
// WordPress really renders it after texturising the apostrophe". Its three
// defect shapes survive the move of medium and are all here: a lede with no
// mark at all, a mark with nothing under it, and a mark over an empty line.
test('control rod: the marked lede check passes a source comment standing over a real sentence the page serves, and catches a lede with no marker at all, a marker with nothing under it, a marker over a stub, the retired label left in the source, the retired label still visible on the page, the marker itself visible on the page, and a marked sentence the page never serves', async () => {
  const PATH = '/merch/';
  // WordPress runs template markup through wptexturize, so the straight
  // apostrophe an author TYPES renders as a curly one on the page. These two
  // constants are the same sentence in the two spellings on purpose, and the
  // fixture is served the curly one: a rod comparing the served page against
  // the template's own bytes must compare sentences and not typography, or it
  // prints a confident red over a page that is perfectly correct. This suite
  // has already paid for that instrument failure once.
  const LEDE = "Shirts and hats carrying the business's own mark, put aside by telephone.";
  const RENDERED_LEDE = 'Shirts and hats carrying the business’s own mark, put aside by telephone.';

  const src = (body) => ({ rel: 'themes/groves/templates/page-merch.html', abs: 'fixture', text: body, read: true, why: '', paths: [PATH] });
  const good = `<!-- wp:post-title {"level":1} /-->\n\n${POC_MARKER}\n<!-- wp:paragraph {"fontSize":"large"} -->\n<p class="has-large-font-size">${LEDE}</p>\n<!-- /wp:paragraph -->\n`;

  const served = await readFixture(page(`<h1>Merch</h1><p>${RENDERED_LEDE}</p><p>Call with a size and we will put one aside.</p>`), NARROW, 'marked-lede fixture', { path: PATH });

  // --- the shape this rung ships must PASS -------------------------------
  const rGood = judgeMarkedLede([served], [src(good)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rGood.ok, true, `a source comment standing over the sentence the page really serves is the whole shape of the ruling and must pass: ${rGood.message}`);
  assert.match(rGood.message, /examined 1 reading\(s\)/, 'the passing message must report its own denominator');
  assert.match(rGood.message, /1 marker\(s\), 1 of which label a readable sentence/, 'the passing message must say how many markers it read and how many labelled a sentence, because a pass over zero of either is the vacuous shape this rod refuses');

  // --- THE POINT OF THE CONTRACT: no mark of any kind --------------------
  const unmarked = `<!-- wp:post-title {"level":1} /-->\n\n<!-- wp:paragraph {"fontSize":"large"} -->\n<p class="has-large-font-size">${LEDE}</p>\n<!-- /wp:paragraph -->\n`;
  const rUnmarked = judgeMarkedLede([served], [src(unmarked)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rUnmarked.ok, false, `THIS IS THE POINT OF THE CONTRACT AND IT SURVIVED THE MOVE OF MEDIUM: a sentence this factory wrote, carrying no mark of any kind, reads as the client's own words and nobody would ever think to question it: ${rUnmarked.message}`);
  assert.match(rUnmarked.message, /carries NO marker of any kind/, 'the failure must say the mark is missing entirely rather than merely that something was wrong');

  // --- a marker that labels nothing labels nothing ------------------------
  const stranded = `${POC_MARKER}\n\n<!-- wp:group -->\n<div class="wp-block-group">\n<!-- wp:heading -->\n<h2>Ordering</h2>\n<!-- /wp:heading -->\n<!-- wp:paragraph -->\n<p>${LEDE}</p>\n<!-- /wp:paragraph -->\n</div>\n`;
  const rStranded = judgeMarkedLede([served], [src(stranded)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rStranded.ok, false, `a marker sitting at the top of a file labels the file rather than a sentence, and a marker that labels nothing labels nothing: ${rStranded.message}`);
  assert.match(rStranded.message, /opens no paragraph block/, 'the failure must say what stood under the marker instead of a sentence');

  const stub = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p>Shirts.</p>\n<!-- /wp:paragraph -->\n`;
  const rStub = judgeMarkedLede([served], [src(stub)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rStub.ok, false, `a marker over a one word line is the old bare label in a new medium: the reader learns only that something is missing: ${rStub.message}`);
  assert.match(rStub.message, /which is a stub rather than a sentence/, 'the failure must say the labelled paragraph carried no sentence');

  // --- the retired label, on both sides ----------------------------------
  const kept = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p>${DRAFT_MARKER} shirts and hats carrying the mark, ordered by telephone.</p>\n<!-- /wp:paragraph -->\n`;
  const rKept = judgeMarkedLede([served], [src(kept)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rKept.ok, false, `adding the comment while leaving the visible label typed in the template is not the exchange the operator ruled for: ${rKept.message}`);
  assert.match(rKept.message, /still types the retired visible label/, 'the failure must name the retired label it found in the source');

  const stale = await readFixture(page(`<h1>Merch</h1><p>DRAFT COPY, needs the client’s sign off: shirts and hats carrying the mark.</p><p>${RENDERED_LEDE}</p>`), NARROW, 'stale-label fixture', { path: PATH });
  const rStale = judgeMarkedLede([stale], [src(good)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rStale.ok, false, `the label as WordPress really renders it, with a curly apostrophe, must be caught on the served page even when the template is correct: ${rStale.message}`);
  assert.match(rStale.message, /still renders the RETIRED label as visible text/, 'the failure must say the retired label reached the screen');

  // --- and the marker must never reach the screen ------------------------
  const leaked = await readFixture(page(`<h1>Merch</h1><p>POC PLACEHOLDER: client copy owed</p><p>${RENDERED_LEDE}</p>`), NARROW, 'leaked-marker fixture', { path: PATH });
  const rLeaked = judgeMarkedLede([leaked], [src(good)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rLeaked.ok, false, `a marker a reader can see is the retired label wearing new words, and the whole exchange was that the demo READS finished: ${rLeaked.message}`);
  assert.match(rLeaked.message, /renders the MARKER itself as visible text/, 'the failure must say the comment escaped onto the page');

  // --- a mark beside a sentence nobody is served -------------------------
  const drifted = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p>A sentence that stands in this template and on no page any reader will ever open.</p>\n<!-- /wp:paragraph -->\n`;
  const rDrifted = judgeMarkedLede([served], [src(drifted)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(rDrifted.ok, false, `THIS IS THE LIMB THE THEME-WIDE SCAN DOES NOT HAVE: a marker correctly placed beside a sentence the page never serves marks nothing a reader ever reads: ${rDrifted.message}`);
  assert.match(rDrifted.message, /is not among them/, 'the failure must say the marked sentence never reached the page');

  // --- and it must refuse rather than pass on nothing ---------------------
  assert.equal(judgeMarkedLede([], [src(good)], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS).ok, false, 'a marked lede check handed zero readings must fail rather than pass quietly');
  assert.equal(judgeMarkedLede([served], [], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS).ok, false, 'a marked lede check handed zero source files must FAIL CLOSED: an empty set of files finds no unmarked lede and is indistinguishable from a tree where every marker was deleted');
  const unreadable = judgeMarkedLede([served], [{ rel: 'themes/groves/templates/page-merch.html', abs: 'fixture', text: '', read: false, why: 'no such file or directory', paths: [PATH] }], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
  assert.equal(unreadable.ok, false, 'a template this rod cannot open must fail the contract loudly rather than be skipped past');
  assert.match(unreadable.message, /could not be read/, 'the failure must say the file could not be opened');
  const unread = judgeMarkedLede([served], [{ ...src(good), paths: ['/a-path-no-reading-was-taken-of/'] }], POC_MARKER, DRAFT_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES, MIN_LEDE_CHARS);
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

  const php = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p><?php echo esc_html( $groves_lede ); ?></p>\n<!-- /wp:paragraph -->\n`;
  const rPhp = ledesUnderMarker(php, POC_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES);
  assert.equal(rPhp.length, 1, 'a PHP built lede is still one marker and must be reported, not dropped');
  assert.equal(rPhp[0].ok, false, 'a sentence assembled by PHP cannot be read statically, and this rod refuses it rather than comparing the served page against a template fragment');
  assert.match(rPhp[0].why, /assembled by PHP/, 'the refusal must say why the sentence could not be read');

  const unclosed = `${POC_MARKER}\n<!-- wp:paragraph -->\n<p>A sentence whose closing tag is far below\n\n\n\n\n\n\n\n\n\n</p>\n`;
  const rUnclosed = ledesUnderMarker(unclosed, POC_MARKER, MARKER_LINE_WINDOW, LEDE_TAIL_LINES);
  assert.equal(rUnclosed[0].ok, false, `a paragraph this rod cannot see the end of must be refused rather than guessed at: ${rUnclosed[0].why}`);
  assert.match(rUnclosed[0].why, /no closing paragraph tag/, 'the refusal must say the paragraph never closed within reach');
});

test('control rod: the claims check catches the fused years and licence claim in both word orders and the unsourced nickname, and passes the two facts stated as two separate lines', async () => {
  const separate = await readFixture(page('<h1>The Crew</h1><p>Thirty years in the trade, framing homes and barns.</p><p>California licence #1052930 (CSLB).</p><p>Sonoma, Marin and Napa counties.</p>'), NARROW, 'separate-facts fixture');
  const rSeparate = judgeClaims([separate], UNSOURCED_NICKNAME);
  assert.equal(rSeparate.ok, true, `THE DISCRIMINATION THAT MATTERS: both facts are true and both may be stated plainly, as two lines. The rod is stated per run of text precisely so it does not condemn them: ${rSeparate.message}`);
  assert.match(rSeparate.message, /read 4 rendered run\(s\) of text/, 'the passing message must report its own denominator');

  const fused = await readFixture(page('<h1>The Crew</h1><p>Thirty years licensed in California.</p>'), NARROW, 'fused-claim fixture');
  const rFused = judgeClaims([fused], UNSOURCED_NICKNAME);
  assert.equal(rFused.ok, false, `the licence is recent and the trade experience is thirty years: fusing them is a false claim about a regulated credential: ${rFused.message}`);
  assert.match(rFused.message, /fuses the years in the trade with the licence into one claim/, 'the failure must say what the fused sentence claims');

  const reversed = await readFixture(page('<h1>The Crew</h1><p>Fully licensed, with 30 years of experience.</p>'), NARROW, 'reversed-claim fixture');
  assert.equal(judgeClaims([reversed], UNSOURCED_NICKNAME).ok, false, 'the reversed word order is the same false claim and must be caught the same way');

  const nicknamed = await readFixture(page(`<h1>The Crew</h1><p>Framing homes and barns across the ${UNSOURCED_NICKNAME}.</p>`), NARROW, 'nickname fixture');
  const rNickname = judgeClaims([nicknamed], UNSOURCED_NICKNAME);
  assert.equal(rNickname.ok, false, `a regional nickname that appears in no source is an invented fact about where this crew works, however natural it sounds: ${rNickname.message}`);
  assert.match(rNickname.message, /the client's own phrasing names the counties/, 'the failure must say what the client actually says instead');

  const wordless = await readFixture(page(`<img src="${GIF}" style="display:block;width:200px;height:150px">`), NARROW, 'wordless-claims fixture');
  assert.equal(judgeClaims([wordless], UNSOURCED_NICKNAME).ok, false, 'a scan that read no text at all must fail rather than pass on an empty scan');

  assert.equal(judgeClaims([], UNSOURCED_NICKNAME).ok, false, 'a claims check handed zero readings must fail rather than pass quietly');
});

test('control rod: the page set is exactly six distinct pages, covers the four mapped pages, the 404 and the search results page, and labels only the two pages nobody sourced', () => {
  const paths = PAGE_SET.map((p) => p.path);
  const distinct = [...new Set(paths)];
  assert.equal(distinct.length, PAGE_SET_SIZE, `CONTRACT: the set every look contract in this file iterates is exactly ${PAGE_SET_SIZE} distinct pages. WORLD: it declares ${paths.length} entr(ies) resolving to ${distinct.length} distinct path(s): ${distinct.join(', ')}. FAILURE: a look contract stated over one url is a contract about one url, which is the defect that shipped six service pages with a heading flush on a photograph.`);
  assert.equal(MAPPED_PAGES.length, 4, `CONTRACT: exactly four pages are mapped by this rung. WORLD: ${MAPPED_PAGES.length} are declared. FAILURE: a page outside the set inherits none of the contracts in this file.`);
  for (const page of MAPPED_PAGES) {
    assert.ok(distinct.includes(page.path), `CONTRACT: every mapped page is in the set. WORLD: ${page.path} is not among the ${distinct.length} path(s) in it. FAILURE: a page outside the set inherits none of the contracts below it.`);
  }
  assert.ok(distinct.includes(MUST_NOT_EXIST_PATH), `CONTRACT: the 404 is measured as a page and not only as a status code. WORLD: ${MUST_NOT_EXIST_PATH} is not among the ${distinct.length} path(s) in the set. FAILURE: a 404 nobody looked at is a page nobody designed.`);
  assert.ok(distinct.includes(SEARCH_HIT_PATH), `CONTRACT: the search results page is in the set. WORLD: ${SEARCH_HIT_PATH} is not among the ${distinct.length} path(s) in it. FAILURE: the page a reader lands on after every search would be measured nowhere.`);
  assert.ok(!distinct.includes(SEARCH_MISS_PATH), `CONTRACT: the no results page is read separately by the search contract and is NOT a look subject, because it renders whatever the no results branch carries and nothing this rung sets copy in. WORLD: ${SEARCH_MISS_PATH} is in the look set. FAILURE: an exemption taken silently is a hole; this one is stated here.`);

  const mappedPaths = MAPPED_PAGES.map((p) => p.path);
  const strays = UNSOURCED_PAGES.filter((p) => !mappedPaths.includes(p));
  assert.deepEqual(strays, [], `CONTRACT: every page this rod expects a draft copy label on is one of the four this rung builds. WORLD: ${strays.length} of ${UNSOURCED_PAGES.length} are not: ${strays.join(', ')}. FAILURE: a label demanded on a page nobody is building is a red nobody can close.`);
  assert.equal(UNSOURCED_PAGES.length, 2, `CONTRACT: exactly two of these pages carry copy nobody sourced from the client. WORLD: ${UNSOURCED_PAGES.length} are declared. FAILURE: labelling a sourced page is as dishonest as not labelling an unsourced one.`);
  for (const sourced of [CREW_PATH, LICENCE_PATH]) {
    assert.ok(!UNSOURCED_PAGES.includes(sourced), `CONTRACT: ${sourced} states facts this project holds: thirty years in the trade, the licence number and the counties. WORLD: it is listed as unsourced. FAILURE: a draft label on a sourced page teaches the client to ignore the label.`);
  }

  // ADDED WITH THE RE-CUT. The marker now lives in a FILE rather than on the
  // screen, so the pairing of page to file is load bearing: an unsourced page
  // with no file paired to it is a page whose marker nothing ever looks for,
  // and a file paired to a page nobody reads is a measurement nobody takes.
  assert.deepEqual(
    LEDE_SOURCES.map((s) => s.path).sort(),
    [...UNSOURCED_PAGES].sort(),
    `CONTRACT: the pages whose lede nobody sourced and the template files paired to them are the SAME set. WORLD: ${UNSOURCED_PAGES.length} unsourced page(s) are declared and ${LEDE_SOURCES.length} pairing(s) exist, covering ${LEDE_SOURCES.map((s) => s.path).join(', ')}. FAILURE: a page in one list and not the other is either a marker nobody looks for or a file nobody reads, and both print exactly like a pass.`,
  );
  for (const entry of LEDE_SOURCES) {
    const source = readTemplateSource(entry.rel);
    assert.ok(source.read, `CONTRACT: every paired template really exists on disk, checked here rather than assumed by the contract that reads it. WORLD: ${entry.rel} could not be read: ${source.why}. FAILURE: the marked lede contract would report a file it could not open, which is a red about a path rather than about the page.`);
    assert.ok(source.text.includes(POC_MARKER), `CONTRACT: ${entry.rel} carries the operator's marker, spelled exactly as he wrote it. WORLD: it holds ${source.text.length} byte(s) and none of them spell ${JSON.stringify(POC_MARKER)}. FAILURE: a marker written differently from the ruling is the exact drift the marker exists to prevent, and it looks identical to a page that never needed one.`);
  }
});

test('control rod: every judgement in this file is published through the seal that refuses a diagnostic carrying an unresolved quantity', () => {
  const poisoned = sealed('a deliberately poisoned judgement', () => ({ ok: true, message: 'the column is 544px against a budget of NaN' }));
  assert.throws(() => poisoned(), /diagnostic hygiene FAILED/, 'a verdict whose message proves it compared against a non number must be refused rather than printed, whichever way it points');
  const shapeless = sealed('a shapeless judgement', () => 'not a verdict at all');
  assert.throws(() => shapeless(), /is not a verdict/, 'a judgement returning something with no ok and no message must be refused rather than read as a pass');
  assert.equal(SEALED_JUDGEMENTS.length, 13, `CONTRACT: all thirteen judgements in this file are published through the seal. WORLD: ${SEALED_JUDGEMENTS.length} are listed. FAILURE: a guard applied to twelve of thirteen judgements is not a guard.`);
  for (const [name, judge] of SEALED_JUDGEMENTS) {
    assert.equal(typeof judge, 'function', `CONTRACT: ${name} is a sealed judgement this control rod can exercise. WORLD: it is a ${typeof judge}. FAILURE: an unsealed judgement can print a diagnostic that proves it decided nothing.`);
  }
});

test('control rod: this file contains no skip construct anywhere in its own source, and says out loud that an unmeasured page is a failed measurement', () => {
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
  assert.ok(ownSource.includes('This rod does not skip'), `checked this file's own source (${ownSource.length} bytes) for the loud unreachable message: it must state, in the failure the reader actually sees, that an unmeasured page is a failed measurement`);
  assert.ok(ownSource.includes('GROVES_BASE_URL'), `checked this file's own source (${ownSource.length} bytes): every failure must be able to name the base url it measured, because a green run against the wrong stack is worse than no run at all`);
});
