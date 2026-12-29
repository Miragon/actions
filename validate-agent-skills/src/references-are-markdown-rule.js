'use strict';

class ReferencesAreMarkdownRule {
  name = 'references-are-markdown';

  violationsIn(skill) {
    return skill.references
      .filter(file => !file.endsWith('.md'))
      .map(file => ({ file, message: `${file} is not Markdown, move code to scripts/ and templates or data to assets/` }));
  }
}

module.exports = { ReferencesAreMarkdownRule };
