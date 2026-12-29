'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Skill } = require('../src/skill.js');

describe('Skill', () => {
  let root;

  function skillWith(...files) {
    return new Skill({ root, folder: 'skills/a', files });
  }

  function write(content) {
    fs.mkdirSync(path.join(root, 'skills', 'a'), { recursive: true });
    fs.writeFileSync(path.join(root, 'skills', 'a', 'SKILL.md'), content);
  }

  beforeEach(() => { root = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-')); });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('is named like its folder', () => {
    assert.equal(skillWith().name, 'a');
    assert.equal(new Skill({ root, folder: '.', files: [] }).name, path.basename(root));
  });

  it('names each top-level entry once', () => {
    assert.deepEqual(skillWith('SKILL.md', 'scripts/a.js', 'scripts/b/c.js').topLevelEntries, ['SKILL.md', 'scripts']);
  });

  it('names its references', () => {
    assert.deepEqual(skillWith('SKILL.md', 'references/a/b.md', 'assets/references/c.md').references, ['references/a/b.md']);
  });

  it('is a plugin when it holds a plugin manifest', () => {
    assert.equal(skillWith('SKILL.md', '.claude-plugin/plugin.json').isPlugin, true);
    assert.equal(skillWith('SKILL.md').isPlugin, false);
  });

  it('reads its frontmatter', () => {
    write('---\nname: b\n---\n');
    assert.equal(skillWith('SKILL.md').frontmatter.name, 'b');
  });

  for (const [content, lineCount] of [['', 0], ['a', 1], ['a\n', 1], ['a\n\nb', 3], ['\n', 1]]) {
    it(`counts ${lineCount} line(s) in ${JSON.stringify(content)}`, () => {
      write(content);
      assert.equal(skillWith('SKILL.md').lineCountOf('SKILL.md'), lineCount);
    });
  }
});
