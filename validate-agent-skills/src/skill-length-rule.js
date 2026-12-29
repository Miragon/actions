'use strict';

class SkillLengthRule {
  name = 'skill-length';
  #maxLines;

  constructor(maxLines) {
    this.#maxLines = maxLines;
  }

  violationsIn(skill) {
    const lineCount = skill.lineCountOf('SKILL.md');
    if (lineCount <= this.#maxLines) return [];
    return [{ file: 'SKILL.md', message: `SKILL.md has ${lineCount} lines, the limit is ${this.#maxLines}` }];
  }
}

module.exports = { SkillLengthRule };
