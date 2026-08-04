// Rod for RUNG 3 (RED): the block half (a real, server-rendered block backed
// by the plugin's own settings) and the runner half (a docker compose stack
// that must actually stand the site up with no host PHP). Rungs 1/2 are
// beneath this file and not duplicated here; tests/plugin-security.test.mjs
// covers plugin identity/security and is not duplicated here either. No PHP
// runs on this machine: block.json is parsed as real JSON, render.php is
// scanned as plain text (presence of a call is proven, runtime correctness
// is not), and the compose file is read with a minimal YAML reader written
// here for the small subset this rung needs. No dependencies: node:test +
// node:assert/strict + node:fs/node:path/node:url only.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');
const PLUGIN_DIR = path.join(REPO_ROOT, 'plugins/groves-details');
const README_PATH = path.join(REPO_ROOT, 'README.md');
const LICENCE = '1052930';
const PHONE_A = '(707) 295-0069';
const PHONE_B = '(707) 696-5582';
const COUNTIES = ['Sonoma', 'Marin', 'Napa'];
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

// Strips /* */, /** */, //, and # PHP comments before a scanner runs a
// textual match. Quoted strings (backslash escapes included) match first
// and pass through untouched, so a "//"/"/*" inside one is never a comment
// start; every other matched span is blanked to spaces, so newlines and
// code sharing a comment's own line survive.
const PHP_TOKEN_RE = /("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])*')|(\/\*[\s\S]*?\*\/)|(\/\/[^\n]*)|(#[^\n]*)/g;
function stripPhpComments(text) {
  return text.replace(PHP_TOKEN_RE, (m, dq, sq) => (dq || sq ? m : m.replace(/[^\n]/g, ' ')));
}

// C8. block.json exists (exactly one, under the plugin), parses, and declares apiVersion, a namespaced name, title, category, and a render pointing at a file that exists.
const REQUIRED_BLOCK_KEYS = ['apiVersion', 'name', 'title', 'category', 'render'];
function isEmptyValue(v) {
  return v === undefined || v === null || (typeof v === 'string' && v.trim() === '');
}
// existsFn is injectable so the control rod can drive this over a fake
// filesystem without touching disk.
function validateBlockJson(doc, blockDir, existsFn) {
  const errors = [];
  for (const key of REQUIRED_BLOCK_KEYS) {
    if (isEmptyValue(doc[key])) errors.push(`missing or empty required key: ${key}`);
  }
  if (typeof doc.name === 'string' && doc.name.length > 0 && !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(doc.name)) {
    errors.push(`name "${doc.name}" is not namespaced as "vendor/block-name"`);
  }
  if (typeof doc.render === 'string' && doc.render.length > 0) {
    if (!doc.render.startsWith('file:')) {
      errors.push(`render "${doc.render}" must use the file: prefix per the block.json spec`);
    } else {
      const resolved = path.resolve(blockDir, doc.render.slice('file:'.length));
      if (!existsFn(resolved)) errors.push(`render "${doc.render}" resolves to ${resolved}, which does not exist`);
    }
  }
  return errors;
}
test('block: exactly one block.json exists under plugins/groves-details', () => {
  const found = walkFiles(PLUGIN_DIR).filter((p) => path.basename(p) === 'block.json');
  assert.equal(found.length, 1, `expected exactly 1 block.json under plugins/groves-details, found ${found.length}${found.length ? ': ' + found.map((p) => path.relative(REPO_ROOT, p)).join(', ') : ''} - the brief asks for one real block, not zero and not several competing ones`);
});
test('block: block.json parses as JSON and declares apiVersion, a namespaced name, title, category, and an existing render file', () => {
  const found = walkFiles(PLUGIN_DIR).filter((p) => path.basename(p) === 'block.json');
  assert.ok(found.length > 0, 'no block.json found under plugins/groves-details - cannot validate its contents');
  const blockJsonPath = found[0];
  const raw = readTextOrNull(blockJsonPath);
  let doc;
  try {
    doc = JSON.parse(raw);
  } catch (err) {
    assert.fail(`${path.relative(REPO_ROOT, blockJsonPath)} is not valid JSON: ${err.message}`);
    return;
  }
  const errors = validateBlockJson(doc, path.dirname(blockJsonPath), fs.existsSync);
  assert.deepEqual(errors, [], `block.json validation errors (checked ${REQUIRED_BLOCK_KEYS.length} required keys): ${errors.join('; ')}`);
});
test('control rod: validateBlockJson catches a missing key, an unnamespaced name, and a render pointing nowhere; passes a complete, resolvable fixture', () => {
  const alwaysExists = () => true;
  const neverExists = () => false;
  const complete = { apiVersion: 3, name: 'groves-details/licence-details', title: 'Licence details', category: 'widgets', render: 'file:./render.php' };
  assert.deepEqual(validateBlockJson(complete, '/fake/block', alwaysExists), [], 'sanity: a complete fixture with an existing render target must pass clean');
  const missingCategory = { apiVersion: 3, name: 'groves-details/licence-details', title: 'Licence details', render: 'file:./render.php' };
  assert.ok(validateBlockJson(missingCategory, '/fake/block', alwaysExists).some((e) => e.includes('category')), 'a missing required key must be caught');
  const badName = { ...complete, name: 'LicenceDetails' };
  assert.ok(validateBlockJson(badName, '/fake/block', alwaysExists).some((e) => e.includes('not namespaced')), 'an unnamespaced block name must be caught');
  const missingRender = { ...complete, render: 'file:./render.php' };
  assert.ok(validateBlockJson(missingRender, '/fake/block', neverExists).some((e) => e.includes('does not exist')), 'a render field pointing at a file that does not resolve must be caught');
});

// C9. render.php reads the plugin settings and emits them; it must not hardcode the licence number, a county, or a phone number as a literal - the single source of truth is the settings, and a literal here silently defeats the whole point of the block.
const HARDCODED_LITERALS = [LICENCE, PHONE_A, PHONE_B, ...COUNTIES];
function findHardcodedLiterals(text, literals) {
  const stripped = stripPhpComments(text);
  return literals.filter((lit) => stripped.includes(lit));
}
function usesSettingsRead(text) {
  return /\bget_option\s*\(/.test(stripPhpComments(text));
}
test('block: render.php reads settings via get_option( ) and does not hardcode the licence, a county, or a phone number', () => {
  const found = walkFiles(PLUGIN_DIR).filter((p) => path.basename(p) === 'render.php');
  assert.equal(found.length, 1, `expected exactly 1 render.php under plugins/groves-details, found ${found.length} - the block must be server rendered from exactly one renderer`);
  const text = readTextOrNull(found[0]);
  assert.ok(usesSettingsRead(text), `render.php has no get_option( ) call - it must read the plugin settings rather than emit fixed text (checked file: ${path.relative(REPO_ROOT, found[0])})`);
  const hardcoded = findHardcodedLiterals(text, HARDCODED_LITERALS);
  assert.deepEqual(hardcoded, [], `render.php hardcodes literal(s) that must come from settings instead (checked ${HARDCODED_LITERALS.length} literals): ${hardcoded.join(', ')}`);
});
test('control rod: findHardcodedLiterals/usesSettingsRead catch a hardcoded renderer and pass a settings-driven one', () => {
  const bad = `<?php echo '<p>Licence 1052930</p>';`;
  const good = `<?php $licence = get_option( 'groves_details_licence' ); echo esc_html( $licence );`;
  assert.ok(findHardcodedLiterals(bad, HARDCODED_LITERALS).includes(LICENCE), 'a hardcoded literal licence number must be caught');
  assert.deepEqual(findHardcodedLiterals(good, HARDCODED_LITERALS), [], 'sanity: a settings-driven renderer with no literal must not be flagged');
  assert.equal(usesSettingsRead(bad), false, 'a renderer with no get_option( ) call must be caught as not reading settings');
  assert.equal(usesSettingsRead(good), true, 'sanity: a renderer calling get_option( ) must be recognised as settings-driven');
});
// C10. No ACF, no shortcode substitute: the compliance surface is a real block, not an Advanced Custom Fields dependency or an add_shortcode( ) stand-in for one.
const ACF_MARKERS = ['acf_add_local_field_group', 'advanced-custom-fields', "'acf/", '"acf/', 'get_field(', 'the_field('];
function findAcfMarkers(text) {
  const stripped = stripPhpComments(text);
  return ACF_MARKERS.filter((m) => stripped.includes(m));
}
function usesShortcodeSubstitute(text) {
  return /add_shortcode\s*\(/.test(stripPhpComments(text));
}
test('block: no ACF dependency and no add_shortcode( ) substitute anywhere in the plugin', () => {
  const files = walkFiles(PLUGIN_DIR).filter((p) => p.endsWith('.php')).map((p) => ({ path: path.relative(REPO_ROOT, p), text: readTextOrNull(p) })).filter((f) => f.text !== null);
  assert.ok(files.length > 0, 'plugin PHP files scanned: 0 - plugins/groves-details does not exist yet, cannot check for an ACF/shortcode substitute');
  const offenders = [];
  for (const f of files) {
    const acfHits = findAcfMarkers(f.text);
    if (acfHits.length > 0) offenders.push(`${f.path}: ACF marker(s) ${acfHits.join(', ')}`);
    if (usesShortcodeSubstitute(f.text)) offenders.push(`${f.path}: add_shortcode( ) used as a block substitute`);
  }
  assert.deepEqual(offenders, [], `ACF/shortcode-substitute reference(s) found (scanned ${files.length} plugin PHP file(s)): ${offenders.join('; ')}`);
});
test('control rod: findAcfMarkers and usesShortcodeSubstitute catch their targets and pass a real register_block_type( ) call', () => {
  assert.ok(findAcfMarkers("if ( function_exists( 'get_field' ) ) { get_field( 'licence' ); }").includes('get_field('), 'an ACF get_field( ) call must be caught');
  assert.equal(usesShortcodeSubstitute("add_shortcode( 'groves_licence', 'groves_render_licence' );"), true, 'an add_shortcode( ) registration must be caught');
  const clean = "register_block_type( __DIR__ . '/blocks/licence-details' );";
  assert.deepEqual(findAcfMarkers(clean), [], 'sanity: a real block registration must not be flagged as an ACF marker');
  assert.equal(usesShortcodeSubstitute(clean), false, 'sanity: a real block registration must not be flagged as a shortcode substitute');
});

// D11. A compose file exists at the repo root and parses as YAML, read with a minimal reader written for the subset this rung needs: nested block mappings ("key:" then an indented block) and block sequences of scalar strings ("- value").
const COMPOSE_CANDIDATES = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'];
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
// A minimal YAML reader for exactly two shapes: block mappings ("key:" or
// "key: value") and block sequences of scalar strings ("- value"). It does
// not handle flow style ({}/[]), anchors, multi-document files, or
// sequences of mappings - none of which this rung's compose file needs.
function parseYamlSubset(text) {
  const lines = text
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
function findComposeFile() {
  for (const name of COMPOSE_CANDIDATES) {
    const p = path.join(REPO_ROOT, name);
    if (fs.existsSync(p)) return p;
  }
  return null;
}
test('runner: a compose file exists at the repo root (checked 4 conventional names) and parses as YAML', () => {
  const found = COMPOSE_CANDIDATES.map((name) => ({ name, exists: fs.existsSync(path.join(REPO_ROOT, name)) }));
  const present = found.filter((f) => f.exists);
  assert.equal(present.length, 1, `expected exactly 1 compose file among ${COMPOSE_CANDIDATES.join(', ')} (checked ${found.length} conventional names), found ${present.length}${present.length ? ': ' + present.map((f) => f.name).join(', ') : ''}`);
  const text = readTextOrNull(path.join(REPO_ROOT, present[0].name));
  const doc = parseYamlSubset(text);
  assert.ok(doc && typeof doc === 'object' && !Array.isArray(doc), 'compose file did not parse to a top-level mapping');
  assert.ok(doc.services && typeof doc.services === 'object', 'compose file has no top-level "services:" mapping');
  assert.ok(Object.keys(doc.services).length > 0, 'compose file "services:" mapping has zero entries - vacuous pass forbidden');
});
test('control rod: parseYamlSubset reproduces a known nested mapping/sequence fixture exactly', () => {
  const fixture = [
    'services:',
    '  db:',
    '    image: mysql:8.0',
    '  wordpress:',
    '    image: wordpress:latest',
    '    volumes:',
    '      - ./themes/groves:/var/www/html/wp-content/themes/groves',
    '      - ./plugins/groves-details:/var/www/html/wp-content/plugins/groves-details',
    '    depends_on:',
    '      - db',
  ].join('\n');
  const doc = parseYamlSubset(fixture);
  assert.deepEqual(doc, {
    services: {
      db: { image: 'mysql:8.0' },
      wordpress: {
        image: 'wordpress:latest',
        volumes: [
          './themes/groves:/var/www/html/wp-content/themes/groves',
          './plugins/groves-details:/var/www/html/wp-content/plugins/groves-details',
        ],
        depends_on: ['db'],
      },
    },
  }, 'the parser must reproduce this exact nested structure, or it cannot be trusted to read the real compose file');
});

// D12. The compose file defines a database service and a WordPress service, mounts THIS theme and THIS plugin into the container at the WordPress content paths, and includes a WP-CLI service - classified by image content, not by whatever the author happens to name the service key.
function classifyComposeServices(services) {
  const result = { database: null, wordpress: null, wpcli: null, themeMounted: false, pluginMounted: false };
  for (const [name, svc] of Object.entries(services || {})) {
    const image = String((svc && svc.image) || '').toLowerCase();
    const commandText = JSON.stringify((svc && (svc.command || svc.entrypoint)) || '').toLowerCase();
    const looksLikeCli = image.includes('cli') || name.toLowerCase().includes('cli') || commandText.includes('wp ');
    if (image.includes('mysql') || image.includes('mariadb')) result.database = name;
    else if (image.includes('wordpress') && looksLikeCli) result.wpcli = name;
    else if (image.includes('wordpress')) result.wordpress = name;
    const volumes = Array.isArray(svc && svc.volumes) ? svc.volumes : [];
    for (const v of volumes) {
      const [source = '', target = ''] = String(v).split(':');
      if (source.includes('themes/groves') && target.includes('wp-content/themes/groves')) result.themeMounted = true;
      if (source.includes('plugins/groves-details') && target.includes('wp-content/plugins/groves-details')) result.pluginMounted = true;
    }
  }
  return result;
}
test('runner: compose defines a database service, a WordPress service, a WP-CLI service, and mounts this theme and this plugin', () => {
  const composePath = findComposeFile();
  assert.ok(composePath !== null, 'no compose file found at the repo root - cannot examine its services');
  const doc = parseYamlSubset(readTextOrNull(composePath));
  const services = doc.services || {};
  assert.ok(Object.keys(services).length > 0, 'compose "services:" mapping has zero entries - vacuous pass forbidden');
  const result = classifyComposeServices(services);
  const missing = [];
  if (!result.database) missing.push('a database service (image containing mysql or mariadb)');
  if (!result.wordpress) missing.push('a WordPress web service (image containing wordpress, not identified as the CLI service)');
  if (!result.wpcli) missing.push('a WP-CLI service (image/command indicating wp-cli)');
  if (!result.themeMounted) missing.push('a volume mount of ./themes/groves into a wp-content/themes/groves container path');
  if (!result.pluginMounted) missing.push('a volume mount of ./plugins/groves-details into a wp-content/plugins/groves-details container path');
  assert.deepEqual(missing, [], `compose file (checked ${Object.keys(services).length} service(s)) is missing: ${missing.join('; ')}`);
});
test('control rod: classifyComposeServices finds all 5 facts on a complete fixture, and flags exactly the one removed from a broken fixture', () => {
  const complete = {
    db: { image: 'mysql:8.0' },
    wordpress: {
      image: 'wordpress:latest',
      volumes: [
        './themes/groves:/var/www/html/wp-content/themes/groves',
        './plugins/groves-details:/var/www/html/wp-content/plugins/groves-details',
      ],
    },
    cli: { image: 'wordpress:cli', command: ['wp', '--info'] },
  };
  const completeResult = classifyComposeServices(complete);
  assert.equal(completeResult.database, 'db');
  assert.equal(completeResult.wordpress, 'wordpress');
  assert.equal(completeResult.wpcli, 'cli');
  assert.equal(completeResult.themeMounted, true);
  assert.equal(completeResult.pluginMounted, true);
  const missingPluginMount = {
    ...complete,
    wordpress: { image: 'wordpress:latest', volumes: ['./themes/groves:/var/www/html/wp-content/themes/groves'] },
  };
  const brokenResult = classifyComposeServices(missingPluginMount);
  assert.equal(brokenResult.pluginMounted, false, 'removing the plugin volume mount must be caught');
  assert.equal(brokenResult.themeMounted, true, 'sanity: the theme mount, left untouched, must still be found');
  const missingCli = { db: complete.db, wordpress: complete.wordpress };
  assert.equal(classifyComposeServices(missingCli).wpcli, null, 'removing the WP-CLI service must be caught');
});

// D13. Nothing in the compose file or the README instructs the reader to install PHP, Composer, or a database on the host. Its absence is the feature: the phrase list below is a heuristic, not a proof of intent.
const HOST_INSTALL_PHRASES = [
  'install php', 'apt install php', 'apt-get install php', 'brew install php', 'yum install php',
  'install composer', 'composer install', 'download php', 'php.net/downloads',
  'install mysql', 'brew install mysql', 'apt-get install mysql', 'apt install mysql',
  'install a local database', 'xampp', 'mamp', 'wamp',
];
function findHostInstallInstructions(text) {
  const lower = text.toLowerCase();
  return HOST_INSTALL_PHRASES.filter((p) => lower.includes(p));
}
test('runner: neither the compose file nor the README instructs the reader to install PHP, Composer, or a database on the host', () => {
  const composePath = findComposeFile();
  assert.ok(composePath !== null, 'no compose file found at the repo root - cannot scan it for host-install instructions');
  const readmeText = readTextOrNull(README_PATH);
  assert.ok(readmeText !== null, 'README.md does not exist at the repo root');
  const composeText = readTextOrNull(composePath);
  const hits = [
    ...findHostInstallInstructions(composeText).map((p) => `compose file: "${p}"`),
    ...findHostInstallInstructions(readmeText).map((p) => `README.md: "${p}"`),
  ];
  assert.deepEqual(hits, [], `host-install instruction phrase(s) found (checked ${HOST_INSTALL_PHRASES.length} phrases across 2 files) - the runner must never depend on host PHP: ${hits.join('; ')}`);
});
test('control rod: findHostInstallInstructions catches "Install PHP 8.1 on your machine" and passes ordinary docker prose', () => {
  assert.ok(findHostInstallInstructions('First, install PHP 8.1 on your machine.').includes('install php'), 'a host PHP install instruction must be caught');
  assert.deepEqual(findHostInstallInstructions('Run docker compose up and visit localhost:8080.'), [], 'sanity: ordinary docker instructions must not be flagged');
});

// D14. The README explains how to stand the stack up and how to verify it, for a reader who has never met anyone on this project: a concrete stand-up command in a fenced code block, and a concrete, checkable verification step, not a personal vouch.
const STANDUP_MARKERS = ['docker compose up', 'docker-compose up'];
const VERIFY_MARKERS = ['curl ', 'http://localhost', 'wp plugin list', 'wp-cli', 'docker compose exec', 'docker-compose exec'];
test('runner: README documents a docker compose stand-up command in a fenced code block, plus a concrete verification step', () => {
  const readmeText = readTextOrNull(README_PATH);
  assert.ok(readmeText !== null, 'README.md does not exist at the repo root');
  const fencedBlocks = [...readmeText.matchAll(/```[\s\S]*?```/g)].map((m) => m[0].toLowerCase());
  assert.ok(fencedBlocks.length > 0, 'README.md has 0 fenced code blocks - a reader with no personal vouch needs literal, copyable commands');
  const standupBlock = fencedBlocks.find((b) => STANDUP_MARKERS.some((m) => b.includes(m)));
  assert.ok(standupBlock, `no fenced code block contains a stand-up command (checked ${fencedBlocks.length} block(s) for: ${STANDUP_MARKERS.join(', ')})`);
  const lower = readmeText.toLowerCase();
  const verifyHit = VERIFY_MARKERS.find((m) => lower.includes(m));
  assert.ok(verifyHit, `README.md carries no concrete verification step (checked for: ${VERIFY_MARKERS.join(', ')}) - "it works, trust me" is not evidence for a reader who has never met anyone on this project`);
});
// RUNG 3 ROD CORRECTION: findHardcodedLiterals, usesSettingsRead, findAcfMarkers,
// and usesShortcodeSubstitute never strip PHP comments, so prose describing a
// pattern reads as the pattern itself. Rods below fail today; a later cell
// strips comments. Each rod covers /* */, /** */, //, and # forms.
test('control rod: findHardcodedLiterals does not flag a licence number that appears only inside /* */, /** */, //, and # comments', () => { const text = "<?php\n/* Do not hardcode 1052930 here */\n/** 1052930 must come from settings */\n// 1052930 must never appear as a literal\n# 1052930 appears only in this comment\n$licence = get_option( 'x' ); echo esc_html( $licence );"; const hardcoded = findHardcodedLiterals(text, [LICENCE]); assert.deepEqual(hardcoded, [], `a licence number mentioned only inside comments must not be flagged as hardcoded, found: ${hardcoded.join(', ')}`); });
test('control rod: usesSettingsRead does not count a get_option( ) mention that appears only inside /* */, /** */, //, and # comments', () => { const text = "<?php\n/* used to call get_option( ) directly */\n/** get_option( ) is no longer called here */\n// get_option( ) removed intentionally\n# get_option( ) was here once\necho '<p>static markup only</p>';"; assert.equal(usesSettingsRead(text), false, 'a get_option( ) mention only inside comments must not satisfy the reads-settings requirement - this renderer has no real settings call'); });
test('control rod: findAcfMarkers does not flag an ACF marker that appears only inside /* */, /** */, //, and # comments', () => { const text = "<?php\n/* avoid get_field( ) entirely */\n/** advanced-custom-fields is not a dependency */\n// get_field( ) is only a warning here\n# the_field( ) must never appear as real code\nregister_block_type( __DIR__ . '/blocks/details' );"; const hits = findAcfMarkers(text); assert.deepEqual(hits, [], `ACF marker text only inside comments must not be flagged, found: ${hits.join(', ')}`); });
test('control rod: usesShortcodeSubstitute does not count an add_shortcode( ) mention that appears only inside /* */, /** */, //, and # comments', () => { const text = "<?php\n/* intentionally does not use add_shortcode( ) */\n/** add_shortcode( ) documented as the anti-pattern to avoid */\n// add_shortcode( ) removed in favour of a real block\n# add_shortcode( ) was considered and rejected\nregister_block_type( __DIR__ . '/blocks/details' );"; assert.equal(usesShortcodeSubstitute(text), false, 'an add_shortcode( ) mention only inside comments must not be flagged as a shortcode substitute'); });

// D15: the compose stack passed D11-D14 and does not work - WP-CLI has no core to install into, because bind mounts create only leaf dirs under /var/www/html and no NAMED volume is shared with wordpress. D15/D16 are static analysis of the YAML only and cannot prove the stack boots - see withStaticAnalysisCaveat.
const STATIC_ANALYSIS_CAVEAT = 'this is static analysis of the compose YAML only - it cannot prove the stack actually boots';
const withStaticAnalysisCaveat = (msg) => `${msg} (${STATIC_ANALYSIS_CAVEAT})`;
const DEFAULT_WP_PATH = '/var/www/html';
function parseVolumeEntry(entry) { const parts = String(entry).split(':'); return parts.length < 2 ? null : { source: parts[0], target: parts[1] }; }
const serviceVolumeMounts = (svc) => (Array.isArray(svc && svc.volumes) ? svc.volumes : []).map(parseVolumeEntry).filter(Boolean);
// Named volume source = a bare id declared under top-level "volumes:"; a "."/"/"/"~" prefixed source is a bind mount and creates only leaf dirs.
function isNamedVolumeSource(source, topLevelVolumes) {
  if (typeof source !== 'string' || source === '' || source.startsWith('.') || source.startsWith('/') || source.startsWith('~')) return false;
  return Boolean(topLevelVolumes) && Object.prototype.hasOwnProperty.call(topLevelVolumes, source);
}
function commandAndEntrypointText(svc) { const j = (v) => (Array.isArray(v) ? v.join(' ') : typeof v === 'string' ? v : ''); return `${j(svc && svc.entrypoint)} ${j(svc && svc.command)}`; }
// One entry per "wp <subcommand>" statement, with its --path or null - reports exactly what was written, infers no default.
function extractWpInvocations(text) {
  return String(text || '').split(/[;&]+/).map((s) => s.trim()).filter((s) => /^wp\s+\S/.test(s))
    .map((stmt) => ({ stmt, path: (/--path[=\s]+(\S+)/.exec(stmt) || [])[1]?.replace(/^["']|["']$/g, '') || null }));
}
const serviceIssuesWpCommands = (svc) => extractWpInvocations(commandAndEntrypointText(svc)).length > 0;
// Core check: every wp-issuing service must share, via a NAMED volume at the exact path it runs wp against, that path on the WordPress core service (per D12's classifyComposeServices). Leaf bind mounts beneath the path do not count. Reports not-applicable rather than a silent pass with no WP-CLI service.
function checkWpCliSharesCoreVolume(services, topLevelVolumes) {
  const coreServiceName = classifyComposeServices(services).wordpress;
  const cliNames = Object.keys(services || {}).filter((n) => serviceIssuesWpCommands(services[n]));
  const report = { applicable: cliNames.length > 0 && Boolean(coreServiceName), checked: [], issues: [] };
  if (cliNames.length === 0) { report.issues.push('no service issues a "wp " command - not applicable, not a pass'); return report; }
  if (!coreServiceName) { report.issues.push('no WordPress core service identified - not applicable, not a pass'); return report; }
  const coreMounts = serviceVolumeMounts(services[coreServiceName]);
  for (const name of cliNames) {
    const paths = [...new Set(extractWpInvocations(commandAndEntrypointText(services[name])).map((i) => i.path || DEFAULT_WP_PATH))];
    const svcMounts = serviceVolumeMounts(services[name]);
    for (const p of paths) {
      report.checked.push(`${name}:${p}`);
      const svcMount = svcMounts.find((m) => m.target === p);
      if (!svcMount) { report.issues.push(`"${name}" runs wp against "${p}" with no volume mounted at that exact target - only leaf bind mounts beneath it, if any`); continue; }
      if (!isNamedVolumeSource(svcMount.source, topLevelVolumes)) { report.issues.push(`"${name}" mounts "${p}" from bind-mount source "${svcMount.source}", not a named volume`); continue; }
      if (!coreMounts.some((m) => m.target === p && m.source === svcMount.source)) report.issues.push(`"${name}" mounts named volume "${svcMount.source}" at "${p}" but core service "${coreServiceName}" does not share it there`);
    }
  }
  return report;
}
test('runner: every service issuing wp commands shares the WordPress core path with the wordpress service via a named volume, not leaf bind mounts', () => {
  const composePath = findComposeFile();
  assert.ok(composePath !== null, 'no compose file found - cannot check WP-CLI/core volume sharing');
  const doc = parseYamlSubset(readTextOrNull(composePath));
  const report = checkWpCliSharesCoreVolume(doc.services || {}, doc.volumes || {});
  assert.ok(report.applicable, withStaticAnalysisCaveat(`not applicable: ${report.issues.join('; ')}`));
  assert.ok(report.checked.length > 0, 'checked 0 (service, path) pairs - examining nothing must not pass');
  assert.deepEqual(report.issues, [], withStaticAnalysisCaveat(`volume sharing failed (checked ${report.checked.join(', ')}): ${report.issues.join('; ')}`));
});
test('control rod: checkWpCliSharesCoreVolume - shared named volume passes; leaf-only bind mounts (todays real shape) are caught; a --path outside any mount is caught; no wp-cli service is not-applicable not a pass', () => {
  const wp = (vols) => ({ image: 'wordpress:6.7-php8.2-apache', volumes: vols });
  const cli = (vols, cmd) => ({ image: 'wordpress:cli-2.11.0-php8.2', volumes: vols, command: [cmd] });
  const wpCmd = 'wp core install --path=/var/www/html; wp theme activate groves --path=/var/www/html';
  const shared = checkWpCliSharesCoreVolume({ wordpress: wp(['wp_core:/var/www/html']), cli: cli(['wp_core:/var/www/html'], wpCmd) }, { wp_core: {} });
  assert.equal(shared.applicable, true, 'sanity: applicable with a shared named volume');
  assert.deepEqual(shared.issues, [], `sanity: shared named volume at the exact path must pass, got: ${shared.issues.join('; ')}`);
  const leafOnly = checkWpCliSharesCoreVolume({ wordpress: wp(['./themes/groves:/var/www/html/wp-content/themes/groves']), cli: cli(['./themes/groves:/var/www/html/wp-content/themes/groves'], wpCmd) }, {});
  assert.ok(leafOnly.issues.length > 0, 'leaf-only bind mounts with no shared named volume - todays real file - must be caught');
  const badPath = checkWpCliSharesCoreVolume({ wordpress: wp(['wp_core:/var/www/html']), cli: cli(['wp_core:/var/www/html'], 'wp core install --path=/not/a/mounted/path') }, { wp_core: {} });
  assert.ok(badPath.issues.some((i) => i.includes('/not/a/mounted/path')), '--path outside any mount, even with a shared volume elsewhere, must be caught');
  const noCli = checkWpCliSharesCoreVolume({ wordpress: wp(['wp_core:/var/www/html']) }, { wp_core: {} });
  assert.equal(noCli.applicable, false, 'no WP-CLI service must be not-applicable, not a silent pass');
  assert.deepEqual(noCli.checked, [], 'sanity: not-applicable must not have quietly checked anything');
});

// D16: bind mount sources for the theme/plugin must resolve to directories that exist in this repository - a missing source silently yields an empty directory in the container.
function resolveBindMountSource(source, repoRoot) { return typeof source === 'string' && (source.startsWith('.') || source.startsWith('/')) ? path.resolve(repoRoot, source) : null; }
function checkBindMountSourcesExist(services, repoRoot) {
  const report = { checked: [], issues: [] };
  for (const [name, svc] of Object.entries(services || {})) {
    for (const mount of serviceVolumeMounts(svc)) {
      const resolved = resolveBindMountSource(mount.source, repoRoot);
      if (resolved === null) continue;
      report.checked.push(`${name}: ${mount.source} -> ${resolved}`);
      if (!fs.existsSync(resolved)) report.issues.push(`"${name}" bind mounts "${mount.source}" (${resolved}), which does not exist - yields a silently empty directory in the container`);
    }
  }
  return report;
}
test('runner: bind mount sources (theme, plugin) resolve to directories that exist in this repository', () => {
  const composePath = findComposeFile();
  assert.ok(composePath !== null, 'no compose file found - cannot check bind mount sources');
  const report = checkBindMountSourcesExist(parseYamlSubset(readTextOrNull(composePath)).services || {}, REPO_ROOT);
  assert.ok(report.checked.length > 0, 'checked 0 bind mount sources - examining nothing must not pass');
  assert.deepEqual(report.issues, [], withStaticAnalysisCaveat(`bind mount source(s) missing from disk (checked ${report.checked.length}): ${report.issues.join('; ')}`));
});
test('control rod: checkBindMountSourcesExist passes a real theme path, catches a missing directory, and skips named volumes', () => {
  const good = checkBindMountSourcesExist({ wordpress: { image: 'wordpress', volumes: ['./themes/groves:/var/www/html/wp-content/themes/groves'] } }, REPO_ROOT);
  assert.deepEqual(good.issues, [], `sanity: an existing bind mount source must pass, got: ${good.issues.join('; ')}`);
  const bad = checkBindMountSourcesExist({ wordpress: { image: 'wordpress', volumes: ['./themes/does-not-exist:/var/www/html/wp-content/themes/does-not-exist'] } }, REPO_ROOT);
  assert.ok(bad.issues.some((i) => i.includes('does-not-exist')), 'a bind mount source that does not exist must be caught');
  const named = checkBindMountSourcesExist({ cli: { image: 'wordpress:cli', volumes: ['wp_core:/var/www/html'] } }, REPO_ROOT);
  assert.deepEqual(named.checked, [], 'sanity: a named volume must be out of scope, not silently counted as checked');
});
// D17 honesty: withStaticAnalysisCaveat keeps the static-analysis-only limit visible in D15/D16 messages, on both a pass and a fail.
test('honesty: withStaticAnalysisCaveat makes the static-analysis-only limit visible in both a pass and a fail message', () => {
  const pass = withStaticAnalysisCaveat('check passed');
  const fail = withStaticAnalysisCaveat('check failed');
  assert.ok(pass.toLowerCase().includes('static analysis') && pass.toLowerCase().includes('cannot prove'), 'a passing message must still say this cannot prove the stack boots');
  assert.ok(fail.includes(STATIC_ANALYSIS_CAVEAT), 'sanity: the same caveat text must appear verbatim in a failing message too');
});
