'use strict';

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_NAME_LENGTH = 64;
const MAX_DESCRIPTION_LENGTH = 1024;

class SkillFrontmatterRule {
  name = 'skill-frontmatter';

  violationsIn(skill) {
    return SkillFrontmatterRule.#problemsOf(skill).map(message => ({ file: 'SKILL.md', message }));
  }

  static #problemsOf({ frontmatter, name }) {
    if (!frontmatter) return ['frontmatter is missing'];
    return [
      ...SkillFrontmatterRule.#nameProblems(frontmatter.name, name),
      ...SkillFrontmatterRule.#descriptionProblems(frontmatter.description),
    ];
  }

  static #nameProblems(name, folderName) {
    if (!name) return ['name is missing'];
    const problems = [];
    if (name !== folderName) problems.push(`name "${name}" does not match the folder name "${folderName}"`);
    if (!KEBAB_CASE.test(name)) problems.push(`name "${name}" is not lowercase-kebab`);
    if (name.length > MAX_NAME_LENGTH) problems.push(`name has ${name.length} characters, the limit is ${MAX_NAME_LENGTH}`);
    return problems;
  }

  static #descriptionProblems(description) {
    if (!description) return ['description is missing'];
    if (description.length <= MAX_DESCRIPTION_LENGTH) return [];
    return [`description has ${description.length} characters, the limit is ${MAX_DESCRIPTION_LENGTH}`];
  }
}

module.exports = { SkillFrontmatterRule };
