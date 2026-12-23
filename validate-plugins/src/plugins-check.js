'use strict';
const { randomUUID } = require('node:crypto');
const { ClaudeValidator } = require('./claude-validator.js');
const { InputError } = require('./input-error.js');
const { PluginLocator } = require('./plugin-locator.js');
const { ValidationReport } = require('./validation-report.js');

class PluginsCheck {
  #locator;
  #validator;

  constructor({ root }, validator = new ClaudeValidator(root)) {
    this.#locator = new PluginLocator(root);
    this.#validator = validator;
  }

  run() {
    let located;
    try {
      located = this.#locator.locate();
    } catch (error) {
      if (error instanceof InputError) return ValidationReport.failedInput(error.message);
      throw error;
    }
    const report = new ValidationReport(randomUUID());
    for (const target of [located.marketplace, ...located.plugins]) {
      report.add(target, this.#validator.validate(target));
    }
    return report;
  }
}

module.exports = { PluginsCheck };
