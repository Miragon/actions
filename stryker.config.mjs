const { ACTION } = process.env;
if (!ACTION) throw new Error('Set ACTION to the folder of the action to mutate.');

export default {
  testRunner: 'command',
  commandRunner: { command: `node --test "${ACTION}/test/*.test.js"` },
  mutate: [`${ACTION}/src/**/*.js`, `!${ACTION}/src/index.js`],
  reporters: ['clear-text', 'progress'],
  tempDirName: `reports/stryker-tmp/${ACTION}`,
  thresholds: { high: 90, low: 80, break: 80 },
};
