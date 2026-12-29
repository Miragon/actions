'use strict';

class ReferenceExistsRule {
  name = 'reference-exists';
  #harnesses;

  constructor(harnesses) {
    this.#harnesses = harnesses;
  }

  violationsIn(folder) {
    if (!folder.has('AGENTS.md')) return [];
    return this.#harnesses.filter(({ fileName }) => !folder.has(fileName)).map(({ fileName }) => ({
      file: folder.pathOf('AGENTS.md'),
      message: `has no ${fileName} next to it. Add ${folder.pathOf(fileName)} that contains only "@AGENTS.md".`,
    }));
  }
}

module.exports = { ReferenceExistsRule };
