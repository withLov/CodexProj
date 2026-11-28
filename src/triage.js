import { getStorePolicy } from './store-policies.js';

export const REPORT_MAX_LENGTH = 4000;
export const IMAGE_MAX_BYTES = 4 * 1024 * 1024;
export const CLARIFICATION_MAX_LENGTH = 1000;
export const MAX_CLARIFICATION_TURNS = 8;
const CLARIFICATION_HISTORY_MAX_LENGTH = 8000;
const PREVIOUS_LETTER_MAX_LENGTH = 6000;

const SITUATIONS = new Set(['not_arrived', 'damaged', 'defect', 'return', 'refund', 'other']);
const SITUATION_LABELS = {
  not_arrived: 'Package never arrived',
  damaged: 'The package arrived damaged',
  defect: 'The item broke; the customer wants repair or replacement',
  return: 'The customer wants to return the item within 14 days',
  refund: 'A refund has not been received',
  other: 'Something else happened'
};
const RECIPIENTS = new Set(['seller', 'manufacturer', 'marketplace']);
const LANGUAGES = new Set(['de', 'en', 'ru']);
const TONES = new Set(['polite', 'firm', 'formal']);
const OUTCOMES = new Set(['replacement', 'refund']);
const IMAGE_DATA_URL = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

export function normalizeTriagePayload(payload) {
  const rawText = typeof payload?.text === 'string' ? payload.text : payload?.report;
  const text = typeof rawText === 'string' ? rawText.trim() : '';
  const situation = typeof payload?.situation === 'string' ? payload.situation : '';
  const store = typeof payload?.store === 'string' ? payload.store.trim() : 'other';
  const recipient = typeof payload?.recipient === 'string' ? payload.recipient : '';
  const lang = typeof payload?.letterLanguage === 'string' ? payload.letterLanguage
    : typeof payload?.lang === 'string' ? payload.lang : '';
  const uiLanguage = typeof payload?.uiLanguage === 'string' ? payload.uiLanguage
    : typeof payload?.language === 'string' ? payload.language
      : typeof payload?.lang === 'string' ? payload.lang : '';
  const tone = typeof payload?.tone === 'string' ? payload.tone : '';
  const preferredOutcome = typeof payload?.preferredOutcome === 'string' ? payload.preferredOutcome : '';
  const clarification = typeof payload?.clarification === 'string' ? payload.clarification.trim() : '';
  const clarificationQuestion = typeof payload?.clarificationQuestion === 'string' ? payload.clarificationQuestion.trim() : '';
  const rawClarificationHistory = payload?.clarificationHistory === undefined ? [] : payload.clarificationHistory;
  const followUp = payload?.followUp === true;
  const previousLetter = typeof payload?.previousLetter === 'string' ? payload.previousLetter.trim() : '';
  const image = payload?.image === undefined || payload?.image === null || payload?.image === '' ? '' : payload.image;

  if (!text) return { ok: false, error: 'Describe the purchase and what happened so SupportDraft can help.' };
  if (text.length > REPORT_MAX_LENGTH) return { ok: false, error: `Keep the description under ${REPORT_MAX_LENGTH} characters.` };
  if (!SITUATIONS.has(situation)) return { ok: false, error: 'Choose what happened before asking for a letter.' };
  if (!getStorePolicy(store)) return { ok: false, error: 'Choose a supported store or select Other / marketplace seller.' };
  if (!RECIPIENTS.has(recipient)) return { ok: false, error: 'Choose who the letter should go to.' };
  if (!LANGUAGES.has(lang)) return { ok: false, error: 'Choose a supported letter language.' };
  if (!LANGUAGES.has(uiLanguage)) return { ok: false, error: 'Choose a supported interface language.' };
  if (!TONES.has(tone)) return { ok: false, error: 'Choose a supported letter tone.' };
  if (preferredOutcome && !OUTCOMES.has(preferredOutcome)) return { ok: false, error: 'Choose replacement or refund as your preferred outcome.' };
  if (clarification.length > CLARIFICATION_MAX_LENGTH) return { ok: false, error: `Keep the clarification under ${CLARIFICATION_MAX_LENGTH} characters.` };
  if (clarificationQuestion.length > CLARIFICATION_MAX_LENGTH) return { ok: false, error: 'The previous clarification question is too long.' };
  if (!Array.isArray(rawClarificationHistory) || rawClarificationHistory.length > MAX_CLARIFICATION_TURNS) {
    return { ok: false, error: `Keep clarification history to ${MAX_CLARIFICATION_TURNS} answered questions.` };
  }
  const clarificationHistory = [];
  let clarificationHistoryLength = 0;
  for (const item of rawClarificationHistory) {
    const question = typeof item?.question === 'string' ? item.question.trim() : '';
    const answer = typeof item?.answer === 'string' ? item.answer.trim() : '';
    if (!question || !answer || question.length > CLARIFICATION_MAX_LENGTH || answer.length > CLARIFICATION_MAX_LENGTH) {
      return { ok: false, error: 'Each clarification history entry needs a question and an answer under 1000 characters.' };
    }
    clarificationHistoryLength += question.length + answer.length;
    clarificationHistory.push({ question, answer });
  }
  if (clarificationHistoryLength > CLARIFICATION_HISTORY_MAX_LENGTH) {
    return { ok: false, error: 'Clarification history is too long.' };
  }
  if (previousLetter.length > PREVIOUS_LETTER_MAX_LENGTH) return { ok: false, error: 'The previous letter is too long to use as follow-up context.' };
  if (followUp && !previousLetter) return { ok: false, error: 'The previous letter is required to write a follow-up.' };
  if (typeof image !== 'string') return { ok: false, error: 'The photo must be a JPEG, PNG, or WebP image.' };

  if (image) {
    const match = image.match(IMAGE_DATA_URL);
    if (!match) return { ok: false, error: 'The photo must be a JPEG, PNG, or WebP image.' };
    const imageBytes = Buffer.from(match[2], 'base64').byteLength;
    if (imageBytes > IMAGE_MAX_BYTES) return { ok: false, error: 'The photo must be 4 MB or smaller.' };
  }

  return {
    ok: true,
    text,
    situation,
    store,
    recipient,
    preferredOutcome,
    uiLanguage,
    lang,
    tone,
    clarification,
    clarificationQuestion,
    clarificationHistory,
    followUp,
    previousLetter,
    image
  };
}

export function createTriageInput(input, verifiedReferences = []) {
  const storePolicy = getStorePolicy(input.store);
  const referenceMaterial = verifiedReferences.map((reference) => [
    `Category: ${reference.category}`,
    `Type: ${reference.policy_type}`,
    `Content: ${reference.policy_content}`,
    `Source: ${reference.source}`,
    `Last verified: ${reference.last_verified}`
  ].join('\n')).join('\n\n');
  const clarificationHistory = (input.clarificationHistory || []).map(({ question, answer }, index) =>
    `Question ${index + 1}: ${question}\nCustomer answer ${index + 1}: ${answer}`
  ).join('\n');
  const details = [
    `Customer description: ${input.text}`,
    `Selected situation: ${SITUATION_LABELS[input.situation]}`,
    `Selected store: ${storePolicy?.name || 'Other store / marketplace seller'}`,
    `Jurisdiction: ${input.country || 'Not established'}`,
    `Verified policy and legal references for this jurisdiction:\n${referenceMaterial || 'No verified references were found. Do not make retailer-policy or legal claims.'}`,
    input.preferredOutcome ? `Customer's preferred outcome: ${input.preferredOutcome === 'refund' ? 'refund' : 'replacement with a new item'}` : '',
    `Recipient: ${input.recipient}`,
    `Interface language: ${input.uiLanguage}`,
    `User-selected assistance and translation language: ${input.lang}`,
    `Language requested for the outgoing letter: ${input.letterLanguage || input.lang}`,
    `Requested tone: ${input.tone}`,
    clarificationHistory ? `Clarification history in order:\n${clarificationHistory}` : '',
    input.clarification ? `Customer's answer to the clarification question:\n${input.clarification}` : '',
    input.clarificationQuestion ? `Most recent clarification question already asked:\n${input.clarificationQuestion}` : '',
    `This is a follow-up because the first letter received no reply: ${input.followUp ? 'yes' : 'no'}`,
    input.previousLetter ? `The previous letter that received no reply:\n${input.previousLetter}` : ''
  ].filter(Boolean).join('\n');
  const content = [{ type: 'input_text', text: details }];
  if (input.image) content.push({ type: 'input_image', image_url: input.image, detail: 'high' });
  return [{ role: 'user', content }];
}

export function parseTriageResult(outputText, expectedLetterLanguage = null) {
  const result = JSON.parse(outputText);
  const validLetterLanguage = typeof result?.letter_language === 'string'
    && (!expectedLetterLanguage || result.letter_language === expectedLetterLanguage);
  if (result?.type === 'question') {
    if (!validLetterLanguage || typeof result.question !== 'string' || !result.question.trim()
      || result.action_plan !== null || result.subject !== null || result.body !== null || result.rights !== null
      || result.letter_translation !== '') {
      throw new Error('The model returned an invalid question.');
    }
    if (!Array.isArray(result.options) || result.options.length < 2 || result.options.length > 4 || result.options.some((option) => typeof option !== 'string' || !option.trim())) {
      throw new Error('The model returned invalid answer options.');
    }
    return { type: 'question', question: result.question.trim(), options: result.options.map((option) => option.trim()) };
  }
  if (result?.type === 'letter') {
    if (!validLetterLanguage || result.question !== null || result.options !== null
      || typeof result.action_plan !== 'string' || !result.action_plan.trim()
      || typeof result.subject !== 'string' || !result.subject.trim()
      || typeof result.body !== 'string' || !result.body.trim()
      || typeof result.letter_translation !== 'string') {
      throw new Error('The model returned an invalid support letter.');
    }
    if (!Array.isArray(result.rights) || result.rights.length > 3 || result.rights.some((right) => typeof right !== 'string' || !right.trim())) {
      throw new Error('The model returned invalid rights information.');
    }
    return {
      type: 'letter',
      actionPlan: result.action_plan.trim(),
      subject: result.subject.trim(),
      letter: result.body.trim(),
      letterTranslation: result.letter_translation.trim(),
      rights: result.rights.map((right) => right.trim())
    };
  }
  throw new Error('The model returned an invalid response type.');
}
