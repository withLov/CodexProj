const form = document.querySelector('#report-form');
const input = document.querySelector('#report-input');
const storeInput = document.querySelector('#store-input');
const storePolicySummary = document.querySelector('#store-policy-summary');
const storePolicyLink = document.querySelector('#store-policy-link');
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
const releaseList = document.querySelector('#release-list');
const languageButtons = document.querySelectorAll('[data-language]');

const translations = {
  en: {
    title: 'SupportDraft - write a clear support request',
    brandLabel: 'SupportDraft home',
    topNote: 'Clear requests. Better support.',
    eyebrow: 'FROM PROBLEM TO SUPPORT REQUEST',
    titleLineOne: 'Need help?',
    titleLineTwo: 'Explain it clearly.',
    intro: "Choose where you bought the device and describe the problem. Get a support request shaped by that store's published service guidance.",
    workspaceLabel: 'Support request assistant',
    storeLabel: 'WHO SOLD THE DEVICE?',
    chooseStore: 'Choose a store',
    marketplaceNote: 'For marketplace items sold by another business, choose Other / marketplace seller.',
    emptyStoreSummary: 'Choose a store to see the policy context used for your draft.',
    problemLabel: 'DESCRIBE THE PROBLEM',
    problemPlaceholder: 'What stopped working? When did it happen, and what have you tried?',
    examplesLabel: 'TRY AN EXAMPLE',
    clearExample: 'Clear problem',
    unclearExample: 'Unclear problem',
    responseLabel: 'SupportDraft response',
    resultReady: 'YOUR SUPPORT REQUEST',
    resultClarification: 'ONE DETAIL NEEDED',
    resultError: 'COULD NOT CREATE THE REQUEST',
    resultLoading: 'DRAFTING REQUEST',
    loadingContent: 'Checking which details support needs…',
    submit: 'Draft support request',
    submitLoading: 'Preparing request…',
    clarificationLabel: 'ANSWER THE QUESTION',
    clarificationPlaceholder: 'Add the detail support needs…',
    clarificationHelp: 'SupportDraft will use this answer to finish the request.',
    clarification: 'Finish request',
    clarificationLoading: 'Finishing request…',
    copyRequest: 'Copy request',
    copied: 'Copied',
    footerTagline: 'Your facts, clearly explained to support.',
    versionHistory: 'Version history',
    closeVersionHistory: 'Close version history',
    close: 'Close',
    languageLabel: 'Language',
    chooseEnglish: 'Switch language to English',
    chooseRussian: 'Switch language to Russian',
    networkError: 'Could not reach the server. Please try again.',
    storesUnavailable: 'Store guidance is temporarily unavailable.',
    verified: 'verified',
    storeNames: {
      'mediamarkt-at': 'MediaMarkt Austria',
      'alza-at': 'Alza.at',
      'electronic4you-at': 'electronic4you.at',
      other: 'Other / marketplace seller'
    },
    storeDetails: {
      'mediamarkt-at': {
        summary: 'For small devices, MediaMarkt says to bring the device and, if available, the invoice to a repair center. Marketplace orders must go to the marketplace seller.',
        source: 'MediaMarkt Austria repair FAQ'
      },
      'alza-at': {
        summary: 'Alza asks customers to open an online complaint case and describe the defect. The result depends on the authorized service provider’s assessment.',
        source: 'Alza.at service and complaints'
      },
      'electronic4you-at': {
        summary: 'Warranty repairs may be handled directly by the manufacturer or through electronic4you; the retailer recommends contacting the manufacturer’s service center.',
        source: 'electronic4you warranty service'
      },
      other: {
        summary: 'No verified store policy is selected. The draft will ask the seller or manufacturer for the applicable service steps without assuming store rules.',
        source: ''
      }
    },
    releases: [
      { version: 'v0.4.0', date: 'Latest', heading: 'Austrian retailer guidance', bullets: ['Select MediaMarkt Austria, Alza.at, electronic4you.at, or another seller to tailor the draft to published service guidance.', 'Show the official policy source and avoid assuming warranty eligibility.', 'Keep the one-question clarification flow and copyable request.'] },
      { version: 'v0.3.0', date: 'Store-aware drafts', heading: 'Retailer-specific support drafts', bullets: ['Tailor drafts using published service guidance for selected retailers.', 'Show policy sources and use a neutral fallback for unsupported sellers.'] },
      { version: 'v0.2.0', date: 'SupportDraft MVP', heading: 'General support request drafts', bullets: ['Turn device and online service problems into clear support requests.', 'Ask one focused follow-up question when key details are missing.', 'Copy the finished request to share with support.'] },
      { version: 'v0.1.0', date: 'Initial prototype', heading: 'BugBrief technical spike', bullets: ['Turn rough software bug reports into developer-ready issue drafts.', 'Keep the API key on the server and use one Responses API call per request.'] }
    ]
  },
  ru: {
    title: 'SupportDraft — составьте понятное обращение в поддержку',
    brandLabel: 'SupportDraft — главная',
    topNote: 'Понятное обращение — быстрее помощь.',
    eyebrow: 'ОТ ОПИСАНИЯ ПРОБЛЕМЫ К ОБРАЩЕНИЮ В ПОДДЕРЖКУ',
    titleLineOne: 'Нужна помощь?',
    titleLineTwo: 'Объясните, что случилось.',
    intro: 'Выберите магазин, где купили устройство, и опишите проблему. SupportDraft подготовит обращение с учётом опубликованных рекомендаций магазина.',
    workspaceLabel: 'Помощник по обращениям в поддержку',
    storeLabel: 'ГДЕ ВЫ КУПИЛИ УСТРОЙСТВО?',
    chooseStore: 'Выберите магазин',
    marketplaceNote: 'Если товар продавал другой участник маркетплейса, выберите «Другой магазин / продавец маркетплейса».',
    emptyStoreSummary: 'Выберите магазин, чтобы увидеть справочную информацию, которая будет учтена в обращении.',
    problemLabel: 'ОПИШИТЕ ПРОБЛЕМУ',
    problemPlaceholder: 'Что перестало работать? Когда это произошло и что вы уже пробовали?',
    examplesLabel: 'ПОПРОБУЙТЕ ПРИМЕР',
    clearExample: 'Понятное описание',
    unclearExample: 'Мало подробностей',
    responseLabel: 'Ответ SupportDraft',
    resultReady: 'ВАШЕ ОБРАЩЕНИЕ',
    resultClarification: 'НУЖНО УТОЧНИТЬ ОДНУ ДЕТАЛЬ',
    resultError: 'НЕ УДАЛОСЬ СОСТАВИТЬ ОБРАЩЕНИЕ',
    resultLoading: 'СОСТАВЛЯЮ ОБРАЩЕНИЕ',
    loadingContent: 'Проверяю, каких сведений может не хватать поддержке…',
    submit: 'Составить обращение',
    submitLoading: 'Готовлю обращение…',
    clarificationLabel: 'ОТВЕТЬТЕ НА ВОПРОС',
    clarificationPlaceholder: 'Добавьте важную подробность…',
    clarificationHelp: 'SupportDraft учтёт ответ и подготовит обращение.',
    clarification: 'Готово: составить обращение',
    clarificationLoading: 'Завершаю обращение…',
    copyRequest: 'Скопировать обращение',
    copied: 'Скопировано',
    footerTagline: 'Только ваши факты — изложенные понятно для поддержки.',
    versionHistory: 'История версий',
    closeVersionHistory: 'Закрыть историю версий',
    close: 'Закрыть',
    languageLabel: 'Язык',
    chooseEnglish: 'Переключить язык на английский',
    chooseRussian: 'Переключить язык на русский',
    networkError: 'Не удалось связаться с сервером. Попробуйте ещё раз.',
    storesUnavailable: 'Справочная информация о магазинах временно недоступна.',
    verified: 'проверено',
    storeNames: {
      'mediamarkt-at': 'MediaMarkt Austria',
      'alza-at': 'Alza.at',
      'electronic4you-at': 'electronic4you.at',
      other: 'Другой магазин / продавец маркетплейса'
    },
    storeDetails: {
      'mediamarkt-at': {
        summary: 'Для небольших устройств MediaMarkt рекомендует обратиться в сервисный центр с устройством и, если сохранился, чеком. По заказам маркетплейса нужно обращаться к продавцу товара.',
        source: 'Ремонт и сервис MediaMarkt Austria'
      },
      'alza-at': {
        summary: 'Alza просит создать онлайн-заявку и подробно описать неисправность. Решение принимается после оценки авторизованным сервисным центром.',
        source: 'Сервис и рекламации Alza.at'
      },
      'electronic4you-at': {
        summary: 'Гарантийное обслуживание может проводить производитель или electronic4you. Магазин рекомендует сначала связаться с сервисным центром производителя.',
        source: 'Гарантийный сервис electronic4you'
      },
      other: {
        summary: 'Проверенные правила магазина не выбраны. В обращении будет просьба к продавцу или производителю уточнить порядок обслуживания.',
        source: ''
      }
    },
    releases: [
      { version: 'v0.4.0', date: 'Последняя версия', heading: 'Рекомендации магазинов Австрии', bullets: ['Выберите MediaMarkt Austria, Alza.at, electronic4you.at или другого продавца, чтобы учесть опубликованные рекомендации магазина.', 'Показываем источник правил и не делаем выводов о праве на гарантию.', 'Сохранили уточняющий вопрос и возможность скопировать обращение.'] },
      { version: 'v0.3.0', date: 'Черновики с учётом магазина', heading: 'Обращения для разных продавцов', bullets: ['Учитываем опубликованные рекомендации выбранного магазина.', 'Показываем источники и используем нейтральный вариант для других продавцов.'] },
      { version: 'v0.2.0', date: 'MVP SupportDraft', heading: 'Черновики обращений в поддержку', bullets: ['Превращаем описание проблем с устройствами и онлайн-сервисами в понятное обращение.', 'Задаём один уточняющий вопрос, если важных деталей не хватает.', 'Готовое обращение можно скопировать и отправить в поддержку.'] },
      { version: 'v0.1.0', date: 'Первый прототип', heading: 'Технический прототип BugBrief', bullets: ['Превращаем описание ошибки в задачу для разработчика.', 'Храним API-ключ на сервере и используем один запрос к Responses API на обращение.'] }
    ]
  }
};

let currentLanguage = localStorage.getItem('supportdraft-language') === 'ru' ? 'ru' : 'en';
let originalReport = '';
let selectedStore = '';
let stores = [];
let storeLoadFailed = false;
let resultState = 'ready';
let loadingButton = null;
let requestWasCopied = false;

function text(key) {
  return translations[currentLanguage][key];
}

function updateCharCount() {
  charCount.textContent = `${input.value.length} / ${input.maxLength}`;
}

function renderReleaseNotes() {
  releaseList.innerHTML = translations[currentLanguage].releases.map((release) => `
    <li class="release-entry">
      <div class="release-meta"><span class="release-version">${release.version}</span><span class="release-date">${release.date}</span></div>
      <h3>${release.heading}</h3>
      <ul>${release.bullets.map((bullet) => `<li>${bullet}</li>`).join('')}</ul>
    </li>`).join('');
}

function updateStoreOptions() {
  for (const option of storeInput.querySelectorAll('option[data-store-id]')) {
    option.textContent = translations[currentLanguage].storeNames[option.dataset.storeId] || option.dataset.defaultName;
  }
}

function updateSelectedStore() {
  const store = stores.find((item) => item.id === storeInput.value);
  const details = translations[currentLanguage].storeDetails[store?.id];

  if (!store) {
    storePolicySummary.textContent = storeLoadFailed ? text('storesUnavailable') : text('emptyStoreSummary');
    storePolicyLink.hidden = true;
    storePolicyLink.href = '#';
    storePolicyLink.textContent = '';
    return;
  }

  storePolicySummary.textContent = details?.summary || store.summary;
  storePolicyLink.hidden = !store.sourceUrl;
  storePolicyLink.href = store.sourceUrl || '#';
  if (!store.sourceUrl) {
    storePolicyLink.textContent = '';
    return;
  }

  const date = currentLanguage === 'ru'
    ? new Intl.DateTimeFormat('ru-RU').format(new Date(`${store.verifiedOn}T00:00:00`))
    : store.verifiedOn;
  storePolicyLink.textContent = `${details?.source || store.sourceLabel} · ${text('verified')} ${date}`;
}

function updateResultHeading() {
  const labelKey = {
    ready: 'resultReady',
    clarification: 'resultClarification',
    error: 'resultError',
    loading: 'resultLoading'
  }[resultState];
  resultLabel.textContent = text(labelKey);
  if (resultState === 'loading') resultContent.textContent = text('loadingContent');
}

function setButtonLabel(button, key) {
  const label = button.querySelector('[data-button-label]');
  if (label) label.textContent = text(key);
}

function applyLanguage() {
  const dictionary = translations[currentLanguage];
  document.documentElement.lang = currentLanguage;
  document.title = dictionary.title;
  document.querySelector('.brand').setAttribute('aria-label', dictionary.brandLabel);
  document.querySelector('#top-note').textContent = dictionary.topNote;

  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = dictionary[element.dataset.i18n];
  }
  for (const element of document.querySelectorAll('[data-i18n-placeholder]')) {
    element.placeholder = dictionary[element.dataset.i18nPlaceholder];
  }
  for (const element of document.querySelectorAll('[data-i18n-aria-label]')) {
    element.setAttribute('aria-label', dictionary[element.dataset.i18nAriaLabel]);
  }

  document.querySelector('#store-placeholder').textContent = dictionary.chooseStore;
  document.querySelector('#marketplace-note').textContent = dictionary.marketplaceNote;
  updateStoreOptions();
  updateSelectedStore();
  updateCharCount();
  updateResultHeading();
  renderReleaseNotes();

  for (const button of languageButtons) {
    const isSelected = button.dataset.language === currentLanguage;
    button.classList.toggle('is-active', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
    button.setAttribute('aria-label', button.dataset.language === 'ru' ? dictionary.chooseRussian : dictionary.chooseEnglish);
  }

  if (loadingButton) {
    const key = loadingButton.id === 'clarification-button' ? 'clarificationLoading' : 'submitLoading';
    setButtonLabel(loadingButton, key);
  } else {
    setButtonLabel(submitButton, 'submit');
    setButtonLabel(clarificationButton, 'clarification');
  }
  if (!copyButton.hidden) copyButton.textContent = requestWasCopied ? dictionary.copied : dictionary.copyRequest;
}

function setLanguage(language) {
  currentLanguage = language === 'ru' ? 'ru' : 'en';
  localStorage.setItem('supportdraft-language', currentLanguage);
  applyLanguage();
}

async function loadStorePolicies() {
  try {
    const response = await fetch('/api/stores');
    if (!response.ok) throw new Error('store list unavailable');
    stores = await response.json();
    for (const store of stores) {
      const option = document.createElement('option');
      option.value = store.id;
      option.dataset.storeId = store.id;
      option.dataset.defaultName = store.name;
      option.textContent = store.name;
      storeInput.append(option);
    }
    updateStoreOptions();
    updateSelectedStore();
  } catch {
    storeLoadFailed = true;
    updateSelectedStore();
  }
}

async function requestTriage(report, store, clarification = '') {
  let response;
  try {
    response = await fetch('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report, store, clarification, language: currentLanguage })
    });
  } catch {
    throw new Error(text('networkError'));
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || text('networkError'));
  return data;
}

function showLoading(button) {
  loadingButton = button;
  const loadingKey = button.id === 'clarification-button' ? 'clarificationLoading' : 'submitLoading';
  button.disabled = true;
  setButtonLabel(button, loadingKey);
  result.hidden = false;
  result.classList.add('loading');
  resultState = 'loading';
  updateResultHeading();
  copyButton.hidden = true;
  requestWasCopied = false;
}

function clearLoading(button) {
  result.classList.remove('loading');
  button.disabled = false;
  loadingButton = null;
  setButtonLabel(button, button.id === 'clarification-button' ? 'clarification' : 'submit');
}

function showTriageResult(data) {
  resultState = data.status === 'needs_clarification' ? 'clarification' : 'ready';
  updateResultHeading();
  resultContent.textContent = data.content;
  copyButton.hidden = data.status !== 'ready';
  requestWasCopied = false;
  if (!copyButton.hidden) copyButton.textContent = text('copyRequest');
  clarificationForm.hidden = data.status !== 'needs_clarification';
  if (data.status === 'needs_clarification') clarificationInput.focus();
}

for (const button of languageButtons) {
  button.addEventListener('click', () => setLanguage(button.dataset.language));
}

releaseNotesButton.addEventListener('click', () => releaseDialog.showModal());
releaseCloseButton.addEventListener('click', () => releaseDialog.close());
releaseDialog.addEventListener('click', (event) => {
  if (event.target === releaseDialog) releaseDialog.close();
});

input.addEventListener('input', updateCharCount);
storeInput.addEventListener('change', updateSelectedStore);

document.querySelectorAll('[data-example-en]').forEach((button) => {
  button.addEventListener('click', () => {
    input.value = button.getAttribute(`data-example-${currentLanguage}`);
    storeInput.value = button.dataset.store || '';
    storeInput.dispatchEvent(new Event('change'));
    input.dispatchEvent(new Event('input'));
    input.focus();
  });
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(resultContent.textContent);
    requestWasCopied = true;
    copyButton.textContent = text('copied');
  } catch {
    copyButton.textContent = text('copyRequest');
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  originalReport = input.value.trim();
  if (!originalReport) return;

  clarificationForm.hidden = true;
  selectedStore = storeInput.value;
  showLoading(submitButton);

  try {
    const data = await requestTriage(originalReport, selectedStore);
    showTriageResult(data);
  } catch (error) {
    resultState = 'error';
    updateResultHeading();
    resultContent.textContent = error.message || text('networkError');
    copyButton.hidden = true;
  } finally {
    clearLoading(submitButton);
  }
});

clarificationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const clarification = clarificationInput.value.trim();
  if (!clarification || !originalReport) return;

  showLoading(clarificationButton);
  try {
    const data = await requestTriage(originalReport, selectedStore, clarification);
    showTriageResult(data);
  } catch (error) {
    resultState = 'error';
    updateResultHeading();
    resultContent.textContent = error.message || text('networkError');
    copyButton.hidden = true;
  } finally {
    clearLoading(clarificationButton);
  }
});

applyLanguage();
loadStorePolicies();
