'use strict';
const path = require('node:path');

class ActionInputs {
  static fromEnv(env) {
    return new ActionInputs({
      rootPath: (env['INPUT_ROOT_PATH'] || '.').trim(),
      workspace: env['GITHUB_WORKSPACE'] || process.cwd(),
    });
  }

  constructor({ rootPath = '.', workspace }) {
    this.root = path.resolve(workspace, rootPath);
  }
}

module.exports = { ActionInputs };
