'use strict';

const ALLOWED_ENTRIES = ['SKILL.md', 'scripts', 'references', 'assets', 'evals'];

class SkillStructureRule {
  name = 'skill-structure';

  violationsIn(skill) {
    if (skill.isPlugin) return [];
    return skill.topLevelEntries
      .filter(entry => !ALLOWED_ENTRIES.includes(entry))
      .map(entry => ({ file: 'SKILL.md', message: `${entry} is not part of the skill layout, allowed are ${ALLOWED_ENTRIES.join(', ')}` }));
  }
}

module.exports = { SkillStructureRule };
