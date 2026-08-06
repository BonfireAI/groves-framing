// Rod for the project record (RED), STRUCTURAL half only.
//
// The real rod for this rung is tests-live/project-record.test.mjs, which
// measures what the running stack actually answers: the six trade terms over
// REST, the three meta keys in the collection schema, the taxonomy attached
// to the project post type, and the trade url resolving against a
// must-not-exist control. Nothing that CAN be measured on the served site
// belongs in this file.
//
// Exactly one thing in this rung cannot be measured that way.
// 'add_post_type_support( project, custom-fields )' has no unauthenticated
// HTTP surface at all: the REST types endpoint does not expose 'supports' in
// view context, so there is no served response, no markup and no header that
// differs whether the call is present or absent. The assertion below is
// therefore labelled STRUCTURAL and it is honest about what it proves: that
// the call is textually present at the declaration site, outside comments.
// It does not prove the runtime behaviour. The RENDERED consequence, block
// bindings on a project template resolving to real meta values instead of
// placeholder text, is rung R3's contract and is measured there, on the
// served page, where it has a visible form.
//
// THE CONSTRAINT this file inherits: there is no PHP on this machine and
// there never will be. Every scanner here is static text analysis over PHP
// source, not execution.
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

const PROJECT_POST_TYPE = 'project';
const CUSTOM_FIELDS_SUPPORT = 'custom-fields';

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

// The whole plugin directory is scanned, never one named file. Where the
// declaration lives is the implementer's choice; that it exists once, outside
// comments, is the contract.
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

// ---------------------------------------------------------------------------
// Scanners, both control-rodded at the bottom of this file.
// ---------------------------------------------------------------------------

function supportCalls(files, postType, support) {
  const re = new RegExp(`add_post_type_support\\s*\\(\\s*(['"])${postType}\\1\\s*,\\s*(['"])${support}\\2\\s*[,)]`);
  return files.filter((f) => re.test(stripPhpComments(f.text))).map((f) => f.path);
}

function postTypeRegistrations(files, postType) {
  const re = new RegExp(`register_post_type\\s*\\(\\s*(['"])${postType}\\1`, 'g');
  const hits = [];
  for (const f of files) {
    const matches = stripPhpComments(f.text).match(re);
    if (matches !== null) hits.push({ path: f.path, count: matches.length });
  }
  return hits;
}

// ---------------------------------------------------------------------------
// The assertions.
// ---------------------------------------------------------------------------

test('project record STRUCTURAL pin: the plugin source declares add_post_type_support for project and custom-fields, which is a DECLARATION and not a rendered consequence, because no unauthenticated HTTP surface exposes post type supports at all; the rendered consequence, block bindings resolving to real meta instead of placeholder text, is rung R3s contract and is measured there', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, `CONTRACT: the plugin directory carries PHP source to scan. WORLD: ${path.relative(REPO_ROOT, PLUGIN_DIR)} yielded ${files.length} readable PHP file(s). FAILURE: a scan over zero files finds zero defects and reports green, which is not a measurement.`);
  const declaring = supportCalls(files, PROJECT_POST_TYPE, CUSTOM_FIELDS_SUPPORT);
  assert.ok(
    declaring.length > 0,
    `CONTRACT: the plugin declares add_post_type_support( '${PROJECT_POST_TYPE}', '${CUSTOM_FIELDS_SUPPORT}' ) so the project post type carries the custom fields support its meta keys and its editor depend on. WORLD: scanned ${files.length} plugin PHP file(s) (${files.map((f) => f.path).join(', ')}) with comments stripped, ${declaring.length} of ${files.length} carry that call. FAILURE: the support is not declared anywhere, so a project cannot carry custom fields. This assertion is STRUCTURAL: it proves the call is textually present, it does not execute PHP and it does not prove the runtime effect, because the REST types endpoint does not expose 'supports' in view context and no served response differs whether the call is present or absent.`,
  );
  assert.equal(
    declaring.length,
    1,
    `CONTRACT: the support is declared exactly once, so two files cannot drift apart over what the project post type supports. WORLD: scanned ${files.length} plugin PHP file(s), ${declaring.length} carry the call: ${declaring.join(', ')}. FAILURE: more than one declaration site means the next reader must decide which one is authoritative.`,
  );
});

test('project record: the project post type is registered exactly once across every plugin PHP file, so the project record does not stand up a second competing registration of a post type that already exists', () => {
  const files = collectPluginPhpFiles();
  assert.ok(files.length > 0, `CONTRACT: the plugin directory carries PHP source to scan. WORLD: ${path.relative(REPO_ROOT, PLUGIN_DIR)} yielded ${files.length} readable PHP file(s). FAILURE: a scan over zero files finds zero defects and reports green, which is not a measurement.`);
  const hits = postTypeRegistrations(files, PROJECT_POST_TYPE);
  const total = hits.reduce((n, h) => n + h.count, 0);
  assert.equal(
    total,
    1,
    `CONTRACT: register_post_type( '${PROJECT_POST_TYPE}', ... ) appears exactly once across the plugin, because the post type already exists and this rung attaches a taxonomy and meta to it rather than creating it again. WORLD: scanned ${files.length} plugin PHP file(s) (${files.map((f) => f.path).join(', ')}) with comments stripped and found ${total} registration(s) across ${hits.length} file(s): ${hits.length === 0 ? 'none' : hits.map((h) => `${h.path} x${h.count}`).join(', ')}. FAILURE: a second registration silently overrides the first at runtime, and whichever loses is invisible until an archive or a rewrite quietly changes shape.`,
  );
});

test('control rod: the custom-fields support scanner and the register_post_type counter each catch a defective fixture, pass a correct one, and never count a match that lives inside a PHP comment', () => {
  const correct = [{ path: 'fixture/a.php', text: "<?php\nadd_post_type_support( 'project', 'custom-fields' );\nregister_post_type( 'project', array() );\n" }];
  assert.deepEqual(supportCalls(correct, PROJECT_POST_TYPE, CUSTOM_FIELDS_SUPPORT), ['fixture/a.php'], 'sanity: a real call must be found, or the assertion above would fail on a correct tree and could never be satisfied');
  assert.deepEqual(postTypeRegistrations(correct, PROJECT_POST_TYPE), [{ path: 'fixture/a.php', count: 1 }], 'sanity: one real registration must be counted as one');

  const absent = [{ path: 'fixture/b.php', text: "<?php\nregister_post_type( 'project', array( 'supports' => array( 'title' ) ) );\n" }];
  assert.deepEqual(supportCalls(absent, PROJECT_POST_TYPE, CUSTOM_FIELDS_SUPPORT), [], 'todays real shape, a project post type with no custom fields support declared anywhere, must be caught and must not be inferred from a supports array that does not name it');

  const wrongType = [{ path: 'fixture/c.php', text: "<?php\nadd_post_type_support( 'post', 'custom-fields' );\n" }];
  assert.deepEqual(supportCalls(wrongType, PROJECT_POST_TYPE, CUSTOM_FIELDS_SUPPORT), [], 'the support declared on a DIFFERENT post type must not be counted for project, or the scanner would pass on a call that does nothing for this rung');

  const wrongSupport = [{ path: 'fixture/d.php', text: "<?php\nadd_post_type_support( 'project', 'excerpt' );\n" }];
  assert.deepEqual(supportCalls(wrongSupport, PROJECT_POST_TYPE, CUSTOM_FIELDS_SUPPORT), [], 'some other support declared on project must not be counted as custom fields');

  const commented = [{ path: 'fixture/e.php', text: "<?php\n// add_post_type_support( 'project', 'custom-fields' );\n/* register_post_type( 'project', array() ); */\n# add_post_type_support( 'project', 'custom-fields' );\n" }];
  assert.deepEqual(supportCalls(commented, PROJECT_POST_TYPE, CUSTOM_FIELDS_SUPPORT), [], 'a call that exists only inside a comment declares nothing and must never be counted as the real thing');
  assert.deepEqual(postTypeRegistrations(commented, PROJECT_POST_TYPE), [], 'a registration that exists only inside a comment must never be counted either');

  const doubled = [
    { path: 'fixture/f.php', text: "<?php\nregister_post_type( 'project', array() );\n" },
    { path: 'fixture/g.php', text: "<?php\nregister_post_type( \"project\", array() );\n" },
  ];
  const doubledHits = postTypeRegistrations(doubled, PROJECT_POST_TYPE);
  assert.equal(doubledHits.reduce((n, h) => n + h.count, 0), 2, 'two registrations across two files, one single quoted and one double quoted, must both be counted, or a second competing registration could hide behind a quote style');

  assert.deepEqual(supportCalls([], PROJECT_POST_TYPE, CUSTOM_FIELDS_SUPPORT), [], 'an empty file set must yield an empty result, which is why the assertions above check the file count before trusting the scan');
  assert.deepEqual(postTypeRegistrations([], PROJECT_POST_TYPE), [], 'an empty file set must yield an empty count, never a silent pass');
});
