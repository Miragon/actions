'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ActionInputs } = require('../src/action-inputs.js');

describe('ActionInputs', () => {
  it('ignores nothing by default', () => {
    assert.deepEqual({ ...ActionInputs.fromEnv({ GITHUB_WORKSPACE: '/ws' }) }, { ignore: [], workspace: '/ws' });
    assert.deepEqual({ ...new ActionInputs({ workspace: '/ws' }) }, { ignore: [], workspace: '/ws' });
  });

  it('reads one glob per line', () => {
    assert.deepEqual(ActionInputs.fromEnv({ INPUT_IGNORE: 'vendor/**\n\n  templates \n' }).ignore, ['vendor/**', 'templates']);
  });

  it('uses the working directory outside of GitHub Actions', () => {
    assert.equal(ActionInputs.fromEnv({}).workspace, process.cwd());
  });
});
