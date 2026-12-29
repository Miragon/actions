'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ReferenceExistsRule } = require('../src/reference-exists-rule.js');
const { ReferenceOnlyRule } = require('../src/reference-only-rule.js');
const { SourceExistsRule } = require('../src/source-exists-rule.js');

const HARNESSES = [{ fileName: 'CLAUDE.md' }, { fileName: 'GEMINI.md' }];

function folderWith(files, { pure = [], symlinks = [] } = {}) {
  return {
    has: file => files.includes(file),
    isSymlink: file => symlinks.includes(file),
    isPureReference: ({ fileName }) => pure.includes(fileName),
    pathOf: file => `app/${file}`,
  };
}

describe('ReferenceOnlyRule', () => {
  const rule = new ReferenceOnlyRule(HARNESSES);

  it('accepts pure references and missing files', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md', 'CLAUDE.md'], { pure: ['CLAUDE.md'] })), []);
  });

  it('reports the file of every harness with its own content', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['CLAUDE.md', 'GEMINI.md'])), [
      { file: 'app/CLAUDE.md', message: 'must contain only "@AGENTS.md". Move the content to app/AGENTS.md.' },
      { file: 'app/GEMINI.md', message: 'must contain only "@AGENTS.md". Move the content to app/AGENTS.md.' },
    ]);
  });

  it('reports a symlink', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['CLAUDE.md'], { symlinks: ['CLAUDE.md'] })), [
      { file: 'app/CLAUDE.md', message: 'is a symlink. Replace it with a file that contains only "@AGENTS.md".' },
    ]);
  });
});

describe('SourceExistsRule', () => {
  const rule = new SourceExistsRule(HARNESSES);

  it('accepts a folder with an AGENTS.md', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md', 'CLAUDE.md'])), []);
  });

  it('reports every harness file without an AGENTS.md', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['GEMINI.md'])), [
      { file: 'app/GEMINI.md', message: 'has no AGENTS.md next to it. Add the instructions as app/AGENTS.md.' },
    ]);
  });
});

describe('ReferenceExistsRule', () => {
  const rule = new ReferenceExistsRule(HARNESSES);

  it('accepts a folder with the file of every harness, or without an AGENTS.md', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md', 'CLAUDE.md', 'GEMINI.md'])), []);
    assert.deepEqual(rule.violationsIn(folderWith(['CLAUDE.md'])), []);
  });

  it('reports every missing harness file at the AGENTS.md', () => {
    assert.deepEqual(rule.violationsIn(folderWith(['AGENTS.md', 'CLAUDE.md'])), [
      { file: 'app/AGENTS.md', message: 'has no GEMINI.md next to it. Add app/GEMINI.md that contains only "@AGENTS.md".' },
    ]);
  });
});
