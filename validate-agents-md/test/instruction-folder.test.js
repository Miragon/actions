'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { InstructionFolder } = require('../src/instruction-folder.js');

describe('InstructionFolder', () => {
  let root;

  function folderWith(content, { isSymlink = false } = {}) {
    fs.writeFileSync(path.join(root, 'app', 'CLAUDE.md'), content);
    const files = [{ name: 'CLAUDE.md', isSymlink }, { name: 'AGENTS.md', isSymlink: false }];
    return new InstructionFolder({ root, folder: 'app', files, claudeMdFolders: ['app'] });
  }

  function claudeMdReadInsteadOf(folder, claudeMdFolders, files = [{ name: 'AGENTS.md', isSymlink: false }]) {
    return new InstructionFolder({ root, folder, files, claudeMdFolders }).claudeMdReadInstead;
  }

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'instruction-folder-'));
    fs.mkdirSync(path.join(root, 'app'));
  });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('names its files relative to the repository root', () => {
    assert.equal(new InstructionFolder({ root, folder: 'a/b', files: [] }).pathOf('CLAUDE.md'), 'a/b/CLAUDE.md');
    assert.equal(new InstructionFolder({ root, folder: '.', files: [] }).pathOf('CLAUDE.md'), 'CLAUDE.md');
  });

  it('knows its files and which of them are symlinks', () => {
    const folder = folderWith('', { isSymlink: true });
    assert.equal(folder.has('CLAUDE.md'), true);
    assert.equal(folder.has('CLAUDE.local.md'), false);
    assert.equal(folder.isSymlink('CLAUDE.md'), true);
    assert.equal(folder.isSymlink('AGENTS.md'), false);
  });

  for (const content of ['@AGENTS.md', '\uFEFF\r\n @AGENTS.md\r\n\n']) {
    it(`accepts ${JSON.stringify(content)} as a pure reference`, () => {
      assert.equal(folderWith(content).hasPureReference, true);
    });
  }

  for (const content of ['', '# Title\n@AGENTS.md', '@AGENTS.md\nmore', '@../AGENTS.md', '@./AGENTS.md', '@agents.md']) {
    it(`rejects ${JSON.stringify(content)} as a pure reference`, () => {
      assert.equal(folderWith(content).hasPureReference, false);
    });
  }

  it('rejects a symlink as a pure reference', () => {
    assert.equal(folderWith('@AGENTS.md', { isSymlink: true }).hasPureReference, false);
  });

  it('names the closest CLAUDE.md that Claude Code reads instead of the AGENTS.md', () => {
    assert.equal(claudeMdReadInsteadOf('a/b', ['.']), 'CLAUDE.md');
    assert.equal(claudeMdReadInsteadOf('a/b', ['.', 'a', 'c']), 'a/CLAUDE.md');
  });

  it('treats .claude/CLAUDE.md like a CLAUDE.md in the folder around it', () => {
    assert.equal(claudeMdReadInsteadOf('.', ['.claude']), '.claude/CLAUDE.md');
    assert.equal(claudeMdReadInsteadOf('a', ['a/.claude']), 'a/.claude/CLAUDE.md');
    assert.equal(claudeMdReadInsteadOf('a/.claude', ['a']), 'a/CLAUDE.md');
    assert.equal(claudeMdReadInsteadOf('b', ['a/.claude']), undefined);
  });

  it('names none without a CLAUDE.md in the folder or above it', () => {
    assert.equal(claudeMdReadInsteadOf('a', []), undefined);
    assert.equal(claudeMdReadInsteadOf('ab', ['a', 'ab/c']), undefined);
  });

  it('names none when the folder has its own CLAUDE.md', () => {
    assert.equal(claudeMdReadInsteadOf('a', ['.', 'a'], [{ name: 'CLAUDE.md', isSymlink: false }]), undefined);
  });
});
