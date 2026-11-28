const form = document.querySelector('#report-form');
const input = document.querySelector('#report-input');
const storeInput = document.querySelector('#store-input');
const outcomeInput = document.querySelector('#outcome-input');
const storePolicySummary = document.querySelector('#store-policy-summary');
const storePolicySources = document.querySelector('#store-policy-sources');
const submitButton = document.querySelector('#submit-button');
const clarificationForm = document.querySelector('#clarification-form');
const clarificationInput = document.querySelector('#clarification-input');
const clarificationButton = document.querySelector('#clarification-button');
const charCount = document.querySelector('#char-count');
const result = document.querySelector('#result');
const questionContent = document.querySelector('#question-content');
const actionPlanSection = document.querySelector('#action-plan-section');
const actionPlanContent = document.querySelector('#action-plan-content');
const letterSection = document.querySelector('#letter-section');
const letterContent = document.querySelector('#letter-content');
const resultLabel = document.querySelector('#result-label');
const copyButton = document.querySelector('#copy-button');
const releaseDialog = document.querySelector('#release-dialog');
const releaseNotesButton = document.querySelector('#release-notes-button');
const releaseCloseButton = document.querySelector('#release-close-button');
let originalReport = '';
let selectedStore = '';
let selectedOutcome = '';

releaseNotesButton.addEventListener('click', () => releaseDialog.showModal());
releaseCloseButton.addEventListener('click', () => releaseDialog.close());
releaseDialog.addEventListener('click', (event) => {
  if (event.target === releaseDialog) releaseDialog.close();
});

input.addEventListener('input', () => {
  charCount.textContent = `${input.value.length} / ${input.maxLength}`;
});

async function loadStorePolicies() {
  try {
    const response = await fetch('/api/stores');
    if (!response.ok) throw new Error('Store guidance is temporarily unavailable.');
    const stores = await response.json();
    for (const store of stores) {
      const option = document.createElement('option');
      option.value = store.id;
      option.textContent = store.name;
      storeInput.append(option);
    }
    storeInput.addEventListener('change', () => {
      const store = stores.find((item) => item.id === storeInput.value);
      storePolicySummary.textContent = store?.summary || 'Choose a store to see the policy context used for your draft.';
      storePolicySources.replaceChildren();
      for (const source of store?.sources || []) {
        const link = document.createElement('a');
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `${source.label} · verified ${store.verifiedOn}`;
        storePolicySources.append(link);
      }
    });
  } catch (error) {
    storePolicySummary.textContent = error.message;
  }
}

loadStorePolicies();

document.querySelectorAll('[data-example]').forEach((button) => {
  button.addEventListener('click', () => {
    input.value = button.dataset.example;
    storeInput.value = button.dataset.store || '';
    outcomeInput.value = button.dataset.outcome || '';
    storeInput.dispatchEvent(new Event('change'));
    input.dispatchEvent(new Event('input'));
    input.focus();
  });
});

async function requestTriage(report, store, preferredOutcome, clarification = '') {
  const response = await fetch('/api/triage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ report, store, preferredOutcome, clarification })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The request failed. Please try again.');
  return data;
}

function showLoading(button, label) {
  button.disabled = true;
  button.innerHTML = `<span>${label}</span><span aria-hidden="true">↗</span>`;
  result.hidden = false;
  result.classList.add('loading');
  resultLabel.textContent = 'DRAFTING REQUEST';
  questionContent.hidden = true;
  actionPlanSection.hidden = true;
  letterSection.hidden = true;
  copyButton.hidden = true;
}

function clearLoading(button, label) {
  result.classList.remove('loading');
  button.disabled = false;
  button.innerHTML = `<span>${label}</span><span aria-hidden="true">↗</span>`;
}

function showTriageResult(data) {
  const needsClarification = data.status === 'needs_clarification';
  resultLabel.textContent = needsClarification ? 'ONE DETAIL NEEDED' : 'YOUR ACTION PLAN AND LETTER';
  questionContent.textContent = data.question;
  questionContent.hidden = !needsClarification;
  actionPlanContent.textContent = data.actionPlan;
  actionPlanSection.hidden = needsClarification;
  letterContent.textContent = data.letter;
  letterSection.hidden = needsClarification;
  copyButton.hidden = data.status !== 'ready';
  copyButton.textContent = 'Copy letter';
  clarificationForm.hidden = !needsClarification;
  if (needsClarification) clarificationInput.focus();
}

copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(letterContent.textContent);
  copyButton.textContent = 'Copied';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  originalReport = input.value.trim();
  if (!originalReport) return;

  clarificationForm.hidden = true;
  showLoading(submitButton, 'Preparing request…');

  try {
    selectedStore = storeInput.value;
    selectedOutcome = outcomeInput.value;
    const data = await requestTriage(originalReport, selectedStore, selectedOutcome);
    showTriageResult(data);
  } catch (error) {
    resultLabel.textContent = 'COULD NOT CREATE THE REQUEST';
    questionContent.textContent = error.message;
    questionContent.hidden = false;
    actionPlanSection.hidden = true;
    letterSection.hidden = true;
    copyButton.hidden = true;
  } finally {
    clearLoading(submitButton, 'Get action plan and letter');
  }
});

clarificationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const clarification = clarificationInput.value.trim();
  if (!clarification || !originalReport) return;

  showLoading(clarificationButton, 'Finishing request…');
  try {
    const data = await requestTriage(originalReport, selectedStore, selectedOutcome, clarification);
    showTriageResult(data);
  } catch (error) {
    resultLabel.textContent = 'COULD NOT CREATE THE REQUEST';
    questionContent.textContent = error.message;
    questionContent.hidden = false;
    actionPlanSection.hidden = true;
    letterSection.hidden = true;
    copyButton.hidden = true;
  } finally {
    clearLoading(clarificationButton, 'Finish request');
  }
});
