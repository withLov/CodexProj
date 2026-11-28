import { getStorePolicy } from './store-policies.js';

export const REPORT_MAX_LENGTH = 4000;
export const CLARIFICATION_MAX_LENGTH = 1000;

export function normalizeTriagePayload(payload) {
  const report = typeof payload?.report === 'string' ? payload.report.trim() : '';
  const clarification = typeof payload?.clarification === 'string' ? payload.clarification.trim() : '';
  const store = typeof payload?.store === 'string' ? payload.store.trim() : '';
  const preferredOutcome = typeof payload?.preferredOutcome === 'string' ? payload.preferredOutcome.trim() : '';

  if (!report) return { ok: false, error: 'Describe the problem so SupportDraft can help.' };
  if (report.length > REPORT_MAX_LENGTH) {
    return { ok: false, error: `Keep the description under ${REPORT_MAX_LENGTH} characters.` };
  }
  if (clarification.length > CLARIFICATION_MAX_LENGTH) {
    return { ok: false, error: `Keep the clarification under ${CLARIFICATION_MAX_LENGTH} characters.` };
  }
  if (!getStorePolicy(store)) return { ok: false, error: 'Choose a supported store or select Other / marketplace seller.' };
  if (!['replacement', 'refund'].includes(preferredOutcome)) {
    return { ok: false, error: 'Choose replacement or refund as your preferred outcome.' };
  }

  return { ok: true, report, clarification, store, preferredOutcome };
}

export function createTriageInput(report, clarification = '', storePolicy, preferredOutcome = 'replacement') {
  const policySources = (storePolicy?.sources || [])
    .map(({ label, url }) => `${label}: ${url}`)
    .join('\n');
  return [
    `Selected store: ${storePolicy?.name || 'Other store / marketplace seller'}`,
    `Store policy guidance: ${storePolicy?.guidance || 'No verified store-specific policy was provided. Do not assume any store rules.'}`,
    policySources ? `Official policy sources:\n${policySources}` : '',
    `Customer's preferred outcome: ${preferredOutcome === 'refund' ? 'refund' : 'replacement with a new item'}`,
    `Problem description:\n${report}`,
    clarification ? `User's answer to the clarification question:\n${clarification}` : ''
  ].filter(Boolean).join('\n\n');
}

export function parseTriageResult(outputText) {
  const result = JSON.parse(outputText);
  const validStatus = result?.status === 'needs_clarification' || result?.status === 'ready';

  const validQuestion = typeof result?.question === 'string';
  const validPlan = typeof result?.action_plan === 'string';
  const validLetter = typeof result?.letter === 'string';
  const validLetterTranslation = typeof result?.letter_translation === 'string';
  const validReadyResult = result?.status === 'ready' && validPlan && result.action_plan.trim() && validLetter && result.letter.trim();
  const validClarificationResult = result?.status === 'needs_clarification' && validQuestion && result.question.trim();

  if (!validStatus || !validQuestion || !validPlan || !validLetter || !validLetterTranslation || (!validReadyResult && !validClarificationResult)) {
    throw new Error('The model returned an invalid triage result.');
  }

  return {
    status: result.status,
    question: result.question.trim(),
    actionPlan: result.action_plan.trim(),
    letter: result.letter.trim(),
    letterTranslation: result.letter_translation.trim()
  };
}
