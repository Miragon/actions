'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { SkillFrontmatter } = require('./skill-frontmatter.js');

const REFERENCES = 'references/';

class Skill {
  #directory;
  #files;

  constructor({ root, folder, files }) {
    this.folder = folder;
    this.#directory = path.join(root, folder);
    this.#files = files;
  }

  get name() {
    return path.basename(this.#directory);
  }

  get isPlugin() {
    return this.#files.includes('.claude-plugin/plugin.json');
  }

  get topLevelEntries() {
    return [...new Set(this.#files.map(file => file.split('/')[0]))];
  }

  get references() {
    return this.#files.filter(file => file.startsWith(REFERENCES));
  }

  get frontmatter() {
    return SkillFrontmatter.parse(this.#read('SKILL.md'));
  }

  lineCountOf(file) {
    const content = this.#read(file);
    const lineBreaks = content.split('\n').length - 1;
    return content === '' || content.endsWith('\n') ? lineBreaks : lineBreaks + 1;
  }

  #read(file) {
    return fs.readFileSync(path.join(this.#directory, file), 'utf8');
  }
}

module.exports = { Skill };
