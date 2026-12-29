'use strict';
const fs = require('node:fs');
const path = require('node:path');

class InstructionFolder {
  #root;
  #files;

  constructor({ root, folder, files }) {
    this.folder = folder;
    this.#root = root;
    this.#files = files;
  }

  has(fileName) {
    return this.#files.some(({ name }) => name === fileName);
  }

  isSymlink(fileName) {
    return this.#files.some(({ name, isSymlink }) => name === fileName && isSymlink);
  }

  isPureReference({ fileName }) {
    return !this.isSymlink(fileName) && this.#read(fileName).trim() === '@AGENTS.md';
  }

  pathOf(fileName) {
    return path.posix.join(this.folder, fileName);
  }

  #read(fileName) {
    return fs.readFileSync(path.join(this.#root, this.pathOf(fileName)), 'utf8');
  }
}

module.exports = { InstructionFolder };
