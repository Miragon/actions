'use strict';
const { InputError } = require('./input-error.js');
const { ReferenceExistsRule } = require('./reference-exists-rule.js');
const { ReferenceOnlyRule } = require('./reference-only-rule.js');
const { SourceExistsRule } = require('./source-exists-rule.js');

const LEVELS = ['error', 'warning', 'off'];

class InstructionRuleSet {
  #rules;
  #levels = new Map([
    ['reference-only', 'error'],
    ['source-exists', 'error'],
    ['reference-exists', 'warning'],
  ]);

  constructor({ harnesses, rules }) {
    this.#rules = [new ReferenceOnlyRule(harnesses), new SourceExistsRule(harnesses), new ReferenceExistsRule(harnesses)];
    rules.forEach(line => this.#changeLevel(line));
  }

  findingsIn(folder) {
    return this.#rules
      .map(rule => ({ rule, level: this.#levels.get(rule.name) }))
      .filter(({ level }) => level !== 'off')
      .flatMap(({ rule, level }) => rule.violationsIn(folder).map(violation => ({ level, rule: rule.name, ...violation })));
  }

  #changeLevel(line) {
    const [name, level] = line.split(':').map(part => part.trim());
    if (!this.#levels.has(name)) {
      throw new InputError(`Unknown rule "${name}" in rules, known are ${[...this.#levels.keys()].join(', ')}`);
    }
    if (!LEVELS.includes(level)) throw new InputError(`"${line}" in rules needs one of the levels ${LEVELS.join(', ')}`);
    this.#levels.set(name, level);
  }
}

module.exports = { InstructionRuleSet };
