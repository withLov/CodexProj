import { getStorePolicy } from './store-policies.js';

export const REPORT_MAX_LENGTH = 4000;
export const CLARIFICATION_MAX_LENGTH = 1000;

export function normalizeTriagePayload(payload) {
  const report = typeof payload?.report === 'string' ? payload.report.trim() : '';
  const clarification = typeof payload?.clarification === 'string' ? payload.clarification.trim() : '';
  const store = typeof payload?.store === 'string' ? payload.store.trim() : '';

  if (!report) return { ok: false, error: 'Describe the problem so SupportDraft can help.' };
  if (report.length > REPORT_MAX_LENGTH) {
    return { ok: false, error: `Keep the description under ${REPORT_MAX_LENGTH} characters.` };
  }
  if (clarification.length > CLARIFICATION_MAX_LENGTH) {
    return { ok: false, error: `Keep the clarification under ${CLARIFICATION_MAX_LENGTH} characters.` };
  }
  if (!getStorePolicy(store)) return { ok: false, error: 'Choose a supported store or select Other / marketplace seller.' };

  return { ok: true, report, clarification, store };
}

export function createTriageInput(report, clarification = '', storePolicy) {
  return [
    `Selected store: ${storePolicy?.name || 'Other store / marketplace seller'}`,
    `Store policy guidance: ${storePolicy?.guidance || 'No verified store-specific policy was provided. Do not assume any store rules.'}`,
    storePolicy?.sourceUrl ? `Official policy source: ${storePolicy.sourceUrl}` : '',
    `Problem description:\n${report}`,
    clarification ? `User's answer to the clarification question:\n${clarification}` : ''
  ].filter(Boolean).join('\n\n');
}

export function parseTriageResult(outputText) {
  const result = JSON.parse(outputText);
  const validStatus = result?.status === 'needs_clarification' || result?.status === 'ready';

  if (!validStatus || typeof result.content !== 'string' || !result.content.trim()) {
    throw new Error('The model returned an invalid triage result.');
  }

  return { status: result.status, content: result.content.trim() };
}
