'use strict';
const { InputError } = require('./input-error.js');
const { ReferenceLengthRule } = require('./reference-length-rule.js');
const { ReferencesAreMarkdownRule } = require('./references-are-markdown-rule.js');
const { SkillFrontmatterRule } = require('./skill-frontmatter-rule.js');
const { SkillLengthRule } = require('./skill-length-rule.js');
const { SkillStructureRule } = require('./skill-structure-rule.js');

const LEVELS = ['error', 'warning', 'off'];

class SkillRuleSet {
  #rules;
  #levels = new Map([
    ['skill-structure', 'error'],
    ['skill-frontmatter', 'error'],
    ['references-are-markdown', 'error'],
    ['skill-length', 'error'],
    ['reference-length', 'warning'],
  ]);

  constructor({ rules, maxSkillLines, maxReferenceLines }) {
    this.#rules = [
      new SkillStructureRule(),
      new SkillFrontmatterRule(),
      new ReferencesAreMarkdownRule(),
      new SkillLengthRule(SkillRuleSet.#lineLimit('max-skill-lines', maxSkillLines)),
      new ReferenceLengthRule(SkillRuleSet.#lineLimit('max-reference-lines', maxReferenceLines)),
    ];
    rules.forEach(line => this.#changeLevel(line));
  }

  findingsIn(skill) {
    return this.#rules
      .map(rule => ({ rule, level: this.#levels.get(rule.name) }))
      .filter(({ level }) => level !== 'off')
      .flatMap(({ rule, level }) => rule.violationsIn(skill).map(violation => ({ level, rule: rule.name, ...violation })));
  }

  static #lineLimit(input, value) {
    if (Number.isInteger(value) && value > 0) return value;
    throw new InputError(`${input} is not a positive whole number`);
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

module.exports = { SkillRuleSet };
