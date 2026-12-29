'use strict';
const { InputError } = require('./input-error.js');
const { InstructionFolder } = require('./instruction-folder.js');
const { InstructionLocator } = require('./instruction-locator.js');
const { InstructionReport } = require('./instruction-report.js');
const { NoLocalFilesRule } = require('./no-local-files-rule.js');
const { NoUnreadAgentsMdRule } = require('./no-unread-agents-md-rule.js');
const { ReferenceOnlyRule } = require('./reference-only-rule.js');

// The rules follow how Claude Code reads these files: https://code.claude.com/docs/en/memory#agents-md
// Another agent tool, such as Gemini CLI with its GEMINI.md, would need a Harness class here that brings its own file names and rules.
const FILE_NAMES = ['AGENTS.md', 'CLAUDE.md', ...NoLocalFilesRule.fileNames];
const RULES = [new ReferenceOnlyRule(), new NoUnreadAgentsMdRule(), new NoLocalFilesRule()];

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
    const report = new InstructionReport();
    for (const folder of this.#folders()) {
      report.add(folder.folder, RULES.flatMap(rule => rule.violationsIn(folder).map(violation => ({ rule: rule.name, ...violation }))));
    }
    return report;
  }

  #folders() {
    const { workspace: root, ignore } = this.#inputs;
    const located = new InstructionLocator(root).locate({ fileNames: FILE_NAMES, ignore });
    const claudeMdFolders = located.filter(({ files }) => files.some(({ name }) => name === 'CLAUDE.md')).map(({ folder }) => folder);
    return located.map(({ folder, files }) => new InstructionFolder({ root, folder, files, claudeMdFolders }));
  }
}

module.exports = { InstructionsCheck };
