'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { InstructionFolder } = require('../src/instruction-folder.js');

const CLAUDE = { fileName: 'CLAUDE.md' };

describe('InstructionFolder', () => {
  let root;

  function folderWith(content, { isSymlink = false } = {}) {
    fs.writeFileSync(path.join(root, 'app', 'CLAUDE.md'), content);
    return new InstructionFolder({ root, folder: 'app', files: [{ name: 'CLAUDE.md', isSymlink }] });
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

  it('knows which files it holds', () => {
    const folder = folderWith('');
    assert.equal(folder.has('CLAUDE.md'), true);
    assert.equal(folder.has('AGENTS.md'), false);
  });

  it('knows which of its files are symlinks', () => {
    assert.equal(folderWith('', { isSymlink: true }).isSymlink('CLAUDE.md'), true);
    assert.equal(folderWith('').isSymlink('CLAUDE.md'), false);
    assert.equal(folderWith('').isSymlink('AGENTS.md'), false);
  });

  for (const content of ['@AGENTS.md', '\uFEFF\r\n @AGENTS.md\r\n\n']) {
    it(`accepts ${JSON.stringify(content)} as a pure reference`, () => {
      assert.equal(folderWith(content).isPureReference(CLAUDE), true);
    });
  }

  for (const content of ['', '# Title\n@AGENTS.md', '@AGENTS.md\nmore', '@../AGENTS.md', '@./AGENTS.md', '@agents.md']) {
    it(`rejects ${JSON.stringify(content)} as a pure reference`, () => {
      assert.equal(folderWith(content).isPureReference(CLAUDE), false);
    });
  }

  it('rejects a symlink as a pure reference', () => {
    assert.equal(folderWith('@AGENTS.md', { isSymlink: true }).isPureReference(CLAUDE), false);
  });
});
