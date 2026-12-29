'use strict';

class SkillReport {
  #lines = [];
  #skillCount = 0;
  #findingCounts = { error: 0, warning: 0 };
  #inputError = null;

  static failedInput(message) {
    const report = new SkillReport();
    report.#inputError = message;
    return report;
  }

  static #escapeMessage(text) {
    return text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  }

  static #escapeProperty(text) {
    return SkillReport.#escapeMessage(text).replaceAll(':', '%3A').replaceAll(',', '%2C');
  }

  add(folder, findings) {
    this.#skillCount++;
    if (findings.length === 0) this.#lines.push(`✓ ${folder.replace(/[\r\n]/g, ' ')}`);
    for (const { level, rule, file, message } of findings) {
      this.#findingCounts[level]++;
      const annotatedFile = SkillReport.#escapeProperty(`${folder}/${file}`);
      this.#lines.push(`::${level} file=${annotatedFile},title=${rule}::${SkillReport.#escapeMessage(`${folder}: ${message}`)}`);
    }
  }

  get exitCode() {
    return this.#inputError || this.#findingCounts.error ? 1 : 0;
  }

  toLines() {
    if (this.#inputError) return [`::error::${SkillReport.#escapeMessage(this.#inputError)}`];
    const { error, warning } = this.#findingCounts;
    return [...this.#lines, `\n${error ? '✗' : '✓'} ${this.#skillCount} skill(s) checked: ${error} error(s), ${warning} warning(s).`];
  }
}

module.exports = { SkillReport };
