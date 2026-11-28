import { randomUUID } from 'node:crypto';
import { resolveStorePolicy } from './store-policies.js';

export const CASE_MESSAGE_MAX_LENGTH = 5000;
export const CLARIFICATION_MAX_LENGTH = 1500;
export const SUPPORTED_COUNTRIES = ['Austria', 'Germany'];
export const SUPPORTED_LANGUAGES = ['German', 'English', 'Russian'];
export const ISSUE_TYPES = [
  'defect',
  'damaged_delivery',
  'return',
  'refund',
  'incorrect_charge',
  'repair',
  'warranty_rejection',
  'other'
];

const LANGUAGE_ALIASES = new Map([
  ['de', 'German'], ['german', 'German'], ['deutsch', 'German'],
  ['en', 'English'], ['english', 'English'],
  ['ru', 'Russian'], ['russian', 'Russian'], ['русский', 'Russian']
]);

export function normalizeCountry(value) {
  const normalized = String(value || '').trim().toLocaleLowerCase('en');
  if (!normalized) return null;
  if (['at', 'austria', 'österreich', 'osterreich'].includes(normalized)) return 'Austria';
  if (['de', 'germany', 'deutschland'].includes(normalized)) return 'Germany';
  return null;
}

export function normalizeLanguage(value) {
  const normalized = String(value || '').trim().toLocaleLowerCase('en');
  if (!normalized) return null;
  return LANGUAGE_ALIASES.get(normalized) || null;
}

export function normalizeCreateCasePayload(payload) {
  const message = typeof payload?.message === 'string' ? payload.message.trim() : '';
  if (!message) return { ok: false, error: 'Describe the customer support issue.' };
  if (message.length > CASE_MESSAGE_MAX_LENGTH) {
    return { ok: false, error: `Keep the message under ${CASE_MESSAGE_MAX_LENGTH} characters.` };
  }

  const retailer = typeof payload?.retailer === 'string' ? payload.retailer.trim() : '';
  if (retailer.length > 120) return { ok: false, error: 'Keep the retailer name under 120 characters.' };

  const countryInput = typeof payload?.country === 'string' ? payload.country.trim() : '';
  const country = normalizeCountry(countryInput);
  if (countryInput && !country) return { ok: false, error: 'Supported countries are Austria and Germany.' };

  const languageInput = typeof payload?.language === 'string' ? payload.language.trim() : '';
  const language = normalizeLanguage(languageInput);
  if (languageInput && !language) return { ok: false, error: 'Supported languages are German, English, and Russian.' };

  const preferredOutcome = typeof payload?.preferredOutcome === 'string' ? payload.preferredOutcome.trim() : '';
  if (preferredOutcome && !['replacement', 'refund'].includes(preferredOutcome)) {
    return { ok: false, error: 'Preferred outcome must be replacement or refund.' };
  }
  const suppliedResolution = typeof payload?.desired_resolution === 'string' ? payload.desired_resolution.trim() : '';
  if (suppliedResolution.length > 240) return { ok: false, error: 'Keep the requested resolution under 240 characters.' };
  const desiredResolution = preferredOutcome === 'refund'
    ? 'Refund'
    : preferredOutcome === 'replacement'
      ? 'Replacement with a new item'
      : suppliedResolution || null;

  return { ok: true, message, retailer: retailer || null, country, language, desiredResolution };
}

export function createCustomerCase(input, extraction, verifiedFacts) {
  const extracted = Object.fromEntries(verifiedFacts.map(({ field, value }) => [field, value]));
  const retailerNameFromInput = input.retailer || null;
  const retailerNameFromFacts = extracted.retailer || null;
  const genericOther = (value) => ['other', 'other store / marketplace seller', 'marketplace seller'].includes(String(value || '').trim().toLocaleLowerCase('en'));
  const retailerName = genericOther(retailerNameFromInput) ? retailerNameFromFacts : retailerNameFromInput || retailerNameFromFacts;
  const country = input.country || normalizeCountry(extracted.country) || null;
  const storePolicy = resolveStorePolicy(retailerName, country);
  const retailerId = storePolicy?.id || (retailerName ? 'other' : null);
  const retailer = storePolicy?.retailer || retailerName;
  const userFacts = verifiedFacts.map((fact) => ({ ...fact }));

  if (input.retailer) userFacts.push({ field: 'retailer', value: input.retailer, evidence: input.retailer, source: 'request' });
  if (input.country) userFacts.push({ field: 'country', value: input.country, evidence: input.country, source: 'request' });
  if (input.desiredResolution) {
    userFacts.push({ field: 'desired_resolution', value: input.desiredResolution, evidence: input.desiredResolution, source: 'request' });
  }

  return {
    id: randomUUID(),
    original_message: input.message,
    retailer,
    retailer_id: retailerId,
    retailer_requested: Boolean(retailerNameFromInput && !genericOther(retailerNameFromInput)),
    country,
    country_requested: Boolean(input.country),
    product: extracted.product || null,
    purchase_date: extracted.purchase_date || null,
    order_number: extracted.order_number || null,
    proof_of_purchase: extracted.proof_of_purchase || null,
    issue_type: ISSUE_TYPES.includes(extracted.issue_type) ? extracted.issue_type : null,
    issue_description: extracted.issue_description || null,
    desired_resolution: input.desiredResolution || extracted.desired_resolution || null,
    language: input.language || extraction.language,
    language_requested: input.language,
    intent: extraction.intent,
    user_facts: userFacts,
    clarification_answers: [],
    purchase_context_answered: false,
    purchase_context_question_asked: false,
    missing_information: [],
    case_status: 'needs_clarification',
    analysis: null,
    generated_letter: null,
    letter_candidate: null,
    validation_status: 'not_run',
    validation: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
}

export function mergeExtractedFacts(customerCase, extraction, verifiedFacts) {
  const next = { ...customerCase, user_facts: [...customerCase.user_facts] };
  const fields = new Map();
  for (const fact of verifiedFacts) {
    const existing = fields.get(fact.field);
    if (!existing || fact.source === 'clarification') fields.set(fact.field, fact);
  }
  for (const field of [
    'product', 'purchase_date', 'order_number', 'proof_of_purchase',
    'issue_type', 'issue_description', 'desired_resolution'
  ]) {
    const fact = fields.get(field);
    if (fact && (!next[field] || fact.source === 'clarification')) next[field] = fact.value;
  }

  const retailerFact = fields.get('retailer');
  if (!next.retailer_requested && retailerFact && (!next.retailer || retailerFact.source === 'clarification')) next.retailer = retailerFact.value;
  const countryFact = fields.get('country');
  if (!next.country_requested && countryFact && (!next.country || countryFact.source === 'clarification')) next.country = normalizeCountry(countryFact.value);
  if (next.language_requested) next.language = next.language_requested;
  else if (extraction.language) next.language = extraction.language;

  const storePolicy = resolveStorePolicy(next.retailer, next.country);
  if (storePolicy) {
    next.retailer_id = storePolicy.id;
    next.retailer = storePolicy.retailer;
  } else if (next.retailer) {
    next.retailer_id = 'other';
  }

  for (const fact of verifiedFacts) {
    const duplicateIndex = next.user_facts.findIndex((saved) => saved.field === fact.field && saved.source === fact.source);
    if (duplicateIndex >= 0) next.user_facts[duplicateIndex] = { ...fact };
    else next.user_facts.push({ ...fact });
  }
  next.updated_at = new Date().toISOString();
  return next;
}

export function publicCaseView(customerCase) {
  const { letter_candidate, ...safeCase } = customerCase;
  if (customerCase.validation_status !== 'passed') safeCase.generated_letter = null;
  return safeCase;
}
