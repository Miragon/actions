'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ActionInputs } = require('../src/action-inputs.js');

const DEFAULTS = { harnesses: ['claude'], ignore: [], rules: [], workspace: '/ws' };

describe('ActionInputs', () => {
  it('has defaults', () => {
    assert.deepEqual({ ...ActionInputs.fromEnv({ GITHUB_WORKSPACE: '/ws' }) }, DEFAULTS);
    assert.deepEqual({ ...new ActionInputs({ workspace: '/ws' }) }, DEFAULTS);
  });

  it('reads one entry per line', () => {
    const inputs = ActionInputs.fromEnv({
      INPUT_HARNESSES: 'claude\n\n  gemini \n',
      INPUT_IGNORE: 'vendor/**\ntemplates\n',
      INPUT_RULES: 'reference-exists: off\n',
      GITHUB_WORKSPACE: '/ws',
    });
    assert.deepEqual({ ...inputs }, {
      harnesses: ['claude', 'gemini'],
      ignore: ['vendor/**', 'templates'],
      rules: ['reference-exists: off'],
      workspace: '/ws',
    });
  });

  it('keeps empty harnesses empty instead of using the default', () => {
    assert.deepEqual(ActionInputs.fromEnv({ INPUT_HARNESSES: '' }).harnesses, []);
  });

  it('uses the working directory outside of GitHub Actions', () => {
    assert.equal(ActionInputs.fromEnv({}).workspace, process.cwd());
  });
});
