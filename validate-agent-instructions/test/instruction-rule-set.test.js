'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { InputError } = require('../src/input-error.js');
const { InstructionRuleSet } = require('../src/instruction-rule-set.js');

const HARNESSES = [{ fileName: 'CLAUDE.md' }, { fileName: 'GEMINI.md' }];

function folderWith(...files) {
  return { has: file => files.includes(file), isSymlink: () => false, isPureReference: () => false, pathOf: file => file };
}

function findingsWith(...rules) {
  const ruleSet = new InstructionRuleSet({ harnesses: HARNESSES, rules });
  return [folderWith('CLAUDE.md'), folderWith('AGENTS.md', 'CLAUDE.md')].flatMap(folder => ruleSet.findingsIn(folder));
}

function levelsWith(...rules) {
  return Object.fromEntries(findingsWith(...rules).map(({ rule, level }) => [rule, level]));
}

function assertInputError(action, message) {
  assert.throws(action, error => error instanceof InputError && error.message === message);
}

describe('InstructionRuleSet', () => {
  it('has a default level for every rule', () => {
    assert.deepEqual(levelsWith(), { 'reference-only': 'error', 'source-exists': 'error', 'reference-exists': 'warning' });
  });

  it('changes the level of the given rules only', () => {
    assert.deepEqual(levelsWith('source-exists: off', 'reference-exists : error'), { 'reference-only': 'error', 'reference-exists': 'error' });
  });

  it('names the file and the message of a finding', () => {
    const [finding] = findingsWith();
    assert.equal(finding.file, 'CLAUDE.md');
    assert.match(finding.message, /^must contain only/);
  });

  it('rejects an unknown rule', () => {
    assertInputError(() => levelsWith('typo: off'), 'Unknown rule "typo" in rules, known are reference-only, source-exists, reference-exists');
  });

  for (const line of ['reference-only: warn', 'reference-only']) {
    it(`rejects "${line}"`, () => {
      assertInputError(() => levelsWith(line), `"${line}" in rules needs one of the levels error, warning, off`);
    });
  }
});
