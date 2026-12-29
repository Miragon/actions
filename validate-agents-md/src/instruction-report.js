'use strict';

class InstructionReport {
  #lines = [];
  #folderCount = 0;
  #errorCount = 0;
  #inputError = null;

  static failedInput(message) {
    const report = new InstructionReport();
    report.#inputError = message;
    return report;
  }

  static #escapeMessage(text) {
    return text.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A');
  }

  static #escapeProperty(text) {
    return InstructionReport.#escapeMessage(text).replaceAll(':', '%3A').replaceAll(',', '%2C');
  }

  add(folder, findings) {
    this.#folderCount++;
    if (findings.length === 0) this.#lines.push(`✓ ${folder.replace(/[\r\n]/g, ' ')}`);
    for (const { rule, file, message } of findings) {
      this.#errorCount++;
      const annotatedFile = InstructionReport.#escapeProperty(file);
      this.#lines.push(`::error file=${annotatedFile},title=${rule}::${InstructionReport.#escapeMessage(`${file}: ${message}`)}`);
    }
  }

  get exitCode() {
    return this.#inputError || this.#errorCount ? 1 : 0;
  }

  toLines() {
    if (this.#inputError) return [`::error::${InstructionReport.#escapeMessage(this.#inputError)}`];
    if (this.#folderCount === 0) return ['✓ No instruction files found, nothing to check.'];
    return [...this.#lines, `\n${this.#errorCount ? '✗' : '✓'} ${this.#folderCount} folder(s) checked: ${this.#errorCount} error(s).`];
  }
}

module.exports = { InstructionReport };
