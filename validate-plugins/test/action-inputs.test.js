'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { ActionInputs } = require('../src/action-inputs.js');

const WORKSPACE = path.resolve('/ws');

describe('ActionInputs', () => {
  it('defaults to the workspace', () => {
    assert.equal(ActionInputs.fromEnv({ GITHUB_WORKSPACE: WORKSPACE }).root, WORKSPACE);
    assert.equal(new ActionInputs({ workspace: WORKSPACE }).root, WORKSPACE);
  });

  it('resolves the trimmed root-path against the workspace', () => {
    const inputs = ActionInputs.fromEnv({ INPUT_ROOT_PATH: ' tools ', GITHUB_WORKSPACE: WORKSPACE });
    assert.equal(inputs.root, path.join(WORKSPACE, 'tools'));
  });

  it('uses the working directory outside of GitHub Actions', () => {
    assert.equal(ActionInputs.fromEnv({}).root, process.cwd());
  });
});
