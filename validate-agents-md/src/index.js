'use strict';
const { ActionInputs } = require('./action-inputs.js');
const { InstructionsCheck } = require('./instructions-check.js');

const report = new InstructionsCheck(ActionInputs.fromEnv(process.env)).run();
report.toLines().forEach(line => console.log(line));
process.exitCode = report.exitCode;
