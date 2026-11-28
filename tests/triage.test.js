import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CLARIFICATION_MAX_LENGTH,
  REPORT_MAX_LENGTH,
  createTriageInput,
  normalizeTriagePayload,
  parseTriageResult
} from '../src/triage.js';
import { getPublicStorePolicies, getStorePolicy } from '../src/store-policies.js';

test('rejects an empty report', () => {
  assert.equal(normalizeTriagePayload({ report: '   ' }).ok, false);
});

test('accepts a report at the character limit and trims whitespace', () => {
  const result = normalizeTriagePayload({ report: ` ${'a'.repeat(REPORT_MAX_LENGTH)} `, store: 'alza-at', preferredOutcome: 'refund' });
  assert.equal(result.ok, true);
  assert.equal(result.report.length, REPORT_MAX_LENGTH);
  assert.equal(result.store, 'alza-at');
  assert.equal(result.preferredOutcome, 'refund');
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

test('rejects an unsupported store id', () => {
  const result = normalizeTriagePayload({ report: 'My device is broken.', store: 'fake-store' });
  assert.equal(result.ok, false);
});

test('rejects an unsupported preferred outcome', () => {
  const result = normalizeTriagePayload({ report: 'My device is broken.', store: 'alza-at', preferredOutcome: 'repair' });
  assert.equal(result.ok, false);
});

test('publishes verified sources for supported retailers and a neutral fallback', () => {
  const stores = getPublicStorePolicies();
  assert.deepEqual(stores.map(({ id }) => id), ['mediamarkt-at', 'alza-at', 'electronic4you-at', 'other']);
  assert.ok(stores.slice(0, 3).every(({ sources, verifiedOn }) => sources.length > 0 && sources.every(({ url }) => url.startsWith('https://')) && verifiedOn));
  assert.deepEqual(stores[3].sources, []);
});

test('keeps the original report when adding a clarification answer', () => {
  const input = createTriageInput(
    'My coffee machine leaks.',
    'It started yesterday.',
    getStorePolicy('alza-at'),
    'refund'
  );
  assert.match(input, /Selected store: Alza\.at/);
  assert.match(input, /Store policy guidance: Alza\.at asks customers to create an online complaint case/);
  assert.match(input, /Official policy sources:\nAlza\.at service and complaints: https:\/\/m\.alza\.at\/service-bei-alza/);
  assert.match(input, /Customer's preferred outcome: refund/);
  assert.match(input, /Problem description:\nMy coffee machine leaks\./);
  assert.match(input, /User's answer to the clarification question:\nIt started yesterday\./);
});

test('accepts only a valid structured triage result', () => {
  assert.deepEqual(parseTriageResult('{"status":"ready","question":"","action_plan":"1. Submit the online form.","letter":"Sehr geehrtes Alza-Team,","letter_translation":"Уважаемая команда Alza,"}'), {
    status: 'ready',
    question: '',
    actionPlan: '1. Submit the online form.',
    letter: 'Sehr geehrtes Alza-Team,',
    letterTranslation: 'Уважаемая команда Alza,'
  });
  assert.throws(() => parseTriageResult('{"status":"unknown","content":"x"}'));
  assert.deepEqual(parseTriageResult('{"status":"needs_clarification","question":"Welches Gerät ist betroffen?","action_plan":"","letter":"","letter_translation":""}'), {
    status: 'needs_clarification',
    question: 'Welches Gerät ist betroffen?',
    actionPlan: '',
    letter: '',
    letterTranslation: ''
  });
});
