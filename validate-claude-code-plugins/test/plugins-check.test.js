'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { PluginsCheck } = require('../src/plugins-check.js');

const MARKETPLACE = '.claude-plugin/marketplace.json';

describe('PluginsCheck', () => {
  let root;

  function write(file, content) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
  }

  function validatorRejecting(...invalidTargets) {
    const validated = [];
    return {
      validated,
      validate(target) {
        validated.push(target);
        return { isValid: !invalidTargets.includes(target), output: `checked ${target}` };
      },
    };
  }

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'plugins-check-'));
    write(MARKETPLACE, JSON.stringify({ plugins: [{ source: './a' }, { source: './b' }] }));
    execFileSync('git', ['init', '--quiet'], { cwd: root });
  });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('passes when the marketplace and every plugin are valid', () => {
    assert.equal(new PluginsCheck({ root }, validatorRejecting()).run().exitCode, 0);
  });

  it('checks everything, also after a failure', () => {
    const validator = validatorRejecting(MARKETPLACE, 'a');
    const report = new PluginsCheck({ root }, validator).run();
    assert.equal(report.exitCode, 1);
    assert.deepEqual(validator.validated, [MARKETPLACE, 'a', 'b']);
    assert.equal(report.toLines().at(-1), `\n2 of 3 are invalid:\n  ${MARKETPLACE}\n  a`);
  });

  it('guards the output with a new secret in every run', () => {
    const guardOfRun = () => new PluginsCheck({ root }, validatorRejecting('a')).run().toLines()
      .find(line => line.startsWith('::stop-commands::'));
    assert.match(guardOfRun(), /^::stop-commands::[\da-f-]{36}$/);
    assert.notEqual(guardOfRun(), guardOfRun());
  });

  it('reports a missing marketplace without validating anything', () => {
    fs.rmSync(path.join(root, MARKETPLACE));
    const validator = validatorRejecting();
    const report = new PluginsCheck({ root }, validator).run();
    assert.deepEqual(report.toLines(), [`::error::No ${MARKETPLACE} found in ${root}`]);
    assert.deepEqual(validator.validated, []);
  });

  it('does not hide an unexpected error', () => {
    const broken = { validate() { throw new Error('no Claude Code'); } };
    assert.throws(() => new PluginsCheck({ root }, broken).run(), /no Claude Code/);
  });

  it('rethrows an unexpected error of the search', t => {
    t.mock.method(fs, 'existsSync', () => { throw new RangeError('unexpected'); });
    assert.throws(() => new PluginsCheck({ root }, validatorRejecting()).run(), RangeError);
  });
});
