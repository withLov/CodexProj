export const REPORT_MAX_LENGTH = 4000;
export const CLARIFICATION_MAX_LENGTH = 1000;

export function normalizeTriagePayload(payload) {
  const report = typeof payload?.report === 'string' ? payload.report.trim() : '';
  const clarification = typeof payload?.clarification === 'string' ? payload.clarification.trim() : '';

  if (!report) return { ok: false, error: 'Describe the problem so SupportDraft can help.' };
  if (report.length > REPORT_MAX_LENGTH) {
    return { ok: false, error: `Keep the description under ${REPORT_MAX_LENGTH} characters.` };
  }
  if (clarification.length > CLARIFICATION_MAX_LENGTH) {
    return { ok: false, error: `Keep the clarification under ${CLARIFICATION_MAX_LENGTH} characters.` };
  }

  return { ok: true, report, clarification };
}

export function createTriageInput(report, clarification = '') {
  return [
    `Bug report:\n${report}`,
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
