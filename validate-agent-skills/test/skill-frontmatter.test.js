'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { SkillFrontmatter } = require('../src/skill-frontmatter.js');

function descriptionIn(...lines) {
  return SkillFrontmatter.parse(['---', 'name: a', ...lines, 'license: MIT', '---', 'body'].join('\n')).description;
}

describe('SkillFrontmatter', () => {
  it('reads name and description', () => {
    const frontmatter = SkillFrontmatter.parse('---\r\nname:  a-b \r\ndescription: Does: this\r\n---\r\n# A');
    assert.equal(frontmatter.name, 'a-b');
    assert.equal(frontmatter.description, 'Does: this');
  });

  it('is undefined without a block at the start', () => {
    assert.equal(SkillFrontmatter.parse('# A\n---\nname: a\n---\n'), undefined);
    assert.equal(SkillFrontmatter.parse('---\nname: a\n'), undefined);
  });

  it('ends at the first closing line', () => {
    assert.equal(SkillFrontmatter.parse('---\nname: a\n---\ndescription: b\n---\n').description, undefined);
  });

  it('removes matching quotes only', () => {
    assert.equal(descriptionIn('description: "a \'b\'"'), "a 'b'");
    assert.equal(descriptionIn("description: 'a'"), 'a');
    assert.equal(descriptionIn('description: "a" and b'), '"a" and b');
    assert.equal(descriptionIn('description: say "a"'), 'say "a"');
  });

  for (const indicator of ['>', '|', '>-', '|+', '>2']) {
    it(`joins the lines of a block that starts with ${indicator}`, () => {
      assert.equal(descriptionIn(`description: ${indicator}`, '  one', '', '  two: three'), 'one two: three');
    });
  }

  it('joins the lines of a wrapped value', () => {
    assert.equal(descriptionIn('description: one', '  two'), 'one two');
    assert.equal(descriptionIn('description: > one', '  two'), '> one two');
    assert.equal(descriptionIn('description: a >', '  two'), 'a > two');
  });

  it('ignores lines before the first field', () => {
    assert.equal(SkillFrontmatter.parse('---\n# comment\nname: a\n---\n').name, 'a');
  });
});
