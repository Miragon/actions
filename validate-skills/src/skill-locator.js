'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { InputError } = require('./input-error.js');

const SKILL_FILE = 'SKILL.md';

class SkillLocator {
  #root;

  constructor(root) {
    this.#root = root;
  }

  locate(paths) {
    const folders = new Set(paths.flatMap(searchedPath => this.#skillFoldersIn(searchedPath)));
    const committedFiles = this.#committedFiles('.');
    return [...folders].sort().map(folder => ({ folder, files: SkillLocator.#filesBelow(folder, committedFiles) }));
  }

  static #filesBelow(folder, files) {
    if (folder === '.') return files;
    return files.filter(file => file.startsWith(`${folder}/`)).map(file => file.slice(folder.length + 1));
  }

  #skillFoldersIn(searchedPath) {
    const folders = this.#committedFiles(searchedPath)
      .filter(file => path.posix.basename(file) === SKILL_FILE)
      .map(file => path.posix.dirname(file));
    if (folders.length === 0) throw new InputError(`No committed ${SKILL_FILE} found in ${searchedPath}`);
    return folders;
  }

  #committedFiles(searchedPath) {
    try {
      return execFileSync('git', ['ls-files', '-z', '--', searchedPath], {
        cwd: this.#root,
        encoding: 'utf8',
        maxBuffer: Infinity,
      }).split('\0').filter(Boolean);
    } catch (error) {
      throw new InputError(`Cannot list the files in ${searchedPath}: ${error.message}`);
    }
  }
}

module.exports = { SkillLocator };
