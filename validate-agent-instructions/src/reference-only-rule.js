'use strict';

class ReferenceOnlyRule {
  name = 'reference-only';
  #harnesses;

  constructor(harnesses) {
    this.#harnesses = harnesses;
  }

  violationsIn(folder) {
    return this.#harnesses
      .filter(harness => folder.has(harness.fileName) && !folder.isPureReference(harness))
      .map(({ fileName }) => ({ file: folder.pathOf(fileName), message: ReferenceOnlyRule.#messageFor(folder, fileName) }));
  }

  static #messageFor(folder, fileName) {
    if (folder.isSymlink(fileName)) return 'is a symlink. Replace it with a file that contains only "@AGENTS.md".';
    return `must contain only "@AGENTS.md". Move the content to ${folder.pathOf('AGENTS.md')}.`;
  }
}

module.exports = { ReferenceOnlyRule };
