'use strict';
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { InputError } = require('./input-error.js');

const MARKETPLACE = '.claude-plugin/marketplace.json';
const PLUGIN_MANIFEST = '.claude-plugin/plugin.json';

class PluginLocator {
  #root;

  constructor(root) {
    this.#root = root;
  }

  locate() {
    if (!this.#exists(MARKETPLACE)) throw new InputError(`No ${MARKETPLACE} found in ${this.#root}`);
    const folders = new Set([...this.#committedPlugins(), ...this.#marketplaceSources()]);
    if (folders.size === 0) throw new InputError(`No plugin found in ${this.#root}`);
    return { marketplace: MARKETPLACE, plugins: [...folders].sort().map(folder => this.#validationTarget(folder)) };
  }

  #committedPlugins() {
    return this.#committedFiles()
      .filter(file => file === PLUGIN_MANIFEST || file.endsWith(`/${PLUGIN_MANIFEST}`))
      .map(file => path.posix.dirname(path.posix.dirname(file)));
  }

  #committedFiles() {
    try {
      return execFileSync('git', ['ls-files', '-z'], { cwd: this.#root, encoding: 'utf8', maxBuffer: Infinity }).split('\0');
    } catch (error) {
      throw new InputError(`Cannot list the files of ${this.#root}: ${error.message}`);
    }
  }

  #marketplaceSources() {
    return this.#marketplacePlugins()
      .map(plugin => plugin?.source)
      .filter(source => typeof source === 'string')
      .map(source => path.posix.join(source, '.'));
  }

  #marketplacePlugins() {
    try {
      const { plugins } = JSON.parse(fs.readFileSync(path.join(this.#root, MARKETPLACE), 'utf8'));
      return Array.isArray(plugins) ? plugins : [];
    } catch {
      return [];
    }
  }

  #validationTarget(folder) {
    const manifest = path.posix.join(folder, PLUGIN_MANIFEST);
    return this.#exists(manifest) ? manifest : folder;
  }

  #exists(relativePath) {
    return fs.existsSync(path.join(this.#root, relativePath));
  }
}

module.exports = { PluginLocator };
