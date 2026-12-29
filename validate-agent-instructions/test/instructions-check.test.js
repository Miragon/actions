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

  it('passes when every reference is pure', () => {
    const report = run();
    assert.equal(report.exitCode, 0);
    assert.deepEqual(report.toLines(), ['✓ .', '\n✓ 1 folder(s) checked: 0 error(s), 0 warning(s).']);
  });

  it('reports the findings of every folder at once', () => {
    commit({ 'a/AGENTS.md': '', 'a/CLAUDE.md': 'own', 'b/CLAUDE.md': '@AGENTS.md', 'c/AGENTS.md': '' });
    const report = run();
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines(), [
      '✓ .',
      '::error file=a/CLAUDE.md,title=reference-only::a/CLAUDE.md: must contain only "@AGENTS.md". Move the content to a/AGENTS.md.',
      '::error file=b/CLAUDE.md,title=source-exists::b/CLAUDE.md: has no AGENTS.md next to it. Add the instructions as b/AGENTS.md.',
      '::warning file=c/AGENTS.md,title=reference-exists::c/AGENTS.md: has no CLAUDE.md next to it. Add c/CLAUDE.md that contains only "@AGENTS.md".',
      '\n✗ 4 folder(s) checked: 2 error(s), 1 warning(s).',
    ]);
  });

  it('applies the harnesses, ignore and rules inputs', () => {
    commit({ 'a/CLAUDE.md': 'own', 'GEMINI.md': 'own' });
    assert.equal(run({ ignore: ['a/**'] }).exitCode, 0);
    assert.equal(run({ ignore: ['a/**'], harnesses: ['gemini'] }).exitCode, 1);
    assert.equal(run({ rules: ['reference-only: off', 'source-exists: warning'] }).exitCode, 0);
  });

  it('passes without instruction files', () => {
    assert.deepEqual(run({ ignore: ['**'] }).toLines(), ['✓ No instruction files found, nothing to check.']);
  });

  it('reports an unusable input', () => {
    assert.match(run({ harnesses: [] }).toLines()[0], /^::error::harnesses is empty/);
    assert.match(run({ rules: ['typo: off'] }).toLines()[0], /^::error::Unknown rule "typo"/);
  });

  it('does not hide an unexpected error', () => {
    fs.rmSync(path.join(root, 'CLAUDE.md'));
    assert.throws(() => run(), /ENOENT/);
  });
});
