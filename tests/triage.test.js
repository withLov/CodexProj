import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CLARIFICATION_MAX_LENGTH,
  REPORT_MAX_LENGTH,
  createTriageInput,
  normalizeTriagePayload,
  parseTriageResult
} from '../src/triage.js';

test('rejects an empty report', () => {
  assert.equal(normalizeTriagePayload({ report: '   ' }).ok, false);
});

test('accepts a report at the character limit and trims whitespace', () => {
  const result = normalizeTriagePayload({ report: ` ${'a'.repeat(REPORT_MAX_LENGTH)} ` });
  assert.equal(result.ok, true);
  assert.equal(result.report.length, REPORT_MAX_LENGTH);
});

test('rejects a report over the character limit', () => {
  assert.equal(normalizeTriagePayload({ report: 'a'.repeat(REPORT_MAX_LENGTH + 1) }).ok, false);
});

test('rejects a clarification over the character limit', () => {
  const result = normalizeTriagePayload({
    report: 'The Save button does not work.',
    clarification: 'a'.repeat(CLARIFICATION_MAX_LENGTH + 1)
  });
  assert.equal(result.ok, false);
});

test('keeps the original report when adding a clarification answer', () => {
  const input = createTriageInput('Save hangs after editing my profile.', 'It happens only on Chrome.');
  assert.match(input, /Bug report:\nSave hangs after editing my profile\./);
  assert.match(input, /User's answer to the clarification question:\nIt happens only on Chrome\./);
});

test('accepts only a valid structured triage result', () => {
  assert.deepEqual(parseTriageResult('{"status":"ready","content":"Summary: Save hangs"}'), {
    status: 'ready',
    content: 'Summary: Save hangs'
  });
  assert.throws(() => parseTriageResult('{"status":"unknown","content":"x"}'));
});
