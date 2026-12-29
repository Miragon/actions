'use strict';

class ReferenceLengthRule {
  name = 'reference-length';
  #maxLines;

  constructor(maxLines) {
    this.#maxLines = maxLines;
  }

  violationsIn(skill) {
    return skill.references
      .filter(file => file.endsWith('.md'))
      .map(file => ({ file, lineCount: skill.lineCountOf(file) }))
      .filter(({ lineCount }) => lineCount > this.#maxLines)
      .map(({ file, lineCount }) => ({ file, message: `${file} has ${lineCount} lines, the limit is ${this.#maxLines}` }));
  }
}

module.exports = { ReferenceLengthRule };
