const PRODUCTION = '^[^/]+/src/';
const TESTS = ['^test/', '^[^/]+/test/'];
const SAME_ACTION = '^$1/src/';
const PURE_MODULES = ['^[^/]+/src/(pin-policy|[^/]+-report)[.]js$', '^pin-npm-dependencies/src/action-inputs[.]js$'];
const LEAF_MODULES = '^([^/]+)/src/(pin-policy|[^/]+-report|action-inputs|input-error)[.]js$';
const LOCATORS = '^([^/]+)/src/[^/]+-locator[.]js$';

module.exports = {
  forbidden: [
    {
      name: 'no-cycles',
      comment: 'Modules in src depend on each other in one direction only.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'pure-modules-without-node',
      comment: 'The policy, the reports and the inputs of the pin check work on plain values. Files and paths belong to the locators and the checks.',
      severity: 'error',
      from: { path: PURE_MODULES },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'leaf-modules-stand-alone',
      comment: 'The policy, the reports, the inputs and the input error know no other module of the action.',
      severity: 'error',
      from: { path: LEAF_MODULES },
      to: { path: SAME_ACTION },
    },
    {
      name: 'locator-knows-only-the-input-error',
      comment: 'Finding files is independent of checking and reporting them.',
      severity: 'error',
      from: { path: LOCATORS },
      to: { path: SAME_ACTION, pathNot: '^$1/src/input-error[.]js$' },
    },
    {
      name: 'actions-stand-alone',
      comment: 'Each action ships on its own and never imports another one.',
      severity: 'error',
      from: { path: '^([^/]+)/src/' },
      to: { path: PRODUCTION, pathNot: SAME_ACTION },
    },
    {
      name: 'no-npm-packages-in-production',
      comment: 'The action runs from the repository without npm install, so production code uses only Node and its own src.',
      severity: 'error',
      from: { path: PRODUCTION },
      to: { dependencyTypesNot: ['core', 'local'] },
    },
    {
      name: 'no-tests-in-production',
      comment: 'Production code never imports a test.',
      severity: 'error',
      from: { path: PRODUCTION },
      to: { path: TESTS },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
  },
};
