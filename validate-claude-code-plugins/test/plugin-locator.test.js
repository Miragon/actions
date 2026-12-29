'use strict';
const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { InputError } = require('../src/input-error.js');
const { PluginLocator } = require('../src/plugin-locator.js');

describe('PluginLocator', () => {
  let root;

  function write(file, content = '{}') {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), content);
  }

  function writeMarketplace(...sources) {
    write('.claude-plugin/marketplace.json', JSON.stringify({ plugins: sources.map(source => ({ source })) }));
  }

  function locateCommitted() {
    execFileSync('git', ['add', '--all'], { cwd: root });
    return new PluginLocator(root).locate();
  }

  function assertInputError(action, message) {
    assert.throws(action, error => error instanceof InputError && error.message.startsWith(message));
  }

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'plugin-locator-'));
    execFileSync('git', ['init', '--quiet'], { cwd: root });
  });
  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('finds committed plugins in any folder, also when the marketplace does not list them', () => {
    writeMarketplace('./plugins/a');
    write('plugins/a/.claude-plugin/plugin.json');
    write('apps/cli/my skills/.claude-plugin/plugin.json');
    assert.deepEqual(locateCommitted(), {
      marketplace: '.claude-plugin/marketplace.json',
      plugins: ['apps/cli/my skills/.claude-plugin/plugin.json', 'plugins/a/.claude-plugin/plugin.json'],
    });
  });

  it('finds a plugin in the root next to the marketplace', () => {
    writeMarketplace('./');
    write('.claude-plugin/plugin.json');
    assert.deepEqual(locateCommitted().plugins, ['.claude-plugin/plugin.json']);
  });

  it('ignores plugins that are not committed', () => {
    writeMarketplace();
    write('a/.claude-plugin/plugin.json');
    write('.gitignore', 'node_modules');
    write('node_modules/b/.claude-plugin/plugin.json');
    assert.deepEqual(locateCommitted().plugins, ['a/.claude-plugin/plugin.json']);
  });

  it('ignores other files in a .claude-plugin folder and similar names', () => {
    writeMarketplace();
    write('a/.claude-plugin/plugin.json');
    write('b/.claude-plugin/icon.json');
    write('c/x.claude-plugin/plugin.json');
    assert.deepEqual(locateCommitted().plugins, ['a/.claude-plugin/plugin.json']);
  });

  it('names the folder of a local source without a manifest, also when it is missing', () => {
    writeMarketplace('./without-manifest/', './missing');
    write('without-manifest/skills/x/SKILL.md');
    assert.deepEqual(locateCommitted().plugins, ['missing', 'without-manifest']);
  });

  it('ignores remote sources and broken entries', () => {
    write('.claude-plugin/marketplace.json', JSON.stringify({ plugins: [{ source: { source: 'github', repo: 'a/b' } }, null, {}] }));
    write('a/.claude-plugin/plugin.json');
    assert.deepEqual(locateCommitted().plugins, ['a/.claude-plugin/plugin.json']);
  });

  for (const content of ['{broken', 'null', '{"plugins":{}}']) {
    it(`still finds committed plugins next to a marketplace that holds ${content}`, () => {
      write('.claude-plugin/marketplace.json', content);
      write('a/.claude-plugin/plugin.json');
      assert.deepEqual(locateCommitted().plugins, ['a/.claude-plugin/plugin.json']);
    });
  }

  it('rejects a folder without a marketplace', () => {
    write('a/.claude-plugin/plugin.json');
    assertInputError(locateCommitted, `No .claude-plugin/marketplace.json found in ${root}`);
  });

  it('rejects a marketplace without any plugin', () => {
    writeMarketplace();
    assertInputError(locateCommitted, `No plugin found in ${root}`);
  });

  it('rejects a folder outside of a git repository', () => {
    writeMarketplace('./a');
    fs.rmSync(path.join(root, '.git'), { recursive: true });
    assertInputError(() => new PluginLocator(root).locate(), `Cannot list the files of ${root}: `);
  });
});
