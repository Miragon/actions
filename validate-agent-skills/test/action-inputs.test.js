'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ActionInputs } = require('../src/action-inputs.js');

const DEFAULTS = { paths: ['.'], rules: [], maxSkillLines: 500, maxReferenceLines: 500, workspace: '/ws' };

describe('ActionInputs', () => {
  it('has defaults', () => {
    assert.deepEqual({ ...ActionInputs.fromEnv({ GITHUB_WORKSPACE: '/ws' }) }, DEFAULTS);
    assert.deepEqual({ ...new ActionInputs({ workspace: '/ws' }) }, DEFAULTS);
  });

  it('reads one entry per line and the limits as numbers', () => {
    const inputs = ActionInputs.fromEnv({
      INPUT_PATHS: 'plugins\n\n  .claude/skills \n',
      INPUT_RULES: 'skill-length: off\n',
      INPUT_MAX_SKILL_LINES: '10',
      INPUT_MAX_REFERENCE_LINES: '20',
      GITHUB_WORKSPACE: '/ws',
    });
    assert.deepEqual({ ...inputs }, {
      paths: ['plugins', '.claude/skills'],
      rules: ['skill-length: off'],
      maxSkillLines: 10,
      maxReferenceLines: 20,
      workspace: '/ws',
    });
  });

  it('uses the working directory outside of GitHub Actions', () => {
    assert.equal(ActionInputs.fromEnv({}).workspace, process.cwd());
  });
});
