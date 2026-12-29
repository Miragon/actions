'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { NEW_NAME_BY_ALIAS } = require('./aliases.js');

const PROJECT_ROOT = path.join(__dirname, '..', '..');

function read(...segments) {
  return fs.readFileSync(path.join(PROJECT_ROOT, ...segments), 'utf8');
}

function inputsOf(action) {
  return read(action, 'action.yml').split('\ninputs:\n')[1].split(/\n(?=\S)/)[0];
}

for (const [alias, newName] of Object.entries(NEW_NAME_BY_ALIAS)) {
  describe(`${alias}, the old name of ${newName}`, () => {
    it('holds only an action.yml', () => {
      assert.deepEqual(fs.readdirSync(path.join(PROJECT_ROOT, alias)), ['action.yml']);
    });

    it('has the same inputs and defaults', () => {
      assert.equal(inputsOf(alias), inputsOf(newName));
    });

    it('warns with the new name and runs its code', () => {
      const action = read(alias, 'action.yml');
      assert.match(action, new RegExp(`::warning .*Miragon/actions/${newName}\\b`));
      assert.ok(action.includes(`/../${newName}/src/index.js"`));
    });

    it('has a docs page that links to the new one', () => {
      assert.ok(read('docs', alias, 'getting-started.md').includes(`(../${newName}/getting-started.md)`));
    });

    it('has an integration job', () => {
      assert.ok(read('.github', 'workflows', 'test.yml').includes(`uses: ./${alias}\n`));
    });
  });
}
