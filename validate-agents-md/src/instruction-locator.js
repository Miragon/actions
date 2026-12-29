'use strict';
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { InputError } = require('./input-error.js');

const INDEX_ENTRY = /^(\d+) \S+ \d\t(.+)$/s;
const SYMLINK_MODE = '120000';

class InstructionLocator {
  #root;

  constructor(root) {
    this.#root = root;
  }

  locate({ fileNames, ignore }) {
    const filesByFolder = new Map();
    for (const { file, isSymlink } of this.#committedFiles(fileNames, ignore)) {
      const folder = path.posix.dirname(file);
      if (!filesByFolder.has(folder)) filesByFolder.set(folder, []);
      filesByFolder.get(folder).push({ name: path.posix.basename(file), isSymlink });
    }
    return [...filesByFolder.keys()].sort().map(folder => ({ folder, files: filesByFolder.get(folder) }));
  }

  #committedFiles(fileNames, ignore) {
    return this.#indexEntries([
      ...fileNames.map(fileName => `:(glob)**/${fileName}`),
      ...ignore.map(glob => `:(exclude,glob)${glob}`),
    ])
      .map(entry => INDEX_ENTRY.exec(entry))
      .map(([, mode, file]) => ({ file, isSymlink: mode === SYMLINK_MODE }))
      .filter(({ file }) => fileNames.includes(path.posix.basename(file)));
  }

  #indexEntries(pathspecs) {
    try {
      return execFileSync('git', ['ls-files', '--stage', '-z', '--', ...pathspecs], {
        cwd: this.#root,
        encoding: 'utf8',
        maxBuffer: Infinity,
      }).split('\0').filter(Boolean);
    } catch (error) {
      throw new InputError(`Cannot list the instruction files: ${error.message}`);
    }
  }
}

module.exports = { InstructionLocator };
