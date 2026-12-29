'use strict';
const { InputError } = require('./input-error.js');

class Harness {
  static #known = [new Harness('claude', 'CLAUDE.md'), new Harness('gemini', 'GEMINI.md')];

  static selectedBy(names) {
    const knownNames = Harness.#known.map(({ name }) => name);
    if (names.length === 0) throw new InputError(`harnesses is empty, known are ${knownNames.join(', ')}`);
    const unknownName = names.find(name => !knownNames.includes(name));
    if (unknownName) throw new InputError(`Unknown harness "${unknownName}" in harnesses, known are ${knownNames.join(', ')}`);
    return Harness.#known.filter(({ name }) => names.includes(name));
  }

  constructor(name, fileName) {
    this.name = name;
    this.fileName = fileName;
  }
}

module.exports = { Harness };
