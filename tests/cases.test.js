import assert from 'node:assert/strict';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../server.js';
import { createCaseStore } from '../src/case-store.js';
import { normalizeCreateCasePayload } from '../src/case-domain.js';
import { parseIntakeResult, verifyFactEvidence } from '../src/case-intake.js';
import { assessMissingInformation, buildClarifyingQuestion } from '../src/case-questions.js';
import { validateAdditionalPolicyReference, getPolicyReferences } from '../src/policy-repository.js';
import { resolveStorePolicy } from '../src/store-policies.js';
import { parseGeneratedLetter } from '../src/letter-generation.js';
import { parseLetterValidation } from '../src/letter-validation.js';

test('validates case intake fields and supported jurisdiction/language', () => {
  assert.equal(normalizeCreateCasePayload({ message: '  A defect  ', country: 'AT', language: 'de' }).country, 'Austria');
  assert.equal(normalizeCreateCasePayload({ message: 'A defect', language: 'Russian' }).language, 'Russian');
  assert.equal(normalizeCreateCasePayload({ message: 'A defect', preferredOutcome: 'replacement' }).desiredResolution, 'Replacement with a new item');
  assert.equal(normalizeCreateCasePayload({ message: 'A defect', preferredOutcome: 'refund' }).desiredResolution, 'Refund');
  assert.equal(normalizeCreateCasePayload({ message: 'A defect', preferredOutcome: 'repair' }).ok, false);
  assert.equal(normalizeCreateCasePayload({ message: 'A defect', country: 'France' }).ok, false);
  assert.equal(normalizeCreateCasePayload({ message: '' }).ok, false);
});

test('resolves retailer profiles only for their configured country', () => {
  assert.equal(resolveStorePolicy('MediaMarkt', 'Germany')?.id, 'mediamarkt-de');
  assert.equal(resolveStorePolicy('MediaMarkt', 'Austria')?.id, 'mediamarkt-at');
  assert.equal(resolveStorePolicy('Alza.at', 'Germany'), null);
});

test('retrieves retailer guidance and consumer-law references for one jurisdiction only', () => {
  const austria = getPolicyReferences({ retailerId: 'mediamarkt-at', retailerName: 'MediaMarkt', country: 'Austria' });
  const germany = getPolicyReferences({ retailerId: 'mediamarkt-de', retailerName: 'MediaMarkt', country: 'Germany' });
  assert.ok(austria.references.some((reference) => reference.id === 'mediamarkt-at-service'));
  assert.ok(austria.references.some((reference) => reference.id === 'at-vgg-12'));
  assert.equal(austria.references.some((reference) => reference.id === 'de-bgb-437'), false);
  assert.ok(germany.references.some((reference) => reference.id === 'mediamarkt-de-service'));
  assert.ok(germany.references.some((reference) => reference.id === 'de-bgb-437'));
  assert.equal(germany.references.some((reference) => reference.id === 'at-vgg-12'), false);
});

test('accepts only source-backed additional policy records', () => {
  const valid = validateAdditionalPolicyReference({
    id: 'seller-at-process',
    retailer: 'Example Seller',
    country: 'Austria',
    category: 'official_retailer_policy',
    policy_type: 'support_process',
    policy_content: 'A verified service summary.',
    source: 'https://seller.example/support',
    last_verified: '2026-11-28',
    notes: ''
  });
  assert.equal(valid.ok, true);
  assert.equal(validateAdditionalPolicyReference({ ...valid.value, source: 'http://seller.example/support' }).ok, false);
  assert.equal(validateAdditionalPolicyReference({ ...valid.value, country: 'Germany', retailer: null }).ok, false);
  assert.equal(validateAdditionalPolicyReference({ ...valid.value, last_verified: '2026-02-30' }).ok, false);
});

test('discards extracted facts without an exact user-provided evidence span', () => {
  const extraction = parseIntakeResult(JSON.stringify({
    intent: 'defect_support',
    language: 'English',
    facts: [
      { field: 'product', value: 'Sony headphones', evidence: 'Sony headphones', source: 'original_message' },
      { field: 'order_number', value: 'ORD-999', evidence: 'ORD-999', source: 'original_message' }
    ]
  }));
  const verified = verifyFactEvidence(extraction, 'My Sony headphones have a defect.');
  assert.deepEqual(verified.map(({ field }) => field), ['product']);
});

test('asks one useful question for missing purchase context and reports remaining fields', () => {
  const customerCase = {
    retailer: 'MediaMarkt',
    country: 'Austria',
    product: 'Headphones',
    issue_description: 'The left speaker stopped working.',
    desired_resolution: 'Refund',
    purchase_date: null,
    order_number: null,
    proof_of_purchase: null,
    clarification_answers: [],
    language: 'German',
    purchase_context_answered: false
  };
  const missing = assessMissingInformation(customerCase);
  assert.equal(missing.some((item) => item.field === 'product' && item.required_to_draft), false);
  assert.match(buildClarifyingQuestion(customerCase, missing), /Wann haben Sie das Produkt gekauft/);
});

test('rejects generated letters citing references outside the retrieved set', () => {
  const customerCase = { language: 'English' };
  const analysis = { evidence_categories: { official_retailer_policies: [], applicable_consumer_laws: [] } };
  assert.throws(() => parseGeneratedLetter(JSON.stringify({
    subject: 'Support request',
    body: 'Please review my request.',
    language: 'English',
    translation: '',
    supporting_references: [{ reference_id: 'made-up-law', claim_type: 'consumer_law', claim: 'A right applies.' }]
  }), customerCase, analysis), /unsupported letter reference/);
});

test('blocks validation when the model cites a reference it was not given', () => {
  assert.throws(() => parseLetterValidation(JSON.stringify({
    status: 'passed',
    issues: [],
    checked_reference_ids: ['made-up-law']
  }), new Set(['at-vgg-12'])), /reference that was not supplied/);
});

test('case API performs intake, clarification, retrieval, letter generation, and validation', async (context) => {
  const originalMessage = 'I bought Sony headphones from MediaMarkt Austria. After one week the left speaker stopped working. I want my money back, not a repair.';
  const clarification = 'I purchased them on 14 November 2026 and still have the invoice. The order number is MM-12345.';
  const modelOutputs = [
    {
      intent: 'return_or_refund', language: 'English', facts: [
        { field: 'retailer', value: 'MediaMarkt', evidence: 'MediaMarkt Austria', source: 'original_message' },
        { field: 'country', value: 'Austria', evidence: 'MediaMarkt Austria', source: 'original_message' },
        { field: 'product', value: 'Sony headphones', evidence: 'Sony headphones', source: 'original_message' },
        { field: 'issue_type', value: 'defect', evidence: 'left speaker stopped working', source: 'original_message' },
        { field: 'issue_description', value: 'The left speaker stopped working after one week.', evidence: 'After one week the left speaker stopped working', source: 'original_message' },
        { field: 'desired_resolution', value: 'Refund instead of repair', evidence: 'I want my money back, not a repair', source: 'original_message' }
      ]
    },
    {
      intent: 'return_or_refund', language: 'English', facts: [
        { field: 'purchase_date', value: '14 November 2026', evidence: '14 November 2026', source: 'clarification' },
        { field: 'proof_of_purchase', value: 'available', evidence: 'still have the invoice', source: 'clarification' },
        { field: 'order_number', value: 'MM-12345', evidence: 'MM-12345', source: 'clarification' }
      ]
    },
    {
      subject: 'Request to review defective headphones',
      body: 'Sehr geehrtes MediaMarkt-Team,\n\nIch habe am 14. November 2026 Sony-Kopfhörer gekauft. Nach einer Woche funktionierte der linke Lautsprecher nicht mehr. Ich möchte um eine Rückerstattung bitten. Die Rechnung und Bestellnummer MM-12345 liegen vor. Bitte teilen Sie mir die nächsten Schritte mit.\n\nMit freundlichen Grüßen',
      language: 'German',
      translation: 'Subject: Request to review defective headphones\n\nDear MediaMarkt Support, I bought Sony headphones on 14 November 2026. After one week, the left speaker stopped working. I would like to request a refund. I have the invoice and order number MM-12345. Please confirm the applicable next steps.\n\nKind regards',
      supporting_references: [{
        reference_id: 'at-vgg-12',
        claim_type: 'consumer_law',
        claim: 'The applicable remedy depends on statutory conditions and the case facts.'
      }]
    },
    { status: 'passed', issues: [], checked_reference_ids: ['at-vgg-12'] }
  ].map((output_text) => JSON.stringify(output_text));

  const openaiClient = {
    responses: {
      create: async () => ({ output_text: modelOutputs.shift() })
    }
  };
  const app = createApp({ openaiClient, caseStore: createCaseStore() });
  const server = app.listen(0, '127.0.0.1');
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const createdResponse = await fetch(`${baseUrl}/api/cases`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: originalMessage, retailer: 'MediaMarkt', country: 'Austria', language: 'English', preferredOutcome: 'refund' })
  });
  assert.equal(createdResponse.status, 201);
  const created = await createdResponse.json();
  assert.equal(created.status, 'needs_clarification');
  assert.equal(created.customer_case.issue_type, 'defect');
  assert.equal(created.customer_case.desired_resolution, 'Refund');
  assert.ok(created.questions[0].includes('When did you buy'));

  const answerResponse = await fetch(`${baseUrl}/api/cases/${created.case_id}/questions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answer: clarification })
  });
  assert.equal(answerResponse.status, 200);
  const answered = await answerResponse.json();
  assert.equal(answered.status, 'ready_for_analysis');
  assert.equal(answered.customer_case.order_number, 'MM-12345');

  const analysisResponse = await fetch(`${baseUrl}/api/cases/${created.case_id}/analyze`, { method: 'POST' });
  assert.equal(analysisResponse.status, 200);
  const analysis = await analysisResponse.json();
  assert.ok(analysis.analysis.evidence_categories.applicable_consumer_laws.some((item) => item.id === 'at-vgg-12'));

  const letterResponse = await fetch(`${baseUrl}/api/cases/${created.case_id}/generate-letter`, { method: 'POST' });
  assert.equal(letterResponse.status, 200);
  const letter = await letterResponse.json();
  assert.equal(letter.status, 'validated');
  assert.equal(letter.generated_letter.language, 'German');
  assert.match(letter.generated_letter.body, /Ich möchte um eine Rückerstattung bitten/);
  assert.match(letter.generated_letter.translation, /I would like to request a refund/);

  const caseResponse = await fetch(`${baseUrl}/api/cases/${created.case_id}`);
  const fullCase = await caseResponse.json();
  assert.equal(fullCase.customer_case.validation_status, 'passed');
  assert.equal(modelOutputs.length, 0);
});

test('triage route supplies verified references and allows unsupported rights to remain empty', async (context) => {
  let modelInput = '';
  let modelInstructions = '';
  const openaiClient = {
    responses: {
      create: async (request) => {
        modelInput = request.input[0].content[0].text;
        modelInstructions = request.instructions;
        return {
          output_text: JSON.stringify({
            type: 'letter',
            question: null,
            options: null,
            action_plan: 'Contact the retailer and ask them to confirm the applicable service route.',
            subject: 'Support request',
            body: 'Sehr geehrtes MediaMarkt-Team, bitte prüfen Sie meinen Fall.',
            letter_language: 'German',
            letter_translation: 'Dear MediaMarkt team, please review my case.',
            rights: []
          })
        };
      }
    }
  };
  const app = createApp({ openaiClient });
  const server = app.listen(0, '127.0.0.1');
  context.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, 'listening');
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/triage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: 'My headphones stopped working after one week. I want a refund.',
      situation: 'defect',
      store: 'mediamarkt-at',
      recipient: 'seller',
      uiLanguage: 'ru',
      letterLanguage: 'en',
      tone: 'polite',
      followUp: false
    })
  });

  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.type, 'letter');
  assert.match(result.letter, /Sehr geehrtes MediaMarkt-Team/);
  assert.match(result.letterTranslation, /Dear MediaMarkt team/);
  assert.match(result.actionPlan, /Contact the retailer/);
  assert.deepEqual(result.rights, []);
  assert.match(modelInput, /Jurisdiction: Austria/);
  assert.match(modelInput, /Verified policy and legal references for this jurisdiction/);
  assert.match(modelInput, /Source: https:\/\//);
  assert.match(modelInput, /User-selected assistance and translation language: en/);
  assert.match(modelInput, /Language requested for the outgoing letter: de/);
  assert.match(modelInstructions, /outgoing letter body must always be in German/);
  assert.match(modelInstructions, /translation of the complete letter/);
  assert.match(modelInstructions, /Collect applicable missing details one question per turn in this order/);
});
