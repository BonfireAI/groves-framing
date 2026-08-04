// Rod for RUNG 3 (RED): lifecycle. Two defects were found by an earlier
// adversarial pass, fixed, then reintroduced when a later cell rewrote the
// plugin file - because neither fix was ever turned into an assertion. This
// file is that missing memory. Do not fix the plugin here; a later cell does.
//
// THE CONSTRAINT: there is no PHP on this machine and there never will be.
// Every scanner below is static text analysis over PHP source, not
// execution. A scanner that finds a call textually present at a sink has
// proved the call is present; it has not proved the runtime behaviour is
// correct. Every assertion message that reports a scan result says so.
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

function collectPluginPhpFiles() {
  return walkFiles(PLUGIN_DIR)
    .filter((p) => p.endsWith('.php'))
    .map((p) => ({ path: path.relative(REPO_ROOT, p), text: readTextOrNull(p) }))
    .filter((f) => f.text !== null);
}

// Strips /* */, /** */, //, and # PHP comments before a scanner runs a
// textual match, so a mention inside a comment is never counted as the real
// thing. Single- and double-quoted strings are matched first and returned
// untouched, so a "//" or "/*" inside a string literal is never treated as a
// comment start. Every other matched span (a real comment) is blanked to
// spaces, character for character, so newlines survive untouched.
const PHP_TOKEN_RE = /("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])*')|(\/\*[\s\S]*?\*\/)|(\/\/[^\n]*)|(#[^\n]*)/g;
function stripPhpComments(text) {
  return text.replace(PHP_TOKEN_RE, (m, dq, sq) => (dq || sq ? m : m.replace(/[^\n]/g, ' ')));
}

// Function-body extractor: finds every top-level `function name( ... ) {`
// and returns its name plus the balanced-brace body text, so a scanner can
// examine what one function actually does rather than the whole file.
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

// ===========================================================================
// DEFECT 1 - settings registered on 'admin_init', which never fires on a
// front end request. register_setting() installs the default_option_{name}
// filter; without it, get_option() on a fresh install returns nothing on
// the front end and the licence block renders empty. The correct hook is
// 'init', which fires on every request type.
//
// Matching is on the exact hook-name string extracted from the add_action(
// ) call, never a substring test - "admin_init" contains "init" and a
// substring check would silently accept the defect it exists to catch.
//
// A function is treated as a "registration function" only if its own body
// calls register_setting( ) directly. A save handler that reads $_POST and
// calls update_option( ) is a different job and correctly stays on
// 'admin_init' - it only ever needs to run on a wp-admin POST. Because the
// two are told apart by what the function BODY does (calls register_setting
// vs reads $_POST), a save handler never enters the registration-function
// set at all, so it can never be flagged by this rule regardless of which
// hook it is wired to.
// ===========================================================================

function findAddActions(strippedText) {
  const re = /add_action\s*\(\s*(['"])([^'"]+)\1\s*,\s*(['"])([^'"]+)\3/g;
  const out = [];
  let m;
  while ((m = re.exec(strippedText)) !== null) {
    out.push({ hook: m[2], callback: m[4] });
  }
  return out;
}

function findSettingsRegistrationHookViolations(text) {
  const stripped = stripPhpComments(text);
  const fns = extractFunctions(stripped);
  const actions = findAddActions(stripped);
  const registrationFns = fns.filter((fn) => /register_setting\s*\(/.test(fn.body));
  const violations = [];
  for (const fn of registrationFns) {
    const hooksForFn = actions.filter((a) => a.callback === fn.name).map((a) => a.hook);
    if (hooksForFn.length === 0) {
      violations.push(
        `${fn.name}(): calls register_setting() but no add_action() wires it to any hook at all - defaults never install`
      );
      continue;
    }
    // Exact string match against 'init', not a substring/regex test against
    // the word "init" - "admin_init" must not slip through as a false pass.
    const badHooks = hooksForFn.filter((h) => h !== 'init');
    if (badHooks.length > 0) {
      violations.push(
        `${fn.name}(): register_setting() is wired to hook(s) [${badHooks.join(', ')}], not 'init' - ` +
          `register_setting() must run on 'init' (fires on front end, admin, REST and WP-CLI requests) so its ` +
          `default_option_* filter exists before the first front end request, not only after an administrator ` +
          `has loaded wp-admin at least once`
      );
    }
  }
  return { addActionCount: actions.length, registrationFnCount: registrationFns.length, violations };
}

test('lifecycle: the function that calls register_setting() is registered on init, which fires on front end requests, not admin_init', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet');
  let addActionCount = 0;
  let registrationFnCount = 0;
  const violations = [];
  for (const f of files) {
    const r = findSettingsRegistrationHookViolations(f.text);
    addActionCount += r.addActionCount;
    registrationFnCount += r.registrationFnCount;
    for (const v of r.violations) violations.push(`${f.path}: ${v}`);
  }
  assert.ok(
    addActionCount > 0,
    `found 0 add_action() registrations across ${files.length} plugin file(s) - a scan that examined zero ` +
      'registrations proves nothing about the hooks in use and must fail, not pass quietly'
  );
  assert.ok(
    registrationFnCount > 0,
    `found 0 functions calling register_setting() across ${files.length} plugin file(s) - the licence, phone ` +
      'and county settings must be registered somewhere for this check to mean anything'
  );
  assert.deepEqual(
    violations,
    [],
    'this is a static text scan proving which hook string a call is textually wired to, not a running WordPress ' +
      `request cycle. Violation(s) (examined ${registrationFnCount} registration function(s) across ` +
      `${addActionCount} add_action() call(s)): ${violations.join('; ')}`
  );
});

test('control rod: findSettingsRegistrationHookViolations catches admin_init, passes init, and never flags a $_POST save handler even on admin_init', () => {
  const fixture = `
    function groves_reg_bad() {
      register_setting( 'grp', 'a', array( 'sanitize_callback' => 'sanitize_text_field' ) );
    }
    add_action( 'admin_init', 'groves_reg_bad' );

    function groves_save_handler() {
      check_admin_referer( 'grp_save' );
      if ( isset( $_POST['a'] ) ) {
        update_option( 'a', sanitize_text_field( wp_unslash( $_POST['a'] ) ) );
      }
    }
    add_action( 'admin_init', 'groves_save_handler' );
  `;
  const result = findSettingsRegistrationHookViolations(fixture);
  assert.equal(result.registrationFnCount, 1, 'sanity: exactly one function in the fixture calls register_setting()');
  assert.equal(result.violations.length, 1, `expected exactly 1 violation (the admin_init registration), got ${result.violations.length}`);
  assert.ok(result.violations[0].includes('groves_reg_bad'), 'the flagged function must be groves_reg_bad, the registration wired to admin_init');
  assert.ok(!result.violations.join(' ').includes('groves_save_handler'), 'groves_save_handler reads $_POST and never calls register_setting() - it must never be flagged, even though it too sits on admin_init');

  const fixed = fixture.replace("add_action( 'admin_init', 'groves_reg_bad' );", "add_action( 'init', 'groves_reg_bad' );");
  const fixedResult = findSettingsRegistrationHookViolations(fixed);
  assert.deepEqual(fixedResult.violations, [], 'sanity: the same registration wired to init instead of admin_init must pass with zero violations');
});

test('control rod: findSettingsRegistrationHookViolations ignores add_action/register_setting mentions inside comments', () => {
  const fixture = `
    /* add_action( 'init', 'ignored_a' ); */
    /** register_setting( 'g', 'ignored_b' ) mentioned in a docblock */
    // add_action( 'admin_init', 'ignored_c' );
    # register_setting( 'g', 'ignored_d' ) mentioned here too

    function groves_reg_real() {
      register_setting( 'grp', 'real', array( 'sanitize_callback' => 'sanitize_text_field' ) );
    }
    add_action( 'admin_init', 'groves_reg_real' );
  `;
  const result = findSettingsRegistrationHookViolations(fixture);
  assert.equal(result.registrationFnCount, 1, `comment-only register_setting() mentions must not count, found ${result.registrationFnCount}`);
  assert.equal(result.violations.length, 1, 'the one real registration, on admin_init, must still be caught');
  assert.ok(result.violations[0].includes('groves_reg_real'));
});

test('control rod: a scan of zero add_action() registrations reports addActionCount 0, which the real assertion above must reject rather than pass vacuously', () => {
  const empty = '<?php\n// nothing here calls add_action at all\n';
  const result = findSettingsRegistrationHookViolations(empty);
  assert.equal(result.addActionCount, 0, 'sanity: the fixture truly wires nothing');
  assert.deepEqual(result.violations, [], 'sanity: zero registrations means zero violations found, which is exactly why the real test additionally asserts addActionCount > 0 instead of trusting an empty violations array');
  assert.throws(
    () => assert.ok(result.addActionCount > 0, 'found 0 add_action() registrations - a scan that examined nothing must fail'),
    /found 0 add_action/,
    'the denominator guard used by the real assertion must actually throw on a zero-registration scan, proving it is load-bearing and not decorative'
  );
});

// ===========================================================================
// DEFECT 2 - a tel: href built from unvalidated option data. The value
// reaching render.php is not guaranteed well formed: a direct database
// edit, a migration, or cache skew can all set an option outside the save
// handler's sanitize_callback. esc_url() only escapes what is already
// there; it cannot repair a malformed phone number, and its presence must
// not be accepted as evidence that the value was validated. Validation and
// escaping are different jobs.
// ===========================================================================

const TEL_CONCAT_RE = /['"]tel:['"]\s*\.\s*\$([A-Za-z_][A-Za-z0-9_]*)/g;
// Deliberately excludes esc_url/esc_html/absint/etc: an escaping call at the
// sink proves nothing about whether the value was ever validated.
const VALIDATION_CALL_NAMES = ['preg_match', 'ctype_digit', 'is_numeric', 'filter_var', 'strlen'];
const VALIDATION_WINDOW_CHARS = 400;

function findTelLinkViolations(text) {
  const stripped = stripPhpComments(text);
  const sites = [];
  let m;
  TEL_CONCAT_RE.lastIndex = 0;
  while ((m = TEL_CONCAT_RE.exec(stripped)) !== null) {
    const varName = m[1];
    const windowStart = Math.max(0, m.index - VALIDATION_WINDOW_CHARS);
    const before = stripped.slice(windowStart, m.index);
    const validationRe = new RegExp(`\\b(?:${VALIDATION_CALL_NAMES.join('|')})\\s*\\([^;]*\\$${varName}\\b`);
    const validated = validationRe.test(before);
    sites.push({ varName, index: m.index, validated });
  }
  return { sites, violations: sites.filter((s) => !s.validated) };
}

test('lifecycle: every tel: link built from an option value is validated at the render sink, not merely escaped', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet');
  let siteCount = 0;
  const violations = [];
  for (const f of files) {
    const r = findTelLinkViolations(f.text);
    siteCount += r.sites.length;
    for (const s of r.violations) {
      violations.push(`${f.path}: 'tel:' . $${s.varName} at offset ${s.index} has no preceding preg_match/ctype_digit/is_numeric/filter_var/strlen check on $${s.varName}`);
    }
  }
  assert.ok(
    siteCount > 0,
    `found 0 'tel:' concatenation sites across ${files.length} plugin file(s) - the block renders two phone ` +
      'numbers as tel: links, so a scan finding none proves nothing and must fail, not pass quietly'
  );
  assert.deepEqual(
    violations,
    [],
    'this is a static text scan proving no validation call textually precedes the tel: concatenation within ' +
      `${VALIDATION_WINDOW_CHARS} characters; it cannot run WordPress and does not prove a well-formed value ` +
      `reaches the sink at runtime. esc_url() alone does not satisfy this check - escaping is not validation. ` +
      `Violation(s) (examined ${siteCount} tel: site(s)): ${violations.join('; ')}`
  );
});

test('control rod: findTelLinkViolations catches an unguarded tel: link and passes one built after a format check', () => {
  const unguarded = `
    <a href="<?php echo esc_url( 'tel:' . $phone_primary ); ?>">
  `;
  const unguardedResult = findTelLinkViolations(unguarded);
  assert.equal(unguardedResult.sites.length, 1, 'sanity: fixture contains exactly one tel: concatenation');
  assert.equal(unguardedResult.violations.length, 1, 'a tel: link with no preceding validation call must be caught, even though esc_url() wraps it');

  const guarded = `
    <?php if ( preg_match( '/^[0-9()+\\-. ]{7,20}$/', $phone_primary ) ) : ?>
    <a href="<?php echo esc_url( 'tel:' . $phone_primary ); ?>">
    <?php endif; ?>
  `;
  const guardedResult = findTelLinkViolations(guarded);
  assert.equal(guardedResult.sites.length, 1, 'sanity: fixture still contains exactly one tel: concatenation');
  assert.deepEqual(guardedResult.violations, [], 'a tel: link built only after a preg_match() format check on the same variable must pass');
});

test('control rod: findTelLinkViolations is not satisfied by esc_url() alone, and does not confuse a check on a different variable with a check on the one being linked', () => {
  const escapedOnlyNoValidation = `<a href="<?php echo esc_url( 'tel:' . $phone_secondary ); ?>">`;
  const result = findTelLinkViolations(escapedOnlyNoValidation);
  assert.equal(result.violations.length, 1, 'esc_url() wrapping the concatenation must not be accepted as validation evidence');

  const wrongVariableChecked = `
    <?php if ( preg_match( '/^[0-9]{7,15}$/', $phone_primary ) ) : ?>
    <a href="<?php echo esc_url( 'tel:' . $phone_secondary ); ?>">
    <?php endif; ?>
  `;
  const wrongVarResult = findTelLinkViolations(wrongVariableChecked);
  assert.equal(wrongVarResult.violations.length, 1, 'a validation call on $phone_primary must not count as validation for the $phone_secondary link built nearby - the variable names must match');
});

test('control rod: findTelLinkViolations ignores tel: / preg_match mentions inside comments', () => {
  const fixture = `
    /* echo esc_url( 'tel:' . $ignored_a ); */
    // echo esc_url( 'tel:' . $ignored_b );
    # echo esc_url( 'tel:' . $ignored_c );
    <?php if ( preg_match( '/^[0-9]{7,15}$/', $phone_primary ) ) : ?>
    <a href="<?php echo esc_url( 'tel:' . $phone_primary ); ?>">
    <?php endif; ?>
  `;
  const result = findTelLinkViolations(fixture);
  assert.equal(result.sites.length, 1, `comment-only tel: mentions must not count as real render sites, found ${result.sites.length}`);
  assert.deepEqual(result.violations, [], 'the one real site, guarded by a real preceding preg_match(), must pass');
});

test('control rod: a scan of zero tel: render sites reports siteCount 0, which the real assertion above must reject rather than pass vacuously', () => {
  const empty = '<?php\n// nothing here builds a tel: link at all\n';
  const result = findTelLinkViolations(empty);
  assert.equal(result.sites.length, 0, 'sanity: the fixture truly builds no tel: link');
  assert.throws(
    () => assert.ok(result.sites.length > 0, "found 0 'tel:' concatenation sites - a scan that examined nothing must fail"),
    /found 0 'tel:'/,
    'the denominator guard used by the real assertion must actually throw on a zero-site scan, proving it is load-bearing and not decorative'
  );
});
