const PRODUCTION = '^[^/]+/src/';
const TESTS = ['^test/', '^[^/]+/test/'];
const PIN_SOURCES = '^pin-npm-dependencies/src/';
const PIN_PURE_MODULES = `${PIN_SOURCES}(pin-policy|pin-report|action-inputs)[.]js$`;
const PIN_INPUT_ERROR = `${PIN_SOURCES}input-error[.]js$`;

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
      comment: 'The policy, the report and the inputs work on plain values. Files and paths belong to the locator and the check.',
      severity: 'error',
      from: { path: PIN_PURE_MODULES },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'leaf-modules-stand-alone',
      comment: 'The policy, the report, the inputs and the input error know no other module of the action.',
      severity: 'error',
      from: { path: [PIN_PURE_MODULES, PIN_INPUT_ERROR] },
      to: { path: PIN_SOURCES },
    },
    {
      name: 'locator-knows-only-the-input-error',
      comment: 'Finding manifests is independent of checking and reporting them.',
      severity: 'error',
      from: { path: `${PIN_SOURCES}manifest-locator[.]js$` },
      to: { path: PIN_SOURCES, pathNot: PIN_INPUT_ERROR },
    },
    {
      name: 'actions-stand-alone',
      comment: 'Each action ships on its own and never imports another one.',
      severity: 'error',
      from: { path: '^([^/]+)/src/' },
      to: { path: PRODUCTION, pathNot: '^$1/src/' },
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
