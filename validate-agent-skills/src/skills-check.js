'use strict';
const { InputError } = require('./input-error.js');
const { Skill } = require('./skill.js');
const { SkillLocator } = require('./skill-locator.js');
const { SkillReport } = require('./skill-report.js');
const { SkillRuleSet } = require('./skill-rule-set.js');

class SkillsCheck {
  #inputs;

  constructor(inputs) {
    this.#inputs = inputs;
  }

  run() {
    try {
      return this.#check();
    } catch (error) {
      if (error instanceof InputError) return SkillReport.failedInput(error.message);
      throw error;
    }
  }

  #check() {
    const { workspace: root, paths } = this.#inputs;
    const ruleSet = new SkillRuleSet(this.#inputs);
    const report = new SkillReport();
    for (const { folder, files } of new SkillLocator(root).locate(paths)) {
      report.add(folder, ruleSet.findingsIn(new Skill({ root, folder, files })));
    }
    return report;
  }
}

module.exports = { SkillsCheck };
