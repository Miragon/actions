'use strict';
const { ActionInputs } = require('./action-inputs.js');
const { SkillsCheck } = require('./skills-check.js');

const report = new SkillsCheck(ActionInputs.fromEnv(process.env)).run();
report.toLines().forEach(line => console.log(line));
process.exitCode = report.exitCode;
