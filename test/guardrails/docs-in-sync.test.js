'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ActionInputs: PinInputs } = require('../../pin-npm-dependencies/src/action-inputs.js');
const { ActionInputs: ValidateInputs } = require('../../validate-claude-code-plugins/src/action-inputs.js');
const { ActionInputs: SkillInputs } = require('../../validate-agent-skills/src/action-inputs.js');
const { SkillRuleSet } = require('../../validate-agent-skills/src/skill-rule-set.js');
const { ActionInputs: InstructionInputs } = require('../../validate-agent-instructions/src/action-inputs.js');
const { InstructionRuleSet } = require('../../validate-agent-instructions/src/instruction-rule-set.js');
const { PinPolicy } = require('../../pin-npm-dependencies/src/pin-policy.js');

function read(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', '..', relativePath), 'utf8');
}

function tableRowsBelow(markdown, heading) {
  const section = markdown.split(`\n## ${heading}\n`)[1].split('\n## ')[0];
  const [, , ...rows] = section.split('\n').filter(line => line.startsWith('|'));
  return rows.map(row => row.split(/(?<!\\)\|/).slice(1, -1));
}

function codeSpansIn(cell) {
  return [...cell.matchAll(/`([^`]+)`/g)].map(([, code]) => code.replaceAll('\\|', '|'));
}

function reasonFor(version) {
  const [violation] = new PinPolicy().violationsIn({ dependencies: { example: version } });
  return violation?.reason;
}

describe('docs/pin-npm-dependencies/reference/rules.md', () => {
  const flagged = tableRowsBelow(read('docs/pin-npm-dependencies/reference/rules.md'), 'Flagged')
    .map(([reasons, examples]) => ({ reasons: codeSpansIn(reasons), examples: codeSpansIn(examples) }));

  for (const { reasons, examples } of flagged) {
    it(`names examples that are flagged as ${reasons.join(' or ')}`, () => {
      const actualReasons = examples.map(example => reasonFor(example));
      assert.ok(actualReasons.every(reason => reasons.includes(reason)), `${examples} → ${actualReasons}`);
      assert.deepEqual([...new Set(actualReasons)].sort(), [...reasons].sort());
    });
  }

  it('lists every reason of the policy', () => {
    const reasonsInCode = [...read('pin-npm-dependencies/src/pin-policy.js').matchAll(/reason: '([^']+)'/g)].map(([, reason]) => reason);
    assert.deepEqual(flagged.flatMap(({ reasons }) => reasons).sort(), reasonsInCode.sort());
  });
});

function levelsInDocsOf(action) {
  const rows = tableRowsBelow(read(`docs/${action}/getting-started.md`), 'Rules');
  return Object.fromEntries(rows.map(([rule, level]) => [codeSpansIn(rule)[0], codeSpansIn(level)[0]]));
}

it('docs/validate-agent-skills/getting-started.md lists every rule with its default level', () => {
  const brokenSkill = { name: 'a', topLevelEntries: ['junk'], references: ['references/a.yml', 'references/b.md'], lineCountOf: () => 2 };
  const levelsInCode = new SkillRuleSet({ rules: [], maxSkillLines: 1, maxReferenceLines: 1 })
    .findingsIn(brokenSkill)
    .map(({ rule, level }) => [rule, level]);
  assert.deepEqual(levelsInDocsOf('validate-agent-skills'), Object.fromEntries(levelsInCode));
});

it('docs/validate-agent-instructions/getting-started.md lists every rule with its default level', () => {
  const folderWith = file => ({ has: name => name === file, isSymlink: () => false, isPureReference: () => false, pathOf: name => name });
  const ruleSet = new InstructionRuleSet({ harnesses: [{ fileName: 'CLAUDE.md' }], rules: [] });
  const levelsInCode = ['AGENTS.md', 'CLAUDE.md']
    .flatMap(file => ruleSet.findingsIn(folderWith(file)))
    .map(({ rule, level }) => [rule, level]);
  assert.deepEqual(levelsInDocsOf('validate-agent-instructions'), Object.fromEntries(levelsInCode));
});

const INPUTS_BY_ACTION = {
  'pin-npm-dependencies': {
    page: 'reference/inputs.md',
    ActionInputs: PinInputs,
    variableOf: name => `INPUT_${name.toUpperCase()}`,
  },
  'validate-claude-code-plugins': {
    page: 'getting-started.md',
    ActionInputs: ValidateInputs,
    variableOf: name => `INPUT_${name.toUpperCase().replaceAll('-', '_')}`,
  },
  'validate-agent-skills': {
    page: 'getting-started.md',
    ActionInputs: SkillInputs,
    variableOf: name => `INPUT_${name.toUpperCase().replaceAll('-', '_')}`,
  },
  'validate-agent-instructions': {
    page: 'getting-started.md',
    ActionInputs: InstructionInputs,
    variableOf: name => `INPUT_${name.toUpperCase()}`,
  },
};

it('the inputs of every action are compared', () => {
  const root = path.join(__dirname, '..', '..');
  const actions = fs.readdirSync(root).filter(folder => fs.existsSync(path.join(root, folder, 'action.yml')));
  assert.deepEqual(Object.keys(INPUTS_BY_ACTION).sort(), actions);
});

for (const [action, { page, ActionInputs, variableOf }] of Object.entries(INPUTS_BY_ACTION)) {
  describe(`${action} inputs`, () => {
    const inputsSection = read(`${action}/action.yml`).split('\ninputs:\n')[1].split(/\n(?=\S)/)[0];
    const defaultsInAction = Object.fromEntries(
      [...inputsSection.matchAll(/^ {2}([\w-]+):\n(?: {4}.*\n)*? {4}default: '(.*)'$/gm)].map(([, name, value]) => [name, value]),
    );

    it('are declared in action.yml with a default each', () => {
      const declaredNames = [...inputsSection.matchAll(/^ {2}([\w-]+):$/gm)].map(([, name]) => name);
      assert.ok(declaredNames.length > 0);
      assert.deepEqual(Object.keys(defaultsInAction), declaredNames);
    });

    it('have the same names and defaults in its docs page', () => {
      const defaultsInDocs = Object.fromEntries(
        tableRowsBelow(read(`docs/${action}/${page}`), 'Inputs')
          .map(([name, value]) => [codeSpansIn(name)[0], codeSpansIn(value)[0].slice(1, -1)]),
      );
      assert.deepEqual(defaultsInDocs, defaultsInAction);
    });

    it('are exactly the ones ActionInputs reads', () => {
      const variablesRead = new Set();
      ActionInputs.fromEnv(new Proxy({}, { get: (_, variable) => void variablesRead.add(variable) }));
      const inputVariables = [...variablesRead].filter(variable => variable.startsWith('INPUT_'));
      assert.deepEqual(inputVariables.sort(), Object.keys(defaultsInAction).map(variableOf).sort());
    });

    it('have the same defaults in ActionInputs', () => {
      const env = Object.fromEntries(Object.entries(defaultsInAction).map(([name, value]) => [variableOf(name), value]));
      assert.deepEqual(ActionInputs.fromEnv({}), ActionInputs.fromEnv(env));
    });
  });
}
