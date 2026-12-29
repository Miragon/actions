'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { InputError } = require('../src/input-error.js');
const { SkillLocator } = require('../src/skill-locator.js');

describe('SkillLocator', () => {
  let root;

  function commit(...files) {
    for (const file of files) {
      fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      fs.writeFileSync(path.join(root, file), '');
    }
    execFileSync('git', ['add', '--all'], { cwd: root });
  }

  function foldersIn(...paths) {
    return new SkillLocator(root).locate(paths).map(({ folder }) => folder);
  }

  function assertInputError(action, message) {
    assert.throws(action, error => error instanceof InputError && error.message.startsWith(message));
  }

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-locator-'));
    execFileSync('git', ['init', '--quiet'], { cwd: root });
  });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('finds the committed skills in any folder with their own files', () => {
    commit('b/skills/my skill/SKILL.md', 'b/skills/my skill/references/x.md', 'b/skills/my skill 2/y.md', '.claude/skills/a/SKILL.md', 'README.md');
    assert.deepEqual(new SkillLocator(root).locate(['.']), [
      { folder: '.claude/skills/a', files: ['SKILL.md'] },
      { folder: 'b/skills/my skill', files: ['SKILL.md', 'references/x.md'] },
    ]);
  });

  it('finds a skill in the root', () => {
    commit('SKILL.md', 'scripts/a.js');
    assert.deepEqual(new SkillLocator(root).locate(['.']), [{ folder: '.', files: ['SKILL.md', 'scripts/a.js'] }]);
  });

  it('ignores files that are not committed and similar names', () => {
    commit('.gitignore', 'a/SKILL.md', 'b/MY-SKILL.md', 'c/SKILL.md.txt');
    fs.mkdirSync(path.join(root, 'd'));
    fs.writeFileSync(path.join(root, 'd', 'SKILL.md'), '');
    assert.deepEqual(foldersIn('.'), ['a']);
  });

  it('searches only the given paths and names each skill once, in order', () => {
    commit('c/z/SKILL.md', 'c/a/SKILL.md', 'b/SKILL.md', 'd/SKILL.md');
    assert.deepEqual(foldersIn('c', 'c/z', './b'), ['b', 'c/a', 'c/z']);
  });

  it('keeps all files of a skill when the path names only its SKILL.md', () => {
    commit('a/SKILL.md', 'a/b.md');
    assert.deepEqual(new SkillLocator(root).locate(['a/SKILL.md'])[0].files, ['SKILL.md', 'b.md']);
  });

  it('rejects a path without a skill, also next to one with a skill', () => {
    commit('a/SKILL.md');
    assertInputError(() => foldersIn('a', 'typo'), 'No committed SKILL.md found in typo');
  });

  it('rejects a path outside of the repository', () => {
    assertInputError(() => foldersIn('../'), 'Cannot list the files in ../: ');
  });
});
