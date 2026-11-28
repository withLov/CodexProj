import assert from 'node:assert/strict';
import test from 'node:test';
import {
  IMAGE_MAX_BYTES,
  REPORT_MAX_LENGTH,
  createTriageInput,
  normalizeTriagePayload,
  parseTriageResult
} from '../src/triage.js';
import { getPublicStorePolicies } from '../src/store-policies.js';

const validPayload = (overrides = {}) => ({
  text: 'My headphones stopped working after two months.',
  situation: 'defect',
  recipient: 'seller',
  lang: 'de',
  tone: 'polite',
  followUp: false,
  ...overrides
});

test('requires a description and valid letter settings', () => {
  assert.equal(normalizeTriagePayload(validPayload({ text: '  ' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ situation: 'unknown' })).ok, false);
  assert.equal(normalizeTriagePayload(validPayload({ lang: 'fr' })).ok, false);
});

test('keeps verified retailer sources available with a neutral fallback', () => {
  const stores = getPublicStorePolicies();
  assert.deepEqual(stores.map(({ id }) => id), ['mediamarkt-at', 'mediamarkt-de', 'alza-at', 'electronic4you-at', 'other']);
  assert.ok(stores.slice(0, 3).every(({ sources, verifiedOn }) => sources.length > 0 && sources.every(({ url }) => url.startsWith('https://')) && verifiedOn));
  assert.deepEqual(stores.find(({ id }) => id === 'other').sources, []);
});

test('trims text and accepts text at the character limit', () => {
  const result = normalizeTriagePayload(validPayload({ text: ` ${'a'.repeat(REPORT_MAX_LENGTH)} ` }));
  assert.equal(result.ok, true);
  assert.equal(result.text.length, REPORT_MAX_LENGTH);
});

test('rejects text over the character limit', () => {
  assert.equal(normalizeTriagePayload(validPayload({ text: 'a'.repeat(REPORT_MAX_LENGTH + 1) })).ok, false);
});

test('accepts supported image data URLs and rejects oversized or unsupported images', () => {
  const validImage = 'data:image/jpeg;base64,YWJj';
  assert.equal(normalizeTriagePayload(validPayload({ image: validImage })).ok, true);
  assert.equal(normalizeTriagePayload(validPayload({ image: 'data:image/gif;base64,YWJj' })).ok, false);
  const tooLarge = Buffer.alloc(IMAGE_MAX_BYTES + 1).toString('base64');
  assert.equal(normalizeTriagePayload(validPayload({ image: `data:image/png;base64,${tooLarge}` })).ok, false);
});

test('builds Responses API input with selected context and optional image', () => {
  const normalized = normalizeTriagePayload(validPayload({
    image: 'data:image/webp;base64,YWJj',
    followUp: true,
    previousLetter: 'Subject: Repair request'
  }));
  const input = createTriageInput(normalized);
  assert.match(input[0].content[0].text, /The item broke; the customer wants repair or replacement/);
  assert.match(input[0].content[0].text, /The following first letter received no reply/);
  assert.deepEqual(input[0].content[1], { type: 'input_image', image_url: 'data:image/webp;base64,YWJj' });
});

test('parses a question with two to four answer options', () => {
  assert.deepEqual(parseTriageResult(JSON.stringify({
    type: 'question',
    question: 'Was it bought online?',
    options: ['Online', 'In a shop']
  })), {
    type: 'question',
    question: 'Was it bought online?',
    options: ['Online', 'In a shop']
  });
  assert.throws(() => parseTriageResult(JSON.stringify({ type: 'question', question: 'Where?', options: ['Online'] })));
});

test('parses a letter with optional rights and rejects incomplete structured output', () => {
  assert.deepEqual(parseTriageResult(JSON.stringify({
    type: 'letter',
    subject: 'Request for repair',
    body: 'Dear shop, please repair my headphones. [Order number]',
    rights: ['The seller is responsible for legal guarantee claims.']
  })), {
    type: 'letter',
    subject: 'Request for repair',
    body: 'Dear shop, please repair my headphones. [Order number]',
    rights: ['The seller is responsible for legal guarantee claims.']
  });
  assert.deepEqual(parseTriageResult('{"type":"letter","subject":"Support request","body":"Please review my case.","rights":[]}'), {
    type: 'letter',
    subject: 'Support request',
    body: 'Please review my case.',
    rights: []
  });
  assert.throws(() => parseTriageResult('{"type":"letter","subject":"","body":"x","rights":[]}'));
});
