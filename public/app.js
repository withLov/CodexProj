const form = document.querySelector('#report-form');
const input = document.querySelector('#report-input');
const submitButton = document.querySelector('#submit-button');
const clarificationForm = document.querySelector('#clarification-form');
const clarificationInput = document.querySelector('#clarification-input');
const clarificationButton = document.querySelector('#clarification-button');
const charCount = document.querySelector('#char-count');
const result = document.querySelector('#result');
const resultContent = document.querySelector('#result-content');
const resultLabel = document.querySelector('#result-label');
const copyButton = document.querySelector('#copy-button');
const releaseDialog = document.querySelector('#release-dialog');
const releaseNotesButton = document.querySelector('#release-notes-button');
const releaseCloseButton = document.querySelector('#release-close-button');
let originalReport = '';

releaseNotesButton.addEventListener('click', () => releaseDialog.showModal());
releaseCloseButton.addEventListener('click', () => releaseDialog.close());
releaseDialog.addEventListener('click', (event) => {
  if (event.target === releaseDialog) releaseDialog.close();
});

input.addEventListener('input', () => {
  charCount.textContent = `${input.value.length} / ${input.maxLength}`;
});

document.querySelectorAll('[data-example]').forEach((button) => {
  button.addEventListener('click', () => {
    input.value = button.dataset.example;
    input.dispatchEvent(new Event('input'));
    input.focus();
  });
});

async function requestTriage(report, clarification = '') {
  const response = await fetch('/api/triage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ report, clarification })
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
  resultContent.textContent = 'Checking which details support needs…';
}

function clearLoading(button, label) {
  result.classList.remove('loading');
  button.disabled = false;
  button.innerHTML = `<span>${label}</span><span aria-hidden="true">↗</span>`;
}

function showTriageResult(data) {
  resultLabel.textContent = data.status === 'needs_clarification' ? 'ONE DETAIL NEEDED' : 'YOUR SUPPORT REQUEST';
  resultContent.textContent = data.content;
  copyButton.hidden = data.status !== 'ready';
  copyButton.textContent = 'Copy request';
  clarificationForm.hidden = data.status !== 'needs_clarification';
  if (data.status === 'needs_clarification') clarificationInput.focus();
}

copyButton.addEventListener('click', async () => {
  await navigator.clipboard.writeText(resultContent.textContent);
  copyButton.textContent = 'Copied';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  originalReport = input.value.trim();
  if (!originalReport) return;

  clarificationForm.hidden = true;
  showLoading(submitButton, 'Preparing request…');

  try {
    const data = await requestTriage(originalReport);
    showTriageResult(data);
  } catch (error) {
    resultLabel.textContent = 'COULD NOT CREATE THE REQUEST';
    resultContent.textContent = error.message;
  } finally {
    clearLoading(submitButton, 'Draft support request');
  }
});

clarificationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const clarification = clarificationInput.value.trim();
  if (!clarification || !originalReport) return;

  showLoading(clarificationButton, 'Finishing request…');
  try {
    const data = await requestTriage(originalReport, clarification);
    showTriageResult(data);
  } catch (error) {
    resultLabel.textContent = 'COULD NOT CREATE THE REQUEST';
    resultContent.textContent = error.message;
  } finally {
    clearLoading(clarificationButton, 'Finish request');
  }
});
