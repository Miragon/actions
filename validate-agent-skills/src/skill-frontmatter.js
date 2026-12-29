'use strict';

const BLOCK = /^---\r?\n(.*?)\r?\n---/s;
const FIELD = /^([\w-]+):(.*)$/;
const BLOCK_SCALAR = /^[>|][+-]?\d?$/;
const QUOTED = /^(["'])(.*)\1$/;

class SkillFrontmatter {
  #fields;

  static parse(content) {
    const [, block] = BLOCK.exec(content) ?? [];
    return block === undefined ? undefined : new SkillFrontmatter(block);
  }

  static #valueOf([firstLine, ...continuation]) {
    const start = BLOCK_SCALAR.test(firstLine) ? '' : firstLine;
    return [start, ...continuation].filter(Boolean).join(' ').replace(QUOTED, '$2');
  }

  constructor(block) {
    const linesByField = new Map();
    let currentLines = [];
    for (const line of block.split(/\r?\n/)) {
      const [, name, start] = FIELD.exec(line) ?? [];
      if (name) {
        currentLines = [start.trim()];
        linesByField.set(name, currentLines);
      } else {
        currentLines.push(line.trim());
      }
    }
    this.#fields = new Map([...linesByField].map(([name, lines]) => [name, SkillFrontmatter.#valueOf(lines)]));
  }

  get name() {
    return this.#fields.get('name');
  }

  get description() {
    return this.#fields.get('description');
  }
}

module.exports = { SkillFrontmatter };
