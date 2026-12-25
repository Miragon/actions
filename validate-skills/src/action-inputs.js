'use strict';

class ActionInputs {
  static fromEnv(env) {
    return new ActionInputs({
      paths: ActionInputs.#linesOf(env['INPUT_PATHS'] || '.'),
      rules: ActionInputs.#linesOf(env['INPUT_RULES'] || ''),
      maxSkillLines: Number(env['INPUT_MAX_SKILL_LINES'] || 500),
      maxReferenceLines: Number(env['INPUT_MAX_REFERENCE_LINES'] || 500),
      workspace: env['GITHUB_WORKSPACE'] || process.cwd(),
    });
  }

  static #linesOf(text) {
    return text.split('\n').map(line => line.trim()).filter(Boolean);
  }

  constructor({ paths = ['.'], rules = [], maxSkillLines = 500, maxReferenceLines = 500, workspace }) {
    this.paths = paths;
    this.rules = rules;
    this.maxSkillLines = maxSkillLines;
    this.maxReferenceLines = maxReferenceLines;
    this.workspace = workspace;
  }
}

module.exports = { ActionInputs };
