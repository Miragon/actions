'use strict';
const { Harness } = require('./harness.js');
const { InputError } = require('./input-error.js');
const { InstructionFolder } = require('./instruction-folder.js');
const { InstructionLocator } = require('./instruction-locator.js');
const { InstructionReport } = require('./instruction-report.js');
const { InstructionRuleSet } = require('./instruction-rule-set.js');

class InstructionsCheck {
  #inputs;

  constructor(inputs) {
    this.#inputs = inputs;
  }

  run() {
    try {
      return this.#check();
    } catch (error) {
      if (error instanceof InputError) return InstructionReport.failedInput(error.message);
      throw error;
    }
  }

  #check() {
    const { workspace: root, ignore, rules } = this.#inputs;
    const harnesses = Harness.selectedBy(this.#inputs.harnesses);
    const ruleSet = new InstructionRuleSet({ harnesses, rules });
    const fileNames = ['AGENTS.md', ...harnesses.map(({ fileName }) => fileName)];
    const report = new InstructionReport();
    for (const { folder, files } of new InstructionLocator(root).locate({ fileNames, ignore })) {
      report.add(folder, ruleSet.findingsIn(new InstructionFolder({ root, folder, files })));
    }
    return report;
  }
}

module.exports = { InstructionsCheck };
