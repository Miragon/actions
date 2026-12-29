'use strict';

class ActionInputs {
  static fromEnv(env) {
    return new ActionInputs({
      harnesses: ActionInputs.#linesOf(env['INPUT_HARNESSES'] ?? 'claude'),
      ignore: ActionInputs.#linesOf(env['INPUT_IGNORE'] || ''),
      rules: ActionInputs.#linesOf(env['INPUT_RULES'] || ''),
      workspace: env['GITHUB_WORKSPACE'] || process.cwd(),
    });
  }

  static #linesOf(text) {
    return text.split('\n').map(line => line.trim()).filter(Boolean);
  }

  constructor({ harnesses = ['claude'], ignore = [], rules = [], workspace }) {
    this.harnesses = harnesses;
    this.ignore = ignore;
    this.rules = rules;
    this.workspace = workspace;
  }
}

module.exports = { ActionInputs };
