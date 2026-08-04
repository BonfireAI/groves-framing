// Rod (RED): the theme has no mark of its own, and the whole database half
// of the site is unmodelled.
//
// Measured on the running stack, not inferred from this file: the wpcli
// service runs "core install", "theme activate", "plugin activate", then
// "tail -f /dev/null", and nothing else. The consequence is a site that
// serves HTTP 200 for every url while none of it is real:
//   - "wp post list --post_type=page" returns two rows, "Sample Page" and a
//     draft "Privacy Policy". No mapped page exists.
//   - "wp menu list" is empty, so wp:navigation falls back to listing
//     published pages and the nav renders the string "Sample Page".
//   - "wp option get permalink_structure" is empty, so there are no pretty
//     permalinks and every url returns the homepage bytes.
//   - wp-content/uploads does not exist at all.
//   - the install title is "Groves", not the client's full name.
//   - parts/header.html is four lines, wp:site-title plus wp:navigation,
//     and there is no svg mark anywhere in the theme.
//
// HONESTY, up front and repeated in every message this file produces:
// every check here is a STATIC read of repository source text. Static text
// checks over compose.yaml are exactly what shipped five defects past a
// green suite on this build: sixteen structural assertions were all true of
// a stack that never stood the site up. Nothing below can prove the served
// site is correct. Only tests-live/served-site.test.mjs, run against a
// running stack, can do that, and it is deliberately outside the
// tests/*.test.mjs glob so "npm test" keeps running cold with no docker and
// no network.
//
// Self contained: its own minimal YAML reader (the same small subset the
// sibling rods use), no dependencies beyond node:test, node:assert/strict,
// node:fs, node:path, node:url.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const THEME_PARTS = path.join(REPO_ROOT, 'themes/groves/parts');

// The client's real, full name. The install title must be this, not the
// one word "Groves" that compose.yaml passes today.
const CLIENT_NAME = 'Groves Residential Framing';

// No MAP.md exists in this worktree, so this constant IS the page map for
// the rod. It is the single place the page list lives in this file: if the
// real map differs, correct it here only, and correct the matching constant
// at the top of tests-live/served-site.test.mjs.
// Corrected by the conductor against MAP.md, which is authoritative for every
// page name and every service name. The SITIO is thirteen pages: Home is the
// front page and the other twelve are real pages. Six of them are the six
// declared services and NOTHING else may appear as a service page: the design
// mockup's "Barns & Outbuildings" and "Repair & Restoration" were invented
// groupings and MAP.md vetoes both by name.
const MAPPED_PAGES = [
  { slug: 'framing', title: 'Framing' },
  { slug: 'rough-carpentry', title: 'Rough Carpentry' },
  { slug: 'remodelling', title: 'Remodelling' },
  { slug: 'foundations', title: 'Foundations' },
  { slug: 'grading', title: 'Grading' },
  { slug: 'siding', title: 'Siding' },
  { slug: 'projects', title: 'Projects' },
  { slug: 'merch', title: 'Merch' },
  { slug: 'the-crew', title: 'The Crew' },
  { slug: 'work-with-us', title: 'Work With Us' },
  { slug: 'contact', title: 'Contact' },
  { slug: 'licence-and-terms', title: 'Licence and Terms' },
];

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

// --- minimal YAML reader (same small subset as the sibling rods) ---
function stripInlineComment(line) {
  let inQuote = null;
  for (let i = 0; i < line.length; i += 1) {
    const c = line[i];
    if (inQuote) {
      if (c === inQuote) inQuote = null;
      continue;
    }
    if (c === '"' || c === "'") { inQuote = c; continue; }
    if (c === '#' && (i === 0 || line[i - 1] === ' ')) return line.slice(0, i);
  }
  return line;
}
function indentOf(line) {
  let n = 0;
  while (n < line.length && line[n] === ' ') n += 1;
  return n;
}
function unquote(s) {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) return t.slice(1, -1);
  return t;
}
function parseYamlSubset(text) {
  const lines = String(text || '')
    .split('\n')
    .map((l) => stripInlineComment(l).replace(/\s+$/, ''))
    .filter((l) => l.trim() !== '' && l.trim() !== '---');
  let idx = 0;
  function parseValue(indent) {
    if (idx >= lines.length) return {};
    const firstIndent = indentOf(lines[idx]);
    if (firstIndent < indent) return {};
    const trimmed = lines[idx].slice(firstIndent);
    if (trimmed.startsWith('- ') || trimmed === '-') return parseSequence(firstIndent);
    return parseMapping(firstIndent);
  }
  function parseSequence(indent) {
    const arr = [];
    while (idx < lines.length) {
      const line = lines[idx];
      if (indentOf(line) !== indent) break;
      const trimmed = line.slice(indent);
      if (!(trimmed.startsWith('- ') || trimmed === '-')) break;
      const rest = trimmed === '-' ? '' : trimmed.slice(2);
      idx += 1;
      arr.push(rest.trim() === '' ? parseValue(indent + 1) : unquote(rest));
    }
    return arr;
  }
  function parseMapping(indent) {
    const obj = {};
    while (idx < lines.length) {
      const line = lines[idx];
      if (indentOf(line) !== indent) break;
      const trimmed = line.slice(indent);
      const m = /^([^:\s][^:]*?):\s?(.*)$/.exec(trimmed);
      if (!m) break;
      idx += 1;
      obj[m[1].trim()] = m[2].trim() === '' ? parseValue(indent + 1) : unquote(m[2]);
    }
    return obj;
  }
  return parseValue(0);
}
const COMPOSE_CANDIDATES = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'];
function findComposeFile() {
  for (const name of COMPOSE_CANDIDATES) {
    const p = path.join(REPO_ROOT, name);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// --- honesty wrapper: the static-read limit and the real proof, in every message, pass or fail ---
const STATIC_CAVEAT = 'this is a static read of repository source text only - it CANNOT prove the served site is correct; only tests-live/served-site.test.mjs against a running stack can, and on this build every url currently returns byte-identical HTML while sixteen static compose.yaml assertions all read as satisfied';
const withCaveat = (msg) => `${msg} (${STATIC_CAVEAT})`;

// --- shell/command text helpers ---
function commandAndEntrypointText(svc) {
  const j = (v) => (Array.isArray(v) ? v.join(' ') : typeof v === 'string' ? v : '');
  return `${j(svc && svc.entrypoint)} ${j(svc && svc.command)}`;
}
function serviceIssuesWpCommands(svc) {
  return /\bwp\s+\S/.test(commandAndEntrypointText(svc));
}
// One entry per shell statement. Splits on ; && || | and newlines, which is
// enough to keep a statement's own flags attached to it.
function statements(text) {
  return String(text || '')
    .split(/[;&|\n]+/)
    .map((s) => s.trim())
    .filter((s) => s !== '');
}
function stripQuotes(s) {
  return String(s || '').replace(/^["']|["']$/g, '');
}

// --- facet checks over the wpcli command text ---
// Each returns { ok, detail } and each detail names its own denominator.

function checkPagesCreated(text, pages) {
  if (pages.length === 0) return { ok: false, detail: 'the page map is empty - there is nothing to check, which is not a pass' };
  const creates = statements(text).filter((s) => /\bwp\s+post\s+create\b/.test(s) && /--post_type[=\s]+["']?page\b/.test(s));
  const missing = pages.filter((p) => !creates.some((s) => new RegExp(`--post_name[=\\s]+["']?${p.slug}\\b`).test(s) || s.toLowerCase().includes(p.slug)));
  if (missing.length > 0) {
    return { ok: false, detail: `${creates.length} "wp post create --post_type=page" statement(s) found, ${pages.length - missing.length} of ${pages.length} mapped page(s) covered; missing: ${missing.map((p) => p.slug).join(', ')}` };
  }
  return { ok: true, detail: `${creates.length} "wp post create --post_type=page" statement(s) cover all ${pages.length} mapped page(s)` };
}

const MENU_STEPS = [
  { label: 'wp menu create', re: /\bwp\s+menu\s+create\b/ },
  { label: 'wp menu item add-(post|page|custom|term)', re: /\bwp\s+menu\s+item\s+add-(post|page|custom|term)\b/ },
  { label: 'wp menu location assign', re: /\bwp\s+menu\s+location\s+assign\b/ },
];
function checkMenuProvisioned(text) {
  const present = MENU_STEPS.filter((s) => s.re.test(text));
  const missing = MENU_STEPS.filter((s) => !s.re.test(text));
  if (missing.length > 0) {
    return { ok: false, detail: `${present.length} of ${MENU_STEPS.length} menu step(s) present; missing: ${missing.map((s) => s.label).join(', ')} - with no menu the wp:navigation block falls back to listing published pages` };
  }
  return { ok: true, detail: `all ${MENU_STEPS.length} menu step(s) present: ${present.map((s) => s.label).join(', ')}` };
}

function permalinkValues(text) {
  const out = [];
  for (const s of statements(text)) {
    const a = /\bwp\s+rewrite\s+structure\s+(\S+)/.exec(s);
    if (a) out.push(stripQuotes(a[1]));
    const b = /\bwp\s+option\s+update\s+permalink_structure\s+(\S+)/.exec(s);
    if (b) out.push(stripQuotes(b[1]));
  }
  return out;
}
function checkPermalinkStructure(text) {
  const values = permalinkValues(text);
  if (values.length === 0) return { ok: false, detail: 'found 0 permalink-structure statements (neither "wp rewrite structure" nor "wp option update permalink_structure") - plain permalinks mean every url resolves to the homepage' };
  const usable = values.filter((v) => v.trim() !== '' && v.includes('/'));
  if (usable.length === 0) return { ok: false, detail: `found ${values.length} permalink-structure statement(s), 0 set a non-empty structure containing "/": ${values.map((v) => `"${v}"`).join(', ')}` };
  return { ok: true, detail: `found ${values.length} permalink-structure statement(s), ${usable.length} set a non-empty structure: ${usable.map((v) => `"${v}"`).join(', ')}` };
}

function checkUploadsDir(text) {
  const mkdirs = statements(text).filter((s) => /\b(mkdir\s+-p|install\s+-d)\b/.test(s));
  const uploads = mkdirs.filter((s) => /wp-content\/uploads/.test(s));
  if (uploads.length === 0) return { ok: false, detail: `found ${mkdirs.length} directory-creating statement(s), 0 of them target wp-content/uploads - the media directory does not exist on this stack at all` };
  return { ok: true, detail: `found ${mkdirs.length} directory-creating statement(s), ${uploads.length} target wp-content/uploads` };
}

const FACETS = {
  pages: { label: 'mapped page creation', check: (text) => checkPagesCreated(text, MAPPED_PAGES) },
  menu: { label: 'menu creation and assignment', check: (text) => checkMenuProvisioned(text) },
  permalinks: { label: 'a non-empty permalink structure', check: (text) => checkPermalinkStructure(text) },
  uploads: { label: 'the wp-content/uploads directory', check: (text) => checkUploadsDir(text) },
};

// Reports over the whole services mapping. Zero services fails; zero
// wp-issuing services fails; a facet nothing satisfies fails. Nothing here
// filters the services by the value being guarded: every wp-issuing service
// is examined and counted, satisfied or not.
function evaluateProvisioning(services, facetId) {
  const facet = FACETS[facetId];
  if (!facet) return { ok: false, message: `unknown facet "${facetId}" - a check that names nothing measures nothing` };
  const names = Object.keys(services || {});
  if (names.length === 0) return { ok: false, message: `examined 0 services - cannot assess ${facet.label} over nothing` };
  const wpNames = names.filter((n) => serviceIssuesWpCommands(services[n]));
  if (wpNames.length === 0) return { ok: false, message: `examined ${names.length} service(s), 0 issue "wp " commands - no WP-CLI service found to check for ${facet.label}` };
  const satisfied = [];
  const problems = [];
  for (const n of wpNames) {
    const r = facet.check(commandAndEntrypointText(services[n]));
    if (r.ok) satisfied.push(`${n}: ${r.detail}`);
    else problems.push(`${n}: ${r.detail}`);
  }
  if (satisfied.length === 0) return { ok: false, message: `examined ${names.length} service(s), ${wpNames.length} issue wp commands, 0 provision ${facet.label} - ${problems.join(' | ')}` };
  return { ok: true, message: `examined ${names.length} service(s), ${wpNames.length} issue wp commands, ${satisfied.length} provision ${facet.label} - ${satisfied.join(' | ')}` };
}

function composeServices() {
  const composePath = findComposeFile();
  assert.ok(composePath !== null, `no compose file found at the repo root (checked ${COMPOSE_CANDIDATES.length} conventional names) - cannot examine provisioning`);
  return parseYamlSubset(readTextOrNull(composePath)).services || {};
}

test('provisioning: the WP-CLI service creates every mapped page, so the site has real pages instead of the two WordPress ships with', () => {
  const verdict = evaluateProvisioning(composeServices(), 'pages');
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('provisioning: the WP-CLI service creates a menu, adds items to it, and assigns it to a theme location, so wp:navigation stops falling back to listing published pages', () => {
  const verdict = evaluateProvisioning(composeServices(), 'menu');
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('provisioning: the WP-CLI service sets a non-empty permalink structure, so a url can resolve to something other than the homepage', () => {
  const verdict = evaluateProvisioning(composeServices(), 'permalinks');
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('provisioning: the WP-CLI service ensures the wp-content/uploads directory exists, so media has somewhere to land', () => {
  const verdict = evaluateProvisioning(composeServices(), 'uploads');
  assert.ok(verdict.ok, withCaveat(verdict.message));
});

test('control rod: evaluateProvisioning catches todays real wpcli command on all four facets, passes a fully provisioning fixture, reports a service that issues no wp commands honestly, and fails rather than passing quietly on zero services', () => {
  // Todays real shape, copied down to the last flag: install, activate,
  // activate, tail. The whole database half is absent.
  const todays = {
    db: { image: 'mysql:8.0' },
    wordpress: { image: 'wordpress:6.7-php8.2-apache' },
    wpcli: {
      image: 'wordpress:cli-2.11.0-php8.2',
      entrypoint: '["sh", "-c"]',
      command: '["until wp core is-installed --path=/var/www/html || wp core install --path=/var/www/html --url=http://localhost:8080 --title=Groves --admin_user=admin --admin_password=admin --admin_email=admin@example.com --skip-email; do sleep 2; done; wp theme activate groves --path=/var/www/html; wp plugin activate groves-details --path=/var/www/html; tail -f /dev/null"]',
    },
  };
  for (const facet of Object.keys(FACETS)) {
    const r = evaluateProvisioning(todays, facet);
    assert.equal(r.ok, false, `todays real wpcli command provisions nothing, so facet "${facet}" must be caught`);
    assert.match(r.message, /examined 3 service\(s\), 1 issue wp commands/, `the failure for facet "${facet}" must report its own denominator`);
  }

  const complete = {
    db: { image: 'mysql:8.0' },
    wordpress: { image: 'wordpress:6.7-php8.2-apache' },
    wpcli: {
      image: 'wordpress:cli-2.11.0-php8.2',
      command: [
        'wp core install --path=/var/www/html --title="Groves Residential Framing"',
        // Derived from MAPPED_PAGES rather than hardcoded, so the positive
        // fixture can never drift out of step with the page set the negative
        // assertions measure against. A hardcoded pair here silently stopped
        // being "fully provisioning" the moment the page set was corrected.
        ...MAPPED_PAGES.map(
          (p) => `wp post create --post_type=page --post_title='${p.title}' --post_name=${p.slug} --post_status=publish --path=/var/www/html`
        ),
        "wp menu create 'Primary' --path=/var/www/html",
        "wp menu item add-post primary 12 --path=/var/www/html",
        "wp menu location assign primary primary --path=/var/www/html",
        "wp rewrite structure '/%postname%/' --hard --path=/var/www/html",
        'mkdir -p /var/www/html/wp-content/uploads',
      ].join('; '),
    },
  };
  for (const facet of Object.keys(FACETS)) {
    const r = evaluateProvisioning(complete, facet);
    assert.equal(r.ok, true, `sanity: a fully provisioning command must pass facet "${facet}", got: ${r.message}`);
  }

  const oneMissing = {
    ...complete,
    wpcli: { ...complete.wpcli, command: complete.wpcli.command.replace("wp menu location assign primary primary --path=/var/www/html; ", '') },
  };
  const menuVerdict = evaluateProvisioning(oneMissing, 'menu');
  assert.equal(menuVerdict.ok, false, 'a menu that is created but never assigned to a location must be caught - an unassigned menu changes nothing on the served page');
  assert.match(menuVerdict.message, /wp menu location assign/, 'the failure must name the missing step specifically');
  assert.equal(evaluateProvisioning(oneMissing, 'pages').ok, true, 'sanity: removing the menu assignment must not disturb the page facet');

  const emptyStructure = {
    ...complete,
    wpcli: { ...complete.wpcli, command: complete.wpcli.command.replace("wp rewrite structure '/%postname%/' --hard --path=/var/www/html", "wp rewrite structure '' --path=/var/www/html") },
  };
  const permaVerdict = evaluateProvisioning(emptyStructure, 'permalinks');
  assert.equal(permaVerdict.ok, false, 'a permalink structure statement that sets an EMPTY structure must be caught - the statement being present is not the thing being guarded');
  assert.match(permaVerdict.message, /0 set a non-empty structure/, 'the failure must report how many statements were found and how many were usable');

  const noWpService = { db: { image: 'mysql:8.0' }, wordpress: { image: 'wordpress:6.7-php8.2-apache' } };
  const r3 = evaluateProvisioning(noWpService, 'pages');
  assert.equal(r3.ok, false, 'a compose file with no wp-issuing service has nothing applicable to check and must not pass');
  assert.match(r3.message, /0 issue "wp " commands/, 'must report that nothing applicable was found rather than passing silently');

  const zero = evaluateProvisioning({}, 'pages');
  assert.equal(zero.ok, false, 'zero services examined must fail, not pass quietly');
  assert.match(zero.message, /examined 0/, 'the zero-examined failure must report its own denominator');
});

// --- wp list guards: a flag WP-CLI actually accepts ---
//
// Measured by hand against WP-CLI 2.11.0 inside the running container, not
// inferred from this file:
//
//   $ wp menu item list primary --field=object_id
//   Error: Parameter errors:
//    unknown --field parameter
//   Did you mean '--fields'?
//
// "wp menu list" and "wp menu item list" reject the SINGULAR --field. The
// invocation errors to stderr, prints nothing at all on stdout, and a guard
// shaped "wp menu item list primary --field=object_id | grep -qx $id" matches
// nothing on every boot. The add that guard was protecting therefore runs
// unconditionally, and because the wpcli runner re-executes on every
// "docker compose up", the menu grows by a whole copy of itself each time:
// 13 items after one pass, 26 after two, and the served nav lists every entry
// twice. "wp post list --field=post_name" IS accepted, which is precisely why
// the page guard next to these works and the menu guards do not, and why a
// rule of "the singular is fine wherever it happens to work" is the rule that
// shipped this defect. The plural --fields is accepted by every list
// subcommand used here, so the rule enforced below is the uniform one.
//
// Unlike evaluateProvisioning above, which passes when ANY wp-issuing service
// provisions the facet, this evaluator fails when ANY invocation in ANY
// wp-issuing service is wrong: one guard that fails open is the whole defect,
// and a sibling guard being correct does not repair it.

// Every "wp <subcommand...> list" occurrence in a command text, each cut at
// the first shell terminator after it so a statement keeps its own flags and
// borrows none from its neighbour. ")" is a terminator too, so an invocation
// nested inside a command substitution is captured on its own rather than
// swallowing the rest of the outer statement.
function wpListInvocations(text) {
  const s = String(text || '');
  const finder = /\bwp\s+(?:[a-z][a-z0-9_-]*\s+){1,3}?list\b/g;
  const out = [];
  let m = finder.exec(s);
  while (m !== null) {
    const rest = s.slice(m.index);
    const cut = rest.search(/[;|&\n)]/);
    out.push((cut === -1 ? rest : rest.slice(0, cut)).trim());
    m = finder.exec(s);
  }
  return out;
}

const SINGULAR_FIELD = /--field(?![a-zA-Z])/;
const PLURAL_FIELDS = /--fields(?![a-zA-Z])/;
// Conductor correction. The brief that drove this rod said "always --fields",
// and that was over-specified. What actually fails open is the SINGULAR
// --field, which WP-CLI 2.11.0 rejects outright on these list subcommands.
// "--format=ids" is an equally valid, and for capture sites the idiomatic,
// way to select a column: verified in the container, it prints bare ids with
// no header row, which is exactly what "$(...)" feeding "wp post delete"
// wants. Requiring --fields there would force the worse implementation
// (--fields=ID --format=csv plus header stripping) for no gain in safety.
// Note the two are NOT interchangeable: "wp menu item list --format=ids"
// returns menu item db_ids, NOT object_ids, so the page-in-menu guard still
// genuinely needs --fields=object_id. Both forms are legitimate for different
// jobs, and the contract is "never the singular, always select by something
// valid" rather than "always the plural".
const IDS_FORMAT = /--format[= ]ids(?![a-zA-Z])/;

// Nothing here selects the invocations by the flag being guarded: every
// "wp ... list" occurrence found is examined and counted, correct or not.
function checkListFieldFlags(text) {
  const invocations = wpListInvocations(text);
  if (invocations.length === 0) {
    return { ok: false, detail: 'found 0 "wp ... list" invocation(s) in this command - there is nothing to check, and examining nothing is not a pass' };
  }
  const good = [];
  const problems = [];
  for (const inv of invocations) {
    const hasSingular = SINGULAR_FIELD.test(inv);
    const hasPlural = PLURAL_FIELDS.test(inv);
    const hasIdsFormat = IDS_FORMAT.test(inv);
    if ((hasPlural || hasIdsFormat) && !hasSingular) { good.push(inv); continue; }
    const why = hasSingular
      ? 'uses the singular --field, which WP-CLI 2.11.0 rejects on the list subcommands used here: it errors to stderr, leaves stdout empty, and any guard reading it matches nothing and fails open, so the add it guards runs again on every boot'
      : 'selects no column at all, with neither --fields nor --format=ids, so it prints a formatted table no guard can match a bare value against';
    problems.push(`"${inv}" ${why}`);
  }
  if (problems.length > 0) {
    return { ok: false, detail: `found ${invocations.length} "wp ... list" invocation(s), ${good.length} of ${invocations.length} select a column safely (--fields or --format=ids, never the singular --field); ${problems.length} do not: ${problems.join(' | ')}` };
  }
  return { ok: true, detail: `found ${invocations.length} "wp ... list" invocation(s), all ${invocations.length} select a column safely with --fields or --format=ids and none uses the singular --field` };
}

function evaluateListFieldFlags(services) {
  const names = Object.keys(services || {});
  if (names.length === 0) return { ok: false, message: 'examined 0 services - cannot assess the wp list guards over nothing' };
  const wpNames = names.filter((n) => serviceIssuesWpCommands(services[n]));
  if (wpNames.length === 0) return { ok: false, message: `examined ${names.length} service(s), 0 issue "wp " commands - no WP-CLI service found whose list invocations could be examined` };
  const satisfied = [];
  const problems = [];
  for (const n of wpNames) {
    const r = checkListFieldFlags(commandAndEntrypointText(services[n]));
    if (r.ok) satisfied.push(`${n}: ${r.detail}`);
    else problems.push(`${n}: ${r.detail}`);
  }
  if (problems.length > 0) {
    return { ok: false, message: `examined ${names.length} service(s), ${wpNames.length} issue wp commands, ${satisfied.length} of ${wpNames.length} select a column safely on every list invocation - ${problems.join(' | ')}` };
  }
  return { ok: true, message: `examined ${names.length} service(s), ${wpNames.length} issue wp commands, all ${wpNames.length} select a column safely on every list invocation - ${satisfied.join(' | ')}` };
}

// This check is a text read over YAML. It can prove a guard is built on a
// flag WP-CLI accepts; it cannot prove the runner is idempotent. Only a
// second boot can show that, and only the live rod can measure it.
const IDEMPOTENCE_CAVEAT = 'and this particular check is a text read over compose.yaml: it can prove a guard is built on a flag WP-CLI accepts, and it CANNOT prove the runner is idempotent - only the live assertion "served site: the served navigation contains no duplicate entries" in tests-live/served-site.test.mjs, measured after the runner has executed a second time, can settle that, and on this build it found 26 nav links where 13 belong while every static assertion in this file read as satisfied';
const withIdempotenceCaveat = (msg) => `${withCaveat(msg)} (${IDEMPOTENCE_CAVEAT})`;

test('provisioning: every "wp ... list" invocation in the WP-CLI command selects its column safely, with --fields or --format=ids and never the singular --field, because WP-CLI rejects the singular on these list subcommands and a guard reading its empty stdout fails open and re-runs the add it was guarding on every boot', () => {
  const verdict = evaluateListFieldFlags(composeServices());
  assert.ok(verdict.ok, withIdempotenceCaveat(verdict.message));
});

test('control rod: evaluateListFieldFlags catches todays real menu guards built on the singular --field, catches a list invocation nested inside a command substitution, catches one that names no column at all, passes the same guards written with the plural --fields, counts every invocation rather than stopping at the first, and fails rather than passing quietly on zero services or zero list invocations', () => {
  const wrap = (command) => ({
    db: { image: 'mysql:8.0' },
    wordpress: { image: 'wordpress:6.7-php8.2-apache' },
    wpcli: { image: 'wordpress:cli-2.11.0-php8.2', entrypoint: '["sh", "-c"]', command: `["${command}"]` },
  });

  // Todays real menu guards, copied down to the last flag.
  const todays = wrap("if wp menu list --field=slug --path=/var/www/html | grep -qx primary; then echo the primary menu already exists; else wp menu create Primary --path=/var/www/html; fi; if wp menu item list primary --field=object_id --path=/var/www/html | grep -qx $$id; then echo already in the menu; else wp menu item add-post primary $$id --path=/var/www/html; fi");
  const r1 = evaluateListFieldFlags(todays);
  assert.equal(r1.ok, false, 'todays real menu guards, both built on the singular --field, must be caught');
  assert.match(r1.message, /the singular --field/, 'the failure must name the flag it rejected, not merely report that something was wrong');
  assert.match(r1.message, /fails open/, 'the failure must say what the bad flag does to the guard, because "wrong flag" alone does not tell a reader the menu doubles');
  assert.match(r1.message, /found 2 "wp \.\.\. list" invocation\(s\), 0 of 2/, 'the failure must report its own denominator: how many invocations were examined and how many were correct');
  assert.match(r1.message, /examined 3 service\(s\), 1 issue wp commands/, 'the failure must report the service denominator too');

  // Nested inside a command substitution: the extractor must see it and must
  // cut at the closing parenthesis rather than swallowing the outer statement.
  const nested = wrap("wp post delete --force --path=/var/www/html $$(wp post list --post_type=wp_navigation --field=ID --path=/var/www/html) || echo nothing to clear");
  const r2 = evaluateListFieldFlags(nested);
  assert.equal(r2.ok, false, 'a list invocation nested inside a command substitution is still a list invocation and must be examined');
  assert.match(r2.message, /found 1 "wp \.\.\. list" invocation\(s\)/, 'the nested invocation must be counted exactly once');
  assert.match(r2.message, /"wp post list --post_type=wp_navigation --field=ID --path=\/var\/www\/html"/, 'the failure must quote the invocation it read, cut at the closing parenthesis and carrying its own flags and no others');

  const noColumn = wrap("wp menu list --path=/var/www/html | grep -qx primary || wp menu create Primary --path=/var/www/html");
  const r3 = evaluateListFieldFlags(noColumn);
  assert.equal(r3.ok, false, 'a list invocation that names no column prints a table, and a guard matching a bare value against a table is as broken as one reading an empty stdout');
  assert.match(r3.message, /selects no column at all/, 'the failure must say why it was rejected, and it must not be reported as the singular-flag defect');

  const fixed = wrap("if wp menu list --fields=slug --format=csv --path=/var/www/html | grep -qx primary; then echo the primary menu already exists; else wp menu create Primary --path=/var/www/html; fi; if wp menu item list primary --fields=object_id --format=csv --path=/var/www/html | grep -qx $$id; then echo already in the menu; else wp menu item add-post primary $$id --path=/var/www/html; fi");
  const r4 = evaluateListFieldFlags(fixed);
  assert.equal(r4.ok, true, `sanity: the same guards written with the plural --fields must pass, got: ${r4.message}`);
  assert.match(r4.message, /all 1 select a column safely/, 'the passing message must report its own denominator too');

  // Conductor correction, control-rodded rather than asserted. "--format=ids"
  // is the idiomatic selector at a capture site: verified in the container it
  // prints bare ids with no header, which is what "$(...)" feeding
  // "wp post delete" wants. The original rule demanded --fields everywhere and
  // would have forced --fields=ID --format=csv plus header stripping there,
  // for no gain in safety. It must pass. The singular --field must still fail
  // even when --format=ids is also present, because WP-CLI rejects the whole
  // invocation on the bad flag and stdout is empty either way.
  const idsFormat = wrap("wp post delete --force --path=/var/www/html $$(wp post list --post_type=wp_navigation --format=ids --path=/var/www/html) || echo nothing to clear");
  const r4b = evaluateListFieldFlags(idsFormat);
  assert.equal(r4b.ok, true, `sanity: --format=ids selects a column safely at a capture site and must pass, got: ${r4b.message}`);

  const idsButAlsoSingular = wrap("wp post list --post_type=page --field=ID --format=ids --path=/var/www/html");
  assert.equal(
    evaluateListFieldFlags(idsButAlsoSingular).ok,
    false,
    'the singular --field must still be caught even alongside --format=ids: WP-CLI rejects the whole invocation on the bad flag, so stdout is empty regardless of what else was asked for',
  );

  // One bad invocation among several correct ones must still fail, and the
  // count must show it: a check that stopped at the first invocation, or that
  // passed because some sibling was right, would report this as clean.
  const oneBad = wrap("wp post list --post_type=page --fields=post_name --format=csv --path=/var/www/html | grep -qx framing; wp menu list --fields=slug --format=csv --path=/var/www/html | grep -qx primary; wp menu item list primary --field=object_id --path=/var/www/html | grep -qx 12");
  const r5 = evaluateListFieldFlags(oneBad);
  assert.equal(r5.ok, false, 'one guard that fails open is the whole defect: a correct sibling invocation must not carry it to a pass');
  assert.match(r5.message, /found 3 "wp \.\.\. list" invocation\(s\), 2 of 3 select a column safely \(--fields or --format=ids, never the singular --field\); 1 do not/, 'the failure must report exactly how many invocations were examined, how many were correct, and how many were not');

  const noList = wrap("wp core install --path=/var/www/html --title='Groves Residential Framing'; wp theme activate groves --path=/var/www/html");
  const r6 = evaluateListFieldFlags(noList);
  assert.equal(r6.ok, false, 'a command with no list invocation at all measured nothing, and nothing measured must not read as a pass');
  assert.match(r6.message, /found 0 "wp \.\.\. list" invocation\(s\)/, 'the nothing-to-check failure must report its own denominator');

  const noWpService = { db: { image: 'mysql:8.0' }, wordpress: { image: 'wordpress:6.7-php8.2-apache' } };
  const r7 = evaluateListFieldFlags(noWpService);
  assert.equal(r7.ok, false, 'a compose file with no wp-issuing service has nothing applicable to check and must not pass');
  assert.match(r7.message, /0 issue "wp " commands/, 'must report that nothing applicable was found rather than passing silently');

  const zero = evaluateListFieldFlags({});
  assert.equal(zero.ok, false, 'zero services examined must fail, not pass quietly');
  assert.match(zero.message, /examined 0/, 'the zero-examined failure must report its own denominator');
});

test('honesty: withIdempotenceCaveat keeps the text-read-only limit visible and names, by its printed title, the live assertion that can actually settle idempotence - and that assertion exists in the live rod under exactly that title', () => {
  const LIVE_ROD = 'tests-live/served-site.test.mjs';
  const LIVE_TITLE = 'served site: the served navigation contains no duplicate entries';
  const pass = withIdempotenceCaveat('check passed');
  const fail = withIdempotenceCaveat('check failed');
  assert.ok(pass.includes(STATIC_CAVEAT), 'the file-wide static caveat must still travel on this message, because this check is a static read like every other one here');
  assert.ok(pass.includes('CANNOT prove the runner is idempotent'), 'a passing message must still say what it cannot prove: a green flag check over YAML says nothing about what a second boot does');
  assert.ok(pass.includes(LIVE_TITLE), `a passing message must name the live assertion that can settle it, by the exact title the runner prints: "${LIVE_TITLE}"`);
  assert.ok(fail.includes(IDEMPOTENCE_CAVEAT), 'the same caveat text must appear verbatim in a failing message too');
  assert.ok(fail.includes('26 nav links where 13 belong'), 'the message must carry the measured fact, so no reader mistakes a green static check for an idempotent runner');

  // A named reference nobody checks is a claim. This one is a fact: the live
  // rod is read here and the title must actually be in it.
  const liveSource = readTextOrNull(path.join(REPO_ROOT, LIVE_ROD));
  assert.ok(liveSource !== null, `the caveat names ${LIVE_ROD} as the thing that can settle idempotence, and that file must exist for the reference to mean anything - read 0 bytes`);
  assert.ok(liveSource.includes(LIVE_TITLE), `the caveat points a reader at the live assertion titled "${LIVE_TITLE}", and no test in ${LIVE_ROD} (${liveSource.length} bytes) carries that title - a pointer to an assertion that is not there is worse than no pointer at all`);
});

// --- install title: the client's full name, not one word ---
function installTitles(text) {
  const normalised = String(text || '').replace(/\\"/g, '"');
  const out = [];
  for (const s of statements(normalised)) {
    if (!/\bwp\s+core\s+install\b/.test(s)) continue;
    const m = /--title[=\s]+("([^"]*)"|'([^']*)'|(\S+))/.exec(s);
    if (!m) { out.push(null); continue; }
    const value = m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
    out.push(value);
  }
  return out;
}
function evaluateInstallTitle(services, expected) {
  const names = Object.keys(services || {});
  if (names.length === 0) return { ok: false, message: 'examined 0 services - cannot assess the install title over nothing' };
  const found = [];
  for (const n of names) {
    for (const t of installTitles(commandAndEntrypointText(services[n]))) found.push({ service: n, title: t });
  }
  if (found.length === 0) return { ok: false, message: `examined ${names.length} service(s), found 0 "wp core install" statements - there is no install title to check` };
  const wrong = found.filter((f) => f.title !== expected);
  if (wrong.length > 0) return { ok: false, message: `examined ${names.length} service(s), found ${found.length} "wp core install" statement(s), ${wrong.length} do not install as "${expected}": ${wrong.map((f) => `${f.service} installs as ${f.title === null ? 'no --title at all' : `"${f.title}"`}`).join('; ')} - this string is the served <title> the client reads` };
  return { ok: true, message: `examined ${names.length} service(s), found ${found.length} "wp core install" statement(s), all ${found.length} install as "${expected}"` };
}
test('identity: WordPress is installed under the clients full name, not a one word stand-in, because the install title becomes the served page title', () => {
  const verdict = evaluateInstallTitle(composeServices(), CLIENT_NAME);
  assert.ok(verdict.ok, withCaveat(verdict.message));
});
test('control rod: evaluateInstallTitle catches todays literal --title=Groves, catches an install with no --title at all, passes the full client name in either quote style, and fails rather than passing quietly on zero services or zero install statements', () => {
  const todays = { wpcli: { image: 'wordpress:cli', command: '["wp core install --path=/var/www/html --url=http://localhost:8080 --title=Groves --admin_user=admin"]' } };
  const r1 = evaluateInstallTitle(todays, CLIENT_NAME);
  assert.equal(r1.ok, false, 'todays literal --title=Groves must be caught');
  assert.match(r1.message, /"Groves"/, 'the failure must quote the wrong title it actually found');

  const noTitle = { wpcli: { image: 'wordpress:cli', command: 'wp core install --path=/var/www/html --url=http://localhost:8080' } };
  const r2 = evaluateInstallTitle(noTitle, CLIENT_NAME);
  assert.equal(r2.ok, false, 'an install statement with no --title at all must be caught, not treated as absent-and-therefore-fine');
  assert.match(r2.message, /no --title at all/, 'the failure must say the flag is missing rather than reporting a phantom value');

  const single = { wpcli: { image: 'wordpress:cli', command: `wp core install --path=/var/www/html --title='${CLIENT_NAME}' --admin_user=admin` } };
  assert.equal(evaluateInstallTitle(single, CLIENT_NAME).ok, true, 'sanity: the full client name in single quotes must pass');
  const double = { wpcli: { image: 'wordpress:cli', command: `wp core install --path=/var/www/html --title=\\"${CLIENT_NAME}\\" --admin_user=admin` } };
  assert.equal(evaluateInstallTitle(double, CLIENT_NAME).ok, true, 'sanity: the full client name in escaped double quotes, as it must be written inside a YAML flow scalar, must pass');

  const noInstall = { wpcli: { image: 'wordpress:cli', command: 'wp theme activate groves --path=/var/www/html' } };
  const r3 = evaluateInstallTitle(noInstall, CLIENT_NAME);
  assert.equal(r3.ok, false, 'no install statement at all means nothing was measured, which must not read as a pass');
  assert.match(r3.message, /found 0 "wp core install" statements/, 'must report its own denominator when there is nothing to check');

  const zero = evaluateInstallTitle({}, CLIENT_NAME);
  assert.equal(zero.ok, false, 'zero services examined must fail, not pass quietly');
  assert.match(zero.message, /examined 0/, 'the zero-examined failure must report its own denominator');
});

// --- the mark: an inline svg the theme ships itself ---
function svgElements(html) {
  return [...String(html || '').matchAll(/<svg\b[\s\S]*?<\/svg>/gi)].map((m) => m[0]);
}
function svgUsesCurrentColorFill(svg) {
  return /fill\s*[:=]\s*["']?\s*currentColor/i.test(svg);
}
// An svg hidden from assistive technology has no accessible name, whatever
// else it carries, so aria-hidden is checked first and returns null.
function svgAccessibleName(svg) {
  if (/aria-hidden\s*=\s*["']true["']/i.test(svg)) return null;
  const title = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(svg);
  if (title && title[1].trim() !== '') return title[1].trim();
  const label = /aria-label\s*=\s*["']([^"']+)["']/i.exec(svg);
  if (label && label[1].trim() !== '') return label[1].trim();
  return null;
}
function evaluateInlineMark(html, where, businessWord) {
  if (html === null || html === undefined) return { ok: false, message: `${where} could not be read - examined 0 bytes, which is not a pass` };
  const svgs = svgElements(html);
  if (svgs.length === 0) return { ok: false, message: `examined ${where} (${String(html).length} bytes): 0 inline <svg> element(s) - the theme ships no mark of its own` };
  const good = [];
  const problems = [];
  for (const svg of svgs) {
    const issues = [];
    if (!svgUsesCurrentColorFill(svg)) issues.push('carries no fill:currentColor (neither a fill="currentColor" attribute nor a fill:currentColor style declaration), so it cannot follow the theme ink');
    const name = svgAccessibleName(svg);
    if (name === null) issues.push('has no accessible name (no non-empty <title> child, no aria-label, or it is hidden with aria-hidden="true")');
    else if (!name.toLowerCase().includes(businessWord.toLowerCase())) issues.push(`has the accessible name "${name}", which does not name the business`);
    if (issues.length === 0) good.push(name);
    else problems.push(issues.join(' and '));
  }
  if (good.length === 0) return { ok: false, message: `examined ${where}: ${svgs.length} inline <svg> element(s), 0 carry both fill:currentColor and an accessible name naming the business - ${problems.join(' | ')}` };
  return { ok: true, message: `examined ${where}: ${svgs.length} inline <svg> element(s), ${good.length} carry fill:currentColor and an accessible name (${good.map((n) => `"${n}"`).join(', ')})` };
}
test('mark: parts/header.html ships an inline svg mark that follows the theme ink with fill:currentColor and carries an accessible name naming the business', () => {
  const p = path.join(THEME_PARTS, 'header.html');
  const verdict = evaluateInlineMark(readTextOrNull(p), 'themes/groves/parts/header.html', 'Groves');
  assert.ok(verdict.ok, withCaveat(verdict.message));
});
test('mark: parts/footer.html ships an inline svg mark that follows the theme ink with fill:currentColor and carries an accessible name naming the business', () => {
  const p = path.join(THEME_PARTS, 'footer.html');
  const verdict = evaluateInlineMark(readTextOrNull(p), 'themes/groves/parts/footer.html', 'Groves');
  assert.ok(verdict.ok, withCaveat(verdict.message));
});
test('control rod: evaluateInlineMark catches todays real markless header, catches an svg with no currentColor fill, catches one hidden by aria-hidden, catches a name that does not name the business, passes a complete mark by <title> or by aria-label, and fails on an unreadable file', () => {
  const todaysHeader = '<!-- wp:group {"tagName":"header"} -->\n<header class="wp-block-group">\n<!-- wp:site-title {"level":2} /-->\n<!-- wp:navigation /-->\n</header>\n<!-- /wp:group -->';
  const r1 = evaluateInlineMark(todaysHeader, 'fixture header', 'Groves');
  assert.equal(r1.ok, false, 'todays real header, which contains no svg at all, must be caught');
  assert.match(r1.message, /0 inline <svg> element\(s\)/, 'the failure must report the svg count it actually found');

  const noCurrentColor = '<svg viewBox="0 0 24 24" fill="#0b0b0b"><title>Groves Residential Framing</title><path d="M0 0h24v24H0z"/></svg>';
  const r2 = evaluateInlineMark(noCurrentColor, 'fixture', 'Groves');
  assert.equal(r2.ok, false, 'an svg with a hardcoded fill instead of currentColor must be caught');
  assert.match(r2.message, /fill:currentColor/, 'the failure must name the missing fill specifically');

  const hidden = '<svg viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor"><title>Groves mark</title><path d="M0 0h24v24H0z"/></svg>';
  const r3 = evaluateInlineMark(hidden, 'fixture', 'Groves');
  assert.equal(r3.ok, false, 'an svg hidden with aria-hidden="true" has no accessible name however it is titled, and must be caught');
  assert.match(r3.message, /accessible name/, 'the failure must name the missing accessible name specifically');

  const wrongName = '<svg viewBox="0 0 24 24" fill="currentColor"><title>logo</title><path d="M0 0h24v24H0z"/></svg>';
  const r4 = evaluateInlineMark(wrongName, 'fixture', 'Groves');
  assert.equal(r4.ok, false, 'an accessible name that does not name the business must be caught');
  assert.match(r4.message, /does not name the business/, 'the failure must say why the name was rejected');

  const byTitle = '<svg viewBox="0 0 24 24" fill="currentColor"><title>Groves Residential Framing</title><path d="M0 0h24v24H0z"/></svg>';
  assert.equal(evaluateInlineMark(byTitle, 'fixture', 'Groves').ok, true, 'sanity: a currentColor svg named by a <title> child must pass');
  const byLabel = '<svg viewBox="0 0 24 24" role="img" aria-label="Groves Residential Framing" style="fill:currentColor"><path d="M0 0h24v24H0z"/></svg>';
  assert.equal(evaluateInlineMark(byLabel, 'fixture', 'Groves').ok, true, 'sanity: a currentColor svg named by aria-label must pass');

  const unreadable = evaluateInlineMark(null, 'a file that does not exist', 'Groves');
  assert.equal(unreadable.ok, false, 'a file that could not be read must fail rather than pass quietly on zero bytes');
  assert.match(unreadable.message, /examined 0 bytes/, 'the unreadable-file failure must report its own denominator');
});

// Honesty: the caveat travels on every message this file produces, pass or
// fail, and it names the thing that can actually settle the question.
test('honesty: withCaveat keeps the static-read-only limit visible and names the live rod as the real proof, in both a pass and a fail message', () => {
  const pass = withCaveat('check passed');
  const fail = withCaveat('check failed');
  assert.ok(pass.includes('CANNOT prove the served site is correct'), 'a passing message must still say this cannot prove the served site is correct');
  assert.ok(pass.includes('tests-live/served-site.test.mjs'), 'a passing message must name the live rod that can settle it');
  assert.ok(fail.includes(STATIC_CAVEAT), 'the same caveat text must appear verbatim in a failing message too');
  assert.ok(fail.includes('byte-identical'), 'the message must carry the measured fact that every url currently returns byte-identical HTML, so no reader mistakes a green static check for a working site');
});
