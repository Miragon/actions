'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { InstructionReport } = require('../src/instruction-report.js');

const FINDING = { rule: 'r', file: 'a/CLAUDE.md', message: 'broken' };

describe('InstructionReport', () => {
  it('passes without findings', () => {
    const report = new InstructionReport();
    report.add('.', []);
    report.add('a', []);
    assert.equal(report.exitCode, 0);
    assert.deepEqual(report.toLines(), ['✓ .', '✓ a', '\n✓ 2 folder(s) checked: 0 error(s).']);
  });

  it('fails with a finding and lists every one', () => {
    const report = new InstructionReport();
    report.add('a', [FINDING, { ...FINDING, file: 'a/AGENTS.md' }]);
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines(), [
      '::error file=a/CLAUDE.md,title=r::a/CLAUDE.md: broken',
      '::error file=a/AGENTS.md,title=r::a/AGENTS.md: broken',
      '\n✗ 1 folder(s) checked: 2 error(s).',
    ]);
  });

  it('passes with a note when there is nothing to check', () => {
    const report = new InstructionReport();
    assert.equal(report.exitCode, 0);
    assert.deepEqual(report.toLines(), ['✓ No instruction files found, nothing to check.']);
  });

  it('escapes paths and messages', () => {
    const report = new InstructionReport();
    report.add('a', [{ ...FINDING, file: 'a:b,c%\r\nd', message: 'x\n::error::y' }]);
    report.add('e\r\n::error::f', []);
    assert.equal(report.toLines()[0], '::error file=a%3Ab%2Cc%25%0D%0Ad,title=r::a:b,c%25%0D%0Ad: x%0A::error::y');
    assert.equal(report.toLines()[1], '✓ e  ::error::f');
  });

  it('fails on an unusable input with the escaped message only', () => {
    const report = InstructionReport.failedInput('missing: a\r\n::error::b%');
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines(), ['::error::missing: a%0D%0A::error::b%25']);
  });
});
