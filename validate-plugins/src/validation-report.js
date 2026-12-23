'use strict';

class ValidationReport {
  #guard;
  #lines = [];
  #checkedCount = 0;
  #invalidTargets = [];
  #inputError = null;

  static failedInput(message) {
    const report = new ValidationReport();
    report.#inputError = message;
    return report;
  }

  static #escapeMessage(text) {
    return text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  }

  static #escapeProperty(text) {
    return ValidationReport.#escapeMessage(text).replaceAll(':', '%3A').replaceAll(',', '%2C');
  }

  static #onOneLine(text) {
    return text.replace(/[\r\n]/g, ' ');
  }

  constructor(guard) {
    this.#guard = guard;
  }

  add(target, { isValid, output }) {
    this.#checkedCount++;
    if (isValid) return this.#lines.push(`✓ ${ValidationReport.#onOneLine(target)}`);
    this.#invalidTargets.push(target);
    this.#lines.push(
      `::error file=${ValidationReport.#escapeProperty(target)}::Invalid, the log of this step says why`,
      `::stop-commands::${this.#guard}`,
      output,
      `::${this.#guard}::`,
    );
  }

  get exitCode() {
    return this.#inputError || this.#invalidTargets.length ? 1 : 0;
  }

  toLines() {
    if (this.#inputError) return [`::error::${ValidationReport.#escapeMessage(this.#inputError)}`];
    return [...this.#lines, this.#summary()];
  }

  #summary() {
    if (this.#invalidTargets.length === 0) return `\n✓ The marketplace and all ${this.#checkedCount - 1} plugin(s) are valid.`;
    const invalid = this.#invalidTargets.map(target => `\n  ${ValidationReport.#onOneLine(target)}`).join('');
    return `\n${this.#invalidTargets.length} of ${this.#checkedCount} are invalid:${invalid}`;
  }
}

module.exports = { ValidationReport };
