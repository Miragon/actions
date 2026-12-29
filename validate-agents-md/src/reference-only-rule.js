'use strict';

class ReferenceOnlyRule {
  name = 'reference-only';

  violationsIn(folder) {
    if (!folder.has('CLAUDE.md')) return [];
    return ReferenceOnlyRule.#problemsOf(folder).map(message => ({ file: folder.pathOf('CLAUDE.md'), message }));
  }

  static #problemsOf(folder) {
    const source = folder.pathOf('AGENTS.md');
    if (folder.isSymlink('CLAUDE.md')) return ['is a symlink. Replace it with a file that contains only "@AGENTS.md".'];
    if (!folder.hasPureReference) return [`must contain only "@AGENTS.md". Move the content to ${source}.`];
    if (!folder.has('AGENTS.md')) return [`points to a missing file. Add ${source} or remove this file.`];
    return [];
  }
}

module.exports = { ReferenceOnlyRule };
