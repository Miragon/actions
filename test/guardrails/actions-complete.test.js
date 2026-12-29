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

function exists(...segments) {
  return fs.existsSync(path.join(PROJECT_ROOT, ...segments));
}

function listItemsBelow(yaml, key) {
  const [, items] = new RegExp(`^ *${key}:\\n((?: +- .+\\n)+)`, 'm').exec(yaml);
  return items.trim().split('\n').map(line => line.replace(/^ *- /, ''));
}

function markdownFiles() {
  const pages = fs.readdirSync(path.join(PROJECT_ROOT, 'docs'), { recursive: true })
    .filter(file => file.endsWith('.md') && !file.startsWith('node_modules'))
    .map(file => path.join('docs', file));
  return ['README.md', ...actions.map(action => path.join(action, 'README.md')), ...pages];
}

const actions = fs.readdirSync(PROJECT_ROOT).filter(folder => exists(folder, 'action.yml') && !(folder in NEW_NAME_BY_ALIAS));
const jobsById = Object.fromEntries(
  read('.github', 'workflows', 'test.yml')
    .split('\njobs:\n')[1]
    .split(/^(?= {2}[\w-]+:$)/m)
    .map(job => [/^ {2}([\w-]+):/.exec(job)[1], job]),
);

describe('the repository', () => {
  it('has no action.yml in its root', () => {
    assert.deepEqual(['action.yml', 'action.yaml'].filter(file => exists(file)), []);
  });

  it('holds at least one action', () => {
    assert.ok(actions.length > 0);
  });
});

describe('the CI gate', () => {
  it('needs every other job', () => {
    const { 'ci-gate': gate, ...otherJobs } = jobsById;
    assert.deepEqual(listItemsBelow(gate, 'needs').sort(), Object.keys(otherJobs).sort());
  });

  it('covers the mutation tests of every action', () => {
    assert.deepEqual(listItemsBelow(jobsById['mutation-tests'], 'action').sort(), actions);
  });
});

describe('the examples in READMEs and docs', () => {
  const references = markdownFiles()
    .flatMap(file => [...read(file).matchAll(/uses: Miragon\/actions\/([\w-]+)@(.+)$/gim)])
    .map(([, action, version]) => ({ action, version }));

  it('use only actions of this repository', () => {
    assert.deepEqual([...new Set(references.map(({ action }) => action))].sort(), actions);
  });

  it('all pin the same release', () => {
    const [version, ...otherVersions] = new Set(references.map(reference => reference.version));
    assert.match(version, /^[\da-f]{40} # v\d+\.\d+\.\d+$/);
    assert.deepEqual(otherVersions, []);
  });
});

for (const action of actions) {
  describe(action, () => {
    it('has an entry point', () => {
      assert.ok(exists(action, 'src', 'index.js'));
    });

    it('has unit tests', () => {
      const tests = fs.readdirSync(path.join(PROJECT_ROOT, action, 'test'));
      assert.ok(tests.some(file => file.endsWith('.test.js')));
    });

    it('has a README and a docs page', () => {
      assert.ok(exists(action, 'README.md'));
      assert.ok(exists('docs', action, 'getting-started.md'));
    });

    it('has a row in the overviews', () => {
      assert.ok(read('README.md').includes(`\n| [\`${action}\`](${action}) |`));
      assert.ok(read('docs', 'index.md').includes(`\n| [\`${action}\`](./${action}/getting-started.md) |`));
    });

    it('has an integration job', () => {
      assert.ok(Object.values(jobsById).some(job => job.includes(`uses: ./${action}\n`)));
    });
  });
}
