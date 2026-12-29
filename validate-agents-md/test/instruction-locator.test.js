'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { InputError } = require('../src/input-error.js');
const { InstructionLocator } = require('../src/instruction-locator.js');

describe('InstructionLocator', () => {
  let root;

  function write(file) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), '');
  }

  function commit(...files) {
    files.forEach(write);
    execFileSync('git', ['add', '--all'], { cwd: root });
  }

  function locate(...ignore) {
    return new InstructionLocator(root).locate({ fileNames: ['AGENTS.md', 'CLAUDE.md'], ignore });
  }

  function foldersWithout(...ignore) {
    return locate(...ignore).map(({ folder }) => folder);
  }

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'instruction-locator-'));
    execFileSync('git', ['init', '--quiet'], { cwd: root });
  });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('groups the committed files by folder, in order', () => {
    commit('b/my app/CLAUDE.md', 'CLAUDE.md', 'AGENTS.md', '.claude/CLAUDE.md', 'README.md');
    assert.deepEqual(locate(), [
      { folder: '.', files: [{ name: 'AGENTS.md', isSymlink: false }, { name: 'CLAUDE.md', isSymlink: false }] },
      { folder: '.claude', files: [{ name: 'CLAUDE.md', isSymlink: false }] },
      { folder: 'b/my app', files: [{ name: 'CLAUDE.md', isSymlink: false }] },
    ]);
  });

  it('recognises a symlink, also a dangling one', () => {
    fs.symlinkSync('AGENTS.md', path.join(root, 'CLAUDE.md'));
    commit();
    assert.deepEqual(locate(), [{ folder: '.', files: [{ name: 'CLAUDE.md', isSymlink: true }] }]);
  });

  it('skips files that are not committed, similar names and harnesses that are not listed', () => {
    commit('a/CLAUDE.local.md', 'b/MY-CLAUDE.md', 'c/GEMINI.md', 'd/CLAUDE.md/file');
    write('e/CLAUDE.md');
    assert.deepEqual(locate(), []);
  });

  it('skips the ignored globs', () => {
    commit('AGENTS.md', 'a/AGENTS.md', 'a/b/AGENTS.md', 'c/x/AGENTS.md', 'd/x/AGENTS.md');
    assert.deepEqual(foldersWithout('a/**'), ['.', 'c/x', 'd/x']);
    assert.deepEqual(foldersWithout('a', '**/x/**'), ['.']);
    assert.deepEqual(foldersWithout('*/AGENTS.md'), ['.', 'a/b', 'c/x', 'd/x']);
  });

  it('rejects an ignored path outside of the repository', () => {
    assert.throws(() => locate('../x'), error => error instanceof InputError && error.message.startsWith('Cannot list the instruction files: '));
  });
});
