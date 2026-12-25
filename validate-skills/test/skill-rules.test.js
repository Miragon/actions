'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ReferenceLengthRule } = require('../src/reference-length-rule.js');
const { ReferencesAreMarkdownRule } = require('../src/references-are-markdown-rule.js');
const { SkillFrontmatterRule } = require('../src/skill-frontmatter-rule.js');
const { SkillLengthRule } = require('../src/skill-length-rule.js');
const { SkillStructureRule } = require('../src/skill-structure-rule.js');

function messagesOf(rule, skill) {
  return rule.violationsIn(skill).map(({ message }) => message);
}

describe('SkillStructureRule', () => {
  const rule = new SkillStructureRule();

  it('allows the entries of the skill layout', () => {
    assert.deepEqual(rule.violationsIn({ topLevelEntries: ['SKILL.md', 'scripts', 'references', 'assets', 'evals'] }), []);
  });

  it('names every other entry', () => {
    assert.deepEqual(rule.violationsIn({ topLevelEntries: ['SKILL.md', 'reference', 'a.sh'] }), [
      { file: 'SKILL.md', message: 'reference is not part of the skill layout, allowed are SKILL.md, scripts, references, assets, evals' },
      { file: 'SKILL.md', message: 'a.sh is not part of the skill layout, allowed are SKILL.md, scripts, references, assets, evals' },
    ]);
  });

  it('allows any entry in a skill that is also a plugin', () => {
    assert.deepEqual(rule.violationsIn({ isPlugin: true, topLevelEntries: ['SKILL.md', '.claude-plugin', 'commands'] }), []);
  });
});

describe('SkillFrontmatterRule', () => {
  function problems(frontmatter, name = 'a') {
    return messagesOf(new SkillFrontmatterRule(), { name, frontmatter });
  }

  it('accepts the longest name and description', () => {
    const name = 'a'.repeat(64);
    assert.deepEqual(problems({ name, description: 'd'.repeat(1024) }, name), []);
    assert.deepEqual(problems({ name: 'a1-b2-c', description: 'd' }, 'a1-b2-c'), []);
  });

  it('annotates the SKILL.md', () => {
    assert.deepEqual(new SkillFrontmatterRule().violationsIn({ name: 'a' }), [{ file: 'SKILL.md', message: 'frontmatter is missing' }]);
  });

  it('reports missing fields', () => {
    assert.deepEqual(problems({}), ['name is missing', 'description is missing']);
  });

  it('reports a name unlike the folder', () => {
    assert.deepEqual(problems({ name: 'b', description: 'd' }), ['name "b" does not match the folder name "a"']);
  });

  for (const name of ['A', 'a_b', 'a--b', '-a', 'a-']) {
    it(`reports ${name} as not lowercase-kebab`, () => {
      assert.deepEqual(problems({ name, description: 'd' }, name), [`name "${name}" is not lowercase-kebab`]);
    });
  }

  it('reports a name and a description over the limit', () => {
    const name = 'a'.repeat(65);
    assert.deepEqual(problems({ name, description: 'd'.repeat(1025) }, name), [
      'name has 65 characters, the limit is 64',
      'description has 1025 characters, the limit is 1024',
    ]);
  });
});

describe('ReferencesAreMarkdownRule', () => {
  it('reports every other file', () => {
    assert.deepEqual(new ReferencesAreMarkdownRule().violationsIn({ references: ['references/a.md', 'references/b.yml'] }), [
      { file: 'references/b.yml', message: 'references/b.yml is not Markdown, move code to scripts/ and templates or data to assets/' },
    ]);
  });
});

describe('SkillLengthRule', () => {
  const skillOf = lineCount => ({ lineCountOf: file => (file === 'SKILL.md' ? lineCount : 0) });

  it('accepts the limit and reports one line more', () => {
    assert.deepEqual(new SkillLengthRule(3).violationsIn(skillOf(3)), []);
    assert.deepEqual(new SkillLengthRule(3).violationsIn(skillOf(4)), [{ file: 'SKILL.md', message: 'SKILL.md has 4 lines, the limit is 3' }]);
  });
});

describe('ReferenceLengthRule', () => {
  it('reports only Markdown over the limit', () => {
    const lineCounts = { 'references/a.md': 3, 'references/b.md': 4, 'references/c.yml': 9 };
    const skill = { references: Object.keys(lineCounts), lineCountOf: file => lineCounts[file] };
    assert.deepEqual(new ReferenceLengthRule(3).violationsIn(skill), [
      { file: 'references/b.md', message: 'references/b.md has 4 lines, the limit is 3' },
    ]);
  });
});
