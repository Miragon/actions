'use strict';

class NoUnreadAgentsMdRule {
  name = 'no-unread-agents-md';

  violationsIn(folder) {
    if (!folder.has('AGENTS.md') || !folder.claudeMdReadInstead) return [];
    return [{
      file: folder.pathOf('AGENTS.md'),
      message: `is not read by Claude Code, because it reads ${folder.claudeMdReadInstead} instead. Add ${folder.pathOf('CLAUDE.md')} that contains only "@AGENTS.md".`,
    }];
  }
}

module.exports = { NoUnreadAgentsMdRule };
