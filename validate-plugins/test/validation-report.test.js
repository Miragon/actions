'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ValidationReport } = require('../src/validation-report.js');

const VALID = { isValid: true, output: 'fine' };
const INVALID = { isValid: false, output: '::error::injected' };

describe('ValidationReport', () => {
  it('passes when everything is valid', () => {
    const report = new ValidationReport('guard');
    report.add('marketplace.json', VALID);
    report.add('a', VALID);
    assert.equal(report.exitCode, 0);
    assert.deepEqual(report.toLines(), ['✓ marketplace.json', '✓ a', '\n✓ The marketplace and all 1 plugin(s) are valid.']);
  });

  it('names every invalid target and guards the output of Claude Code', () => {
    const report = new ValidationReport('guard');
    report.add('marketplace.json', INVALID);
    report.add('a', VALID);
    report.add('b', INVALID);
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines(), [
      '::error file=marketplace.json::Invalid, the log of this step says why',
      '::stop-commands::guard',
      '::error::injected',
      '::guard::',
      '✓ a',
      '::error file=b::Invalid, the log of this step says why',
      '::stop-commands::guard',
      '::error::injected',
      '::guard::',
      '\n2 of 3 are invalid:\n  marketplace.json\n  b',
    ]);
  });

  it('escapes paths', () => {
    const report = new ValidationReport('guard');
    report.add('a:b,c%\r\nd', INVALID);
    report.add('e\r\n::error::f', VALID);
    const lines = report.toLines();
    assert.equal(lines[0], '::error file=a%3Ab%2Cc%25%0D%0Ad::Invalid, the log of this step says why');
    assert.equal(lines[4], '✓ e  ::error::f');
    assert.equal(lines.at(-1), '\n1 of 2 are invalid:\n  a:b,c%  d');
  });

  it('fails on an unusable input with the escaped message only', () => {
    const report = ValidationReport.failedInput('missing: a\r\n::error::b%');
    assert.equal(report.exitCode, 1);
    assert.deepEqual(report.toLines(), ['::error::missing: a%0D%0A::error::b%25']);
  });
});
