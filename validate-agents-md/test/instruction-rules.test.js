'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { NoUnreadAgentsMdRule } = require('../src/no-unread-agents-md-rule.js');
const { NoLocalFilesRule } = require('../src/no-local-files-rule.js');
const { ReferenceOnlyRule } = require('../src/reference-only-rule.js');

function folderWith(files, { symlinks = [], ...properties } = {}) {
  return {
    has: file => files.includes(file),
    isSymlink: file => symlinks.includes(file),
    pathOf: file => `app/${file}`,
    ...properties,
  };
}

describe('ReferenceOnlyRule', () => {
  const rule = new ReferenceOnlyRule();

  it('accepts a pure reference next to an AGENTS.md, and no CLAUDE.md', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md', 'CLAUDE.md'], { hasPureReference: true })), []);
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md'])), []);
  });

  it('reports other content', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['CLAUDE.md'], { hasPureReference: false })), [
      { file: 'app/CLAUDE.md', message: 'must contain only "@AGENTS.md". Move the content to app/AGENTS.md.' },
    ]);
  });

  it('reports a symlink', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['CLAUDE.md'], { symlinks: ['CLAUDE.md'] })), [
      { file: 'app/CLAUDE.md', message: 'is a symlink. Replace it with a file that contains only "@AGENTS.md".' },
    ]);
  });

  it('reports a reference without an AGENTS.md', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['CLAUDE.md'], { hasPureReference: true })), [
      { file: 'app/CLAUDE.md', message: 'points to a missing file. Add app/AGENTS.md or remove this file.' },
    ]);
  });
});

describe('NoUnreadAgentsMdRule', () => {
  const rule = new NoUnreadAgentsMdRule();

  it('accepts an AGENTS.md that Claude Code reads, and a folder without one', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md'])), []);
    assert.deepEqual(rule.violationsIn(folderWith(['CLAUDE.local.md'], { claudeMdReadInstead: 'CLAUDE.md' })), []);
  });

  it('reports an AGENTS.md that Claude Code skips', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md'], { claudeMdReadInstead: 'CLAUDE.md' })), [
      { file: 'app/AGENTS.md', message: 'is not read by Claude Code, because it reads CLAUDE.md instead. Add app/CLAUDE.md that contains only "@AGENTS.md".' },
    ]);
  });
});

describe('NoLocalFilesRule', () => {
  const rule = new NoLocalFilesRule();

  it('accepts shared files', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md', 'CLAUDE.md'])), []);
  });

  it('reports every local file', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['CLAUDE.local.md', 'AGENTS.local.md', 'AGENTS.override.md'])), [
      { file: 'app/CLAUDE.local.md', message: 'must not be committed. Move shared instructions to app/AGENTS.md and add CLAUDE.local.md to .gitignore.' },
      { file: 'app/AGENTS.local.md', message: 'must not be committed. Move shared instructions to app/AGENTS.md and add AGENTS.local.md to .gitignore.' },
      { file: 'app/AGENTS.override.md', message: 'must not be committed. Move shared instructions to app/AGENTS.md and add AGENTS.override.md to .gitignore.' },
    ]);
  });
});
