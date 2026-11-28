const form = document.querySelector('#report-form');
const input = document.querySelector('#report-input');
const storeInput = document.querySelector('#store-input');
const storePolicySummary = document.querySelector('#store-policy-summary');
const storePolicySources = document.querySelector('#store-policy-sources');
const submitButton = document.querySelector('#submit-button');
const charCount = document.querySelector('#char-count');
const situationError = document.querySelector('#situation-error');
const result = document.querySelector('#result');
const resultLabel = document.querySelector('#result-label');
const errorMessage = document.querySelector('#error-message');
const questionCard = document.querySelector('#question-card');
const questionText = document.querySelector('#question-text');
const answerOptions = document.querySelector('#answer-options');
const letterResult = document.querySelector('#letter-result');
const originalText = document.querySelector('#original-text');
const letterSubject = document.querySelector('#letter-subject');
const letterBody = document.querySelector('#letter-body');
const rightsCard = document.querySelector('#rights-card');
const rightsList = document.querySelector('#rights-list');
const photoInput = document.querySelector('#photo-input');
const photoPreview = document.querySelector('#photo-preview');
const photoThumbnail = document.querySelector('#photo-thumbnail');
const photoName = document.querySelector('#photo-name');
const photoError = document.querySelector('#photo-error');
const micButton = document.querySelector('#mic-button');
const speechLanguage = document.querySelector('#speech-language');
const voiceStatus = document.querySelector('#voice-status');
const speechUnsupported = document.querySelector('#speech-unsupported');

const settings = { situation: '', recipient: 'seller', lang: 'de', tone: 'polite' };
let imageDataUrl = '';
let activeRecognition = null;
let lastSubmittedText = '';
let lastGeneratedLetter = '';

input.addEventListener('input', updateCharCount);

async function loadStorePolicies() {
  try {
    const response = await fetch('/api/stores');
    if (!response.ok) throw new Error('Store guidance is temporarily unavailable.');
    const stores = await response.json();
    for (const store of stores) {
      if (store.id === 'other') continue;
      const option = document.createElement('option');
      option.value = store.id;
      option.textContent = store.name;
      storeInput.append(option);
    }
    const updateStoreContext = () => {
      const store = stores.find((item) => item.id === storeInput.value);
      storePolicySummary.textContent = store?.summary || 'No verified store-specific guidance is available.';
      storePolicySources.replaceChildren();
      for (const source of store?.sources || []) {
        const link = document.createElement('a');
        link.href = source.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = `${source.label} · verified ${store.verifiedOn}`;
        storePolicySources.append(link);
      }
    };
    storeInput.addEventListener('change', updateStoreContext);
    updateStoreContext();
  } catch (error) {
    storePolicySummary.textContent = error.message;
  }
}

loadStorePolicies();

document.querySelectorAll('[data-situation]').forEach((card) => {
  card.addEventListener('click', () => {
    settings.situation = card.dataset.situation;
    document.querySelectorAll('[data-situation]').forEach((item) => item.setAttribute('aria-pressed', String(item === card)));
    situationError.hidden = true;
    updateManufacturerHint();
  });
});

document.querySelectorAll('[data-setting]').forEach((group) => {
  group.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-value]');
    if (!button) return;
    settings[group.dataset.setting] = button.dataset.value;
    group.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    updateManufacturerHint();
  });
});

function updateCharCount() {
  charCount.textContent = `${input.value.length} / ${input.maxLength}`;
}

function updateManufacturerHint() {
  const isRelevant = settings.recipient === 'manufacturer' && ['defect', 'damaged'].includes(settings.situation);
  document.querySelector('#manufacturer-hint').hidden = !isRelevant;
}

photoInput.addEventListener('change', () => {
  photoError.hidden = true;
  const file = photoInput.files?.[0];
  if (!file) return;
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    showPhotoError('Choose a JPEG, PNG, or WebP image.');
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    showPhotoError('The photo must be 4 MB or smaller.');
    return;
  }
  const reader = new FileReader();
  reader.addEventListener('load', () => {
    imageDataUrl = String(reader.result || '');
    photoThumbnail.src = imageDataUrl;
    photoName.textContent = file.name;
    photoPreview.hidden = false;
  });
  reader.addEventListener('error', () => showPhotoError('Could not read that photo. Choose it again.'));
  reader.readAsDataURL(file);
});

function showPhotoError(message) {
  photoInput.value = '';
  imageDataUrl = '';
  photoPreview.hidden = true;
  photoError.textContent = message;
  photoError.hidden = false;
}

document.querySelector('#remove-photo').addEventListener('click', () => {
  photoInput.value = '';
  imageDataUrl = '';
  photoThumbnail.removeAttribute('src');
  photoPreview.hidden = true;
  photoError.hidden = true;
});

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
  micButton.disabled = true;
  micButton.setAttribute('aria-label', 'Voice dictation is not supported');
  voiceStatus.hidden = true;
  speechUnsupported.hidden = false;
} else {
  micButton.addEventListener('click', () => {
    if (activeRecognition) {
      activeRecognition.stop();
      return;
    }
    const recognition = new SpeechRecognition();
    activeRecognition = recognition;
    recognition.lang = speechLanguage.value;
    recognition.interimResults = true;
    recognition.continuous = true;
    const startText = input.value.trimEnd();
    recognition.addEventListener('start', () => {
      micButton.classList.add('recording');
      micButton.setAttribute('aria-pressed', 'true');
      micButton.setAttribute('aria-label', 'Stop voice dictation');
      voiceStatus.textContent = 'Listening…';
    });
    recognition.addEventListener('result', (event) => {
      let finalTranscript = '';
      let interimTranscript = '';
      for (let index = 0; index < event.results.length; index += 1) {
        const resultItem = event.results[index];
        if (resultItem.isFinal) finalTranscript += `${resultItem[0].transcript} `;
        else interimTranscript += resultItem[0].transcript;
      }
      const recognized = `${finalTranscript}${interimTranscript}`.trim();
      input.value = [startText, recognized].filter(Boolean).join(startText && recognized ? ' ' : '');
      updateCharCount();
    });
    recognition.addEventListener('error', (event) => {
      voiceStatus.textContent = event.error === 'not-allowed' ? 'Microphone permission denied' : 'Dictation stopped';
    });
    recognition.addEventListener('end', () => {
      activeRecognition = null;
      micButton.classList.remove('recording');
      micButton.setAttribute('aria-pressed', 'false');
      micButton.setAttribute('aria-label', 'Start voice dictation');
      if (voiceStatus.textContent === 'Listening…') voiceStatus.textContent = 'Tap to dictate';
    });
    recognition.start();
  });
}

function setLoading(loading) {
  submitButton.disabled = loading;
  submitButton.innerHTML = loading ? '<span>Writing your letter…</span><span aria-hidden="true">…</span>' : '<span>Write my letter</span><span aria-hidden="true">↗</span>';
  result.hidden = false;
  result.classList.toggle('loading', loading);
  errorMessage.hidden = true;
  questionCard.hidden = true;
  letterResult.hidden = true;
  rightsCard.hidden = true;
  if (loading) {
    resultLabel.textContent = 'DRAFTING YOUR LETTER';
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function payloadFor(text, overrides = {}) {
  const followUp = Boolean(overrides.followUp);
  return {
    text,
    situation: settings.situation,
    store: storeInput.value || 'other',
    recipient: settings.recipient,
    lang: settings.lang,
    tone: overrides.tone || settings.tone,
    followUp,
    previousLetter: followUp ? lastGeneratedLetter : undefined,
    image: imageDataUrl || undefined
  };
}

async function requestLetter(text, overrides = {}) {
  const response = await fetch('/api/triage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payloadFor(text, overrides))
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The request failed. Please try again.');
  return data;
}

function showError(error) {
  result.classList.remove('loading');
  resultLabel.textContent = 'COULD NOT WRITE THE LETTER';
  errorMessage.textContent = error.message;
  errorMessage.hidden = false;
}

function appendHighlightedText(target, text) {
  target.replaceChildren();
  const parts = text.split(/(\[[^\]]+\])/g);
  for (const part of parts) {
    if (!part) continue;
    if (/^\[[^\]]+\]$/.test(part)) {
      const mark = document.createElement('mark');
      mark.textContent = part;
      target.append(mark);
    } else {
      target.append(document.createTextNode(part));
    }
  }
}

function showTriageResult(data) {
  result.classList.remove('loading');
  errorMessage.hidden = true;
  if (data.type === 'question') {
    resultLabel.textContent = 'ONE DETAIL NEEDED';
    questionText.textContent = data.question;
    answerOptions.replaceChildren();
    data.options.forEach((option) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'answer-chip';
      chip.textContent = option;
      chip.addEventListener('click', async () => {
        input.value = `${input.value.trim()}${input.value.trim() ? '\n\n' : ''}${option}`;
        updateCharCount();
        await submitLetter(input.value.trim());
      });
      answerOptions.append(chip);
    });
    questionCard.hidden = false;
    return;
  }

  resultLabel.textContent = 'YOUR READY-TO-SEND LETTER';
  lastGeneratedLetter = `Subject: ${data.subject}\n\n${data.body}`;
  originalText.textContent = lastSubmittedText;
  letterSubject.textContent = data.subject;
  appendHighlightedText(letterBody, data.body);
  rightsList.replaceChildren();
  data.rights.forEach((right) => {
    const item = document.createElement('li');
    item.textContent = right;
    rightsList.append(item);
  });
  letterResult.hidden = false;
  rightsCard.hidden = data.rights.length === 0;
}

async function submitLetter(text, overrides = {}) {
  lastSubmittedText = text;
  setLoading(true);
  try {
    const data = await requestLetter(text, overrides);
    showTriageResult(data);
  } catch (error) {
    showError(error);
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!settings.situation) {
    situationError.hidden = false;
    document.querySelector('.situation-group').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }
  if (activeRecognition) activeRecognition.stop();
  await submitLetter(text);
});

function letterAsText() {
  return `${letterSubject.textContent}\n\n${letterBody.innerText}`;
}

document.querySelector('#copy-button').addEventListener('click', async (event) => {
  await navigator.clipboard.writeText(letterAsText());
  event.currentTarget.textContent = 'Copied';
  window.setTimeout(() => { event.currentTarget.textContent = 'Copy'; }, 1600);
});

document.querySelector('#mail-button').addEventListener('click', () => {
  const mailto = `mailto:?subject=${encodeURIComponent(letterSubject.textContent)}&body=${encodeURIComponent(letterBody.innerText)}`;
  window.location.href = mailto;
});

document.querySelector('#softer-button').addEventListener('click', () => submitLetter(lastSubmittedText, { tone: 'polite' }));
document.querySelector('#firmer-button').addEventListener('click', () => submitLetter(lastSubmittedText, { tone: 'firm' }));
document.querySelector('#follow-up-button').addEventListener('click', () => submitLetter(lastSubmittedText, { tone: 'formal', followUp: true }));
