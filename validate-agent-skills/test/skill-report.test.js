'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { SkillReport } = require('../src/skill-report.js');

const ERROR = { level: 'error', rule: 'r', file: 'SKILL.md', message: 'broken' };
const WARNING = { level: 'warning', rule: 'w', file: 'references/a.md', message: 'long' };

describe('SkillReport', () => {
  it('passes with warnings', () => {
    const report = new SkillReport();
    report.add('a', []);
    report.add('b', [WARNING]);
    assert.equal(report.exitCode, 0);
    assert.deepEqual(report.toLines(), [
      '✓ a',
      '::warning file=b/references/a.md,title=w::b: long',
      '\n✓ 2 skill(s) checked: 0 error(s), 1 warning(s).',
    ]);
  });

  it('fails with an error and lists every finding', () => {
    const report = new SkillReport();
    report.add('a', [ERROR, WARNING]);
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines(), [
      '::error file=a/SKILL.md,title=r::a: broken',
      '::warning file=a/references/a.md,title=w::a: long',
      '\n✗ 1 skill(s) checked: 1 error(s), 1 warning(s).',
    ]);
  });

  it('escapes paths and messages', () => {
    const report = new SkillReport();
    report.add('a:b,c%\r\nd', [{ ...ERROR, message: 'x\n::error::y' }]);
    report.add('e\r\n::error::f', []);
    assert.equal(report.toLines()[0], '::error file=a%3Ab%2Cc%25%0D%0Ad/SKILL.md,title=r::a:b,c%25%0D%0Ad: x%0A::error::y');
    assert.equal(report.toLines()[1], '✓ e  ::error::f');
  });

  it('fails on an unusable input with the escaped message only', () => {
    const report = SkillReport.failedInput('missing: a\r\n::error::b%');
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines(), ['::error::missing: a%0D%0A::error::b%25']);
  });
});
