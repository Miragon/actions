'use strict';

const LOCAL_FILES = ['CLAUDE.local.md', 'AGENTS.local.md', 'AGENTS.override.md'];

class NoLocalFilesRule {
  static fileNames = LOCAL_FILES;
  name = 'no-local-files';

  violationsIn(folder) {
    return LOCAL_FILES.filter(fileName => folder.has(fileName)).map(fileName => ({
      file: folder.pathOf(fileName),
      message: `must not be committed. Move shared instructions to ${folder.pathOf('AGENTS.md')} and add ${fileName} to .gitignore.`,
    }));
  }
}

module.exports = { NoLocalFilesRule };
