'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ActionInputs } = require('../src/action-inputs.js');
const { SkillsCheck } = require('../src/skills-check.js');

describe('SkillsCheck', () => {
  let root;

  function commit(file, content) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
    execFileSync('git', ['add', '--all'], { cwd: root });
  }

  function run(inputs = {}) {
    return new SkillsCheck(new ActionInputs({ workspace: root, ...inputs })).run();
  }

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'skills-check-'));
    execFileSync('git', ['init', '--quiet'], { cwd: root });
    commit('skills/a/SKILL.md', '---\nname: a\ndescription: d\n---\n');
  });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('passes when every skill follows the rules', () => {
    assert.equal(run().exitCode, 0);
  });

  it('checks every skill, also after a failure', () => {
    commit('skills/0/SKILL.md', '# no frontmatter');
    const report = run();
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines().slice(0, 2), [
      '::error file=skills/0/SKILL.md,title=skill-frontmatter::skills/0: frontmatter is missing',
      '✓ skills/a',
    ]);
  });

  it('reports an unusable input', () => {
    assert.deepEqual(run({ paths: ['typo'] }).toLines(), ['::error::No committed SKILL.md found in typo']);
    assert.match(run({ rules: ['typo: off'] }).toLines()[0], /^::error::Unknown rule "typo"/);
  });

  it('does not hide an unexpected error', () => {
    fs.rmSync(path.join(root, 'skills/a/SKILL.md'));
    assert.throws(() => run(), /ENOENT/);
  });
});
