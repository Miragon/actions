'use strict';
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const PINNED_CLAUDE = path.join(__dirname, '..', 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');

class ClaudeValidator {
  #root;
  #claude;

  constructor(root, claude = PINNED_CLAUDE) {
    this.#root = root;
    this.#claude = claude;
  }

  validate(target) {
    const { status, output, error } = spawnSync(this.#claude, ['plugin', 'validate', '--strict', target], {
      cwd: this.#root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    if (error) throw error;
    return { isValid: status === 0, output: output.join('').trim() };
  }
}

module.exports = { ClaudeValidator };
