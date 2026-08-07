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
// --- the mark, corrected: one source file, two bars that reference it ---
//
// WHAT CHANGED HERE AND WHY, stated plainly because making a failing assertion
// pass is the exact shape of gaming a rod.
//
// Until this rung the drawing lived verbatim in BOTH parts/header.html and
// parts/footer.html, and the two assertions that used to sit here read those
// two files directly. An adversarial panel flagged the duplication twice under
// two lenses, for a concrete reason: the client has their own mark, the one
// shipped here is invented and unresolved, and the single instruction on record
// about the logo is that a swap must stay a ONE file change. With the artwork
// in two files that instruction was simply false. So the mark was single
// sourced into a registered block pattern, and both bars now pull it in with a
// wp:pattern reference.
//
// The refactor invalidated the two CALL SITES, not the helper. evaluateInlineMark
// above and its control rod below are untouched, byte for byte: they still catch
// a markless file, an svg with a hardcoded fill instead of currentColor, one
// hidden by aria-hidden, a name that does not name the business, and an
// unreadable file. Only WHICH FILE the helper is pointed at changed.
//
// And the rod is strictly stronger than it was, because single sourcing opened
// two holes the old two-file shape could not have:
//   - a single sourced mark that NO bar references would satisfy the first limb
//     and ship a site with no logo on it at all. Limb two closes that.
//   - nothing anywhere enforced the single sourcing itself, so a future edit
//     could paste the drawing back into a bar and no gate would notice. That is
//     the very defect the panel raised, and limb three closes it.
//
// Every limb reports its own denominator, and each one fails loudly rather than
// passing quietly when it examined nothing.

const THEME_DIR_REL = 'themes/groves';
const THEME_DIR = path.join(REPO_ROOT, THEME_DIR_REL);

// HOW THE SOURCE FILE IS IDENTIFIED, and deliberately not by a path this file
// assumes. The bars name the mark by pattern slug, and WordPress resolves that
// slug by reading the "Slug:" line in a pattern file's header comment, wherever
// in the theme that file happens to sit. This rod identifies the source the same
// way WordPress does, by the declared slug, so moving or renaming the file is
// followed automatically instead of silently making this check vacuous. If no
// file declares the slug, or more than one does, that fails loudly with its
// denominator rather than reading as clean.
const MARK_SLUG = 'groves/mark';

// The two bars that must actually show the mark, named relative to the theme
// directory because that is the key shape of the file map every check below
// takes. A bar that is missing from that map is reported as unreadable rather
// than skipped, so a deleted bar cannot shrink the denominator into a pass.
const MARK_BARS = ['parts/header.html', 'parts/footer.html'];

function escapeForRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

// Binary assets cannot carry markup, so they are skipped by extension rather
// than decoded as text. The skipped count travels in every message, so the
// denominator a reader sees is the number of files actually searched and never
// a silent subset of the theme.
const BINARY_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif', '.svgz', '.woff', '.woff2', '.ttf', '.otf', '.eot', '.ico', '.pdf', '.mp4', '.zip'];

// Reads the theme into a { relative path -> text } map. Every check below takes
// that map rather than touching disk itself, which is what lets the control rod
// drive all of them over in-memory fixtures, matching the convention used
// throughout this file.
function readThemeFiles(dir) {
  const files = {};
  const skippedBinary = [];
  const unreadable = [];
  const walk = (abs) => {
    let entries;
    try {
      entries = fs.readdirSync(abs, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const child = path.join(abs, entry.name);
      const rel = path.relative(dir, child).split(path.sep).join('/');
      if (entry.isDirectory()) { walk(child); continue; }
      if (!entry.isFile()) continue;
      if (BINARY_EXTENSIONS.includes(path.extname(entry.name).toLowerCase())) { skippedBinary.push(rel); continue; }
      const text = readTextOrNull(child);
      if (text === null) { unreadable.push(rel); continue; }
      files[rel] = text;
    }
  };
  walk(dir);
  return { files, skippedBinary, unreadable };
}

function declaresPatternSlug(text, slug) {
  return new RegExp(`^\\s*(?:\\*|//|#)?\\s*Slug:\\s*${escapeForRegExp(slug)}\\s*$`, 'mi').test(String(text || ''));
}

// Limb one, part a: find the one file that registers the mark pattern.
function findMarkSource(files, slug) {
  const rels = Object.keys(files || {});
  if (rels.length === 0) {
    return { ok: false, message: `scanned 0 file(s) under ${THEME_DIR_REL} - a scan that examined nothing cannot have located the mark, and examining nothing is not a pass` };
  }
  // Sorted so the message a reader gets is the same whatever order the files
  // were walked in, and so an assertion over that message is measuring the
  // finding rather than the traversal.
  const declaring = rels.filter((rel) => declaresPatternSlug(files[rel], slug)).sort();
  if (declaring.length === 0) {
    return { ok: false, message: `scanned ${rels.length} file(s) under ${THEME_DIR_REL}, 0 declare "Slug: ${slug}" in a pattern header - the bars reference a pattern no file registers, so the mark renders as nothing at all` };
  }
  if (declaring.length > 1) {
    return { ok: false, message: `scanned ${rels.length} file(s) under ${THEME_DIR_REL}, ${declaring.length} declare "Slug: ${slug}": ${declaring.join(', ')} - which one WordPress registers is not something this rod, or a reader, can tell, and a swap would no longer be a one file change` };
  }
  return { ok: true, rel: declaring[0], text: files[declaring[0]], message: `scanned ${rels.length} file(s) under ${THEME_DIR_REL}, exactly 1 declares "Slug: ${slug}": ${declaring[0]}` };
}

// Limb two: a mark drawn in one file and pulled in by nobody is a site with no
// logo. Both bars must carry the reference, and the count is reported whether
// they do or not.
function referencesPattern(text, slug) {
  return new RegExp(`<!--\\s*wp:pattern\\s+\\{[^}]*"slug"\\s*:\\s*"${escapeForRegExp(slug)}"[^}]*\\}\\s*/-->`, 'i').test(String(text || ''));
}

function evaluateBarsReferenceMark(files, bars, slug) {
  if (!Array.isArray(bars) || bars.length === 0) {
    return { ok: false, message: `examined 0 bar(s) for a "${slug}" reference - there is nothing to check, which is not a pass` };
  }
  const referencing = [];
  const missing = [];
  const absent = [];
  for (const rel of bars) {
    const text = (files || {})[rel];
    if (text === undefined || text === null) { absent.push(rel); continue; }
    if (referencesPattern(text, slug)) referencing.push(`${rel} (${text.length} bytes)`);
    else missing.push(`${rel} (${text.length} bytes)`);
  }
  if (absent.length > 0) {
    return { ok: false, message: `examined ${bars.length} bar(s) for a "${slug}" reference, ${referencing.length} carry one, and ${absent.length} could not be read at all: ${absent.join(', ')} - a bar that is not there cannot show the mark` };
  }
  if (missing.length > 0) {
    return { ok: false, message: `examined ${bars.length} bar(s) for a "${slug}" reference, ${referencing.length} of ${bars.length} carry one; ${missing.join(', ')} do not - the mark is drawn in one file and that bar pulls it in from nowhere, so it ships with no logo on it` };
  }
  return { ok: true, message: `examined ${bars.length} bar(s), all ${bars.length} pull the mark in with a wp:pattern reference to "${slug}": ${referencing.join(', ')}` };
}

// Limb three: the artwork must exist in exactly ONE file under the theme.
//
// The artwork is identified by its DRAWING, not by the file it sits in: the
// inner markup of the mark source's <svg>, with every whitespace character
// removed. Candidate files are normalised the same way, so a copy that was
// re-indented, or that changed the wrapper svg's attributes, or that wrapped the
// same drawing in different markup, still matches. themes/groves/assets contains
// an unrelated svg and it does not match, which is the point of comparing the
// geometry rather than merely counting <svg> elements.
//
// Honest limit, stated rather than hidden: this catches a copy, which is the
// defect that actually occurred and the one a future edit is most likely to
// repeat. It cannot catch a hand redrawn mark that renders the same shape from
// different markup. No text read can.
const MIN_ARTWORK_SIGNATURE = 40;

function stripAllWhitespace(s) {
  return String(s || '').replace(/\s+/g, '');
}
function svgInnerMarkup(svg) {
  const m = /<svg\b[^>]*>([\s\S]*)<\/svg>/i.exec(String(svg || ''));
  return m ? m[1] : '';
}

function evaluateSingleSourcedArtwork(files, markRel) {
  const rels = Object.keys(files || {});
  if (rels.length === 0) {
    return { ok: false, message: `scanned 0 file(s) under ${THEME_DIR_REL} for the mark artwork - examining nothing is not a pass` };
  }
  const source = (files || {})[markRel];
  if (source === undefined || source === null) {
    return { ok: false, message: `scanned ${rels.length} file(s) under ${THEME_DIR_REL}, but the named mark source "${markRel}" is not among them - there is no drawing to take a signature from` };
  }
  const svgs = svgElements(source);
  if (svgs.length !== 1) {
    return { ok: false, message: `${markRel} declares ${svgs.length} inline <svg> element(s), not exactly 1 - which drawing IS the mark cannot be identified, so no copy of it can be counted` };
  }
  const signature = stripAllWhitespace(svgInnerMarkup(svgs[0]));
  if (signature.length < MIN_ARTWORK_SIGNATURE) {
    return { ok: false, message: `the mark drawing in ${markRel} normalises to ${signature.length} character(s), under the ${MIN_ARTWORK_SIGNATURE} needed to identify a copy by - a signature that short would match half the theme and the count it produced would mean nothing` };
  }
  // Sorted for the same reason findMarkSource sorts: the report must not depend
  // on walk order.
  const carriers = rels.filter((rel) => stripAllWhitespace(files[rel]).includes(signature)).sort();
  if (carriers.length === 0) {
    return { ok: false, message: `scanned ${rels.length} file(s) under ${THEME_DIR_REL}, 0 carry the mark artwork taken from ${markRel} (${signature.length} character signature) - a scan that found the drawing in none of the files it read, including the file it came from, measured nothing` };
  }
  if (carriers.length > 1) {
    return { ok: false, message: `scanned ${rels.length} file(s) under ${THEME_DIR_REL}, ${carriers.length} carry the mark artwork: ${carriers.join(', ')} - the drawing must live in exactly 1 file, because the one instruction on record about the logo is that swapping the client's own mark in stays a ONE file change, and with the artwork in ${carriers.length} files that is false` };
  }
  return { ok: true, message: `scanned ${rels.length} file(s) under ${THEME_DIR_REL}, exactly 1 carries the mark artwork (${carriers[0]}, ${signature.length} character signature), so swapping the mark is a one file change` };
}

function themeScanDenominator(scan) {
  return `read ${Object.keys(scan.files).length} text file(s) under ${THEME_DIR_REL}, skipped ${scan.skippedBinary.length} binary asset(s) by extension and ${scan.unreadable.length} unreadable file(s)`;
}

test('mark: the theme single sources its mark, and that one file ships an inline svg that follows the theme ink with fill:currentColor and carries an accessible name naming the business', () => {
  const scan = readThemeFiles(THEME_DIR);
  const located = findMarkSource(scan.files, MARK_SLUG);
  assert.ok(located.ok, withCaveat(`${themeScanDenominator(scan)}; ${located.message}`));
  const verdict = evaluateInlineMark(located.text, `${THEME_DIR_REL}/${located.rel}`, 'Groves');
  assert.ok(verdict.ok, withCaveat(`${located.message}; ${verdict.message}`));
});

test('mark: both bars pull the mark in by reference, because a mark drawn in one file that no bar references ships a site with no logo on it', () => {
  const scan = readThemeFiles(THEME_DIR);
  const verdict = evaluateBarsReferenceMark(scan.files, MARK_BARS, MARK_SLUG);
  assert.ok(verdict.ok, withCaveat(`${themeScanDenominator(scan)}; ${verdict.message}`));
});

test('mark: the artwork appears in exactly one file under the theme, so replacing the invented mark with the clients own stays a one file change', () => {
  const scan = readThemeFiles(THEME_DIR);
  const located = findMarkSource(scan.files, MARK_SLUG);
  assert.ok(located.ok, withCaveat(`${themeScanDenominator(scan)}; ${located.message}`));
  const verdict = evaluateSingleSourcedArtwork(scan.files, located.rel);
  assert.ok(verdict.ok, withCaveat(`${themeScanDenominator(scan)}; ${verdict.message}`));
});

// Untouched by this rung, deliberately: the helper it exercises did not change,
// only the file that helper is pointed at did.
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

// The control rod for the corrected shape. It runs the three limbs over
// in-memory theme fixtures, never over disk state, and it proves BOTH
// directions on every one of them. Two assertions here started life as
// failures that this rung's own refactor turned green, which is exactly the
// shape of a rod being gamed, so the burden is on this rod to show that the
// corrected checks still catch everything the old ones caught and two things
// they never could.
const FIXTURE_ARTWORK = '<rect x="3" y="6" width="4.5" height="35"></rect><rect x="10.5" y="2" width="4.5" height="39"></rect><rect x="0" y="13" width="48" height="4.5"></rect>';
const FIXTURE_GOOD_ATTRS = 'role="img" aria-label="Groves Residential Framing" style="display:block;fill:currentColor"';
const fixtureSvg = (attrs, inner) => `<svg viewBox="0 0 48 48" ${attrs}>${inner === undefined ? FIXTURE_ARTWORK : inner}</svg>`;
const fixturePatternFile = (body, slug) => `<?php\nif ( ! defined( 'ABSPATH' ) ) { exit; }\n/**\n * Title: The mark\n * Slug: ${slug === undefined ? MARK_SLUG : slug}\n * Categories: featured\n */\n?>\n<!-- wp:html -->\n<span class="groves-mark">${body}</span>\n<!-- /wp:html -->\n`;
const FIXTURE_REFERENCE = `<!-- wp:pattern {"slug":"${MARK_SLUG}"} /-->`;
const fixtureBar = (tag, body) => `<!-- wp:group {"tagName":"${tag}"} -->\n<${tag} class="wp-block-group">\n${body}\n</${tag}>\n<!-- /wp:group -->\n`;

// The real current shape: one pattern file carrying the drawing, two bars that
// reference it and draw nothing, plus the unrelated decorative svg the theme
// also ships, which must NOT be mistaken for a copy of the mark.
function fixtureTheme(overrides) {
  const base = {
    'style.css': '/*\nTheme Name: Groves\n*/\n.site-header .groves-mark svg { width: 2.5rem; }\n.site-footer .groves-mark svg { width: 1.75rem; }\n',
    'theme.json': '{ "version": 3 }\n',
    'patterns/mark.php': fixturePatternFile(fixtureSvg(FIXTURE_GOOD_ATTRS)),
    'patterns/cta-contact.php': "<?php\n/**\n * Slug: groves/cta-contact\n */\n?>\n<!-- wp:paragraph --><p>Call the crew.</p><!-- /wp:paragraph -->\n",
    'parts/header.html': fixtureBar('header', `${FIXTURE_REFERENCE}\n<!-- wp:site-title /-->`),
    'parts/footer.html': fixtureBar('footer', `${FIXTURE_REFERENCE}\n<!-- wp:paragraph --><p>California licence #1052930 (CSLB).</p><!-- /wp:paragraph -->`),
    'assets/placeholder-hero.svg': '<svg viewBox="0 0 16 9" xmlns="http://www.w3.org/2000/svg"><rect width="16" height="9" fill="#d8d2c8"></rect><path d="M0 9 6 3 10 6 16 1v8z" fill="#b9b1a4"></path></svg>\n',
  };
  const out = { ...base, ...(overrides || {}) };
  for (const key of Object.keys(out)) if (out[key] === null) delete out[key];
  return out;
}

test('control rod: the corrected mark checks pass the real one-source-two-references shape, and still catch a markless theme, a hardcoded fill, a hidden mark, a name that does not name the business, a slug no file declares or two files declare, a bar that does not reference the mark, and the artwork duplicated across two files - all over in-memory fixtures, never disk', () => {
  // --- the real current shape must pass all three limbs ---
  // The expected denominator is counted off the fixture rather than written in
  // as a literal, so adding a file to the fixture cannot quietly stop these
  // assertions from checking the denominator at all.
  const scanned = (theme) => new RegExp(`scanned ${Object.keys(theme).length} file\\(s\\)`);
  // Every list these limbs report is sorted, so the message does not depend on
  // the order the files were walked in. The expected order is derived here with
  // that same sort rather than hand written, for the same reason the denominator
  // above is counted rather than written in: a hand written guess at
  // lexicographic order ("parts/" sorts BEFORE "patterns/", because "r" is
  // before "t") is how this rod first failed on a correct implementation.
  const sortedList = (...rels) => rels.sort().map(escapeForRegExp).join(', ');

  const real = fixtureTheme();
  const realLocated = findMarkSource(real, MARK_SLUG);
  assert.equal(realLocated.ok, true, `sanity: exactly one file declares the mark slug and it must be located, got: ${realLocated.message}`);
  assert.equal(realLocated.rel, 'patterns/mark.php', 'the located source must be the file that declares the slug, found by that declaration and not by an assumed path');
  assert.match(realLocated.message, scanned(real), 'locating the source must report its own denominator: how many files were scanned');
  assert.equal(evaluateInlineMark(realLocated.text, realLocated.rel, 'Groves').ok, true, 'sanity: the single source ships a complete mark and must pass');
  const realBars = evaluateBarsReferenceMark(real, MARK_BARS, MARK_SLUG);
  assert.equal(realBars.ok, true, `sanity: both bars reference the mark and must pass, got: ${realBars.message}`);
  assert.match(realBars.message, /examined 2 bar\(s\), all 2 pull the mark in/, 'the passing bars message must report its own denominator');
  const realSingle = evaluateSingleSourcedArtwork(real, realLocated.rel);
  assert.equal(realSingle.ok, true, `sanity: the artwork lives in exactly one file and must pass, got: ${realSingle.message}`);
  assert.match(realSingle.message, scanned(real), 'the passing single-source message must report the files it scanned');
  assert.match(realSingle.message, /exactly 1 carries the mark artwork \(patterns\/mark\.php/, 'the passing single-source message must report the second number too, and name the one file carrying the artwork');
  // The theme also ships an unrelated svg. A limb that counted <svg> elements
  // rather than comparing the drawing would have called that a second copy.
  assert.ok(Object.keys(real).includes('assets/placeholder-hero.svg'), 'the fixture must actually contain the unrelated svg, or the no-false-positive claim above measures nothing');

  // --- limb one still catches everything it caught before the refactor ---
  const markless = fixtureTheme({ 'patterns/mark.php': fixturePatternFile('<span class="groves-mark"></span>') });
  const marklessLocated = findMarkSource(markless, MARK_SLUG);
  assert.equal(marklessLocated.ok, true, 'sanity: a markless pattern file still declares the slug and must still be located, or the next assertion measures nothing');
  const marklessVerdict = evaluateInlineMark(marklessLocated.text, marklessLocated.rel, 'Groves');
  assert.equal(marklessVerdict.ok, false, 'a theme whose single source draws no svg at all must still be caught: single sourcing must not become an excuse for shipping no mark');
  assert.match(marklessVerdict.message, /0 inline <svg> element\(s\)/, 'the failure must report the svg count it actually found');

  const hardcodedFill = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(fixtureSvg('role="img" aria-label="Groves Residential Framing" fill="#0b0b0b"')) });
  const hardcodedVerdict = evaluateInlineMark(findMarkSource(hardcodedFill, MARK_SLUG).text, 'fixture source', 'Groves');
  assert.equal(hardcodedVerdict.ok, false, 'a mark whose fill is hardcoded rather than currentColor must still be caught: the same drawing has to sit in the headers full ink and the footers softer ink');
  assert.match(hardcodedVerdict.message, /fill:currentColor/, 'the failure must name the missing fill specifically');

  const hiddenMark = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(fixtureSvg('aria-hidden="true" style="fill:currentColor"', `<title>Groves Residential Framing</title>${FIXTURE_ARTWORK}`)) });
  const hiddenVerdict = evaluateInlineMark(findMarkSource(hiddenMark, MARK_SLUG).text, 'fixture source', 'Groves');
  assert.equal(hiddenVerdict.ok, false, 'a mark hidden from assistive technology must still be caught, however it is titled');
  assert.match(hiddenVerdict.message, /accessible name/, 'the failure must name the missing accessible name specifically');

  const wrongName = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(fixtureSvg('role="img" aria-label="logo" style="fill:currentColor"')) });
  const wrongNameVerdict = evaluateInlineMark(findMarkSource(wrongName, MARK_SLUG).text, 'fixture source', 'Groves');
  assert.equal(wrongNameVerdict.ok, false, 'an accessible name that does not name the business must still be caught');
  assert.match(wrongNameVerdict.message, /does not name the business/, 'the failure must say why the name was rejected');

  // --- locating the source: the ways that can go vacuous, both caught ---
  const noSlug = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(fixtureSvg(FIXTURE_GOOD_ATTRS), 'groves/emblem') });
  const noSlugVerdict = findMarkSource(noSlug, MARK_SLUG);
  assert.equal(noSlugVerdict.ok, false, 'if no file declares the slug the bars reference, the mark renders as nothing, and pointing the first limb at a file that does not exist must fail loudly rather than silently examining nothing');
  assert.match(noSlugVerdict.message, scanned(noSlug), 'the failure must report how many files were scanned');
  assert.match(noSlugVerdict.message, /0 declare "Slug: groves\/mark"/, 'the failure must report how many of them declared the slug');

  const twoSources = fixtureTheme({ 'patterns/mark-old.php': fixturePatternFile(fixtureSvg(FIXTURE_GOOD_ATTRS)) });
  const twoSourcesVerdict = findMarkSource(twoSources, MARK_SLUG);
  assert.equal(twoSourcesVerdict.ok, false, 'two files declaring the same slug means a reader cannot tell which drawing ships, and a swap is no longer a one file change');
  assert.match(twoSourcesVerdict.message, new RegExp(`2 declare "Slug: ${escapeForRegExp(MARK_SLUG)}": ${sortedList('patterns/mark-old.php', 'patterns/mark.php')}`), 'the failure must name every file that declared the slug');

  // --- limb two, new: a bar that does not pull the mark in ---
  const footerDropped = fixtureTheme({ 'parts/footer.html': fixtureBar('footer', '<!-- wp:paragraph --><p>California licence #1052930 (CSLB).</p><!-- /wp:paragraph -->') });
  const droppedBars = evaluateBarsReferenceMark(footerDropped, MARK_BARS, MARK_SLUG);
  assert.equal(droppedBars.ok, false, 'a single sourced mark that a bar never references ships that bar with no logo on it, and must be caught');
  assert.match(droppedBars.message, /examined 2 bar\(s\) for a "groves\/mark" reference, 1 of 2 carry one; parts\/footer\.html/, 'the failure must report its own denominator and name the bar that is missing the reference');
  // Proof that limb two is not redundant: the other two limbs are perfectly
  // happy with a site that shows the mark in one bar only.
  const droppedLocated = findMarkSource(footerDropped, MARK_SLUG);
  assert.equal(evaluateInlineMark(droppedLocated.text, droppedLocated.rel, 'Groves').ok, true, 'limb one passes a theme whose footer shows no mark, which is exactly why limb two had to be added');
  assert.equal(evaluateSingleSourcedArtwork(footerDropped, droppedLocated.rel).ok, true, 'limb three passes it too: single sourcing says nothing about whether anything references the source');

  const missingBar = fixtureTheme({ 'parts/footer.html': null });
  const missingBarVerdict = evaluateBarsReferenceMark(missingBar, MARK_BARS, MARK_SLUG);
  assert.equal(missingBarVerdict.ok, false, 'a bar that is not in the theme at all cannot show the mark, and must be reported rather than quietly shrinking the denominator');
  assert.match(missingBarVerdict.message, /could not be read at all: parts\/footer\.html/, 'the failure must name the bar it could not read');

  const noBars = evaluateBarsReferenceMark(fixtureTheme(), [], MARK_SLUG);
  assert.equal(noBars.ok, false, 'checking zero bars measured nothing, and nothing measured must not read as a pass');
  assert.match(noBars.message, /examined 0 bar\(s\)/, 'the nothing-to-check failure must report its own denominator');

  // --- limb three, new: the duplication that prompted the refactor ---
  const duplicated = fixtureTheme({
    'parts/header.html': fixtureBar('header', `${FIXTURE_REFERENCE}\n<!-- wp:html --><span class="groves-mark">${fixtureSvg(FIXTURE_GOOD_ATTRS)}</span><!-- /wp:html -->\n<!-- wp:site-title /-->`),
  });
  const duplicatedLocated = findMarkSource(duplicated, MARK_SLUG);
  const duplicatedVerdict = evaluateSingleSourcedArtwork(duplicated, duplicatedLocated.rel);
  assert.equal(duplicatedVerdict.ok, false, 'the artwork pasted back into a bar is the exact defect the panel raised twice, and it must be caught');
  assert.match(duplicatedVerdict.message, scanned(duplicated), 'the failure must report how many files were scanned');
  assert.match(duplicatedVerdict.message, new RegExp(`2 carry the mark artwork: ${sortedList('patterns/mark.php', 'parts/header.html')}`), 'the failure must report how many carry the artwork and name every one of them');
  assert.match(duplicatedVerdict.message, /ONE file change/, 'the failure must say why duplication matters, because "duplicated" alone does not tell a reader that the one instruction on record about the logo becomes false');
  // The sorted order is a contract, not an accident of the walk. Handing the
  // same theme over with its keys in the opposite order must produce the
  // identical message, or every carrier list asserted above is measuring the
  // traversal rather than the finding.
  const reversedKeyOrder = {};
  for (const rel of Object.keys(duplicated).reverse()) reversedKeyOrder[rel] = duplicated[rel];
  assert.notDeepStrictEqual(Object.keys(reversedKeyOrder), Object.keys(duplicated), 'sanity: the re-keyed fixture must really be in a different order, or the walk-order claim below measures nothing');
  assert.equal(evaluateSingleSourcedArtwork(reversedKeyOrder, duplicatedLocated.rel).message, duplicatedVerdict.message, 'the same files walked in a different order must produce the identical carrier list, because a report that changes with the traversal cannot be asserted over at all');
  // Proof that limb three is not redundant: with the drawing in two files the
  // other two limbs are still green, which is precisely how the duplication
  // survived until a human panel read the diff.
  assert.equal(evaluateInlineMark(duplicatedLocated.text, duplicatedLocated.rel, 'Groves').ok, true, 'limb one passes a theme with the artwork in two files: it only ever reads one of them');
  assert.equal(evaluateBarsReferenceMark(duplicated, MARK_BARS, MARK_SLUG).ok, true, 'limb two passes it too: the bar carries a reference AND a copy');

  // A copy that was re-indented and given different wrapper attributes is still
  // the same drawing, and the signature is taken from the geometry precisely so
  // that reformatting cannot launder a duplicate past this limb.
  const reformattedCopy = fixtureTheme({
    'parts/footer.html': fixtureBar('footer', `${FIXTURE_REFERENCE}\n<!-- wp:html -->\n<span class="groves-mark">\n  <svg\n    class="mark"\n    viewBox="0 0 48 48"\n    style="fill:currentColor"\n  >\n    <rect x="3" y="6" width="4.5" height="35"></rect>\n    <rect x="10.5" y="2" width="4.5" height="39"></rect>\n    <rect x="0" y="13" width="48" height="4.5"></rect>\n  </svg>\n</span>\n<!-- /wp:html -->`),
  });
  const reformattedVerdict = evaluateSingleSourcedArtwork(reformattedCopy, findMarkSource(reformattedCopy, MARK_SLUG).rel);
  assert.equal(reformattedVerdict.ok, false, 'a re-indented copy under a different wrapper is the same drawing in a second file and must be caught: whitespace is not a defence');
  assert.match(reformattedVerdict.message, /2 carry the mark artwork/, 'the reformatted-copy failure must report the same denominator as a verbatim one');

  const twoDrawingsInSource = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(`${fixtureSvg(FIXTURE_GOOD_ATTRS)}${fixtureSvg(FIXTURE_GOOD_ATTRS, '<rect x="0" y="0" width="48" height="48"></rect>')}`) });
  const ambiguous = evaluateSingleSourcedArtwork(twoDrawingsInSource, findMarkSource(twoDrawingsInSource, MARK_SLUG).rel);
  assert.equal(ambiguous.ok, false, 'a source declaring two drawings makes "the artwork" undefined, and a signature taken from an arbitrary one of them would measure the wrong thing');
  assert.match(ambiguous.message, /declares 2 inline <svg> element\(s\), not exactly 1/, 'the ambiguity failure must report how many drawings it found');

  const tinyDrawing = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(fixtureSvg(FIXTURE_GOOD_ATTRS, '<rect/>')) });
  const tiny = evaluateSingleSourcedArtwork(tinyDrawing, findMarkSource(tinyDrawing, MARK_SLUG).rel);
  assert.equal(tiny.ok, false, 'a drawing too small to identify a copy by must fail rather than produce a count that means nothing');
  assert.match(tiny.message, /under the 40 needed to identify a copy by/, 'the too-short-signature failure must report the length it measured and the threshold');

  const wrongSourceName = evaluateSingleSourcedArtwork(fixtureTheme(), 'patterns/does-not-exist.php');
  assert.equal(wrongSourceName.ok, false, 'a named source that is not in the scanned map gives nothing to take a signature from, and must fail rather than counting zero copies as single sourced');
  assert.match(wrongSourceName.message, /is not among them/, 'the failure must say the named source was not found');

  // --- zero examined fails everywhere, in all three limbs ---
  const zeroLocated = findMarkSource({}, MARK_SLUG);
  assert.equal(zeroLocated.ok, false, 'scanning zero files must fail, not pass quietly');
  assert.match(zeroLocated.message, /scanned 0 file\(s\)/, 'the zero-scanned failure must report its own denominator');
  const zeroBars = evaluateBarsReferenceMark({}, MARK_BARS, MARK_SLUG);
  assert.equal(zeroBars.ok, false, 'an empty theme has no bars to reference the mark and must fail');
  assert.match(zeroBars.message, /could not be read at all/, 'the empty-theme bars failure must name what it could not read');
  const zeroArtwork = evaluateSingleSourcedArtwork({}, 'patterns/mark.php');
  assert.equal(zeroArtwork.ok, false, 'scanning zero files for the artwork must fail, not report a clean single source');
  assert.match(zeroArtwork.message, /scanned 0 file\(s\)/, 'the zero-scanned failure must report its own denominator');
});

// ===========================================================================
// THE LOCKUP ROD: an operator ruling, pinned so a green cannot discard it
// ===========================================================================
//
// THE GAP THIS CLOSES, stated before anything is asserted.
//
// On 2026-08-06 the operator ruled, in words:
//
//   "There is no brand. This is a proof of concept. So use the logo that I'm
//    giving you. It's important."
//
// The theme now draws the client's own HORIZONTAL LOCKUP: viewBox 0 0 236 48,
// the nine stud rects of the old glyph, a GROVES wordmark and a RESIDENTIAL
// FRAMING subline beside them.
//
// Two rods above already guard the mark, and NEITHER can tell that drawing
// from the bare 48x48 glyph that shipped before the ruling:
//   - "both bars pull the mark in by reference" reads pattern slugs and never
//     the drawing.
//   - the live rod's "the served header carries the inline mark svg with
//     fill:currentColor and an accessible name naming the business" reads a
//     fill and an aria-label, and the bare glyph carried both.
// A future rung could restore the bare glyph, satisfy every one of them, and
// quietly discard an explicit instruction from the person paying for the work.
// The control rod at the bottom of this section PROVES that: it drives the old
// helpers over the bare glyph and they all read clean, then drives these three
// over the same drawing and they all fire.
//
// These rods do not weaken anything above them. Nothing above was edited.

const OPERATOR_RULING = "There is no brand. This is a proof of concept. So use the logo that I'm giving you. It's important.";

// The supplied file is NOT in this repository - it sits in the burn's recon
// spool - so it cannot be read at run time. It is pasted here verbatim,
// entities and all, as the fixture of record, and every expected number below
// is PARSED out of this text rather than retyped at each assertion. A fixture
// guard immediately after it proves the paste is intact, because a mangled
// paste would make all three rods vacuous rather than red.
const SUPPLIED_LOCKUP_REL = '.spool/groves-framing/2026-08-06-lookpass/00-recon/brand-system/logo/groves-lockup-horizontal.svg';
const SUPPLIED_LOCKUP_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 236 48" role="img" aria-label="Groves Residential Framing" fill="#F4EFE6">
  <defs>

  </defs>
  <g>
    <rect x="3" y="6" width="4.5" height="35"></rect>
    <rect x="10.5" y="2" width="4.5" height="39"></rect>
    <rect x="18" y="10" width="4.5" height="31"></rect>
    <rect x="25.5" y="4" width="4.5" height="37"></rect>
    <rect x="33" y="12" width="4.5" height="29"></rect>
    <rect x="40.5" y="8" width="4.5" height="33"></rect>
    <rect x="0" y="13" width="48" height="4.5"></rect>
    <rect x="3" y="27.5" width="42" height="3.5"></rect>
    <rect x="0" y="41" width="48" height="5"></rect>
  </g>
  <text x="64" y="30" font-family="Oswald, &#39;Archivo Narrow&#39;, Impact, sans-serif" font-weight="600" font-size="26" letter-spacing="1.5">GROVES</text>
  <text x="64.5" y="43" font-family="&#39;IBM Plex Mono&#39;, Menlo, monospace" font-size="8" letter-spacing="2.1" fill="#8F8578">RESIDENTIAL FRAMING</text>
</svg>`;

// Every message these rods produce, pass or fail, states the contract, the
// world it measured, and the failure - never a bare label. A reader who sees
// only the message must be able to tell what was promised, what is actually
// there, and why the difference matters.
function lockupRuling(contract, world, failure) {
  return withCaveat(`CONTRACT: ${contract} -> WORLD: ${world} -> FAILURE: ${failure}`);
}
function lockupSatisfied(contract, world) {
  return withCaveat(`CONTRACT: ${contract} -> WORLD: ${world} -> FAILURE: none, the contract is satisfied`);
}

// --- drawing readers -------------------------------------------------------

function svgOpenTag(svg) {
  const m = /<svg\b[^>]*>/i.exec(String(svg || ''));
  return m ? m[0] : '';
}
function svgViewBoxOf(svg) {
  const m = /\bviewBox\s*=\s*["']([^"']+)["']/i.exec(svgOpenTag(svg));
  return m ? m[1].trim().replace(/\s+/g, ' ') : null;
}
// The whole tag, closing element included when one is written, so a tag can be
// re-emitted into a fixture instead of the geometry being retyped there.
function rectTagsIn(svg) {
  return [...String(svg || '').matchAll(/<rect\b[^>]*?\/?>(?:\s*<\/rect>)?/gi)].map((m) => m[0]);
}
function rectGeometryOf(tag) {
  const attr = (name) => {
    const m = new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(String(tag || ''));
    return m ? m[1].trim() : null;
  };
  return { x: attr('x'), y: attr('y'), width: attr('width'), height: attr('height') };
}
// Numeric, so "4.5" and "04.50" are one stud and not two, and an absent
// dimension is reported as absent rather than silently read as zero.
function rectKeyOf(r) {
  const num = (v) => (v === null || v === '' || Number.isNaN(Number(v)) ? `absent(${v === null ? 'no attribute' : v})` : String(Number(v)));
  return `x=${num(r.x)},y=${num(r.y)},w=${num(r.width)},h=${num(r.height)}`;
}
function textRunsIn(svg) {
  return [...String(svg || '').matchAll(/<text\b([^>]*)>([\s\S]*?)<\/text>/gi)].map((m) => ({
    attrs: m[1],
    text: m[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(),
  }));
}
function literalHexesIn(text) {
  return [...String(text || '').matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0]);
}

// One reader every rod below is driven from, so all three report the same
// denominators over the same parse and cannot disagree about what they read.
function describeDrawing(markup) {
  const text = markup === null || markup === undefined ? null : String(markup);
  const svgs = text === null ? [] : svgElements(text);
  const svg = svgs.length === 1 ? svgs[0] : null;
  const tags = svg === null ? [] : rectTagsIn(svg);
  const rects = tags.map(rectGeometryOf);
  return {
    readable: text !== null,
    bytes: text === null ? 0 : text.length,
    svgCount: svgs.length,
    svg,
    openTag: svg === null ? '' : svgOpenTag(svg),
    viewBox: svg === null ? null : svgViewBoxOf(svg),
    rectTags: tags,
    rects,
    rectKeys: rects.map(rectKeyOf),
    runs: svg === null ? [] : textRunsIn(svg),
    hexes: svg === null ? [] : literalHexesIn(svg),
  };
}

const SUPPLIED_LOCKUP = describeDrawing(SUPPLIED_LOCKUP_SVG);

test('fixture: the supplied lockup pasted into this rod parses to the drawing the operator actually handed over, because every expected number below is derived from it and a mangled paste would make all three lockup rods vacuous rather than red', () => {
  assert.equal(SUPPLIED_LOCKUP.svgCount, 1, `the pasted copy of ${SUPPLIED_LOCKUP_REL} must contain exactly 1 <svg>, found ${SUPPLIED_LOCKUP.svgCount} in ${SUPPLIED_LOCKUP.bytes} byte(s) - with none, or with two, every expected value taken from it below is undefined`);
  // These three literals are the ONLY retyped numbers in this section, and
  // they are here on purpose: this is the guard that proves the paste is the
  // supplied file. Everything else reads through SUPPLIED_LOCKUP.
  assert.equal(SUPPLIED_LOCKUP.viewBox, '0 0 236 48', `the supplied lockup's viewBox parsed as "${SUPPLIED_LOCKUP.viewBox}" - the horizontal lockup is 236 by 48, and a different box here means the paste is not the file it claims to be`);
  assert.equal(SUPPLIED_LOCKUP.rects.length, 9, `the supplied lockup's mark glyph parsed as ${SUPPLIED_LOCKUP.rects.length} rect(s), not the 9 studs the drawing is built from`);
  assert.deepEqual(SUPPLIED_LOCKUP.runs.map((r) => r.text), ['GROVES', 'RESIDENTIAL FRAMING'], `the supplied lockup's type runs parsed as ${JSON.stringify(SUPPLIED_LOCKUP.runs.map((r) => r.text))} - the wordmark and the subline are what make this a lockup rather than a mark, and they are the two runs the rods below look for`);
  assert.equal(new Set(SUPPLIED_LOCKUP.rectKeys).size, 9, `the 9 supplied studs must be 9 DISTINCT geometries, found ${new Set(SUPPLIED_LOCKUP.rectKeys).size} - an order-insensitive set comparison over a set with repeats in it cannot report a missing stud honestly`);
  assert.ok(
    SUPPLIED_LOCKUP.hexes.length > 0,
    `the supplied file paints in ${SUPPLIED_LOCKUP.hexes.length} literal hex colour(s) and must, because the tokenisation rod below exists to catch a copy that kept them - if this is 0 the regression it guards never happened and that rod is guarding nothing`,
  );
});

// --- limb four: the drawing IS the lockup, not the bare glyph ---------------

const LOCKUP_DRAWN_CONTRACT = `the mark the theme draws is the client's own horizontal LOCKUP, supplied at ${SUPPLIED_LOCKUP_REL}: the operator ruled on 2026-08-06 "${OPERATOR_RULING}", so the drawing states that file's viewBox and renders BOTH of its type runs. The bare 48 by 48 glyph that shipped before the ruling satisfies every older mark rod in this repository, so nothing but this comparison can tell a revert from a compliance`;

function evaluateLockupDrawn(markup, where, supplied) {
  const d = describeDrawing(markup);
  if (!d.readable) {
    return { ok: false, message: lockupRuling(LOCKUP_DRAWN_CONTRACT, `${where} could not be read at all: 0 bytes examined`, 'nothing was measured, and a measurement of nothing is not a pass') };
  }
  const opened = `read ${where} (${d.bytes} byte(s)) carrying ${d.svgCount} inline <svg> element(s)`;
  if (d.svgCount !== 1) {
    return { ok: false, message: lockupRuling(LOCKUP_DRAWN_CONTRACT, opened, `exactly 1 drawing is needed before "the mark" names anything at all, and ${d.svgCount} were found, so a comparison against the supplied lockup would be measuring an arbitrary one of them`) };
  }
  const drawn = d.runs.map((r) => r.text);
  const world = `${opened}, whose viewBox is "${d.viewBox === null ? 'absent' : d.viewBox}" and which renders ${d.runs.length} <text> run(s): ${drawn.length === 0 ? 'none at all' : drawn.map((t) => `"${t}"`).join(', ')}`;
  const wanted = supplied.runs.map((r) => r.text);
  const missing = wanted.filter((w) => !drawn.includes(w));
  const problems = [];
  if (d.viewBox !== supplied.viewBox) {
    problems.push(`its viewBox is "${d.viewBox === null ? 'absent' : d.viewBox}" where the supplied lockup states "${supplied.viewBox}"`);
  }
  if (missing.length > 0) {
    problems.push(`${wanted.length - missing.length} of ${wanted.length} supplied type run(s) are drawn, and ${missing.length} are missing: ${missing.map((t) => `"${t}"`).join(', ')}`);
  }
  if (problems.length > 0) {
    return { ok: false, message: lockupRuling(LOCKUP_DRAWN_CONTRACT, world, `${problems.join('; ')} - a drawing with the studs but no wordmark is the bare glyph from BEFORE the ruling, and shipping it discards an instruction the operator marked important`) };
  }
  return { ok: true, message: lockupSatisfied(LOCKUP_DRAWN_CONTRACT, `${world}, which is the supplied viewBox and all ${wanted.length} of the supplied type run(s)`) };
}

// --- limb five: the lockup CONTAINS the mark, it does not replace it --------

const LOCKUP_STUDS_CONTRACT = `the lockup contains the mark glyph rather than replacing it: all ${SUPPLIED_LOCKUP.rects.length} stud rects of the supplied drawing are present and unchanged on x, y, width and height, compared as a set so re-ordering the tags is not a difference and a moved, dropped or invented stud is`;

function evaluateStudsUnchanged(markup, where, supplied) {
  const d = describeDrawing(markup);
  if (!d.readable) {
    return { ok: false, message: lockupRuling(LOCKUP_STUDS_CONTRACT, `${where} could not be read at all: 0 bytes examined`, 'nothing was measured, and a measurement of nothing is not a pass') };
  }
  const opened = `read ${where} (${d.bytes} byte(s)) carrying ${d.svgCount} inline <svg> element(s)`;
  if (d.svgCount !== 1) {
    return { ok: false, message: lockupRuling(LOCKUP_STUDS_CONTRACT, opened, `exactly 1 drawing is needed before its studs can be counted, and ${d.svgCount} were found`) };
  }
  const wanted = supplied.rectKeys.slice().sort();
  const found = d.rectKeys.slice().sort();
  const missing = wanted.filter((k) => !found.includes(k));
  const extra = found.filter((k) => !wanted.includes(k));
  const world = `${opened} and ${found.length} <rect> element(s), against the ${wanted.length} stud(s) of the supplied lockup`;
  if (missing.length > 0 || extra.length > 0 || found.length !== wanted.length) {
    return {
      ok: false,
      message: lockupRuling(
        LOCKUP_STUDS_CONTRACT,
        world,
        `${wanted.length - missing.length} of ${wanted.length} supplied stud(s) are present; ${missing.length} missing: ${missing.length === 0 ? 'none' : missing.join(' | ')}; ${extra.length} not in the supplied drawing: ${extra.length === 0 ? 'none' : extra.join(' | ')} - the wordmark beside the studs is only half the ruling, and a lockup that redrew the glyph on the way to obeying it has replaced the mark rather than set it in type`,
      ),
    };
  }
  return { ok: true, message: lockupSatisfied(LOCKUP_STUDS_CONTRACT, `${world}, every one of which matches on x, y, width and height with no stud left over in either direction`) };
}

// --- limb five, WIDENED: one file types the geometry, wherever it lives ----
//
// WHAT CHANGED HERE AND WHY, written down rather than quietly done, because
// re-pointing a rod that is passing is the exact shape of gaming one.
//
// Until this rung the theme drew the mark in ONE place, so "the drawing" and
// "the file that declares the pattern slug" were the same file and limb five
// could read the studs straight off it. The hero now takes the GLYPH of that
// same mark - the nine studs at viewBox 0 0 48 48, beside the masthead type -
// which makes the drawing appear in TWO renders. THEME LAW 4 and the whole
// reason patterns/mark.php exists say those two renders must resolve their
// geometry from one source; nine rects typed twice is the defect this section
// was built to prevent.
//
// The call site therefore had to move, and only the call site. The contract is
// unchanged and so is the comparison: the same nine studs, on x, y, width and
// height, as a SET. What moved is WHICH TEXT the set is read from - not
// "whatever file declares the mark slug", which mandates that the geometry stay
// literal inside that file and would red on a perfectly correct implementation
// that pulled the studs into a shared partial, but "the one file under the
// theme that types stud geometry at all", wherever the implementer puts it.
//
// evaluateStudsUnchanged above is UNTOUCHED, byte for byte, and its control rod
// still drives it over the bare glyph, a dropped stud, a moved stud, reordered
// tags and re-indented tags. The control rod below drives BOTH: it shows the
// old call site reding on a tree whose drawing is unchanged, which is why it
// moved, and it shows the new one catching the duplication that actually
// matters. Neither rod names a filename, a partial, an include or a function:
// a rod that named the mechanism would fail for a reason the contract never
// stated, and the implementer is free to choose it.
//
// THE HONEST LIMIT, stated rather than hidden and the same one limb three
// carries: this catches a copy, which is the defect a future edit is most
// likely to make. It cannot catch a hand redrawn glyph that renders the same
// shape from different markup. No text read can. The half that CAN see that is
// live: tests-live/front-page-look.test.mjs compares the stud set the masthead
// RENDERS against the stud set the hero RENDERS, in a real browser.

const STUD_SOURCE_CONTRACT = `the mark's stud geometry is typed in EXACTLY ONE file under ${THEME_DIR_REL}, and that one source is the supplied drawing unchanged: all ${SUPPLIED_LOCKUP.rects.length} studs present on x, y, width and height, compared as a set, so re-ordering the tags is not a difference and a moved, dropped or invented stud is. The masthead lockup and the hero glyph are two renders of one drawing; the day the geometry is typed in a second place a mark swap leaves the two renders disagreeing and nothing in the theme can tell. WHERE that one file sits, and by what mechanism each render reaches it, is the implementer's call and this rod deliberately does not name either`;

function studKeysIn(text) {
  return rectTagsIn(text).map(rectGeometryOf).map(rectKeyOf);
}

function evaluateStudGeometrySingleSourced(files, supplied) {
  const rels = Object.keys(files || {}).sort();
  const wanted = supplied.rectKeys.slice().sort();
  if (rels.length === 0) {
    return { ok: false, message: lockupRuling(STUD_SOURCE_CONTRACT, `scanned 0 file(s) under ${THEME_DIR_REL}`, 'a scan that examined nothing cannot have located the geometry anywhere, and examining nothing is not a pass') };
  }
  if (wanted.length === 0) {
    return { ok: false, message: lockupRuling(STUD_SOURCE_CONTRACT, `scanned ${rels.length} file(s) under ${THEME_DIR_REL} against a supplied drawing that parsed to 0 stud(s)`, 'with nothing to look for, every file in the theme carries the drawing equally well and the count this rod produced would mean nothing in either direction') };
  }
  // Selection is "every text file in the theme", and the guard is the stud set.
  // A file is a CARRIER when it types at least one of the supplied geometries,
  // which is a question about the drawing rather than about the file's name,
  // its extension or where it sits.
  const perFile = rels.map((rel) => ({ rel, keys: studKeysIn(files[rel]) }));
  const carriers = perFile.filter((f) => f.keys.some((k) => wanted.includes(k)));
  const world = `scanned ${rels.length} text file(s) under ${THEME_DIR_REL} for the ${wanted.length} stud geometr(ies) of the supplied drawing; ${carriers.length} of ${rels.length} type at least one of them (${carriers.length === 0 ? 'none' : carriers.map((c) => `${c.rel} types ${c.keys.length} <rect> element(s)`).join(', ')}) and ${rels.length - carriers.length} type none`;
  if (carriers.length === 0) {
    return { ok: false, message: lockupRuling(STUD_SOURCE_CONTRACT, world, `no file in the theme types the drawing at all, so the mark this site ships is not the supplied one and there is no single source to point either render at`) };
  }
  if (carriers.length > 1) {
    return { ok: false, message: lockupRuling(STUD_SOURCE_CONTRACT, world, `the geometry is typed in ${carriers.length} files (${carriers.map((c) => c.rel).join(', ')}) where exactly 1 is owed - with the studs in more than one file, swapping the client's mark stops being a one file change and the masthead and the hero can end up drawing two different marks with every rod in this repository green`) };
  }
  const source = carriers[0];
  const found = source.keys.slice().sort();
  const missing = wanted.filter((k) => !found.includes(k));
  const extra = found.filter((k) => !wanted.includes(k));
  const compared = `${world}; the one source is ${source.rel}, typing ${found.length} <rect> element(s) against the ${wanted.length} stud(s) of the supplied lockup`;
  if (missing.length > 0 || extra.length > 0 || found.length !== wanted.length) {
    return {
      ok: false,
      message: lockupRuling(
        STUD_SOURCE_CONTRACT,
        compared,
        `${wanted.length - missing.length} of ${wanted.length} supplied stud(s) are present; ${missing.length} missing: ${missing.length === 0 ? 'none' : missing.join(' | ')}; ${extra.length} not in the supplied drawing: ${extra.length === 0 ? 'none' : extra.join(' | ')} - single sourcing a drawing that is not the client's own satisfies the letter of THEME LAW 4 and discards the ruling of 2026-08-06 in the same breath`,
      ),
    };
  }
  return { ok: true, message: lockupSatisfied(STUD_SOURCE_CONTRACT, `${compared}, every one of which matches on x, y, width and height with no stud left over in either direction`) };
}

// --- limb six: no literal colour survives in the lockup markup -------------

const LOCKUP_PRESET_FACE = /font-family\s*:\s*var\(\s*--wp--preset--font-family--[a-z0-9-]+\s*\)/i;
const LOCKUP_CUSTOM_FILL = /fill\s*:\s*var\(\s*--wp--custom--[a-z0-9-]+(?:--[a-z0-9-]+)*\s*\)/i;

const LOCKUP_TOKEN_CONTRACT = 'the lockup carries no literal colour and no literal face of its own. Theme law 1 puts every new literal in theme.json, so the drawing paints in currentColor, every type run resolves its face through a preset font-family custom property, and the subline colour - the one value the palette does not carry - resolves through a settings.custom property. The supplied file painted the group #F4EFE6, which IS the palette ink and became currentColor, and the subline #8F8578, which became a settings.custom token; a copy that kept either hex is the exact regression this implementation had to avoid, and the older mark rods cannot see it because they read only the root fill';

function evaluateLockupTokenised(markup, where) {
  const d = describeDrawing(markup);
  if (!d.readable) {
    return { ok: false, message: lockupRuling(LOCKUP_TOKEN_CONTRACT, `${where} could not be read at all: 0 bytes examined`, 'nothing was measured, and a measurement of nothing is not a pass') };
  }
  const opened = `read ${where} (${d.bytes} byte(s)) carrying ${d.svgCount} inline <svg> element(s)`;
  if (d.svgCount !== 1) {
    return { ok: false, message: lockupRuling(LOCKUP_TOKEN_CONTRACT, opened, `exactly 1 drawing is needed before its colours can be read, and ${d.svgCount} were found`) };
  }
  if (d.runs.length === 0) {
    return { ok: false, message: lockupRuling(LOCKUP_TOKEN_CONTRACT, `${opened} and 0 <text> run(s)`, 'a drawing with no type runs has no faces and no subline colour to resolve, so this check would examine nothing, and examining nothing is not a pass') };
  }
  const facesResolved = d.runs.filter((r) => LOCKUP_PRESET_FACE.test(r.attrs));
  const fillsThroughCustom = d.runs.filter((r) => LOCKUP_CUSTOM_FILL.test(r.attrs));
  const world = `${opened} and ${d.runs.length} <text> run(s), of which ${facesResolved.length} resolve their face through a preset font-family custom property and ${fillsThroughCustom.length} resolve their fill through a settings.custom property; ${d.hexes.length} literal hex colour(s) appear anywhere in the drawing`;
  const problems = [];
  if (d.hexes.length > 0) {
    problems.push(`${d.hexes.length} literal hex colour(s) survive in the markup: ${d.hexes.join(', ')}`);
  }
  if (!svgUsesCurrentColorFill(d.openTag)) {
    problems.push('the root <svg> does not paint in currentColor, so the same drawing cannot sit in the header\'s full ink and the colophon\'s softer ink without a second colour being declared');
  }
  if (facesResolved.length !== d.runs.length) {
    problems.push(`${d.runs.length - facesResolved.length} of ${d.runs.length} type run(s) do not resolve a face through var(--wp--preset--font-family--...), so the lockup sets type in something the theme does not control`);
  }
  if (fillsThroughCustom.length === 0) {
    problems.push(`0 of ${d.runs.length} type run(s) resolve a fill through var(--wp--custom--...), so the subline colour is not coming from theme.json's settings.custom, which is the only place theme law 1 allows that literal to live`);
  }
  if (problems.length > 0) {
    return { ok: false, message: lockupRuling(LOCKUP_TOKEN_CONTRACT, world, `${problems.join('; ')} - a re-skin of the palette would leave this drawing behind`) };
  }
  return { ok: true, message: lockupSatisfied(LOCKUP_TOKEN_CONTRACT, world) };
}

// --- the three assertions, over the real theme on disk ---------------------

test('mark: the single sourced drawing is the clients own LOCKUP and not the bare glyph that shipped before the operator ruled on it - the supplied viewBox, the wordmark and the subline, all taken from the supplied file rather than retyped', () => {
  const scan = readThemeFiles(THEME_DIR);
  const located = findMarkSource(scan.files, MARK_SLUG);
  assert.ok(located.ok, withCaveat(`${themeScanDenominator(scan)}; ${located.message}`));
  const verdict = evaluateLockupDrawn(located.text, `${THEME_DIR_REL}/${located.rel}`, SUPPLIED_LOCKUP);
  assert.ok(verdict.ok, `${verdict.message} (${themeScanDenominator(scan)}; ${located.message})`);
});

test('mark: the lockup CONTAINS the mark glyph rather than replacing it - the stud geometry is typed in exactly ONE file under the theme and every stud of the supplied drawing is present and unchanged on x, y, width and height, compared as a set', () => {
  const scan = readThemeFiles(THEME_DIR);
  const verdict = evaluateStudGeometrySingleSourced(scan.files, SUPPLIED_LOCKUP);
  assert.ok(verdict.ok, `${verdict.message} (${themeScanDenominator(scan)})`);
});

test('mark: no literal colour survives in the lockup markup - the drawing paints in currentColor, both faces resolve through preset font-family custom properties and the subline colour through a settings.custom token', () => {
  const scan = readThemeFiles(THEME_DIR);
  const located = findMarkSource(scan.files, MARK_SLUG);
  assert.ok(located.ok, withCaveat(`${themeScanDenominator(scan)}; ${located.message}`));
  const verdict = evaluateLockupTokenised(located.text, `${THEME_DIR_REL}/${located.rel}`);
  assert.ok(verdict.ok, `${verdict.message} (${themeScanDenominator(scan)}; ${located.message})`);
});

// --- the control rod, and it is the entire point of this section -----------
//
// The claim being defended is not "the lockup is correct". It is "these rods
// can tell the lockup from the bare glyph, and the rods that already existed
// cannot". A rod that fires on both, or on neither, closes nothing.

// Built from the supplied file: the rect tags are re-emitted from the parse
// and the run text is read off it, so no stud and no word is retyped here and
// the fixture cannot drift away from the drawing the rods measure against.
const LOCKUP_FIXTURE_ATTRS = 'role="img" aria-label="Groves Residential Framing" style="display:block;fill:currentColor"';
const LOCKUP_FIXTURE_RUNS = [
  `<text x="64" y="30" font-size="28" font-weight="600" letter-spacing="1.5" style="font-family:var(--wp--preset--font-family--display);fill:currentColor">${SUPPLIED_LOCKUP.runs.length > 0 ? SUPPLIED_LOCKUP.runs[0].text : ''}</text>`,
  `<text x="64.5" y="43" font-size="8" letter-spacing="2.1" style="font-family:var(--wp--preset--font-family--mono);fill:var(--wp--custom--mark--subline)">${SUPPLIED_LOCKUP.runs.length > 1 ? SUPPLIED_LOCKUP.runs[1].text : ''}</text>`,
].join('');
function lockupFixtureSvg(overrides) {
  const o = overrides || {};
  const viewBox = o.viewBox === undefined ? SUPPLIED_LOCKUP.viewBox : o.viewBox;
  const studs = (o.rectTags === undefined ? SUPPLIED_LOCKUP.rectTags : o.rectTags).join('');
  const runs = o.runs === undefined ? LOCKUP_FIXTURE_RUNS : o.runs;
  const attrs = o.attrs === undefined ? LOCKUP_FIXTURE_ATTRS : o.attrs;
  return `<svg viewBox="${viewBox}" ${attrs}><g>${studs}</g>${runs}</svg>`;
}
// The drawing that shipped BEFORE the ruling: the same nine studs, a square
// 48 by 48 box, and no type at all.
const BARE_GLYPH_SVG = lockupFixtureSvg({ viewBox: '0 0 48 48', runs: '' });

test('control rod: the lockup rods CATCH the bare 48x48 glyph that shipped before the operator ruled, while every mark rod that already existed passes it - and they pass the lockup, catch a hardcoded fill on the root, catch a hardcoded subline the older rods cannot see, catch a tampered stud, and fail rather than pass quietly on an unreadable file or an ambiguous drawing', () => {
  // ---- 1. the lockup passes all three limbs -------------------------------
  const lockup = lockupFixtureSvg();
  const drawnOk = evaluateLockupDrawn(lockup, 'fixture lockup', SUPPLIED_LOCKUP);
  assert.equal(drawnOk.ok, true, `sanity: the shipped lockup shape must pass, got: ${drawnOk.message}`);
  assert.match(drawnOk.message, /CONTRACT: .* -> WORLD: .* -> FAILURE: /, 'a passing message must still state contract, world and failure, so a reader is never handed a bare label');
  assert.match(drawnOk.message, /"GROVES", "RESIDENTIAL FRAMING"/, 'the passing message must report the runs it actually read, not merely that it was happy');
  const studsOk = evaluateStudsUnchanged(lockup, 'fixture lockup', SUPPLIED_LOCKUP);
  assert.equal(studsOk.ok, true, `sanity: the shipped lockup carries the supplied studs and must pass, got: ${studsOk.message}`);
  assert.match(studsOk.message, new RegExp(`${SUPPLIED_LOCKUP.rects.length} <rect> element\\(s\\)`), 'the passing studs message must report its own denominator');
  const tokensOk = evaluateLockupTokenised(lockup, 'fixture lockup');
  assert.equal(tokensOk.ok, true, `sanity: the shipped lockup resolves every colour and both faces through the theme and must pass, got: ${tokensOk.message}`);
  assert.match(tokensOk.message, /0 literal hex colour\(s\)/, 'the passing tokenisation message must report the hex count it measured');

  // ---- 2. THE GAP: every rod that already existed passes the bare glyph ----
  const bareSource = fixturePatternFile(`<span class="groves-mark">${BARE_GLYPH_SVG}</span>`);
  const bareTheme = fixtureTheme({ 'patterns/mark.php': bareSource });
  const bareLocated = findMarkSource(bareTheme, MARK_SLUG);
  assert.equal(bareLocated.ok, true, 'sanity: the bare-glyph theme still registers the pattern, or the three assertions below measure nothing');
  assert.equal(
    evaluateInlineMark(bareLocated.text, 'fixture bare glyph', 'Groves').ok,
    true,
    'THE GAP, limb one: the bare glyph carries fill:currentColor and an accessible name naming the business, so the inline-mark rod reads it as clean - which is why a revert to it would ship green',
  );
  assert.equal(
    evaluateBarsReferenceMark(bareTheme, MARK_BARS, MARK_SLUG).ok,
    true,
    'THE GAP, limb two: both bars still pull the pattern in by reference, so the reference rod reads it as clean - it measures slugs and never the drawing',
  );
  assert.equal(
    evaluateSingleSourcedArtwork(bareTheme, bareLocated.rel).ok,
    true,
    'THE GAP, limb three: the bare glyph is still drawn in exactly one file, so the single-source rod reads it as clean too',
  );

  // ---- 3. the new rod fires on exactly that drawing ------------------------
  const bareVerdict = evaluateLockupDrawn(BARE_GLYPH_SVG, 'fixture bare glyph', SUPPLIED_LOCKUP);
  assert.equal(bareVerdict.ok, false, 'THE WHOLE POINT: the bare 48x48 glyph must be CAUGHT, because every rod that already existed passes it and an operator instruction marked important would otherwise be revertible under a full green');
  assert.match(bareVerdict.message, /its viewBox is "0 0 48 48" where the supplied lockup states "0 0 236 48"/, 'the failure must name both boxes, so a reader can see which drawing is on the tree');
  assert.match(bareVerdict.message, /0 of 2 supplied type run\(s\) are drawn, and 2 are missing: "GROVES", "RESIDENTIAL FRAMING"/, 'the failure must report its own denominator and name the runs that are missing');
  assert.match(bareVerdict.message, /discards an instruction the operator marked important/, 'the failure must say what a revert costs, because "viewBox differs" alone does not tell a reader an explicit ruling is being thrown away');
  assert.ok(bareVerdict.message.includes(OPERATOR_RULING), 'the failure must quote the ruling it is defending, verbatim, so the reason travels with the red');

  // The stud rod, deliberately, does NOT fire on the bare glyph: the studs
  // really are unchanged there. Asserting that is what proves the two limbs
  // measure different things rather than one of them being decoration.
  assert.equal(
    evaluateStudsUnchanged(BARE_GLYPH_SVG, 'fixture bare glyph', SUPPLIED_LOCKUP).ok,
    true,
    'the stud rod must PASS the bare glyph: its nine studs are the supplied ones, and a stud rod that fired here would be reporting the wordmark, which is the other limb\'s job',
  );

  // ---- 4. the hardcoded fill, which is the regression the ruling's
  //         implementation had to avoid --------------------------------------
  const rootHex = lockupFixtureSvg({ attrs: 'role="img" aria-label="Groves Residential Framing" fill="#F4EFE6"' });
  const rootHexVerdict = evaluateLockupTokenised(rootHex, 'fixture lockup painted in a literal');
  assert.equal(rootHexVerdict.ok, false, 'a lockup with a hardcoded fill="#F4EFE6" on the root must be caught: that hex IS the palette ink today and would silently stop tracking it the day the palette moves');
  assert.match(rootHexVerdict.message, /1 literal hex colour\(s\) survive in the markup: #F4EFE6/, 'the failure must report how many literals it found and quote them');
  assert.match(rootHexVerdict.message, /does not paint in currentColor/, 'the failure must also name the missing currentColor, because the count alone does not say the drawing stopped following the ink');

  // The subline hex is the sharper case: the root still says currentColor, so
  // the inline-mark rod that already existed reads it as perfectly clean.
  const sublineHex = lockupFixtureSvg({
    runs: `${LOCKUP_FIXTURE_RUNS.split('<text x="64.5"')[0]}<text x="64.5" y="43" font-size="8" style="font-family:var(--wp--preset--font-family--mono);fill:#8F8578">${SUPPLIED_LOCKUP.runs[1].text}</text>`,
  });
  assert.equal(
    evaluateInlineMark(sublineHex, 'fixture subline hex', 'Groves').ok,
    true,
    'THE GAP again: a lockup whose SUBLINE is a literal still carries fill:currentColor on the root and an accessible name, so the older rod passes it - the literal is invisible to anything that reads only the root fill',
  );
  const sublineVerdict = evaluateLockupTokenised(sublineHex, 'fixture subline hex');
  assert.equal(sublineVerdict.ok, false, 'a literal subline colour must be caught: #8F8578 is the one value the palette does not carry, which is exactly why it had to become a settings.custom token');
  assert.match(sublineVerdict.message, /#8F8578/, 'the failure must quote the literal it found');
  assert.match(sublineVerdict.message, /0 of 2 type run\(s\) resolve a fill through var\(--wp--custom--/, 'the failure must report its own denominator over the runs it examined');

  const literalFace = lockupFixtureSvg({
    runs: `<text x="64" y="30" font-family="Oswald, sans-serif" style="fill:currentColor">${SUPPLIED_LOCKUP.runs[0].text}</text><text x="64.5" y="43" style="font-family:var(--wp--preset--font-family--mono);fill:var(--wp--custom--mark--subline)">${SUPPLIED_LOCKUP.runs[1].text}</text>`,
  });
  const faceVerdict = evaluateLockupTokenised(literalFace, 'fixture literal face');
  assert.equal(faceVerdict.ok, false, 'a type run set in a literal family is a face the theme does not control, and a font-family ATTRIBUTE does not resolve a custom property at all, so it must be caught');
  assert.match(faceVerdict.message, /1 of 2 type run\(s\) do not resolve a face/, 'the failure must report how many runs were examined and how many failed');

  // ---- 5. a tampered stud ------------------------------------------------
  const droppedStud = lockupFixtureSvg({ rectTags: SUPPLIED_LOCKUP.rectTags.slice(1) });
  const droppedVerdict = evaluateStudsUnchanged(droppedStud, 'fixture with a stud removed', SUPPLIED_LOCKUP);
  assert.equal(droppedVerdict.ok, false, 'a lockup that dropped a stud has redrawn the mark on the way to obeying the ruling, and must be caught');
  assert.match(droppedVerdict.message, /8 of 9 supplied stud\(s\) are present; 1 missing: x=3,y=6,w=4.5,h=35/, 'the failure must report its own denominator and name the stud it lost, by geometry');
  assert.equal(evaluateLockupDrawn(droppedStud, 'fixture with a stud removed', SUPPLIED_LOCKUP).ok, true, 'the drawn rod must PASS a lockup with a missing stud: it reads the box and the type runs, which is why the stud limb is not redundant');

  const movedStud = lockupFixtureSvg({ rectTags: [...SUPPLIED_LOCKUP.rectTags.slice(1), '<rect x="3" y="7" width="4.5" height="35"></rect>'] });
  const movedVerdict = evaluateStudsUnchanged(movedStud, 'fixture with a stud moved one unit', SUPPLIED_LOCKUP);
  assert.equal(movedVerdict.ok, false, 'a stud moved by a single unit is still a redrawn mark and must be caught, not absorbed by a count that happens to match');
  assert.match(movedVerdict.message, /1 not in the supplied drawing: x=3,y=7,w=4.5,h=35/, 'the failure must name the geometry that is not in the supplied drawing');

  // Order-insensitivity is a contract, not an accident: the same studs handed
  // over reversed must still pass, or every set comparison above is measuring
  // the order the tags happen to be written in.
  const reordered = lockupFixtureSvg({ rectTags: SUPPLIED_LOCKUP.rectTags.slice().reverse() });
  assert.notDeepStrictEqual(SUPPLIED_LOCKUP.rectTags.slice().reverse(), SUPPLIED_LOCKUP.rectTags, 'sanity: the reversed stud list must really differ in order, or the claim below measures nothing');
  assert.equal(evaluateStudsUnchanged(reordered, 'fixture with the studs reordered', SUPPLIED_LOCKUP).ok, true, 'the same nine studs written in a different order are the same drawing and must pass: the comparison is over a set, not a sequence');
  // Whitespace and attribute order are not differences either.
  const respaced = lockupFixtureSvg({ rectTags: SUPPLIED_LOCKUP.rectTags.map((t) => t.replace(/<rect\s+/, '<rect\n    ')) });
  assert.equal(evaluateStudsUnchanged(respaced, 'fixture reindented', SUPPLIED_LOCKUP).ok, true, 'a reindented stud is the same stud: the geometry is read off the attributes, not off the text');

  // ---- 6. nothing measured must never read as a pass ----------------------
  for (const [label, evaluate] of [
    ['evaluateLockupDrawn', (m, w) => evaluateLockupDrawn(m, w, SUPPLIED_LOCKUP)],
    ['evaluateStudsUnchanged', (m, w) => evaluateStudsUnchanged(m, w, SUPPLIED_LOCKUP)],
    ['evaluateLockupTokenised', (m, w) => evaluateLockupTokenised(m, w)],
  ]) {
    const unreadable = evaluate(null, 'a file that does not exist');
    assert.equal(unreadable.ok, false, `${label}: an unreadable file must fail rather than pass quietly on zero bytes`);
    assert.match(unreadable.message, /0 bytes examined/, `${label}: the unreadable-file failure must report its own denominator`);

    const noSvg = evaluate('<span class="groves-mark"></span>', 'fixture with no drawing');
    assert.equal(noSvg.ok, false, `${label}: a source with no drawing in it must fail`);
    assert.match(noSvg.message, /0 inline <svg> element\(s\)/, `${label}: the no-drawing failure must report the svg count it found`);

    const twoSvgs = evaluate(`${lockupFixtureSvg()}${lockupFixtureSvg()}`, 'fixture with two drawings');
    assert.equal(twoSvgs.ok, false, `${label}: two drawings make "the mark" ambiguous, and measuring an arbitrary one of them must not read as a pass`);
    assert.match(twoSvgs.message, /2 inline <svg> element\(s\)/, `${label}: the ambiguity failure must report the svg count it found`);
  }

  const noRuns = evaluateLockupTokenised(lockupFixtureSvg({ runs: '' }), 'fixture with no type runs');
  assert.equal(noRuns.ok, false, 'a drawing with no type runs gives the tokenisation rod no faces and no subline to examine, and examining nothing must not read as a pass');
  assert.match(noRuns.message, /0 <text> run\(s\)/, 'the nothing-to-check failure must report its own denominator');
});

// The control rod for the widened limb five, and it has to prove three things
// rather than one: that the re-cut catches the duplication it exists for, that
// it PASSES a tree where the geometry moved out of the pattern file into a
// shared source, and that the call site it replaced would have red on exactly
// that tree - which is the whole reason it moved. A rod re-pointed without that
// third proof is indistinguishable from a rod loosened to make a change fit.

// The nine studs are re-emitted from the parse of the supplied file, never
// retyped, so no fixture here can drift away from the drawing the rod measures
// against.
const STUD_MARKUP = SUPPLIED_LOCKUP.rectTags.join('');
// The lockup as it ships today: the geometry literal, inside the pattern file.
const MARK_FILE_WITH_LITERAL_STUDS = fixturePatternFile(lockupFixtureSvg());
// The same drawing with the geometry pulled into a shared source. What stands
// in for the mechanism is a php call, because a php call is what any of them
// look like from a text read; the rod is not told which one it is.
const MARK_FILE_DRAWING_FROM_A_SHARED_SOURCE = fixturePatternFile(
  `<svg viewBox="${SUPPLIED_LOCKUP.viewBox}" ${LOCKUP_FIXTURE_ATTRS}><g><?php echo groves_mark_studs(); ?></g>${LOCKUP_FIXTURE_RUNS}</svg>`,
);
const SHARED_STUD_SOURCE = `<?php\nif ( ! defined( 'ABSPATH' ) ) { exit; }\nreturn '${STUD_MARKUP}';\n`;
// A second file that types the drawing again, which is the defect: a glyph
// pattern that redrew the studs beside the lockup that already had them.
const GLYPH_PATTERN_TYPING_THE_STUDS = fixturePatternFile(`<svg viewBox="0 0 48 48" aria-hidden="true" style="display:block;fill:currentColor"><g>${STUD_MARKUP}</g></svg>`, 'groves/mark-glyph');

test('control rod: the stud-source rod catches the geometry typed a second time, passes the same drawing moved out of the pattern file into a shared source, catches a stud dropped from that one source, refuses a theme that types it nowhere - and the call site it replaced reds on the shared-source tree, which is why it moved', () => {
  // ---- 1. today's shape passes -------------------------------------------
  const literal = fixtureTheme({ 'patterns/mark.php': MARK_FILE_WITH_LITERAL_STUDS });
  const rLiteral = evaluateStudGeometrySingleSourced(literal, SUPPLIED_LOCKUP);
  assert.equal(rLiteral.ok, true, `the shape on the tree today - the nine studs typed once, inside the pattern file - must pass, got: ${rLiteral.message}`);
  assert.match(rLiteral.message, new RegExp(`1 of ${Object.keys(literal).length} type at least one of them`), 'the passing message must report both sides of its own denominator: how many files were scanned and how many carry the drawing');
  assert.match(rLiteral.message, /the one source is patterns\/mark\.php, typing 9 <rect> element\(s\) against the 9 stud\(s\)/, 'the passing message must name the file it resolved as the source and report the counts it compared');
  // The theme also ships an unrelated svg with a rect in it. A rod that counted
  // <rect> elements rather than comparing GEOMETRIES would call it a carrier.
  assert.ok(Object.keys(literal).includes('assets/placeholder-hero.svg'), 'the fixture must actually carry the unrelated drawing, or the claim that it is not mistaken for the mark measures nothing');

  // ---- 2. THE DEFECT: the geometry typed a second time --------------------
  const twice = fixtureTheme({ 'patterns/mark.php': MARK_FILE_WITH_LITERAL_STUDS, 'patterns/mark-glyph.php': GLYPH_PATTERN_TYPING_THE_STUDS });
  const rTwice = evaluateStudGeometrySingleSourced(twice, SUPPLIED_LOCKUP);
  assert.equal(rTwice.ok, false, 'a glyph pattern that retyped the nine rects beside the lockup that already carries them is the one shape this contract forbids, and must be caught');
  assert.match(rTwice.message, /the geometry is typed in 2 files \(patterns\/mark-glyph\.php, patterns\/mark\.php\)/, 'the failure must report how many files carry it and name them');
  assert.match(rTwice.message, /swapping the client's mark stops being a one file change/, 'the failure must say what the duplication costs, because a count alone does not tell a reader why it matters');
  // And the three limbs that already existed read that tree as perfectly clean,
  // which is why this rod had to exist at all.
  const twiceLocated = findMarkSource(twice, MARK_SLUG);
  assert.equal(twiceLocated.ok, true, 'sanity: the duplicated tree still registers exactly one mark pattern, or the two claims below measure nothing');
  assert.equal(evaluateLockupDrawn(twiceLocated.text, 'fixture duplicated tree', SUPPLIED_LOCKUP).ok, true, 'THE GAP: the drawn rod reads the pattern file alone and passes a tree with the geometry in two files');
  assert.equal(evaluateSingleSourcedArtwork(twice, twiceLocated.rel).ok, true, 'THE GAP: the artwork rod compares the whole svg inner markup, and a glyph in a different box with no type runs is not a copy of it, so it passes that tree too');

  // ---- 3. the shared source passes, and the old call site would not -------
  const shared = fixtureTheme({ 'patterns/mark.php': MARK_FILE_DRAWING_FROM_A_SHARED_SOURCE, 'patterns/parts/mark-studs.php': SHARED_STUD_SOURCE });
  const rShared = evaluateStudGeometrySingleSourced(shared, SUPPLIED_LOCKUP);
  assert.equal(rShared.ok, true, `the drawing is unchanged and typed exactly once; that the one place is a shared source rather than the pattern file is the implementer's call, and this rod must not have an opinion about it: ${rShared.message}`);
  assert.match(rShared.message, /the one source is patterns\/parts\/mark-studs\.php/, 'the passing message must name wherever the source actually is, because that is the file a mark swap will be made in');

  const sharedLocated = findMarkSource(shared, MARK_SLUG);
  assert.equal(sharedLocated.ok, true, 'sanity: the shared-source tree still registers the mark pattern, or the claim below measures nothing');
  const oldCallSite = evaluateStudsUnchanged(sharedLocated.text, `${THEME_DIR_REL}/${sharedLocated.rel}`, SUPPLIED_LOCKUP);
  assert.equal(
    oldCallSite.ok,
    false,
    'THE REASON THE CALL SITE MOVED, driven rather than asserted: the helper pointed at the pattern file reds on a tree whose drawing is unchanged and correctly single sourced, because it can only see geometry that is literal in that one file. The helper is not wrong and is untouched; it was being asked a question about a file when the contract is about the theme',
  );
  assert.match(oldCallSite.message, /0 of 9 supplied stud\(s\) are present/, 'and it reds by finding no studs at all in the pattern file, which is a fact about where the text lives rather than about the drawing');
  // The limbs that read the pattern file are untouched by the move, and that is
  // checked rather than assumed: the lockup is still drawn there, still
  // tokenised, and still the only file carrying its own svg markup.
  assert.equal(evaluateLockupDrawn(sharedLocated.text, 'fixture shared source', SUPPLIED_LOCKUP).ok, true, 'the shared-source tree still draws the supplied viewBox and both type runs in the pattern file');
  assert.equal(evaluateLockupTokenised(sharedLocated.text, 'fixture shared source').ok, true, 'the shared-source tree still resolves both faces and the subline colour through the theme');
  assert.equal(evaluateSingleSourcedArtwork(shared, sharedLocated.rel).ok, true, 'the shared-source tree still carries the lockup markup in exactly one file');

  // ---- 4. a redrawn source, and a theme that types it nowhere -------------
  const dropped = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(lockupFixtureSvg({ rectTags: SUPPLIED_LOCKUP.rectTags.slice(1) })) });
  const rDropped = evaluateStudGeometrySingleSourced(dropped, SUPPLIED_LOCKUP);
  assert.equal(rDropped.ok, false, 'single sourcing a drawing that is not the client\'s own satisfies THEME LAW 4 and discards the operator ruling in the same breath, and must be caught');
  assert.match(rDropped.message, /8 of 9 supplied stud\(s\) are present; 1 missing: x=3,y=6,w=4.5,h=35/, 'the failure must report its own denominator and name the stud it lost, by geometry');

  const nowhere = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(lockupFixtureSvg({ rectTags: [] })) });
  const rNowhere = evaluateStudGeometrySingleSourced(nowhere, SUPPLIED_LOCKUP);
  assert.equal(rNowhere.ok, false, 'a theme that types the drawing in no file at all has no source for either render, and a scan that found it nowhere must not read as a pass');
  assert.match(rNowhere.message, /no file in the theme types the drawing at all/, 'the nothing-found failure must say what it concluded and why');

  const empty = evaluateStudGeometrySingleSourced({}, SUPPLIED_LOCKUP);
  assert.equal(empty.ok, false, 'a scan over zero files measured nothing, which must not read as a pass');
  assert.match(empty.message, /scanned 0 file\(s\)/, 'the empty-scan failure must report its own denominator');

  const nothingWanted = evaluateStudGeometrySingleSourced(literal, { ...SUPPLIED_LOCKUP, rectKeys: [] });
  assert.equal(nothingWanted.ok, false, 'a supplied drawing that parsed to no studs gives this rod nothing to look for, and a comparison against an empty set would pass every theme on earth');
  assert.match(nothingWanted.message, /parsed to 0 stud\(s\)/, 'the nothing-to-look-for failure must report that too');

  // Order-insensitivity is a contract here as well: the same nine studs written
  // in a different order are the same drawing.
  const reordered = fixtureTheme({ 'patterns/mark.php': fixturePatternFile(lockupFixtureSvg({ rectTags: SUPPLIED_LOCKUP.rectTags.slice().reverse() })) });
  assert.equal(evaluateStudGeometrySingleSourced(reordered, SUPPLIED_LOCKUP).ok, true, 'the comparison is over a set, not a sequence, so re-ordering the tags must not be a difference');
});

test('honesty: the live rod pins the SAME lockup this rod derives from the supplied file, so the static half and the served half cannot drift apart into two different drawings', () => {
  const LIVE_ROD = 'tests-live/served-site.test.mjs';
  const liveSource = readTextOrNull(path.join(REPO_ROOT, LIVE_ROD));
  assert.ok(liveSource !== null, `the served half of this ruling lives in ${LIVE_ROD} and that file must exist, read 0 bytes`);
  const pinned = [SUPPLIED_LOCKUP.viewBox, ...SUPPLIED_LOCKUP.runs.map((r) => r.text)];
  const missing = pinned.filter((value) => !liveSource.includes(value));
  assert.deepEqual(
    missing,
    [],
    `checked ${pinned.length} value(s) derived from ${SUPPLIED_LOCKUP_REL} against ${liveSource.length} bytes of ${LIVE_ROD}: ${pinned.length - missing.length} appear there and ${missing.length} do not (${missing.map((v) => `"${v}"`).join(', ')}) - the live rod cannot read the supplied file, so it carries these as constants, and a static half pinning one drawing while the served half pins another is two rods agreeing about nothing`,
  );
});

// The theme reader itself is measured, because every limb above is only as
// honest as the file map it is handed: a walker that silently returned nothing
// would turn all three limbs into loud failures rather than quiet passes, which
// is the right direction, but a walker that missed a subdirectory would hide a
// duplicate there. So the count is asserted against the tree, not assumed.
test('mark: the theme scan reads every text file under the theme, including subdirectories, so a duplicate of the artwork cannot hide in one', () => {
  const scan = readThemeFiles(THEME_DIR);
  const rels = Object.keys(scan.files);
  assert.ok(rels.length > 0, withCaveat(`the theme scan read 0 text file(s) under ${THEME_DIR_REL} - every mark check above is measured over this map, and a map of nothing measures nothing`));
  for (const dir of ['parts', 'patterns', 'templates']) {
    const inDir = rels.filter((rel) => rel.startsWith(`${dir}/`));
    assert.ok(inDir.length > 0, withCaveat(`${themeScanDenominator(scan)}, but 0 of them are under ${THEME_DIR_REL}/${dir} - a subdirectory the walker never entered is a place a duplicate of the artwork could sit unseen`));
  }
  assert.ok(
    rels.includes('style.css'),
    withCaveat(`${themeScanDenominator(scan)}, and style.css is not among them - the walker is not reading files at the top level of the theme`),
  );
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
