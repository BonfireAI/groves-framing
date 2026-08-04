// Rod for RUNG 3 (RED): the plugin half - identity, structure, and security
// as an acceptance criterion, not a review note. Rungs 1 (brand tokens,
// compiled theme.json) and 2 (theme structure, content truth) are beneath
// this file: 57 assertions already green, none duplicated or re-checked
// here. This file covers only plugins/groves-details/.
//
// THE CONSTRAINT: there is no PHP on this machine and there never will be.
// Every scanner below is static text analysis over PHP source, not
// execution. A scanner that finds an esc_html() call at a sink has proved
// the call is textually present; it has not proved the runtime output is
// safe. Every assertion message that reports a scan result says so.
//
// No dependencies. node:test + node:assert/strict + node:fs/node:path only.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const PLUGIN_DIR = path.join(REPO_ROOT, 'plugins/groves-details');
const PLUGIN_MAIN_FILE = path.join(PLUGIN_DIR, 'groves-details.php');

const LICENCE = '1052930';
const PHONE_A = '(707) 295-0069';
const PHONE_B = '(707) 696-5582';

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

function walkFiles(root, { excludeDirNames = [] } = {}) {
  const out = [];
  if (!fs.existsSync(root)) return out;
  const stack = [root];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory() && excludeDirNames.includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else out.push(full);
    }
  }
  return out;
}

function collectPluginPhpFiles() {
  return walkFiles(PLUGIN_DIR)
    .filter((p) => p.endsWith('.php'))
    .map((p) => ({ path: path.relative(REPO_ROOT, p), text: readTextOrNull(p) }))
    .filter((f) => f.text !== null);
}

// Strips /* */, /** */, //, and # PHP comments before a scanner runs a
// textual match, so a comment mentioning a call/marker is never counted as
// the real thing. Single- and double-quoted strings (backslash-escaped
// quotes included) are matched first and returned untouched, so a "//" or
// "/*" inside a string literal is never treated as a comment start. Every
// other matched span (a real comment) is blanked to spaces, character for
// character, so newlines - and any code sharing a comment's own line -
// survive untouched.
const PHP_TOKEN_RE = /("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])*')|(\/\*[\s\S]*?\*\/)|(\/\/[^\n]*)|(#[^\n]*)/g;
function stripPhpComments(text) {
  return text.replace(PHP_TOKEN_RE, (m, dq, sq) => (dq || sq ? m : m.replace(/[^\n]/g, ' ')));
}

// Balanced-paren call-argument extractor: finds every occurrence of
// `callName(` and returns the text between it and its matching close paren,
// counting nested parens so `foo(bar(1,2), array('a'=>b('c')))` extracts the
// whole thing, not just up to the first inner `)`.
function extractCallArgs(text, callName) {
  const calls = [];
  const marker = `${callName}(`;
  let idx = 0;
  while ((idx = text.indexOf(marker, idx)) !== -1) {
    const start = idx + marker.length;
    let depth = 1;
    let i = start;
    while (i < text.length && depth > 0) {
      if (text[i] === '(') depth += 1;
      else if (text[i] === ')') depth -= 1;
      i += 1;
    }
    calls.push(text.slice(start, Math.max(start, i - 1)));
    idx = i;
  }
  return calls;
}

// ===========================================================================
// A1. WP.org compliant plugin header: keys present AND non-empty
// ===========================================================================

const REQUIRED_PLUGIN_HEADER_KEYS = [
  'Plugin Name', 'Description', 'Version', 'Requires at least', 'Requires PHP', 'License', 'Text Domain',
];

function parsePluginHeader(phpText) {
  const commentMatch = /\/\*([\s\S]*?)\*\//.exec(phpText);
  if (!commentMatch) return null;
  const body = commentMatch[1];
  const fields = new Map();
  for (const line of body.split('\n')) {
    const m = /^[ \t]*\*?[ \t]*([A-Za-z][A-Za-z ]*?):[ \t]*(.*)$/.exec(line);
    if (m && m[1].length < 40) fields.set(m[1].trim(), m[2].replace(/\*\/\s*$/, '').trim());
  }
  return fields;
}

test('plugin header: groves-details.php carries all 7 required, non-empty WP.org header keys', () => {
  const text = readTextOrNull(PLUGIN_MAIN_FILE);
  assert.ok(text !== null, `plugins/groves-details/groves-details.php does not exist - checked ${REQUIRED_PLUGIN_HEADER_KEYS.length} required keys against nothing`);
  const fields = parsePluginHeader(text);
  assert.ok(fields, 'no leading block comment found to parse as a plugin header');
  const missing = REQUIRED_PLUGIN_HEADER_KEYS.filter((k) => !fields.has(k));
  const empty = REQUIRED_PLUGIN_HEADER_KEYS.filter((k) => fields.has(k) && fields.get(k).length === 0);
  assert.deepEqual(missing, [], `plugin header missing required keys (checked ${REQUIRED_PLUGIN_HEADER_KEYS.length}): ${missing.join(', ')}`);
  assert.deepEqual(empty, [], `plugin header keys present but empty: ${empty.join(', ')}`);
  assert.equal(fields.get('License'), 'GPL-2.0-or-later', `License must read exactly "GPL-2.0-or-later", got "${fields.get('License')}"`);
});

test('control rod: parsePluginHeader catches a missing key and an empty value, never silently', () => {
  const fixture = [
    '/**',
    ' * Plugin Name: Groves Details',
    ' * Description: ',
    ' * Version: 1.0.0',
    ' * Requires at least: 6.5',
    ' * Requires PHP: 8.1',
    ' * License: GPL-2.0-or-later',
    ' */',
  ].join('\n');
  const fields = parsePluginHeader(fixture);
  assert.ok(fields, 'sanity: the fixture must actually parse a header comment');
  assert.ok(!fields.has('Text Domain'), 'sanity: fixture must be missing Text Domain');
  assert.equal(fields.get('Description'), '', 'sanity: fixture must carry an empty Description value');
});

// ===========================================================================
// A2. Every PHP file in the repository opens with an ABSPATH guard before
// doing anything else. Repo-wide, not plugin-scoped: rung 2's two pattern
// files and functions.php already carry this guard, so - correctly - this
// assertion is checking behaviour that already holds, not behaviour a build
// still has to add. It is classed pins-existing-behavior for that reason.
// ===========================================================================

const ABSPATH_GUARD_RE = /^<\?php[ \t]*\r?\n[ \t]*if[ \t]*\([ \t]*![ \t]*defined\([ \t]*['"]ABSPATH['"][ \t]*\)[ \t]*\)[ \t]*\{[ \t]*\r?\n[ \t]*exit;[ \t]*\r?\n[ \t]*\}/;

function hasAbspathGuardFirst(text) {
  return ABSPATH_GUARD_RE.test(text.replace(/^﻿/, ''));
}

test('ABSPATH guard: every PHP file in the repository opens with it before anything else', () => {
  const phpFiles = walkFiles(REPO_ROOT, { excludeDirNames: ['.git', 'node_modules'] })
    .filter((p) => p.endsWith('.php'))
    .map((p) => ({ path: path.relative(REPO_ROOT, p), text: readTextOrNull(p) }))
    .filter((f) => f.text !== null);
  assert.ok(phpFiles.length > 0, 'ABSPATH scan examined zero PHP files repository-wide - vacuous pass forbidden');
  const offenders = phpFiles.filter((f) => !hasAbspathGuardFirst(f.text)).map((f) => f.path);
  assert.deepEqual(offenders, [], `PHP files missing a leading ABSPATH guard (scanned ${phpFiles.length} files): ${offenders.join(', ')}`);
});

test('control rod: hasAbspathGuardFirst catches a file with no guard, and passes a file with one', () => {
  const clean = '<?php\nif ( ! defined( \'ABSPATH\' ) ) {\n\texit;\n}\n\necho "later code";\n';
  const dirty = '<?php\necho "no guard at all";\n';
  const dirtyLate = '<?php\n\n// a comment before the guard\nif ( ! defined( \'ABSPATH\' ) ) {\n\texit;\n}\n';
  assert.equal(hasAbspathGuardFirst(clean), true, 'sanity: a guard as the very first statement must pass');
  assert.equal(hasAbspathGuardFirst(dirty), false, 'a file with no ABSPATH guard at all must be caught');
  assert.equal(hasAbspathGuardFirst(dirtyLate), false, 'a guard preceded by anything else (even a comment) must be caught: "before doing anything else" means first');
});

// ===========================================================================
// The plugin registers the "project" custom post type that rung 2's
// templates (archive-project.html, single-project.html) already address.
// ===========================================================================

function findPostTypeRegistration(text, slug) {
  const re = new RegExp(`register_post_type\\s*\\(\\s*['"]${slug}['"]`);
  return re.test(text);
}

test('plugin registers the "project" custom post type via register_post_type', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, so no register_post_type call can be examined');
  const found = files.some((f) => findPostTypeRegistration(f.text, 'project'));
  assert.ok(found, `register_post_type( 'project', ... ) not found across ${files.length} plugin PHP file(s)`);
});

test('control rod: findPostTypeRegistration catches the real call and rejects an unrelated one', () => {
  assert.equal(findPostTypeRegistration("register_post_type( 'project', $args );", 'project'), true);
  assert.equal(findPostTypeRegistration("register_post_type( 'testimonial', $args );", 'project'), false, 'sanity: a different slug must not satisfy the "project" requirement');
});

// ===========================================================================
// B3. Every register_setting call carries a sanitize_callback. Zero
// registrations found proves nothing about the ones that exist, so zero
// must fail, not pass quietly.
// ===========================================================================

function findRegisterSettingWithoutSanitizer(text) {
  const calls = extractCallArgs(stripPhpComments(text), 'register_setting');
  return { calls, violations: calls.filter((c) => !c.includes('sanitize_callback')) };
}

test('security: every register_setting( ) call carries a sanitize_callback', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, cannot examine register_setting calls');
  let total = 0;
  const violations = [];
  for (const f of files) {
    const { calls, violations: v } = findRegisterSettingWithoutSanitizer(f.text);
    total += calls.length;
    for (const bad of v) violations.push(`${f.path}: register_setting(${bad.slice(0, 60)}...)`);
  }
  assert.ok(total > 0, `found 0 register_setting( ) calls across ${files.length} plugin file(s) - a scan that found no registrations proves nothing about the ones that exist`);
  assert.deepEqual(violations, [], `register_setting( ) call(s) without a sanitize_callback (checked ${total} calls): ${violations.join('; ')}`);
});

test('control rod: findRegisterSettingWithoutSanitizer flags the call missing sanitize_callback, not the one that has it', () => {
  const text = `
    register_setting( 'grp', 'licence', array( 'sanitize_callback' => 'sanitize_text_field' ) );
    register_setting( 'grp', 'phone_a', array( 'type' => 'string' ) );
  `;
  const { calls, violations } = findRegisterSettingWithoutSanitizer(text);
  assert.equal(calls.length, 2, 'sanity: fixture must contain exactly 2 register_setting calls');
  assert.equal(violations.length, 1, `expected exactly 1 violation, got ${violations.length}`);
  assert.ok(violations[0].includes('phone_a'), 'the violation must be the phone_a registration, the one missing sanitize_callback');
});

// ===========================================================================
// B4. Escape at the sink: every echo / short-echo emission must pass
// through esc_html/esc_attr/esc_url/wp_kses(_post) or be a pure string
// literal. This proves an escaping call sits textually at the sink, never
// that the runtime value it wraps is actually safe.
// ===========================================================================

const ESCAPE_OR_SAFE_RE = /^(esc_html(_e)?|esc_attr(_e)?|esc_url(_raw)?|wp_kses(_post)?|esc_js|absint|intval|__|_e)\s*\(/;
const PURE_STRING_LITERAL_RE = /^(['"])(?:\\.|(?!\1).)*\1$/;

function findEmissionSites(text) {
  const stripped = stripPhpComments(text);
  const sites = [];
  const echoRe = /\becho\s+([^;]+);/g;
  let m;
  while ((m = echoRe.exec(stripped)) !== null) sites.push(m[1]);
  const shortRe = /<\?=\s*([^;?]+?)\s*\?>/g;
  while ((m = shortRe.exec(stripped)) !== null) sites.push(m[1]);
  return sites;
}

function isSafeEmission(expr) {
  const e = expr.trim();
  return ESCAPE_OR_SAFE_RE.test(e) || PURE_STRING_LITERAL_RE.test(e);
}

test('security: every emission site (echo / <?=) escapes appropriately or is a pure literal', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, cannot examine emission sites');
  let total = 0;
  const offenders = [];
  for (const f of files) {
    const sites = findEmissionSites(f.text);
    total += sites.length;
    for (const s of sites) if (!isSafeEmission(s)) offenders.push(`${f.path}: echo ${s.trim().slice(0, 60)}`);
  }
  assert.ok(total > 0, `found 0 emission sites across ${files.length} plugin file(s) - the block renders settings, so a scan finding no echo at all proves nothing`);
  assert.deepEqual(offenders, [], `unescaped emission site(s) - a textual scan, proving a call is present at the sink, not that the value is safe (checked ${total} sites): ${offenders.join('; ')}`);
});

test('control rod: isSafeEmission catches a raw variable echo, passes an escaped call and a plain string literal', () => {
  assert.equal(isSafeEmission('$licence'), false, 'a raw variable echoed with no escaping call must be caught');
  assert.equal(isSafeEmission('esc_html( $licence )'), true, 'sanity: esc_html-wrapped must pass');
  assert.equal(isSafeEmission('"Licence:"'), true, 'sanity: a pure string literal needs no escaping call');
});

// ===========================================================================
// B5. Nonce every state-changing handler. A function that reads $_POST or
// $_REQUEST is treated as state-changing; it must call wp_verify_nonce or
// check_admin_referer somewhere in its own body.
// ===========================================================================

function extractFunctions(text) {
  const results = [];
  const re = /function\s+([A-Za-z_][A-Za-z0-9_]*)\s*\([^)]*\)\s*\{/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const bodyStart = re.lastIndex;
    let depth = 1;
    let i = bodyStart;
    while (i < text.length && depth > 0) {
      if (text[i] === '{') depth += 1;
      else if (text[i] === '}') depth -= 1;
      i += 1;
    }
    results.push({ name: m[1], body: text.slice(bodyStart, Math.max(bodyStart, i - 1)) });
    re.lastIndex = i;
  }
  return results;
}

function findNonceViolations(text) {
  const fns = extractFunctions(stripPhpComments(text));
  const stateChanging = fns.filter((fn) => /\$_POST\b|\$_REQUEST\b/.test(fn.body));
  const violations = stateChanging.filter((fn) => !/wp_verify_nonce\s*\(|check_admin_referer\s*\(/.test(fn.body)).map((fn) => fn.name);
  return { stateChangingCount: stateChanging.length, violations };
}

test('security: every $_POST/$_REQUEST-handling function verifies a nonce', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, cannot examine state-changing handlers');
  let total = 0;
  const violations = [];
  for (const f of files) {
    const { stateChangingCount, violations: v } = findNonceViolations(f.text);
    total += stateChangingCount;
    for (const name of v) violations.push(`${f.path}: function ${name}()`);
  }
  assert.ok(total > 0, `found 0 functions reading $_POST/$_REQUEST across ${files.length} plugin file(s) - the settings form must handle a submission somewhere`);
  assert.deepEqual(violations, [], `handler(s) reading $_POST/$_REQUEST with no wp_verify_nonce/check_admin_referer call in the same function body (checked ${total} handler(s)): ${violations.join('; ')}`);
});

test('control rod: findNonceViolations catches an unverified $_POST handler, passes one that checks a nonce', () => {
  const text = `
    function groves_save_bad() {
      $x = $_POST['licence'];
      update_option( 'licence', $x );
    }
    function groves_save_good() {
      check_admin_referer( 'groves_save' );
      $x = $_POST['licence'];
      update_option( 'licence', $x );
    }
  `;
  const { stateChangingCount, violations } = findNonceViolations(text);
  assert.equal(stateChangingCount, 2, 'sanity: fixture must contain exactly 2 state-changing functions');
  assert.deepEqual(violations, ['groves_save_bad'], `expected only groves_save_bad flagged, got: ${violations.join(', ')}`);
});

// ===========================================================================
// B6. Capability check every admin path: any file that registers an admin
// page (add_options_page / add_menu_page / add_submenu_page) must also call
// current_user_can somewhere in that same file. File-scoped, a coarser
// heuristic than function-scoped, named honestly as such.
// ===========================================================================

function hasAdminPageWithoutCapabilityCheck(text) {
  const stripped = stripPhpComments(text);
  const registersAdminPage = /\badd_(options|menu|submenu)_page\s*\(/.test(stripped);
  if (!registersAdminPage) return null;
  return !/current_user_can\s*\(/.test(stripped);
}

test('security: every file registering an admin page also calls current_user_can somewhere in it', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, cannot examine admin page registrations');
  const withAdminPages = files.filter((f) => hasAdminPageWithoutCapabilityCheck(f.text) !== null);
  assert.ok(withAdminPages.length > 0, `found 0 files registering an admin page across ${files.length} plugin file(s) - the licence/county/phone settings need an admin screen`);
  const offenders = withAdminPages.filter((f) => hasAdminPageWithoutCapabilityCheck(f.text) === true).map((f) => f.path);
  assert.deepEqual(offenders, [], `admin page registered with no current_user_can( ) call anywhere in the same file (checked ${withAdminPages.length} file(s) with a page registration): ${offenders.join(', ')}`);
});

test('control rod: hasAdminPageWithoutCapabilityCheck catches a page with no check, passes one that has it, ignores a file with neither', () => {
  const bad = "add_options_page( 'Groves', 'Groves', 'manage_options', 'groves', 'groves_render' );";
  const good = "add_options_page( 'Groves', 'Groves', 'manage_options', 'groves', 'groves_render' );\nif ( ! current_user_can( 'manage_options' ) ) return;";
  const neither = "function groves_helper() { return 1; }";
  assert.equal(hasAdminPageWithoutCapabilityCheck(bad), true, 'a page registration with no current_user_can anywhere must be caught');
  assert.equal(hasAdminPageWithoutCapabilityCheck(good), false, 'sanity: a page registration plus a capability check must pass');
  assert.equal(hasAdminPageWithoutCapabilityCheck(neither), null, 'a file that registers no admin page at all is not applicable to this rule');
});

// ===========================================================================
// B7. No SQL built by string concatenation. If $wpdb appears at all in a
// file, every direct query call ($wpdb->query/get_results/get_var/get_row/
// get_col) must contain a ->prepare( call somewhere in its argument. A call
// with no "prepare(" anywhere in its arguments is flagged; the presence of
// $wpdb->prepare is not itself proof the placeholders are used correctly,
// only that the file is not handing raw SQL to a query method.
// ===========================================================================

const WPDB_QUERY_METHODS = ['query', 'get_results', 'get_var', 'get_row', 'get_col'];

function findSqlConcatenationViolations(text) {
  const stripped = stripPhpComments(text);
  const applicable = stripped.includes('$wpdb');
  const calls = [];
  for (const method of WPDB_QUERY_METHODS) calls.push(...extractCallArgs(stripped, `$wpdb->${method}`));
  const violations = calls.filter((c) => !/\bprepare\s*\(/.test(c));
  return { applicable, callCount: calls.length, violations };
}

test('security: every $wpdb query call uses ->prepare(), if $wpdb is used at all', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, cannot examine $wpdb usage');
  const offenders = [];
  let callsChecked = 0;
  let filesUsingWpdb = 0;
  for (const f of files) {
    const { applicable, callCount, violations } = findSqlConcatenationViolations(f.text);
    if (applicable) filesUsingWpdb += 1;
    callsChecked += callCount;
    for (const bad of violations) offenders.push(`${f.path}: unprepared call ${bad.slice(0, 60)}`);
  }
  assert.deepEqual(offenders, [], `$wpdb query call(s) with no ->prepare( anywhere in their arguments (${filesUsingWpdb} file(s) reference $wpdb, ${callsChecked} query call(s) checked): ${offenders.join('; ')}`);
});

test('control rod: findSqlConcatenationViolations catches a raw concatenated query, passes a prepared one, and is inapplicable with no $wpdb at all', () => {
  const raw = "global $wpdb; $wpdb->query( \"SELECT * FROM x WHERE id = \" . $id );";
  const prepared = "global $wpdb; $wpdb->query( $wpdb->prepare( 'SELECT * FROM x WHERE id = %d', $id ) );";
  const none = "function groves_helper() { return get_option( 'licence' ); }";
  const rawResult = findSqlConcatenationViolations(raw);
  assert.equal(rawResult.applicable, true, 'sanity: fixture references $wpdb');
  assert.equal(rawResult.violations.length, 1, 'a query call with no prepare( anywhere must be caught');
  const preparedResult = findSqlConcatenationViolations(prepared);
  assert.deepEqual(preparedResult.violations, [], 'sanity: a call wrapping its SQL in $wpdb->prepare( ) must not be flagged');
  const noneResult = findSqlConcatenationViolations(none);
  assert.equal(noneResult.applicable, false, 'a file that never references $wpdb is not applicable to this rule');
  assert.deepEqual(noneResult.violations, [], 'sanity: an inapplicable file must report zero violations, not fail by omission');
});

// ===========================================================================
// E15. Single source of truth: the licence number and both phone numbers
// each appear at most once across the PLUGIN's own PHP, scoped to
// plugins/groves-details only. Rung 2's theme templates legitimately still
// carry these values (they were shipped there before this rung existed);
// this assertion is deliberately narrow to the plugin, where a duplicated
// literal would be the actual defect this rung exists to remove.
// ===========================================================================

function countLiteralOccurrences(files, literal) {
  let count = 0;
  for (const f of files) {
    const stripped = stripPhpComments(f.text);
    let idx = 0;
    while ((idx = stripped.indexOf(literal, idx)) !== -1) {
      count += 1;
      idx += literal.length;
    }
  }
  return count;
}

test('single source of truth: licence number 1052930 appears at most once across plugins/groves-details PHP (scoped to the plugin, not the theme)', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, cannot check for duplication');
  const count = countLiteralOccurrences(files, LICENCE);
  assert.ok(count <= 1, `"${LICENCE}" appears ${count} times across ${files.length} plugin PHP file(s), scoped to plugins/groves-details only - at most 1 permitted, a duplicate is the defect this rung removes`);
});

test('single source of truth: each phone number appears at most once across plugins/groves-details PHP (scoped to the plugin, not the theme)', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, cannot check for duplication');
  const countA = countLiteralOccurrences(files, PHONE_A);
  const countB = countLiteralOccurrences(files, PHONE_B);
  assert.ok(countA <= 1, `"${PHONE_A}" appears ${countA} times across ${files.length} plugin PHP file(s), scoped to plugins/groves-details only - at most 1 permitted`);
  assert.ok(countB <= 1, `"${PHONE_B}" appears ${countB} times across ${files.length} plugin PHP file(s), scoped to plugins/groves-details only - at most 1 permitted`);
});

test('control rod: countLiteralOccurrences counts a duplicate and a singleton correctly, in memory only', () => {
  const duplicated = [{ path: 'a.php', text: `echo '${LICENCE}';` }, { path: 'b.php', text: `$default = '${LICENCE}';` }];
  const singleton = [{ path: 'a.php', text: `echo '${LICENCE}';` }];
  assert.equal(countLiteralOccurrences(duplicated, LICENCE), 2, 'sanity: the fixture must actually count 2 occurrences across 2 files, or this control rod proves nothing');
  assert.equal(countLiteralOccurrences(singleton, LICENCE), 1, 'sanity: a single occurrence must count as 1, which the real test then permits');
});

test('control rod: extractCallArgs returns the full balanced argument text even with nested parens', () => {
  const text = "register_setting( 'grp', 'licence', array( 'sanitize_callback' => 'sanitize_text_field', 'default' => trim( 'x' ) ) );";
  const calls = extractCallArgs(text, 'register_setting');
  assert.equal(calls.length, 1, 'sanity: fixture must contain exactly 1 register_setting call');
  assert.ok(calls[0].includes("trim( 'x' )"), 'the extractor must not stop at the first inner close-paren; it must return the whole balanced argument list');
  assert.ok(calls[0].includes('sanitize_callback'), 'the extractor must capture the full call including the nested array');
});

// RUNG 3 ROD CORRECTION: the scanners above never strip PHP comments, so a
// comment mentioning a call is a false positive against correct code, and a
// comment mentioning a check (current_user_can, prepare) can silently
// satisfy a rule with no real call anywhere. Rods below fail today; a later
// cell strips comments. Each rod covers /* */, /** */, //, and # forms.
test('control rod: findRegisterSettingWithoutSanitizer ignores register_setting( ) mentions inside /* */, /** */, //, and # comments', () => { const text = "/* register_setting( 'g', 'a', array() ); */\n/** register_setting( 'g', 'b', array() ); */\n// register_setting( 'g', 'c', array() );\n# register_setting( 'g', 'd', array() );\nregister_setting( 'g', 'real', array( 'sanitize_callback' => 'f' ) );"; const { calls, violations } = findRegisterSettingWithoutSanitizer(text); assert.equal(calls.length, 1, `comment-only mentions must not count as calls, found ${calls.length}, expected 1 real call`); assert.deepEqual(violations, [], 'the one real call carries a sanitize_callback and must not be flagged'); });
test('control rod: findEmissionSites ignores echo mentions inside /* */, /** */, //, and # comments', () => { const text = "/* echo $unsafe_a; */\n/** echo $unsafe_b; */\n// echo $unsafe_c;\n# echo $unsafe_d;\necho esc_html( $safe );"; const sites = findEmissionSites(text); assert.equal(sites.length, 1, `comment-only echo mentions must not count as emission sites, found ${sites.length}, expected 1`); assert.equal(isSafeEmission(sites[0].trim()), true, 'sanity: the one real site is the escaped echo'); });
test('control rod: findNonceViolations does not count $_POST/$_REQUEST mentions inside /* */, /** */, //, and # comments as state-changing', () => { const text = "function a() {\n  /* $_POST is only discussed here */\n  return true;\n}\nfunction b() {\n  /** $_POST is only discussed here */\n  return true;\n}\nfunction c() {\n  // $_POST is only discussed here\n  return true;\n}\nfunction d() {\n  # $_REQUEST is only discussed here\n  return true;\n}"; const { stateChangingCount, violations } = findNonceViolations(text); assert.equal(stateChangingCount, 0, `comment-only $_POST/$_REQUEST mentions must not count as state-changing, found ${stateChangingCount}`); assert.deepEqual(violations, [], 'no function here really reads $_POST/$_REQUEST'); });
test('control rod: hasAdminPageWithoutCapabilityCheck does not accept a current_user_can( ) mention inside /* */, /** */, //, and # comments as a real check', () => { const text = "/* current_user_can( 'manage_options' ) discussed here */\n/** current_user_can( 'manage_options' ) discussed here */\n// current_user_can( 'manage_options' ) discussed here\n# current_user_can( 'manage_options' ) discussed here\nadd_options_page( 'G', 'G', 'manage_options', 'g', 'r' );"; assert.equal(hasAdminPageWithoutCapabilityCheck(text), true, 'a current_user_can( ) mention only inside comments must not satisfy the capability-check requirement - this file has no real one'); });
test('control rod: findSqlConcatenationViolations ignores $wpdb mentions inside /* */, /** */, //, and # comments', () => { const text = "/* $wpdb->query( 'SELECT 1' ); */\n/** $wpdb->query( 'SELECT 1' ); */\n// $wpdb->query( 'SELECT 1' );\n# $wpdb->query( 'SELECT 1' );\nfunction f() { return get_option( 'x' ); }"; const { applicable, callCount, violations } = findSqlConcatenationViolations(text); assert.equal(applicable, false, 'a file that only mentions $wpdb inside comments never really uses it'); assert.equal(callCount, 0, `comment-only $wpdb->query( ) mentions must not count as real calls, found ${callCount}`); assert.deepEqual(violations, []); });
test('control rod: countLiteralOccurrences ignores licence mentions inside /* */, /** */, //, and # comments, and reports zero for an all-comment file', () => { const mixed = [{ path: 'a.php', text: "/* 1052930 */\n/** 1052930 */\n// 1052930\n# 1052930\n$x = '1052930';" }]; assert.equal(countLiteralOccurrences(mixed, LICENCE), 1, 'comment mentions must not inflate the count past the one real literal'); const onlyComments = [{ path: 'b.php', text: "/* 1052930 */\n// 1052930\n# 1052930" }]; assert.equal(countLiteralOccurrences(onlyComments, LICENCE), 0, 'an all-comment file must report zero real occurrences, not a false duplicate'); });
test('control rod: a "//" or "/*" sequence inside a PHP string literal is not a comment - a real register_setting( ) call after it is still found', () => { const text = "$u = 'https://example.com/settings'; $n = 'contains /* an unmatched marker'; register_setting( 'g', 'real', array( 'sanitize_callback' => 'f' ) );"; const { calls, violations } = findRegisterSettingWithoutSanitizer(text); assert.equal(calls.length, 1, `a "//" or "/*" inside a string literal must not be treated as a comment start that eats the real call after it, found ${calls.length}`); assert.deepEqual(violations, []); });
test('control rod: a trailing comment does not eat the real code sharing its line, and an all-comment register_setting( ) file reports zero real calls', () => { const withComments = "// register_setting( ) note\nregister_setting( 'g', 'real', array( 'sanitize_callback' => 'f' ) ); // trailing register_setting( ) note\n# also register_setting( ) mentioned here"; assert.equal(findRegisterSettingWithoutSanitizer(withComments).calls.length, 1, 'the real call must be found exactly once, neither eaten by nor double counted with the surrounding comments'); const allComments = "/* register_setting( 'g', 'a', array() ); */\n// register_setting( 'g', 'b', array() );\n# register_setting( 'g', 'c', array() );"; assert.equal(findRegisterSettingWithoutSanitizer(allComments).calls.length, 0, 'a file whose only register_setting( ) mentions are inside comments must report zero real calls, never a false pass'); });
