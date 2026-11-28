import { getStorePolicy } from './store-policies.js';

export const REPORT_MAX_LENGTH = 4000;
export const CLARIFICATION_MAX_LENGTH = 1000;
export const PREVIOUS_LETTER_MAX_LENGTH = 6000;
export const IMAGE_MAX_BYTES = 4 * 1024 * 1024;

const SITUATION_LABELS = {
  not_arrived: 'Package never arrived',
  damaged: 'The package or item arrived damaged',
  defect: 'The item stopped working; customer is considering repair, replacement, or refund',
  return: 'Customer wants to return an item',
  refund: 'A promised refund has not arrived',
  other: 'Another purchase or support issue'
};
const SITUATIONS = new Set(Object.keys(SITUATION_LABELS));
const RECIPIENTS = new Set(['seller', 'manufacturer', 'marketplace']);
const LANGUAGES = new Set(['ru', 'en', 'de']);
const TONES = new Set(['polite', 'firm', 'formal']);
const OUTCOMES = new Set(['replacement', 'refund']);
const IMAGE_DATA_URL = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

export function normalizeTriagePayload(payload) {
  const report = typeof payload?.report === 'string'
    ? payload.report.trim()
    : typeof payload?.text === 'string' ? payload.text.trim() : '';
  const clarification = typeof payload?.clarification === 'string' ? payload.clarification.trim() : '';
  const clarificationQuestion = typeof payload?.clarificationQuestion === 'string' ? payload.clarificationQuestion.trim() : '';
  const situation = typeof payload?.situation === 'string' ? payload.situation : '';
  const store = typeof payload?.store === 'string' ? payload.store.trim() : 'other';
  const preferredOutcome = typeof payload?.preferredOutcome === 'string' ? payload.preferredOutcome : '';
  const recipient = typeof payload?.recipient === 'string' ? payload.recipient : '';
  const uiLanguage = typeof payload?.uiLanguage === 'string'
    ? payload.uiLanguage
    : typeof payload?.language === 'string' ? payload.language : '';
  const letterLanguage = typeof payload?.letterLanguage === 'string'
    ? payload.letterLanguage
    : typeof payload?.lang === 'string' ? payload.lang : '';
  const tone = typeof payload?.tone === 'string' ? payload.tone : '';
  const followUp = payload?.followUp === true;
  const previousLetter = typeof payload?.previousLetter === 'string' ? payload.previousLetter.trim() : '';
  const image = payload?.image === undefined || payload?.image === null || payload?.image === '' ? '' : payload.image;

  if (!report) return { ok: false, error: 'Describe the purchase and what happened so SupportDraft can help.' };
  if (report.length > REPORT_MAX_LENGTH) return { ok: false, error: `Keep the description under ${REPORT_MAX_LENGTH} characters.` };
  if (clarification.length > CLARIFICATION_MAX_LENGTH) return { ok: false, error: `Keep the clarification under ${CLARIFICATION_MAX_LENGTH} characters.` };
  if (clarificationQuestion.length > CLARIFICATION_MAX_LENGTH) return { ok: false, error: 'The previous clarification question is too long.' };
  if (!SITUATIONS.has(situation)) return { ok: false, error: 'Choose what happened before asking for a letter.' };
  if (!getStorePolicy(store)) return { ok: false, error: 'Choose a supported store or select Other / marketplace seller.' };
  if (!OUTCOMES.has(preferredOutcome)) return { ok: false, error: 'Choose replacement or refund as your preferred outcome.' };
  if (!RECIPIENTS.has(recipient)) return { ok: false, error: 'Choose who the letter should go to.' };
  if (!LANGUAGES.has(uiLanguage)) return { ok: false, error: 'Choose a supported interface language.' };
  if (!LANGUAGES.has(letterLanguage)) return { ok: false, error: 'Choose a supported letter language.' };
  if (!TONES.has(tone)) return { ok: false, error: 'Choose a supported letter tone.' };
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
    report,
    clarification,
    clarificationQuestion,
    situation,
    store,
    preferredOutcome,
    recipient,
    uiLanguage,
    letterLanguage,
    tone,
    followUp,
    previousLetter,
    image
  };
}

export function createTriageInput(input) {
  const storePolicy = getStorePolicy(input.store);
  const policySources = (storePolicy?.sources || []).map(({ label, url }) => `${label}: ${url}`).join('\n');
  const details = [
    `Customer description:\n${input.report}`,
    `Selected complaint situation: ${SITUATION_LABELS[input.situation]}`,
    `Selected store: ${storePolicy?.name || 'Other store / marketplace seller'}`,
    `Store policy guidance: ${storePolicy?.guidance || 'No verified store-specific policy was provided. Do not assume any store rules.'}`,
    policySources ? `Official store policy sources:\n${policySources}` : '',
    `Customer's preferred outcome: ${input.preferredOutcome === 'refund' ? 'refund of the purchase price' : 'replacement with a new item'}`,
    `Intended recipient: ${input.recipient}`,
    `Interface language for questions, action plan, and rights notes: ${input.uiLanguage}`,
    `Requested language for the support letter: ${input.letterLanguage}`,
    `Requested tone: ${input.tone}`,
    input.clarification ? `Customer's answer to the follow-up question:\n${input.clarification}` : '',
    input.clarificationQuestion ? `Clarification question already asked:\n${input.clarificationQuestion}` : '',
    `This is a follow-up because the first letter received no reply: ${input.followUp ? 'yes' : 'no'}`,
    input.previousLetter ? `The previous letter that received no reply:\n${input.previousLetter}` : ''
  ].filter(Boolean).join('\n\n');
  const content = [{ type: 'input_text', text: details }];
  if (input.image) content.push({ type: 'input_image', image_url: input.image, detail: 'high' });
  return [{ role: 'user', content }];
}

export function parseTriageResult(outputText) {
  const result = JSON.parse(outputText);
  if (result?.type === 'question') {
    const validOptions = Array.isArray(result.options)
      && result.options.length >= 2
      && result.options.length <= 4
      && result.options.every((option) => typeof option === 'string' && option.trim());
    if (typeof result.question !== 'string' || !result.question.trim() || !validOptions) {
      throw new Error('The model returned an invalid clarification question.');
    }
    return { type: 'question', question: result.question.trim(), options: result.options.map((option) => option.trim()) };
  }

  if (result?.type === 'letter') {
    const validRights = Array.isArray(result.rights)
      && result.rights.length <= 3
      && result.rights.every((right) => typeof right === 'string' && right.trim());
    if (typeof result.action_plan !== 'string' || !result.action_plan.trim()
      || typeof result.subject !== 'string' || !result.subject.trim()
      || typeof result.body !== 'string' || !result.body.trim()
      || !validRights) {
      throw new Error('The model returned an invalid support letter.');
    }
    return {
      type: 'letter',
      actionPlan: result.action_plan.trim(),
      subject: result.subject.trim(),
      letter: result.body.trim(),
      rights: result.rights.map((right) => right.trim())
    };
  }

  throw new Error('The model returned an invalid response type.');
}
