'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ClaudeValidator } = require('../src/claude-validator.js');

describe('ClaudeValidator', () => {
  let root;

  function fakeClaude(script) {
    const file = path.join(root, 'claude');
    fs.writeFileSync(file, `#!/bin/sh\n${script}\n`, { mode: 0o755 });
    return new ClaudeValidator(root, file);
  }

  beforeEach(() => { root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'claude-validator-'))); });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('runs the strict validation in the root', () => {
    const { isValid, output } = fakeClaude('pwd; echo "$@"').validate('plugins/a');
    assert.equal(isValid, true);
    assert.equal(output, `${root}\nplugin validate --strict plugins/a`);
  });

  it('reports a failure with everything Claude Code prints', () => {
    assert.deepEqual(fakeClaude('echo found; echo broken >&2; exit 1').validate('a'), { isValid: false, output: 'found\nbroken' });
  });

  it('does not wait for input', () => {
    assert.equal(fakeClaude('cat; echo done').validate('a').output, 'done');
  });

  it('fails loudly when Claude Code is not installed', () => {
    assert.throws(() => new ClaudeValidator(root, path.join(root, 'missing')).validate('a'), { code: 'ENOENT' });
  });

  it('uses the Claude Code installed next to the action by default', t => {
    const childProcess = require('node:child_process');
    const file = require.resolve('../src/claude-validator.js');
    const spawn = t.mock.method(childProcess, 'spawnSync', () => ({ status: 0, output: [null, 'ok', ''] }));
    delete require.cache[file];
    const { ClaudeValidator: FreshValidator } = require(file);
    new FreshValidator(root).validate('a');
    delete require.cache[file];
    const expected = path.join(__dirname, '..', 'node_modules', '@anthropic-ai', 'claude-code', 'bin', 'claude.exe');
    assert.equal(spawn.mock.calls[0].arguments[0], expected);
  });
});
