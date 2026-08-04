// Rod for RUNG 3 (RED): the runner races the database and loses.
//
// The WP-CLI service in compose.yaml fires "wp core install && wp theme
// activate && wp plugin activate" the instant the container starts, with no
// wait of any kind for the database to accept connections. Observed twice
// by running "docker compose up": the database is not ready, "wp core
// install" fails with a connection error, the "&&" chain short circuits, and
// the reader gets the WordPress installer instead of the site - with no
// theme and no plugin activated, and nothing saying so.
//
// tests/block-and-runner.test.mjs already proves the compose file parses,
// names the right services, mounts the theme and plugin, shares WordPress
// core through a named volume, pins image tags, and instructs no host
// installs. All of that is true of the broken file. Structure is not
// behaviour, and none of it is duplicated here.
//
// This file is self contained: its own minimal YAML reader (the same small
// subset tests/block-and-runner.test.mjs uses - nested block mappings and
// block sequences of scalar strings), no dependencies beyond node:test,
// node:assert/strict, node:fs, node:path, node:url.
//
// Honesty, up front: every check below is a static read of the compose YAML
// text. None of it can prove the stack boots. Only "docker compose up" can,
// and this exact defect has been introduced twice in this build and caught
// both times only by running it, never by reading the YAML. Every assertion
// message below says so.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, '..');

function readTextOrNull(p) {
  try {
    return fs.readFileSync(p, 'utf8');
  } catch {
    return null;
  }
}

// --- minimal YAML reader (same small subset as tests/block-and-runner.test.mjs) ---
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
const COMPOSE_CANDIDATES = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'];
function findComposeFile() {
  for (const name of COMPOSE_CANDIDATES) {
    const p = path.join(REPO_ROOT, name);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

// --- honesty wrapper: keeps the static-analysis-only limit and the real proof visible in every message ---
const STATIC_CAVEAT = 'this is a static check of the compose YAML only - it cannot prove the stack boots; only running "docker compose up" proves it, and this exact defect (wp core install racing the database) has already been introduced twice in this build and caught only by running the stack, never by reading the YAML';
const withCaveat = (msg) => `${msg} (${STATIC_CAVEAT})`;

// --- command text helpers ---
function commandAndEntrypointText(svc) {
  const j = (v) => (Array.isArray(v) ? v.join(' ') : typeof v === 'string' ? v : '');
  return `${j(svc && svc.entrypoint)} ${j(svc && svc.command)}`;
}
function serviceIssuesWpCommands(svc) {
  return /\bwp\s+\S/.test(commandAndEntrypointText(svc));
}
function firstWpIndex(text) {
  const m = /\bwp\s+\S/.exec(text);
  return m ? m.index : -1;
}
// A depends_on written in the long (mapping) form with a healthcheck
// condition holds the container back at the compose level before it starts
// at all, so no text-order check against the command is needed for it.
function hasHealthcheckDependsOn(svc) {
  const dep = svc && svc.depends_on;
  if (!dep || typeof dep !== 'object' || Array.isArray(dep)) return false;
  return Object.values(dep).some((d) => d && typeof d === 'object' && String(d.condition || '').trim() === 'service_healthy');
}
// A retry/poll construct embedded in the command itself: "until ... do ...
// done" or "while ... do ... done". A bare "sleep N" with no such construct
// is a race with a longer fuse, not a wait, and is never counted as one here.
function findWaitLoops(text) {
  return [...String(text || '').matchAll(/\b(until|while)\b[\s\S]*?\bdone\b/gi)].map((m) => ({ kind: m[1].toLowerCase(), text: m[0] }));
}
function firstWaitIndex(text) {
  const loops = findWaitLoops(text);
  if (loops.length === 0) return -1;
  let earliest = Infinity;
  for (const l of loops) {
    const at = text.indexOf(l.text);
    if (at >= 0 && at < earliest) earliest = at;
  }
  return earliest === Infinity ? -1 : earliest;
}
function isBareSleepOnly(text) {
  return /\bsleep\s+\d+/.test(text) && findWaitLoops(text).length === 0;
}
function loopIsBounded(loopText) {
  const hasKeyword = /\b(max|attempts|retries|retry|count|limit|timeout)\b/i.test(loopText);
  const hasNumericBound = /-\s*(ge|gt|le|lt)\s+\d+/.test(loopText) || /for\s+\w+\s+in\s+\{?\d+\.\.\d+\}?/.test(loopText);
  return hasKeyword || hasNumericBound;
}
function loopEmitsProgress(loopText) {
  return /\becho\b/.test(loopText);
}

// C18 (RED). Every service issuing "wp " commands must wait for its
// dependencies (a bounded retry/poll construct, or a healthcheck based
// depends_on) before the first wp command that touches the database. A bare
// sleep does not count.
function checkServiceReadiness(name, svc) {
  if (!serviceIssuesWpCommands(svc)) return { name, applicable: false, ok: null, reason: null };
  if (hasHealthcheckDependsOn(svc)) return { name, applicable: true, ok: true, reason: 'depends_on uses condition: service_healthy' };
  const text = commandAndEntrypointText(svc);
  if (isBareSleepOnly(text)) return { name, applicable: true, ok: false, reason: 'the only wait is a bare "sleep N" - a race with a longer fuse, not a readiness wait' };
  const waitIdx = firstWaitIndex(text);
  if (waitIdx === -1) return { name, applicable: true, ok: false, reason: 'no retry/poll construct (until/while) and no healthcheck depends_on found before it issues wp commands' };
  const wpIdx = firstWpIndex(text);
  if (wpIdx !== -1 && waitIdx > wpIdx) return { name, applicable: true, ok: false, reason: 'a retry/poll construct is present but appears after the first wp command, not before it' };
  return { name, applicable: true, ok: true, reason: 'a bounded retry/poll construct precedes the first wp command' };
}
function evaluateReadiness(services) {
  const names = Object.keys(services || {});
  if (names.length === 0) return { ok: false, message: 'examined 0 services - cannot assess WP-CLI readiness over nothing' };
  const results = names.map((n) => checkServiceReadiness(n, services[n]));
  const applicable = results.filter((r) => r.applicable);
  if (applicable.length === 0) return { ok: false, message: `examined ${names.length} service(s), 0 issue "wp " commands - no WP-CLI service found to check` };
  const failing = applicable.filter((r) => !r.ok);
  if (failing.length > 0) return { ok: false, message: `examined ${names.length} service(s), ${applicable.length} issue wp commands: ${failing.map((f) => `${f.name}: ${f.reason}`).join('; ')}` };
  return { ok: true, message: `examined ${names.length} service(s), ${applicable.length} issue wp commands, all wait for readiness before their first wp command` };
}
test('runner readiness: every WP-CLI issuing service waits for its dependencies (retry/poll construct or a healthcheck depends_on) before its first wp command that touches the database, and a bare sleep does not count as a wait', () => {
  const composePath = findComposeFile();
  assert.ok(composePath !== null, 'no compose file found at the repo root - cannot examine WP-CLI readiness');
  const doc = parseYamlSubset(readTextOrNull(composePath));
  const verdict = evaluateReadiness(doc.services || {});
  assert.ok(verdict.ok, withCaveat(verdict.message));
});
test('control rod: evaluateReadiness - no wait at all is caught (todays real shape), a bounded until poll passes, a healthcheck depends_on passes, a bare sleep is caught, a service issuing no wp commands is not applicable, and zero services examined fails rather than passing quietly', () => {
  const noWait = { wpcli: { image: 'wordpress:cli', command: ['wp core install --path=/var/www/html'] } };
  const r1 = evaluateReadiness(noWait);
  assert.equal(r1.ok, false, 'no retry/poll construct and no healthcheck depends_on must be caught - todays real shape');
  assert.match(r1.message, /examined 1 service/, 'the failure must report its own denominator');

  const boundedPoll = {
    wpcli: {
      image: 'wordpress:cli',
      command: ['sh -c "i=0; until mysqladmin ping -h db --silent; do i=$((i+1)); if [ $i -ge 30 ]; then echo giving up; exit 1; fi; echo waiting for db attempt $i; sleep 2; done; wp core install --path=/var/www/html"'],
    },
  };
  assert.equal(evaluateReadiness(boundedPoll).ok, true, 'sanity: a bounded until poll that precedes the wp command must pass');

  const healthcheckWait = {
    db: { image: 'mysql:8.0', healthcheck: { test: ['CMD', 'mysqladmin', 'ping'] } },
    wpcli: { image: 'wordpress:cli', depends_on: { db: { condition: 'service_healthy' } }, command: ['wp core install --path=/var/www/html'] },
  };
  assert.equal(evaluateReadiness(healthcheckWait).ok, true, 'sanity: a healthcheck based depends_on must pass, it holds the container back before it starts');

  const bareSleep = { wpcli: { image: 'wordpress:cli', command: ['sh -c "sleep 10; wp core install --path=/var/www/html"'] } };
  const r2 = evaluateReadiness(bareSleep);
  assert.equal(r2.ok, false, 'a bare sleep with no retry/poll construct must be caught, not accepted as a wait');
  assert.match(r2.message, /bare "sleep N"/, 'the failure message must name the bare sleep specifically');

  const noWpCommands = { db: { image: 'mysql:8.0' }, wordpress: { image: 'wordpress:6.7-apache' } };
  const r3 = evaluateReadiness(noWpCommands);
  assert.equal(r3.ok, false, 'a compose file with no wp-issuing service at all has nothing applicable to check, and must not pass');
  assert.match(r3.message, /0 issue "wp " commands/, 'must report that nothing applicable was found, not pass silently');

  const zero = evaluateReadiness({});
  assert.equal(zero.ok, false, 'zero services examined must fail, not pass quietly');
  assert.match(zero.message, /examined 0/, 'the zero-examined failure must report its own denominator');
});

// C19 (RED). A WP-CLI issuing service must not chain its wp steps with "&&"
// in a way that lets an early failure (a database one second late) silently
// skip theme and plugin activation. Either each step runs independently, or
// the script reports a clear error and exits non zero before the chain
// would otherwise swallow it.
function hasSilentAndChain(text) {
  const chainsWpToWp = /\bwp\s[^\n]*?&&[^\n]*?\bwp\b/i.test(text);
  if (!chainsWpToWp) return false;
  const hasExplicitErrorHandling = /\|\|\s*(\{|\(|echo|exit)/i.test(text) || /\bset\s+-e\b/.test(text);
  return !hasExplicitErrorHandling;
}
function evaluateNoSilentChain(services) {
  const names = Object.keys(services || {});
  if (names.length === 0) return { ok: false, message: 'examined 0 services - cannot assess silent-failure chaining over nothing' };
  const wpNames = names.filter((n) => serviceIssuesWpCommands(services[n]));
  if (wpNames.length === 0) return { ok: false, message: `examined ${names.length} service(s), 0 issue "wp " commands - no WP-CLI service found to check for silent chaining` };
  const offenders = wpNames.filter((n) => hasSilentAndChain(commandAndEntrypointText(services[n])));
  if (offenders.length > 0) return { ok: false, message: `checked ${wpNames.length} wp-issuing service(s): ${offenders.join(', ')} chain wp steps with && and report no explicit error - an early failure silently skips theme/plugin activation with the reader none the wiser` };
  return { ok: true, message: `checked ${wpNames.length} wp-issuing service(s), none silently chain wp steps with an unguarded &&` };
}
test('runner readiness: WP-CLI issuing services do not chain wp steps with && in a way that lets an early failure silently skip theme and plugin activation', () => {
  const composePath = findComposeFile();
  assert.ok(composePath !== null, 'no compose file found at the repo root - cannot examine chaining');
  const doc = parseYamlSubset(readTextOrNull(composePath));
  const verdict = evaluateNoSilentChain(doc.services || {});
  assert.ok(verdict.ok, withCaveat(verdict.message));
});
test('control rod: evaluateNoSilentChain - an unguarded && chain is caught (todays real shape), independently separated steps pass, an && chain guarded by explicit error reporting passes, and zero services examined fails rather than passing quietly', () => {
  const chained = { wpcli: { image: 'wordpress:cli', command: ['wp core install --path=/var/www/html && wp theme activate groves --path=/var/www/html && wp plugin activate groves-details --path=/var/www/html'] } };
  const r1 = evaluateNoSilentChain(chained);
  assert.equal(r1.ok, false, 'an && chain with no explicit error report must be caught - todays real shape');
  assert.match(r1.message, /wpcli/, 'the failure must name the offending service');

  const independent = { wpcli: { image: 'wordpress:cli', command: ['wp core install --path=/var/www/html; wp theme activate groves --path=/var/www/html; wp plugin activate groves-details --path=/var/www/html'] } };
  assert.equal(evaluateNoSilentChain(independent).ok, true, 'sanity: steps separated so each runs independently of the others must pass');

  const guarded = { wpcli: { image: 'wordpress:cli', command: ['wp core install --path=/var/www/html || { echo "core install failed"; exit 1; } && wp theme activate groves --path=/var/www/html'] } };
  assert.equal(evaluateNoSilentChain(guarded).ok, true, 'sanity: an && chain guarded by an explicit error report and a non zero exit on failure must pass');

  const zero = evaluateNoSilentChain({});
  assert.equal(zero.ok, false, 'zero services examined must fail, not pass quietly');
  assert.match(zero.message, /examined 0/, 'the zero-examined failure must report its own denominator');
});

// C20 (RED). Any retry/poll construct found must be bounded (cannot spin
// forever) and must emit progress while it waits. An unbounded silent loop
// already cost this build five minutes of a completely empty log, which
// reads exactly like a hang.
function evaluateBoundedVisible(services) {
  const names = Object.keys(services || {});
  if (names.length === 0) return { ok: false, message: 'examined 0 services - cannot assess wait-loop bound/visibility over nothing' };
  const withLoops = [];
  for (const n of names) {
    const loops = findWaitLoops(commandAndEntrypointText(services[n]));
    if (loops.length > 0) withLoops.push({ name: n, loops });
  }
  if (withLoops.length === 0) return { ok: false, message: `examined ${names.length} service(s), 0 contain a retry/poll (until/while) construct to check for a bound and progress output` };
  const issues = [];
  for (const { name, loops } of withLoops) {
    for (const l of loops) {
      if (!loopIsBounded(l.text)) issues.push(`${name}: a ${l.kind} loop has no visible bound (max attempts / retries / timeout) and can spin forever`);
      if (!loopEmitsProgress(l.text)) issues.push(`${name}: a ${l.kind} loop emits no progress (no echo) while waiting - indistinguishable from a hang`);
    }
  }
  if (issues.length > 0) return { ok: false, message: `checked ${withLoops.length} retry-loop-bearing service(s): ${issues.join('; ')}` };
  return { ok: true, message: `checked ${withLoops.length} retry-loop-bearing service(s), all bounded and all emit progress while waiting` };
}
test('runner readiness: retry/poll waits are bounded and emit progress while waiting, so an unbounded silent loop cannot read as a hang', () => {
  const composePath = findComposeFile();
  assert.ok(composePath !== null, 'no compose file found at the repo root - cannot examine wait-loop bound/visibility');
  const doc = parseYamlSubset(readTextOrNull(composePath));
  const verdict = evaluateBoundedVisible(doc.services || {});
  assert.ok(verdict.ok, withCaveat(verdict.message));
});
test('control rod: evaluateBoundedVisible - an unbounded silent loop is caught for both missing bound and missing progress, a bounded loop that echoes progress passes, a service with no loop at all is reported honestly rather than silently passing, and zero services examined fails', () => {
  const unboundedSilent = { wpcli: { image: 'wordpress:cli', command: ['sh -c "until mysqladmin ping -h db --silent; do sleep 1; done; wp core install --path=/var/www/html"'] } };
  const r1 = evaluateBoundedVisible(unboundedSilent);
  assert.equal(r1.ok, false, 'a loop with no bound and no progress output must be caught');
  assert.match(r1.message, /no visible bound/, 'must name the missing bound specifically');
  assert.match(r1.message, /no progress/, 'must name the missing progress output specifically');

  const boundedVisible = { wpcli: { image: 'wordpress:cli', command: ['sh -c "i=0; until mysqladmin ping -h db --silent; do i=$((i+1)); if [ $i -ge 30 ]; then exit 1; fi; echo waiting for db attempt $i; sleep 2; done; wp core install --path=/var/www/html"'] } };
  assert.equal(evaluateBoundedVisible(boundedVisible).ok, true, 'sanity: a bounded loop that echoes progress while waiting must pass');

  const noLoop = { wpcli: { image: 'wordpress:cli', command: ['wp core install --path=/var/www/html'] } };
  const r2 = evaluateBoundedVisible(noLoop);
  assert.equal(r2.ok, false, 'a service with no retry loop at all has nothing to bound-check, and must be reported honestly rather than silently passing');
  assert.match(r2.message, /0 contain/, 'must report its own denominator when nothing has a loop to examine');

  const zero = evaluateBoundedVisible({});
  assert.equal(zero.ok, false, 'zero services examined must fail, not pass quietly');
  assert.match(zero.message, /examined 0/, 'the zero-examined failure must report its own denominator');
});

// C21 honesty: withCaveat keeps the static-analysis-only limit and the real
// proof (docker compose up) visible in every message this file produces, on
// both a pass and a fail.
test('honesty: withCaveat keeps the static-analysis-only limit and names docker compose up as the real proof, in both a pass and a fail message', () => {
  const pass = withCaveat('check passed');
  const fail = withCaveat('check failed');
  assert.ok(pass.toLowerCase().includes('static check') && pass.toLowerCase().includes('docker compose up'), 'a passing message must still say this cannot prove the stack boots and must name the real proof');
  assert.ok(fail.includes(STATIC_CAVEAT), 'the same caveat text must appear verbatim in a failing message too');
  assert.ok(fail.toLowerCase().includes('introduced twice'), 'the message must say this exact defect has already been introduced twice and caught only by running the stack');
});
