'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PROJECT_ROOT = path.join(__dirname, '..', '..');
const DEPENDENCY_CRUISER = path.join(PROJECT_ROOT, 'node_modules', 'dependency-cruiser', 'bin', 'dependency-cruiser.mjs');
const ACTION = 'pin-npm-dependencies';
const OTHER_ACTION = 'other-action';

const VIOLATIONS = [
  { rule: 'no-cycles', file: 'pin-check.js', imports: './index.js' },
  { rule: 'pure-modules-without-node', file: 'pin-policy.js', imports: 'fs' },
  { rule: 'pure-modules-without-node', file: 'pin-report.js', imports: 'node:path' },
  { rule: 'pure-modules-without-node', file: 'action-inputs.js', imports: 'node:process' },
  { rule: 'leaf-modules-stand-alone', file: 'pin-report.js', imports: './pin-policy.js' },
  { rule: 'leaf-modules-stand-alone', file: 'input-error.js', imports: './pin-policy.js' },
  { rule: 'locator-knows-only-the-input-error', file: 'manifest-locator.js', imports: './pin-policy.js' },
  { rule: 'actions-stand-alone', file: 'pin-check.js', imports: `../../${OTHER_ACTION}/src/index.js` },
  { rule: 'no-npm-packages-in-production', file: 'pin-check.js', imports: 'oxlint' },
  { rule: 'no-npm-packages-in-production', file: 'pin-check.js', imports: 'not-installed' },
  { rule: 'no-tests-in-production', file: 'pin-check.js', imports: '../test/pin-policy.test.js' },
  { rule: 'no-tests-in-production', file: 'pin-check.js', imports: '../../test/guardrails/lint-rules-fire.test.js' },
];

function cruise(directory) {
  const args = [DEPENDENCY_CRUISER, '--config', '.dependency-cruiser.cjs', '--output-type', 'json', `${ACTION}/src`, `${OTHER_ACTION}/src`];
  return new Promise((resolve, reject) => {
    execFile(process.execPath, args, { cwd: directory, maxBuffer: 16 * 1024 * 1024 }, (error, stdout) => {
      if (stdout) resolve(JSON.parse(stdout).summary.violations);
      else reject(error);
    });
  });
}

async function rulesBrokenBy({ file, imports }) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'boundaries-'));
  try {
    for (const copied of [ACTION, 'test', 'package.json', '.dependency-cruiser.cjs']) {
      fs.cpSync(path.join(PROJECT_ROOT, copied), path.join(directory, copied), { recursive: true });
    }
    fs.mkdirSync(path.join(directory, OTHER_ACTION, 'src'), { recursive: true });
    fs.writeFileSync(path.join(directory, OTHER_ACTION, 'src', 'index.js'), '');
    fs.symlinkSync(path.join(PROJECT_ROOT, 'node_modules'), path.join(directory, 'node_modules'), 'dir');
    fs.appendFileSync(path.join(directory, ACTION, 'src', file), `\nrequire('${imports}');\n`);
    const violations = await cruise(directory);
    return [...new Set(violations.map(({ rule }) => rule.name))];
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

describe('module boundaries', () => {
  describe('fire on a planted import', { concurrency: 4 }, () => {
    for (const violation of VIOLATIONS) {
      it(`${violation.file} importing ${violation.imports} breaks only ${violation.rule}`, async () => {
        assert.deepEqual(await rulesBrokenBy(violation), [violation.rule]);
      });
    }
  });

  it('have a planted import for every configured rule', () => {
    const { forbidden } = require('../../.dependency-cruiser.cjs');
    const plantedRules = new Set(VIOLATIONS.map(({ rule }) => rule));
    assert.deepEqual(forbidden.map(({ name }) => name).filter(name => !plantedRules.has(name)), []);
  });

  it('leave package.json without runtime dependencies', () => {
    assert.equal(require('../../package.json').dependencies, undefined);
  });
});
