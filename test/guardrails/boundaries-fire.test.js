'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const PROJECT_ROOT = path.join(__dirname, '..', '..');
const DEPENDENCY_CRUISER = path.join(PROJECT_ROOT, 'node_modules', 'dependency-cruiser', 'bin', 'dependency-cruiser.mjs');
const PIN = 'pin-npm-dependencies';
const VALIDATE = 'validate-claude-code-plugins';
const SKILLS = 'validate-agent-skills';
const INSTRUCTIONS = 'validate-agent-instructions';

const VIOLATIONS = [
  { rule: 'no-cycles', file: `${PIN}/src/pin-check.js`, imports: './index.js' },
  { rule: 'pure-modules-without-node', file: `${PIN}/src/pin-policy.js`, imports: 'fs' },
  { rule: 'pure-modules-without-node', file: `${PIN}/src/pin-report.js`, imports: 'node:path' },
  { rule: 'pure-modules-without-node', file: `${PIN}/src/action-inputs.js`, imports: 'node:process' },
  { rule: 'leaf-modules-stand-alone', file: `${PIN}/src/pin-report.js`, imports: './pin-policy.js' },
  { rule: 'leaf-modules-stand-alone', file: `${PIN}/src/input-error.js`, imports: './pin-policy.js' },
  { rule: 'locator-knows-only-the-input-error', file: `${PIN}/src/manifest-locator.js`, imports: './pin-policy.js' },
  { rule: 'actions-stand-alone', file: `${PIN}/src/pin-check.js`, imports: `../../${VALIDATE}/src/index.js` },
  { rule: 'no-npm-packages-in-production', file: `${PIN}/src/pin-check.js`, imports: 'oxlint' },
  { rule: 'no-npm-packages-in-production', file: `${PIN}/src/pin-check.js`, imports: 'not-installed' },
  { rule: 'no-tests-in-production', file: `${PIN}/src/pin-check.js`, imports: '../test/pin-policy.test.js' },
  { rule: 'no-tests-in-production', file: `${PIN}/src/pin-check.js`, imports: '../../test/guardrails/lint-rules-fire.test.js' },
  { rule: 'pure-modules-without-node', file: `${VALIDATE}/src/validation-report.js`, imports: 'node:crypto' },
  { rule: 'leaf-modules-stand-alone', file: `${VALIDATE}/src/validation-report.js`, imports: './input-error.js' },
  { rule: 'leaf-modules-stand-alone', file: `${VALIDATE}/src/action-inputs.js`, imports: './input-error.js' },
  { rule: 'locator-knows-only-the-input-error', file: `${VALIDATE}/src/plugin-locator.js`, imports: './claude-validator.js' },
  { rule: 'actions-stand-alone', file: `${VALIDATE}/src/plugins-check.js`, imports: `../../${PIN}/src/index.js` },
  { rule: 'leaf-modules-stand-alone', file: `${SKILLS}/src/skill-report.js`, imports: './input-error.js' },
  { rule: 'locator-knows-only-the-input-error', file: `${SKILLS}/src/skill-locator.js`, imports: './skill-report.js' },
  { rule: 'actions-stand-alone', file: `${SKILLS}/src/skills-check.js`, imports: `../../${PIN}/src/index.js` },
  { rule: 'leaf-modules-stand-alone', file: `${INSTRUCTIONS}/src/instruction-report.js`, imports: './input-error.js' },
  { rule: 'locator-knows-only-the-input-error', file: `${INSTRUCTIONS}/src/instruction-locator.js`, imports: './instruction-report.js' },
  { rule: 'actions-stand-alone', file: `${INSTRUCTIONS}/src/instructions-check.js`, imports: `../../${PIN}/src/index.js` },
];

function cruise(directory) {
  const args = [DEPENDENCY_CRUISER, '--config', '.dependency-cruiser.cjs', '--output-type', 'json', `${PIN}/src`, `${VALIDATE}/src`, `${SKILLS}/src`, `${INSTRUCTIONS}/src`];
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
    for (const copied of [`${PIN}/src`, `${PIN}/test`, `${VALIDATE}/src`, `${SKILLS}/src`, `${INSTRUCTIONS}/src`, 'test', 'package.json', '.dependency-cruiser.cjs']) {
      fs.cpSync(path.join(PROJECT_ROOT, copied), path.join(directory, copied), { recursive: true });
    }
    fs.symlinkSync(path.join(PROJECT_ROOT, 'node_modules'), path.join(directory, 'node_modules'), 'dir');
    fs.appendFileSync(path.join(directory, file), `\nrequire('${imports}');\n`);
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
