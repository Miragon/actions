'use strict';
const fs = require('node:fs');
const path = require('node:path');

class InstructionFolder {
  #root;
  #files;
  #claudeMdFolders;

  constructor({ root, folder, files, claudeMdFolders }) {
    this.folder = folder;
    this.#root = root;
    this.#files = files;
    this.#claudeMdFolders = claudeMdFolders;
  }

  static #scopeOf(folder) {
    return path.posix.basename(folder) === '.claude' ? path.posix.dirname(folder) : folder;
  }

  has(fileName) {
    return this.#files.some(({ name }) => name === fileName);
  }

  isSymlink(fileName) {
    return this.#files.some(({ name, isSymlink }) => name === fileName && isSymlink);
  }

  get hasPureReference() {
    return !this.isSymlink('CLAUDE.md') && this.#read('CLAUDE.md').trim() === '@AGENTS.md';
  }

  get claudeMdReadInstead() {
    if (this.has('CLAUDE.md')) return undefined;
    const folder = this.#claudeMdFolders.findLast(claudeMdFolder => this.#isWithin(InstructionFolder.#scopeOf(claudeMdFolder)));
    return folder && path.posix.join(folder, 'CLAUDE.md');
  }

  pathOf(fileName) {
    return path.posix.join(this.folder, fileName);
  }

  #isWithin(scope) {
    return scope === '.' || `${InstructionFolder.#scopeOf(this.folder)}/`.startsWith(`${scope}/`);
  }

  #read(fileName) {
    return fs.readFileSync(path.join(this.#root, this.pathOf(fileName)), 'utf8');
  }
}

module.exports = { InstructionFolder };
