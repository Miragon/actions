'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ActionInputs } = require('../src/action-inputs.js');
const { InstructionsCheck } = require('../src/instructions-check.js');

describe('InstructionsCheck', () => {
  let root;

  function commit(contentByFile) {
    for (const [file, content] of Object.entries(contentByFile)) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), content);
    }
    execFileSync('git', ['add', '--all'], { cwd: root });
  }

  function run(inputs = {}) {
    return new InstructionsCheck(new ActionInputs({ workspace: root, ...inputs })).run();
  }

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'instructions-check-'));
    execFileSync('git', ['init', '--quiet'], { cwd: root });
    commit({ 'AGENTS.md': '# Instructions', 'CLAUDE.md': '@AGENTS.md\n' });
  });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('passes when every AGENTS.md has a pure reference', () => {
    const report = run();
    assert.equal(report.exitCode, 0);
    assert.deepEqual(report.toLines(), ['✓ .', '\n✓ 1 folder(s) checked: 0 error(s).']);
  });

  it('passes with AGENTS.md files only', () => {
    fs.rmSync(path.join(root, 'CLAUDE.md'));
    commit({ 'a/AGENTS.md': '' });
    assert.deepEqual(run().toLines(), ['✓ .', '✓ a', '\n✓ 2 folder(s) checked: 0 error(s).']);
  });

  it('reports the findings of every folder at once', () => {
    commit({ 'a/AGENTS.md': '', 'a/CLAUDE.md': 'own', 'b/CLAUDE.md': '@AGENTS.md', 'c/AGENTS.md': '', 'd/CLAUDE.local.md': '' });
    const report = run();
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines().map(line => line.replace(/::([^:]+): .*/, '::$1')), [
      '✓ .',
      '::error file=a/CLAUDE.md,title=reference-only::a/CLAUDE.md',
      '::error file=b/CLAUDE.md,title=reference-only::b/CLAUDE.md',
      '::error file=c/AGENTS.md,title=no-unread-agents-md::c/AGENTS.md',
      '::error file=d/CLAUDE.local.md,title=no-local-files::d/CLAUDE.local.md',
      '\n✗ 5 folder(s) checked: 4 error(s).',
    ]);
  });

  it('skips ignored paths', () => {
    commit({ 'a/CLAUDE.md': 'own' });
    assert.equal(run({ ignore: ['a/**'] }).exitCode, 0);
    assert.deepEqual(run({ ignore: ['**'] }).toLines(), ['✓ No instruction files found, nothing to check.']);
  });

  it('reports an unusable input', () => {
    assert.match(run({ ignore: ['../x'] }).toLines()[0], /^::error::Cannot list the instruction files/);
  });

  it('does not hide an unexpected error', () => {
    fs.rmSync(path.join(root, 'CLAUDE.md'));
    assert.throws(() => run(), /ENOENT/);
  });
});
