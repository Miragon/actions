'use strict';

class ActionInputs {
  static fromEnv(env) {
    return new ActionInputs({
      ignore: (env['INPUT_IGNORE'] || '').split('\n').map(line => line.trim()).filter(Boolean),
      workspace: env['GITHUB_WORKSPACE'] || process.cwd(),
    });
  }

  constructor({ ignore = [], workspace }) {
    this.ignore = ignore;
    this.workspace = workspace;
  }
}

module.exports = { ActionInputs };
