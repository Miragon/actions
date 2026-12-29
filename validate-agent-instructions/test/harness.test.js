'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { Harness } = require('../src/harness.js');
const { InputError } = require('../src/input-error.js');

function assertInputError(action, message) {
  assert.throws(action, error => error instanceof InputError && error.message === message);
}

describe('Harness', () => {
  it('knows the instruction file of every harness', () => {
    assert.deepEqual(Harness.selectedBy(['gemini', 'claude']).map(({ name, fileName }) => [name, fileName]), [
      ['claude', 'CLAUDE.md'],
      ['gemini', 'GEMINI.md'],
    ]);
  });

  it('selects only the named harnesses, each once', () => {
    assert.deepEqual(Harness.selectedBy(['claude', 'claude']).map(({ name }) => name), ['claude']);
  });

  it('rejects an unknown harness, also next to a known one', () => {
    assertInputError(() => Harness.selectedBy(['claude', 'typo']), 'Unknown harness "typo" in harnesses, known are claude, gemini');
  });

  it('rejects an empty selection', () => {
    assertInputError(() => Harness.selectedBy([]), 'harnesses is empty, known are claude, gemini');
  });
});
