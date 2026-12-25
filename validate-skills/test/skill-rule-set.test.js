'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { InputError } = require('../src/input-error.js');
const { SkillRuleSet } = require('../src/skill-rule-set.js');

const BROKEN_SKILL = {
  name: 'a',
  topLevelEntries: ['junk'],
  references: ['references/a.yml', 'references/b.md'],
  lineCountOf: file => (file === 'SKILL.md' ? 11 : 21),
};

function levelsWith(...rules) {
  const ruleSet = new SkillRuleSet({ rules, maxSkillLines: 10, maxReferenceLines: 20 });
  return Object.fromEntries(ruleSet.findingsIn(BROKEN_SKILL).map(({ rule, level }) => [rule, level]));
}

function assertInputError(action, message) {
  assert.throws(action, error => error instanceof InputError && error.message === message);
}

describe('SkillRuleSet', () => {
  it('has a default level for every rule', () => {
    assert.deepEqual(levelsWith(), {
      'skill-structure': 'error',
      'skill-frontmatter': 'error',
      'references-are-markdown': 'error',
      'skill-length': 'error',
      'reference-length': 'warning',
    });
  });

  it('changes the level of the given rules only', () => {
    assert.deepEqual(levelsWith('skill-structure: off', 'skill-length:warning', 'reference-length : error'), {
      'skill-frontmatter': 'error',
      'references-are-markdown': 'error',
      'skill-length': 'warning',
      'reference-length': 'error',
    });
  });

  it('names the file and the message of a finding', () => {
    const [finding] = new SkillRuleSet({ rules: [], maxSkillLines: 1, maxReferenceLines: 1 }).findingsIn(BROKEN_SKILL);
    assert.equal(finding.file, 'SKILL.md');
    assert.match(finding.message, /^junk is not part/);
  });

  it('rejects an unknown rule', () => {
    assertInputError(() => levelsWith('typo: off'), 'Unknown rule "typo" in rules, known are skill-structure, skill-frontmatter, references-are-markdown, skill-length, reference-length');
  });

  for (const line of ['skill-length: warn', 'skill-length']) {
    it(`rejects "${line}"`, () => {
      assertInputError(() => levelsWith(line), `"${line}" in rules needs one of the levels error, warning, off`);
    });
  }

  for (const limit of [0, 1.5, NaN]) {
    it(`rejects ${limit} as a limit`, () => {
      assertInputError(() => new SkillRuleSet({ rules: [], maxSkillLines: limit, maxReferenceLines: 1 }), 'max-skill-lines is not a positive whole number');
      assertInputError(() => new SkillRuleSet({ rules: [], maxSkillLines: 1, maxReferenceLines: limit }), 'max-reference-lines is not a positive whole number');
    });
  }
});
