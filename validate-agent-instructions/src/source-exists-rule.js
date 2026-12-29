'use strict';

class SourceExistsRule {
  name = 'source-exists';
  #harnesses;

  constructor(harnesses) {
    this.#harnesses = harnesses;
  }

  violationsIn(folder) {
    if (folder.has('AGENTS.md')) return [];
    return this.#harnesses.filter(({ fileName }) => folder.has(fileName)).map(({ fileName }) => ({
      file: folder.pathOf(fileName),
      message: `has no AGENTS.md next to it. Add the instructions as ${folder.pathOf('AGENTS.md')}.`,
    }));
  }
}

module.exports = { SourceExistsRule };
