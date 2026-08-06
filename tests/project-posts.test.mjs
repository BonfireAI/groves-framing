// Rod for the project posts (RED), STRUCTURAL half only.
//
// The real rod for this rung is tests-live/project-posts.test.mjs, which
// measures what the running stack actually answers to an anonymous reader: six
// published projects and no seventh, each with a featured image that resolves,
// one trade and its town, two crew frames unreadable anywhere, grading empty,
// and alt text carried through unchanged. Nothing that CAN be measured on the
// served site belongs in this file.
//
// Exactly three things in this rung cannot be measured that way, and each is
// labelled STRUCTURAL with the reason no observable form exists:
//
//   1. WHETHER THE PROVISIONER HANDLED ALL EIGHT PHOTOGRAPHS. Six of the eight
//      become published projects and are measured over HTTP. The other two are
//      withheld, and a correctly withheld post is INVISIBLE to every anonymous
//      reader by construction. So "the provisioner accounted for all eight and
//      invented no ninth" has no served response that differs whether it holds
//      or not, and a source read is the only measurement available.
//   2. WHETHER A WITHHELD FRAME IS CREATED PUBLISHED. The live rod proves the
//      served result (not readable). It cannot prove the provisioner never
//      asks for a published one, because a boot that healed, a cache, or an
//      ordering accident could hide the request behind a correct result. The
//      declaration is worth pinning on a PUBLIC repo where the cost of the
//      defect is a real person's photograph on the open internet.
//   3. WHERE THE ALT TEXT OF RECORD COMES FROM. The live rod compares each
//      featured image's alt text against constants held in that file. This
//      file is what makes those constants legitimate: it pins that they are
//      the descriptions this repository ALREADY carries for those eight
//      photographs, character for character, and not new copy about the
//      client's work written by us. The live rod deliberately does NOT read
//      its expectation out of the theme at measurement time, because a check
//      that reads its expectation from the same source the implementer edits
//      would accept any rewrite at all.
//
// THE CONSTRAINT this file inherits: there is no PHP and no docker on this
// machine and there never will be. Every scanner here is static text analysis
// over source, not execution. It runs cold in "npm test".
//
// THE INVENTORY IS EIGHT PHOTOGRAPHS, NOT NINE. The kickoff says nine. Several
// photographs ship at two widths, and a width variant is not a second
// photograph. The first assertion below pins that arithmetic, with the file
// count as its denominator, so the "six published plus two withheld" account
// can be seen to cover the whole vendored set.
//
// No dependencies. node:test + node:assert/strict + node:fs/node:path only.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const IMAGES_DIR = path.join(REPO_ROOT, 'themes/groves/assets/images');
const THEME_DIR = path.join(REPO_ROOT, 'themes/groves');
const COMPOSE_PATH = path.join(REPO_ROOT, 'compose.yaml');

// The eight vendored photographs. slug, whether it is published, and the
// description this repository already records for it. Every description below
// was transcribed character for character from the repository's own markup: it
// is a RECORD, not new copy, and nothing here describes a photograph the
// repository does not already describe.
const PHOTOGRAPHS = [
  { slug: 'frame-trusses-northwood-golf-course', published: true, alt: 'The inside of a house under frame, looking up through engineered roof trusses toward the evening sky.' },
  { slug: 'adu-occidental', published: true, alt: 'A finished accessory dwelling unit in Occidental, dark stained siding under a mono pitch roof with a deck running its length.' },
  { slug: 'siding-t1-11-rincon-valley', published: true, alt: 'New T1-11 siding going up against older painted siding on a house in Rincon Valley.' },
  { slug: 'deck-enclosure-forestville', published: true, alt: 'A redwood deck enclosure in Forestville with a wire mesh rail and a timber roof over bench seating.' },
  { slug: 'pergola-occidental', published: true, alt: 'A redwood pergola over a poolside patio in Occidental, with horizontal redwood fencing behind it.' },
  { slug: 'home-finished-mark-west', published: true, alt: 'A finished two storey home in Mark West with grey green lap siding and white trim.' },
  { slug: 'frame-walls-mark-west', published: false, alt: 'Framers raising plywood sheathed walls on a concrete stem wall in Mark West, with a fog covered hillside of burned trees behind them.' },
  { slug: 'foundation-forestville', published: false, alt: 'A poured concrete foundation in Forestville with its redwood mudsill bolted down, ready for an addition.' },
];
const WITHHELD_SLUGS = PHOTOGRAPHS.filter((p) => !p.published).map((p) => p.slug);

// Two regexes on purpose. The global one is used only with String.match,
// which resets its lastIndex; a global regex used with .test() carries its
// lastIndex between calls and would answer differently on alternate calls over
// the same input, which is a scanner that lies rather than one that measures.
const IMAGE_FILE_RE = /[A-Za-z0-9][A-Za-z0-9_.-]*\.(?:jpg|jpeg|png|webp|gif|svg)/g;
const IMAGE_EXTENSION_RE = /\.(?:jpg|jpeg|png|webp|gif|svg)$/i;
// A width variant suffix. Stripping it is what turns fifteen files into eight
// photographs, and the control rod below proves that reduction in both
// directions.
const WIDTH_SUFFIX_RE = /-\d+w$/;

// ---------------------------------------------------------------------------
// Shared plain-text helpers, duplicated per file per repo convention: each
// test file stands alone with no imports outside node:*.
// ---------------------------------------------------------------------------

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

function walkFiles(root) {
  const out = [];
  if (!fs.existsSync(root)) return out;
  const stack = [root];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else out.push(full);
    }
  }
  return out;
}

function vendoredImageFiles() {
  if (!fs.existsSync(IMAGES_DIR)) return [];
  return fs.readdirSync(IMAGES_DIR).filter((f) => IMAGE_EXTENSION_RE.test(f)).sort();
}

// ---------------------------------------------------------------------------
// Scanners, all control-rodded at the bottom of this file.
// ---------------------------------------------------------------------------

// A width variant is not a second photograph: "adu-occidental-720w.jpg" and
// "adu-occidental-1440w.jpg" are one photograph at two sizes.
function photographOf(fileName) {
  const base = String(fileName).replace(/\.[A-Za-z0-9]+$/, '');
  return base.replace(WIDTH_SUFFIX_RE, '');
}

function distinctPhotographs(fileNames) {
  const map = new Map();
  for (const f of fileNames) {
    const slug = photographOf(f);
    if (!map.has(slug)) map.set(slug, []);
    map.get(slug).push(f);
  }
  return map;
}

// The provisioner is one long shell command inside compose.yaml. Splitting it
// on ";" gives the statements a shell would run, which is the only unit at
// which "this creation names that photograph" can be read at all.
function provisionerStatements(text) {
  return String(text || '')
    .split(';')
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => s !== '');
}

function imageFilesNamedIn(text) {
  const found = String(text || '').match(IMAGE_FILE_RE);
  return found === null ? [] : [...new Set(found)];
}

// Every <img> element in the theme, with the photographs it references and the
// alt text it carries. Elements referencing no vendored photograph are kept
// too, so the caller sees the whole denominator rather than a pre-filtered set.
function themeImageElements() {
  const out = [];
  const files = walkFiles(THEME_DIR).filter((p) => /\.(?:html|php)$/.test(p));
  for (const file of files) {
    const text = readTextOrNull(file);
    if (text === null) continue;
    const tags = text.match(/<img\b[^>]*>/gi);
    if (tags === null) continue;
    for (const tag of tags) {
      const altMatch = /\balt\s*=\s*"([^"]*)"/i.exec(tag);
      const referenced = [...new Set(imageFilesNamedIn(tag).map((f) => photographOf(f)))];
      out.push({
        where: path.relative(REPO_ROOT, file),
        alt: altMatch === null ? null : altMatch[1],
        photographs: referenced,
      });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// The assertions.
// ---------------------------------------------------------------------------

test('project posts STRUCTURAL pin: the vendored inventory is exactly eight distinct photographs, counted by stripping the width variant from every image file in themes/groves/assets/images, so the six published plus two withheld account for the whole set and the kickoffs count of nine does not', () => {
  const files = vendoredImageFiles();
  assert.ok(files.length > 0, `CONTRACT: themes/groves/assets/images carries the vendored photographs. WORLD: it yielded ${files.length} image file(s). FAILURE: a count over zero files reports whatever the reader hoped for, and this rung's whole account of the work rests on this inventory.`);
  const grouped = distinctPhotographs(files);
  const expected = PHOTOGRAPHS.map((p) => p.slug).sort();
  const actual = [...grouped.keys()].sort();
  assert.deepEqual(
    actual,
    expected,
    `CONTRACT: the ${files.length} vendored image file(s) are exactly ${expected.length} distinct photographs, because a width variant is not a second photograph. WORLD: reduced ${files.length} file(s) to ${actual.length} photograph(s): ${actual.map((s) => `${s} (${grouped.get(s).length} file(s))`).join(', ')}. FAILURE: the published six and the withheld two are an account of ${expected.length} photographs. If the inventory is not those ${expected.length}, that account has a gap in it and some frame is being handled by nobody.`,
  );
  assert.equal(PHOTOGRAPHS.filter((p) => p.published).length, 6, `CONTRACT: six of the ${PHOTOGRAPHS.length} photographs are published and ${WITHHELD_SLUGS.length} are withheld. WORLD: this file accounts for ${PHOTOGRAPHS.filter((p) => p.published).length} published and ${WITHHELD_SLUGS.length} withheld out of ${PHOTOGRAPHS.length}. FAILURE: the two counts must sum to the inventory or a photograph is unaccounted for in either direction.`);
});

test('project posts STRUCTURAL: the provisioner in compose.yaml names every one of the eight vendored photographs by a real file name and names no image file that is not vendored, which no served response can show because a correctly withheld frame is invisible to every anonymous reader', () => {
  const compose = readTextOrNull(COMPOSE_PATH);
  assert.ok(compose !== null && compose.length > 0, `CONTRACT: compose.yaml is readable, since the provisioner that creates every project lives in it. WORLD: ${path.relative(REPO_ROOT, COMPOSE_PATH)} read as ${compose === null ? 'unreadable' : `${compose.length} bytes`}. FAILURE: a scan over no source finds no defect and reports green, which is not a measurement.`);
  const vendored = vendoredImageFiles();
  const named = imageFilesNamedIn(compose);
  const namedPhotographs = new Set(named.map((f) => photographOf(f)));
  const missing = PHOTOGRAPHS.filter((p) => !namedPhotographs.has(p.slug)).map((p) => p.slug);
  const foreign = named.filter((f) => !vendored.includes(f));
  assert.deepEqual(
    { missing, foreign },
    { missing: [], foreign: [] },
    `CONTRACT: the provisioner names all ${PHOTOGRAPHS.length} vendored photographs, and every image file name it mentions is a file this repository actually ships. WORLD: scanned ${compose.length} bytes of compose.yaml and found ${named.length} image file name(s) covering ${namedPhotographs.size} of the ${PHOTOGRAPHS.length} photographs${named.length === 0 ? '' : `: ${named.join(', ')}`}, measured against the ${vendored.length} file(s) vendored in themes/groves/assets/images. FAILURE: ${missing.length > 0 ? `${missing.length} photograph(s) are named by nobody: ${missing.join(', ')}, and a frame the provisioner never mentions is a frame silently dropped rather than deliberately withheld` : ''}${missing.length > 0 && foreign.length > 0 ? '; ' : ''}${foreign.length > 0 ? `${foreign.length} image file name(s) are not vendored at all: ${foreign.join(', ')}, and a ninth photograph is a job on a licensed contractor's record that this repository cannot show` : ''}. This assertion is STRUCTURAL: the two withheld frames must produce no served response of their own, so whether the provisioner accounted for them cannot be read over HTTP at all.`,
  );
});

test('project posts STRUCTURAL: no provisioner statement that names a withheld crew frame also sets a published post status, and each withheld frame is named by at least one statement, because a correctly withheld post answers nothing over HTTP and a request to publish one can only be read at its declaration', () => {
  const compose = readTextOrNull(COMPOSE_PATH);
  assert.ok(compose !== null && compose.length > 0, `CONTRACT: compose.yaml is readable. WORLD: ${path.relative(REPO_ROOT, COMPOSE_PATH)} read as ${compose === null ? 'unreadable' : `${compose.length} bytes`}. FAILURE: a scan over no source finds no defect and reports green.`);
  const statements = provisionerStatements(compose);
  const problems = [];
  let covered = 0;
  for (const slug of WITHHELD_SLUGS) {
    const mentioning = statements.filter((s) => s.includes(slug));
    if (mentioning.length === 0) {
      problems.push(`"${slug}" is named by 0 of the ${statements.length} provisioner statement(s), so nothing about how it is created could be measured here`);
      continue;
    }
    covered += 1;
    const publishing = mentioning.filter((s) => /post_status[\s=]+['"]?publish/i.test(s));
    if (publishing.length > 0) {
      problems.push(`"${slug}" is named by ${mentioning.length} statement(s) of which ${publishing.length} ask for a PUBLISHED post: ${publishing.map((s) => JSON.stringify(s.slice(0, 160))).join(', ')}`);
    }
  }
  assert.deepEqual(
    problems,
    [],
    `CONTRACT: each of the ${WITHHELD_SLUGS.length} withheld crew frames is named by the provisioner and never by a statement asking for a published post. WORLD: split compose.yaml into ${statements.length} provisioner statement(s) and covered ${covered} of the ${WITHHELD_SLUGS.length} withheld frames. FAILURE: ${problems.join('; ')}. Both frames carry identifiable crew members, the client's own workers in the client's own branded apparel, in a repository that is PUBLIC, and the client has not green lit them. This is remediation and not an edit: the served result is gated by the live rod, and this assertion gates the request that would produce it.`,
  );
});

test('project posts STRUCTURAL pin: every one of the eight recorded photograph descriptions still appears verbatim in this repository, and every theme img element referencing one of the eight carries exactly the description recorded for it, so the alt text the live rod compares against is this repositorys own record and never new copy about the clients work', () => {
  const compose = readTextOrNull(COMPOSE_PATH) || '';
  const themeText = walkFiles(THEME_DIR)
    .filter((p) => /\.(?:html|php|json)$/.test(p))
    .map((p) => readTextOrNull(p) || '')
    .join('\n');
  const haystack = `${themeText}\n${compose}`;
  assert.ok(haystack.length > 0, `CONTRACT: the theme and the provisioner are readable, since between them they carry the record of how each photograph is described. WORLD: read ${haystack.length} bytes. FAILURE: a search over no source finds nothing and would report every description missing or present at will.`);

  const absent = PHOTOGRAPHS.filter((p) => !haystack.includes(p.alt)).map((p) => p.slug);
  assert.deepEqual(
    absent,
    [],
    `CONTRACT: all ${PHOTOGRAPHS.length} descriptions the live rod holds as constants appear verbatim somewhere in this repository, which is what makes them a RECORD rather than copy invented about the client's work. WORLD: searched ${haystack.length} bytes of theme markup and provisioner source for ${PHOTOGRAPHS.length} description(s), ${PHOTOGRAPHS.length - absent.length} of ${PHOTOGRAPHS.length} found. FAILURE: ${absent.length === 0 ? '' : `${absent.join(', ')} are described nowhere in this repository, so the live rod is comparing served alt text against a sentence nobody here ever wrote about that photograph`}.`,
  );

  const elements = themeImageElements();
  const relevant = elements.filter((e) => e.photographs.some((s) => PHOTOGRAPHS.some((p) => p.slug === s)));
  const drifted = [];
  for (const el of relevant) {
    for (const slug of el.photographs) {
      const record = PHOTOGRAPHS.find((p) => p.slug === slug);
      if (record === undefined) continue;
      if (el.alt === null) { drifted.push(`${el.where} references ${slug} with no alt attribute at all`); continue; }
      if (el.alt !== record.alt) drifted.push(`${el.where} describes ${slug} as ${JSON.stringify(el.alt)} where the record is ${JSON.stringify(record.alt)}`);
    }
  }
  assert.deepEqual(
    drifted,
    [],
    `CONTRACT: every theme img element referencing one of the ${PHOTOGRAPHS.length} photographs carries exactly the description recorded for it. WORLD: examined ${elements.length} img element(s) across the theme, ${relevant.length} of which reference one of the ${PHOTOGRAPHS.length} vendored photographs, ${relevant.length - drifted.length} of ${relevant.length} carry the recorded description. FAILURE: ${drifted.join('; ')}. A description rewritten here silently moves the target the live rod compares against, which is why the live rod holds its expectation as a constant and this assertion pins the constant to the record.`,
  );
});

test('control rod: the width variant reduction, the provisioner statement splitter, the image file scanner and the theme img extractor each catch a defective fixture, pass a correct one, and never reduce two different photographs to one', () => {
  // The reduction that turns files into photographs, in both directions.
  assert.equal(photographOf('adu-occidental-1440w.jpg'), 'adu-occidental', 'a width variant must reduce to its photograph, or eight photographs would be counted as fifteen');
  assert.equal(photographOf('pergola-occidental-717w.jpg'), 'pergola-occidental', 'an odd width must reduce too, so the reduction is not keyed to the common sizes');
  assert.equal(photographOf('home-finished-mark-west-667w.jpg'), 'home-finished-mark-west', 'a photograph shipping at one width only must still reduce to itself');
  assert.equal(photographOf('siding-t1-11-rincon-valley-1440w.jpg'), 'siding-t1-11-rincon-valley', 'a slug carrying its own digits must not be truncated by the width stripper');
  assert.notEqual(photographOf('adu-occidental-1440w.jpg'), photographOf('pergola-occidental-717w.jpg'), 'two different photographs must never reduce to one name, or the inventory count would hide a frame');

  const grouped = distinctPhotographs(['adu-occidental-720w.jpg', 'adu-occidental-1440w.jpg', 'pergola-occidental-717w.jpg']);
  assert.deepEqual([...grouped.keys()].sort(), ['adu-occidental', 'pergola-occidental'], 'three files at two photographs must group as two, which is the whole arithmetic behind eight rather than nine');
  assert.equal(distinctPhotographs([]).size, 0, 'an empty directory must reduce to no photographs at all, never to a silent pass');

  // The provisioner scanners.
  const fixtureCommand = "wp post create --post_type=project --post_name=adu-occidental --post_status=publish; wp media import assets/images/adu-occidental-1440w.jpg --post_id=7; wp post create --post_type=project --post_name=frame-walls-mark-west --post_status=draft";
  const statements = provisionerStatements(fixtureCommand);
  assert.equal(statements.length, 3, 'the splitter must return one statement per shell command, or a publish request could hide in a statement nobody examined');
  assert.equal(provisionerStatements('').length, 0, 'an empty command must yield no statements, which is why the assertions above check their coverage before trusting the split');

  const withheldStatements = statements.filter((s) => s.includes('frame-walls-mark-west'));
  assert.equal(withheldStatements.length, 1, 'the withheld frame must be found in exactly the statement that names it, not across the whole command');
  assert.equal(/post_status[\s=]+['"]?publish/i.test(withheldStatements[0]), false, 'sanity: a draft creation of a withheld frame must PASS, or the assertion could never be satisfied by any correct provisioner');

  const defective = provisionerStatements("wp post create --post_name=frame-walls-mark-west --post_status=publish").filter((s) => s.includes('frame-walls-mark-west'));
  assert.equal(defective.length, 1, 'the defective fixture must be found before it can be judged');
  assert.equal(/post_status[\s=]+['"]?publish/i.test(defective[0]), true, 'a withheld crew frame created PUBLISHED must be caught: this is the defect that puts a real person on the open internet');
  assert.equal(/post_status[\s=]+['"]?publish/i.test("wp post create --post_name=frame-walls-mark-west --post_status='publish'"), true, 'a quoted status must be caught too, so the defect cannot hide behind a quote style');

  assert.deepEqual(imageFilesNamedIn('wp media import assets/images/adu-occidental-1440w.jpg'), ['adu-occidental-1440w.jpg'], 'a real file name must be found, or the eight-photograph assertion could never be satisfied');
  assert.deepEqual(imageFilesNamedIn('wp core install --path=/var/www/html'), [], 'a command naming no image must yield none: wp-load.php and index.php are not photographs');
  assert.deepEqual(imageFilesNamedIn('a.jpg b.jpg a.jpg'), ['a.jpg', 'b.jpg'], 'a file named twice must be counted once, so a repetition cannot inflate the coverage');

  // The instrument itself. A global regex used with .test() carries its
  // lastIndex between calls, so the same question asked twice gets two
  // different answers. Both scanners must be stable under repetition or the
  // assertions above would pass or fail by call order.
  const firstPass = imageFilesNamedIn('assets/images/adu-occidental-1440w.jpg');
  const secondPass = imageFilesNamedIn('assets/images/adu-occidental-1440w.jpg');
  assert.deepEqual(secondPass, firstPass, 'the image file scanner must answer the same question the same way twice, or every count above would depend on the order the assertions happened to run in');
  assert.equal(IMAGE_EXTENSION_RE.test('adu-occidental-1440w.jpg'), IMAGE_EXTENSION_RE.test('adu-occidental-1440w.jpg'), 'the extension test must be stable under repetition, which a global regex used with .test() is not');
  assert.deepEqual(vendoredImageFiles(), vendoredImageFiles(), 'listing the vendored files twice must give the same list, or the inventory count is an accident of call order');

  // The theme img extractor, against the real markup shape this theme ships:
  // one line, src plus srcset, alt last.
  const realShape = '<figure class="wp-block-image"><img src="/wp-content/themes/groves/assets/images/adu-occidental-1440w.jpg" srcset="/wp-content/themes/groves/assets/images/adu-occidental-720w.jpg 720w" width="1440" height="1440" alt="A finished accessory dwelling unit in Occidental."/></figure>';
  const tag = /<img\b[^>]*>/i.exec(realShape);
  assert.notEqual(tag, null, 'the img extractor must find a self closing img inside a figure, which is the exact shape this theme ships');
  assert.equal(/\balt\s*=\s*"([^"]*)"/i.exec(tag[0])[1], 'A finished accessory dwelling unit in Occidental.', 'the alt must be read whole, including its full stop, because the comparison downstream is character for character');
  assert.deepEqual([...new Set(imageFilesNamedIn(tag[0]).map((f) => photographOf(f)))], ['adu-occidental'], 'an element referencing one photograph at two widths must resolve to ONE photograph, or a single figure would be judged twice');

  const noAlt = /<img\b[^>]*>/i.exec('<img src="/wp-content/themes/groves/assets/images/adu-occidental-720w.jpg"/>');
  assert.equal(/\balt\s*=\s*"([^"]*)"/i.exec(noAlt[0]), null, 'an img with no alt attribute must read as null rather than as an empty description that quietly matches nothing');

  const elements = themeImageElements();
  assert.ok(elements.length > 0, `CONTRACT: the extractor finds the img elements this theme really ships. WORLD: it returned ${elements.length} element(s) across ${THEME_DIR}. FAILURE: with zero elements found, the alt drift check above would examine nothing and report green over any rewrite at all.`);
});
