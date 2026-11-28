import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CLARIFICATION_MAX_LENGTH,
  IMAGE_MAX_BYTES,
  REPORT_MAX_LENGTH,
  createTriageInput,
  normalizeTriagePayload,
  parseTriageResult
} from '../src/triage.js';
import { getPublicStorePolicies } from '../src/store-policies.js';
import { getPolicyReferences } from '../src/policy-repository.js';

const validPayload = (overrides = {}) => ({
  report: 'My headphones stopped working after two months.',
  situation: 'defect',
  store: 'alza-at',
  preferredOutcome: 'refund',
  recipient: 'seller',
  uiLanguage: 'ru',
  letterLanguage: 'de',
  tone: 'polite',
  followUp: false,
  ...overrides
});

test('requires a report, complaint situation, store, and preferred outcome', () => {
  assert.equal(normalizeTriagePayload(validPayload({ report: '  ' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ situation: 'unknown' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ store: 'not-a-store' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ preferredOutcome: 'repair' })).ok, false);
});

test('validates recipient, interface language, letter language, and tone', () => {
  assert.equal(normalizeTriagePayload(validPayload({ recipient: 'carrier' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ uiLanguage: 'fr' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ letterLanguage: 'fr' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ tone: 'threatening' })).ok, false);
});

test('trims description and clarification within their limits', () => {
  const result = normalizeTriagePayload(validPayload({
    report: ` ${'a'.repeat(REPORT_MAX_LENGTH)} `,
    clarification: ` ${'b'.repeat(CLARIFICATION_MAX_LENGTH)} `
  }));
  assert.equal(result.ok, true);
  assert.equal(result.text.length, REPORT_MAX_LENGTH);
  assert.equal(result.clarification.length, CLARIFICATION_MAX_LENGTH);
});

test('rejects descriptions and clarification answers over their limits', () => {
  assert.equal(normalizeTriagePayload(validPayload({ report: 'a'.repeat(REPORT_MAX_LENGTH + 1) })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ clarification: 'a'.repeat(CLARIFICATION_MAX_LENGTH + 1) })).ok, false);
});

test('validates ordered clarification history and its size', () => {
  assert.equal(normalizeTriagePayload(validPayload({
    clarificationHistory: [{ question: 'Order number?', answer: 'MM-123' }]
  })).ok, true);
  assert.equal(normalizeTriagePayload(validPayload({ clarificationHistory: 'Order number: MM-123' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({
    clarificationHistory: Array.from({ length: 9 }, (_, index) => ({ question: `Question ${index}`, answer: 'Answer' }))
  })).ok, false);
});

test('validates follow-up context', () => {
  assert.equal(normalizeTriagePayload(validPayload({ followUp: true })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ followUp: true, previousLetter: 'A'.repeat(6001) })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ followUp: true, previousLetter: 'Subject: Request' })).ok, true);
});

test('accepts supported image data URLs and rejects oversized or unsupported images', () => {
  const validImage = 'data:image/jpeg;base64,YWJj';
  assert.equal(normalizeTriagePayload(validPayload({ image: validImage })).ok, true);
  assert.equal(normalizeTriagePayload(validPayload({ image: 'data:image/gif;base64,YWJj' })).ok, false);
  const tooLarge = Buffer.alloc(IMAGE_MAX_BYTES + 1).toString('base64');
  assert.equal(normalizeTriagePayload(validPayload({ image: `data:image/png;base64,${tooLarge}` })).ok, false);
});

test('builds input with retailer policy, remedy preference, clarification, and optional image', () => {
  const normalized = normalizeTriagePayload(validPayload({
    letterLanguage: 'en',
    clarificationHistory: [
      { question: 'Was it purchased online?', answer: 'Yes, order MM-123.' },
      { question: 'When did you buy it?', answer: '14 November 2026.' }
    ],
    clarificationQuestion: 'Was it purchased online?',
    image: 'data:image/webp;base64,YWJj',
    followUp: true,
    previousLetter: 'Subject: Repair request'
  }));
  const references = getPolicyReferences({ retailerId: 'alza-at', retailerName: 'Alza.at', country: 'Austria' }).references;
  const input = createTriageInput({ ...normalized, country: 'Austria', letterLanguage: 'de' }, references);
  const details = input[0].content[0].text;
  assert.match(details, /Selected situation: The item broke; the customer wants repair or replacement/);
  assert.match(details, /Selected store: Alza\.at/);
  assert.match(details, /Customer's preferred outcome: refund/);
  assert.match(details, /Interface language: ru/);
  assert.match(details, /User-selected assistance and translation language: en/);
  assert.match(details, /Language requested for the outgoing letter: de/);
  assert.match(details, /Clarification history in order:\nQuestion 1: Was it purchased online\?\nCustomer answer 1: Yes, order MM-123\.\nQuestion 2: When did you buy it\?\nCustomer answer 2: 14 November 2026\./);
  assert.match(details, /Most recent clarification question already asked:\nWas it purchased online\?/);
  assert.match(details, /Jurisdiction: Austria/);
  assert.match(details, /Source: https:\/\//);
  assert.match(details, /The previous letter that received no reply/);
  assert.deepEqual(input[0].content[1], {
    type: 'input_image',
    image_url: 'data:image/webp;base64,YWJj',
    detail: 'high'
  });
});

test('publishes verified retailer sources and a neutral fallback', () => {
  const stores = getPublicStorePolicies();
  assert.deepEqual(stores.map(({ id }) => id), ['mediamarkt-at', 'mediamarkt-de', 'alza-at', 'electronic4you-at', 'other']);
  assert.ok(stores.filter(({ id }) => id !== 'other').every(({ sources, verifiedOn }) => sources.length > 0 && sources.every(({ url }) => url.startsWith('https://')) && verifiedOn));
  assert.deepEqual(stores.find(({ id }) => id === 'other').sources, []);
});

test('parses clarification questions with two to four answer options', () => {
  assert.deepEqual(parseTriageResult(JSON.stringify({
    type: 'question',
    question: 'Was the item purchased online?',
    options: ['Online', 'In a physical shop'],
    action_plan: null,
    subject: null,
    body: null,
    letter_language: 'German',
    letter_translation: '',
    rights: null
  })), {
    type: 'question',
    question: 'Was the item purchased online?',
    options: ['Online', 'In a physical shop']
  });
  assert.throws(() => parseTriageResult(JSON.stringify({ type: 'question', question: 'Where?', options: ['Online'] })));
});

test('parses a ready letter and action plan, rejecting incomplete output', () => {
  assert.deepEqual(parseTriageResult(JSON.stringify({
    type: 'letter',
    question: null,
    options: null,
    action_plan: '1. Open an online complaint.\n2. Include the order number.',
    subject: 'Request for review',
    body: 'Sehr geehrtes Alza.at-Kundenservice-Team, bitte prüfen Sie meine Kopfhörer.',
    letter_language: 'German',
    letter_translation: 'Dear Alza.at customer service, please review my headphones.',
    rights: ['For goods bought from a trader, EU legal guarantee rules may apply.']
  }), 'German'), {
    type: 'letter',
    actionPlan: '1. Open an online complaint.\n2. Include the order number.',
    subject: 'Request for review',
    letter: 'Sehr geehrtes Alza.at-Kundenservice-Team, bitte prüfen Sie meine Kopfhörer.',
    letterTranslation: 'Dear Alza.at customer service, please review my headphones.',
    rights: ['For goods bought from a trader, EU legal guarantee rules may apply.']
  });
  assert.throws(() => parseTriageResult(JSON.stringify({ type: 'letter', action_plan: '', subject: '', body: 'x', rights: [] })));
});
