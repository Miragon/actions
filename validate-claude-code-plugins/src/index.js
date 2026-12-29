'use strict';
const { ActionInputs } = require('./action-inputs.js');
const { PluginsCheck } = require('./plugins-check.js');

const report = new PluginsCheck(ActionInputs.fromEnv(process.env)).run();
report.toLines().forEach(line => console.log(line));
process.exitCode = report.exitCode;
