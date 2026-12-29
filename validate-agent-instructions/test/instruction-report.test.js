'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { InstructionReport } = require('../src/instruction-report.js');

const ERROR = { level: 'error', rule: 'r', file: 'a/CLAUDE.md', message: 'broken' };
const WARNING = { level: 'warning', rule: 'w', file: 'a/AGENTS.md', message: 'alone' };

describe('InstructionReport', () => {
  it('passes with warnings', () => {
    const report = new InstructionReport();
    report.add('.', []);
    report.add('a', [WARNING]);
    assert.equal(report.exitCode, 0);
    assert.deepEqual(report.toLines(), [
      '✓ .',
      '::warning file=a/AGENTS.md,title=w::a/AGENTS.md: alone',
      '\n✓ 2 folder(s) checked: 0 error(s), 1 warning(s).',
    ]);
  });

  it('fails with an error and lists every finding', () => {
    const report = new InstructionReport();
    report.add('a', [ERROR, WARNING]);
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines(), [
      '::error file=a/CLAUDE.md,title=r::a/CLAUDE.md: broken',
      '::warning file=a/AGENTS.md,title=w::a/AGENTS.md: alone',
      '\n✗ 1 folder(s) checked: 1 error(s), 1 warning(s).',
    ]);
  });

  it('passes with a note when there is nothing to check', () => {
    const report = new InstructionReport();
    assert.equal(report.exitCode, 0);
    assert.deepEqual(report.toLines(), ['✓ No instruction files found, nothing to check.']);
  });

  it('escapes paths and messages', () => {
    const report = new InstructionReport();
    report.add('a', [{ ...ERROR, file: 'a:b,c%\r\nd', message: 'x\n::error::y' }]);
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
