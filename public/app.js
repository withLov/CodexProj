const form = document.querySelector('#report-form');
const input = document.querySelector('#report-input');
const storeInput = document.querySelector('#store-input');
const outcomeInput = document.querySelector('#outcome-input');
const storePolicySummary = document.querySelector('#store-policy-summary');
const storePolicySources = document.querySelector('#store-policy-sources');
const submitButton = document.querySelector('#submit-button');
const clarificationForm = document.querySelector('#clarification-form');
const clarificationInput = document.querySelector('#clarification-input');
const purchaseDateInput = document.querySelector('#purchase-date-input');
const clarificationButton = document.querySelector('#clarification-button');
const charCount = document.querySelector('#char-count');
const result = document.querySelector('#result');
const questionContent = document.querySelector('#question-content');
const actionPlanSection = document.querySelector('#action-plan-section');
const actionPlanContent = document.querySelector('#action-plan-content');
const letterSection = document.querySelector('#letter-section');
const letterContent = document.querySelector('#letter-content');
const letterTranslationSection = document.querySelector('#letter-translation-section');
const letterTranslationContent = document.querySelector('#letter-translation-content');
const resultLabel = document.querySelector('#result-label');
const copyButton = document.querySelector('#copy-button');
const releaseDialog = document.querySelector('#release-dialog');
const releaseNotesButton = document.querySelector('#release-notes-button');
const releaseCloseButton = document.querySelector('#release-close-button');
const releaseList = document.querySelector('#release-list');
const languageButtons = document.querySelectorAll('[data-language]');

const translations = {
  ru: {
    title: 'SupportDraft — план действий и обращение в поддержку', brandLabel: 'SupportDraft — главная', topNote: 'Понятное обращение — быстрее помощь.',
    eyebrow: 'ОТ ОПИСАНИЯ ПРОБЛЕМЫ К ОБРАЩЕНИЮ В ПОДДЕРЖКУ', titleLineOne: 'Нужна помощь?', titleLineTwo: 'Объясните, что случилось.',
    intro: 'Выберите магазин и желаемый результат, затем опишите проблему. SupportDraft составит план действий с учётом правил магазина и подготовит письмо на немецком.',
    workspaceLabel: 'Помощник по обращениям в поддержку', storeLabel: 'ГДЕ ВЫ КУПИЛИ УСТРОЙСТВО?', chooseStore: 'Выберите магазин',
    marketplaceNote: 'Если товар продавал другой участник маркетплейса, выберите «Другой магазин / продавец маркетплейса».',
    emptyStoreSummary: 'Выберите магазин, чтобы увидеть правила, которые будут учтены в рекомендациях.', outcomeLabel: 'ПРЕДПОЧТИТЕЛЬНЫЙ РЕЗУЛЬТАТ',
    chooseOutcome: 'Выберите предпочтительный вариант', replacementOption: 'Замена на новый товар', refundOption: 'Возврат денег',
    outcomeHint: 'Укажем ваше предпочтение в обращении. Магазин подтвердит доступные варианты после проверки товара.',
    problemLabel: 'ОПИШИТЕ ПРОБЛЕМУ', problemPlaceholder: 'Что перестало работать? Когда это произошло и что вы уже пробовали?',
    examplesAriaLabel: 'Примеры описания проблемы', examplesLabel: 'ПОПРОБУЙТЕ ПРИМЕР', clearExample: 'Понятное описание', unclearExample: 'Мало подробностей',
    responseLabel: 'Ответ SupportDraft', resultReady: 'ПЛАН ДЕЙСТВИЙ И ПИСЬМО', resultClarification: 'НУЖНО УТОЧНИТЬ ОДНУ ДЕТАЛЬ',
    resultError: 'НЕ УДАЛОСЬ ПОДГОТОВИТЬ ОТВЕТ', resultLoading: 'ГОТОВЛЮ РЕКОМЕНДАЦИИ', loadingContent: 'Проверяю, каких сведений может не хватать…',
    actionPlanTitle: 'Рекомендуемый план действий', letterTitle: 'Готовое письмо на немецком', letterTranslationTitle: 'Перевод письма на русский', submit: 'Составить план и письмо', submitLoading: 'Готовлю рекомендации…',
    clarificationLabel: 'ОТВЕТЬТЕ НА ВОПРОС', clarificationPlaceholder: 'Добавьте важную подробность…',
    clarificationHelp: 'SupportDraft учтёт ответ и подготовит план и письмо.', clarification: 'Отправить', clarificationLoading: 'Отправляю…',
    copyLetter: 'Скопировать письмо', copied: 'Скопировано', footerTagline: 'Только ваши факты — изложенные понятно для поддержки.',
    versionHistory: 'История версий', closeVersionHistory: 'Закрыть историю версий', languageLabel: 'Язык',
    networkError: 'Не удалось связаться с сервером. Попробуйте ещё раз.', storesUnavailable: 'Информация о правилах магазинов временно недоступна.', verified: 'проверено',
    storeNames: { 'mediamarkt-at': 'MediaMarkt Austria', 'alza-at': 'Alza.at', 'electronic4you-at': 'electronic4you.at', other: 'Другой магазин / продавец маркетплейса' },
    storeDetails: {
      'mediamarkt-at': { summary: 'Для небольших устройств MediaMarkt рекомендует обратиться в сервисный центр с устройством и, если сохранился, чеком. По заказам маркетплейса нужно обращаться к продавцу товара.', sources: ['Ремонт и сервис MediaMarkt Austria', 'Гарантия MediaMarkt Austria'] },
      'alza-at': { summary: 'Alza просит создать онлайн-заявку и подробно описать неисправность. Товар можно принести в венский филиал или отправить после заполнения формы; решение зависит от проверки.', sources: ['Сервис и рекламации Alza.at', 'Правила рекламаций Alza.at'] },
      'electronic4you-at': { summary: 'Для ремонта можно заполнить форму electronic4you или обратиться напрямую в сервисный центр производителя. Доступный вариант зависит от проверки и условий магазина.', sources: ['Сервисный центр electronic4you', 'Условия продажи electronic4you'] },
      other: { summary: 'Проверенные правила магазина не выбраны. Попросим продавца или производителя сообщить применимый порядок обслуживания.', sources: [] }
    },
    releases: [
      { version: 'v0.5.0', date: 'Текущая версия', heading: 'План действий и предпочтительный результат', bullets: ['Выберите замену на новый товар или возврат денег.', 'Получите план действий с учётом магазина и готовое письмо на немецком.', 'Предпочтительный результат остаётся просьбой и зависит от проверки магазином.'] },
      { version: 'v0.4.0', date: 'Магазины Австрии', heading: 'MediaMarkt Austria, Alza.at, electronic4you.at', bullets: ['Учитываются рекомендации австрийских магазинов и показываются официальные источники.'] },
      { version: 'v0.3.0', date: 'С учётом продавца', heading: 'Обращения для разных магазинов', bullets: ['Рекомендации учитывают опубликованные правила выбранного магазина.', 'Для остальных продавцов используется нейтральный сценарий.'] },
      { version: 'v0.2.0', date: 'MVP SupportDraft', heading: 'Черновики обращений в поддержку', bullets: ['Составляет понятное описание проблемы.', 'Задаёт один уточняющий вопрос, если данных не хватает.', 'Позволяет скопировать готовое обращение.'] },
      { version: 'v0.1.0', date: 'Первый прототип', heading: 'Технический прототип BugBrief', bullets: ['Превращает описание ошибки в задачу для разработчика.', 'Хранит API-ключ на сервере.'] }
    ]
  },
  en: {
    title: 'SupportDraft — action plan and support letter', brandLabel: 'SupportDraft home', topNote: 'Clear requests. Better support.',
    eyebrow: 'FROM PROBLEM TO SUPPORT REQUEST', titleLineOne: 'Need help?', titleLineTwo: 'Explain it clearly.',
    intro: 'Choose the store and your preferred outcome, then describe the problem. SupportDraft will suggest store-specific next steps and prepare a letter in German.',
    workspaceLabel: 'Support request assistant', storeLabel: 'WHO SOLD THE DEVICE?', chooseStore: 'Choose a store',
    marketplaceNote: 'For marketplace items sold by another business, choose Other / marketplace seller.',
    emptyStoreSummary: 'Choose a store to see the policy context used for your recommendations.', outcomeLabel: 'PREFERRED OUTCOME',
    chooseOutcome: 'Choose your preference', replacementOption: 'A new replacement item', refundOption: 'A refund',
    outcomeHint: 'Your preference will be included in the request. The store confirms which options apply after assessment.',
    problemLabel: 'DESCRIBE THE PROBLEM', problemPlaceholder: 'What stopped working? When did it happen, and what have you tried?',
    examplesAriaLabel: 'Example problem descriptions', examplesLabel: 'TRY AN EXAMPLE', clearExample: 'Clear problem', unclearExample: 'Unclear problem',
    responseLabel: 'SupportDraft response', resultReady: 'ACTION PLAN AND LETTER', resultClarification: 'ONE DETAIL NEEDED',
    resultError: 'COULD NOT PREPARE A RESPONSE', resultLoading: 'PREPARING RECOMMENDATIONS', loadingContent: 'Checking which details may be missing…',
    actionPlanTitle: 'Recommended action plan', letterTitle: 'Ready-to-send letter in German', letterTranslationTitle: 'Russian translation', submit: 'Get action plan and letter', submitLoading: 'Preparing recommendations…',
    clarificationLabel: 'ANSWER THE QUESTION', clarificationPlaceholder: 'Add the detail support needs…',
    clarificationHelp: 'SupportDraft will use this answer to finish the plan and letter.', clarification: 'Send', clarificationLoading: 'Sending…',
    copyLetter: 'Copy letter', copied: 'Copied', footerTagline: 'Your facts, clearly explained to support.',
    versionHistory: 'Version history', closeVersionHistory: 'Close version history', languageLabel: 'Language',
    networkError: 'Could not reach the server. Please try again.', storesUnavailable: 'Store guidance is temporarily unavailable.', verified: 'verified',
    storeNames: { 'mediamarkt-at': 'MediaMarkt Austria', 'alza-at': 'Alza.at', 'electronic4you-at': 'electronic4you.at', other: 'Other / marketplace seller' },
    storeDetails: {
      'mediamarkt-at': { summary: 'For small devices, MediaMarkt recommends bringing the device and, if available, the invoice to a repair center. Marketplace orders should go to the marketplace seller.', sources: ['MediaMarkt Austria repair FAQ', 'MediaMarkt Austria warranty FAQ'] },
      'alza-at': { summary: 'Alza asks customers to open an online complaint case and describe the defect. Items can be brought to its Vienna branch or sent after filing; the outcome depends on assessment.', sources: ['Alza.at service and complaints', 'Alza.at complaint rules'] },
      'electronic4you-at': { summary: 'Use electronic4you’s repair form or contact the manufacturer’s service center directly. Available remedies depend on assessment and the retailer’s terms.', sources: ['electronic4you repair service', 'electronic4you terms and conditions'] },
      other: { summary: 'No verified store policy is selected. The request will ask the seller or manufacturer to confirm the applicable service steps.', sources: [] }
    },
    releases: [
      { version: 'v0.5.0', date: 'Current version', heading: 'Action plans and preferred outcomes', bullets: ['Choose a new replacement item or a refund as your preference.', 'Get store-specific next steps and a ready-to-send German letter.', 'The requested outcome remains subject to the store’s assessment.'] },
      { version: 'v0.4.0', date: 'Austrian retailers', heading: 'MediaMarkt Austria, Alza.at, electronic4you.at', bullets: ['Use Austrian retailer guidance and show official policy sources.'] },
      { version: 'v0.3.0', date: 'Store-aware drafts', heading: 'Retailer-specific support drafts', bullets: ['Tailor recommendations to the selected store’s published guidance.', 'Use a neutral fallback for other sellers.'] },
      { version: 'v0.2.0', date: 'SupportDraft MVP', heading: 'General support request drafts', bullets: ['Turn problem descriptions into clear support requests.', 'Ask one focused question when key details are missing.', 'Copy the finished request to share with support.'] },
      { version: 'v0.1.0', date: 'Initial prototype', heading: 'BugBrief technical spike', bullets: ['Turn rough bug reports into developer-ready issue drafts.', 'Keep the API key on the server.'] }
    ]
  },
  de: {
    title: 'SupportDraft — Handlungsschritte und Supportschreiben', brandLabel: 'SupportDraft Startseite', topNote: 'Klare Anfragen. Besserer Support.',
    eyebrow: 'VOM PROBLEM ZUR SUPPORTANFRAGE', titleLineOne: 'Brauchen Sie Hilfe?', titleLineTwo: 'Erklären Sie es klar.',
    intro: 'Wählen Sie den Händler und Ihr bevorzugtes Ergebnis aus und beschreiben Sie das Problem. SupportDraft schlägt passende nächste Schritte vor und erstellt ein deutsches Schreiben.',
    workspaceLabel: 'Assistent für Supportanfragen', storeLabel: 'WO WURDE DAS GERÄT GEKAUFT?', chooseStore: 'Händler auswählen',
    marketplaceNote: 'Bei Marketplace-Bestellungen von einem anderen Händler wählen Sie „Anderer Händler / Marketplace-Verkäufer“.',
    emptyStoreSummary: 'Wählen Sie einen Händler, um die berücksichtigten Serviceinformationen zu sehen.', outcomeLabel: 'BEVORZUGTE LÖSUNG',
    chooseOutcome: 'Bevorzugte Lösung auswählen', replacementOption: 'Austausch gegen ein neues Gerät', refundOption: 'Rückerstattung',
    outcomeHint: 'Ihr Wunsch wird in die Anfrage aufgenommen. Der Händler bestätigt nach Prüfung, welche Möglichkeiten bestehen.',
    problemLabel: 'BESCHREIBEN SIE DAS PROBLEM', problemPlaceholder: 'Was funktioniert nicht mehr? Wann ist es passiert und was haben Sie bereits versucht?',
    examplesAriaLabel: 'Beispiele für Problembeschreibungen', examplesLabel: 'BEISPIEL AUSPROBIEREN', clearExample: 'Klare Beschreibung', unclearExample: 'Unklare Beschreibung',
    responseLabel: 'SupportDraft Antwort', resultReady: 'HANDLUNGSPLAN UND SCHREIBEN', resultClarification: 'EINE ANGABE FEHLT NOCH',
    resultError: 'ANTWORT KONNTE NICHT ERSTELLT WERDEN', resultLoading: 'EMPFEHLUNGEN WERDEN ERSTELLT', loadingContent: 'Prüfe, welche Angaben noch fehlen könnten…',
    actionPlanTitle: 'Empfohlene nächste Schritte', letterTitle: 'Versandfertiges Schreiben auf Deutsch', letterTranslationTitle: 'Russische Übersetzung', submit: 'Plan und Schreiben erstellen', submitLoading: 'Empfehlungen werden erstellt…',
    clarificationLabel: 'BEANTWORTEN SIE DIE FRAGE', clarificationPlaceholder: 'Ergänzen Sie die fehlende Angabe…',
    clarificationHelp: 'SupportDraft verwendet Ihre Antwort für den Plan und das Schreiben.', clarification: 'Senden', clarificationLoading: 'Wird gesendet…',
    copyLetter: 'Schreiben kopieren', copied: 'Kopiert', footerTagline: 'Ihre Angaben — klar für den Support formuliert.',
    versionHistory: 'Versionsverlauf', closeVersionHistory: 'Versionsverlauf schließen', languageLabel: 'Sprache',
    networkError: 'Der Server ist nicht erreichbar. Bitte versuchen Sie es erneut.', storesUnavailable: 'Händlerinformationen sind vorübergehend nicht verfügbar.', verified: 'geprüft am',
    storeNames: { 'mediamarkt-at': 'MediaMarkt Österreich', 'alza-at': 'Alza.at', 'electronic4you-at': 'electronic4you.at', other: 'Anderer Händler / Marketplace-Verkäufer' },
    storeDetails: {
      'mediamarkt-at': { summary: 'Bei kleinen Geräten empfiehlt MediaMarkt, das Gerät und wenn möglich den Kaufbeleg zu einem Reparaturzentrum zu bringen. Bei Marketplace-Bestellungen wenden Sie sich an den Verkäufer.', sources: ['MediaMarkt Österreich Reparatur-FAQ', 'MediaMarkt Österreich Gewährleistungs-FAQ'] },
      'alza-at': { summary: 'Alza bittet um eine Online-Reklamation mit Fehlerbeschreibung. Das Gerät kann nach Anmeldung in die Wiener Filiale gebracht oder eingesendet werden; die Lösung hängt von der Prüfung ab.', sources: ['Alza.at Service und Reklamationen', 'Alza.at Reklamationsordnung'] },
      'electronic4you-at': { summary: 'Verwenden Sie das Reparaturformular von electronic4you oder wenden Sie sich direkt an den Hersteller-Service. Welche Lösung möglich ist, hängt von der Prüfung und den Bedingungen ab.', sources: ['electronic4you Reparaturservice', 'electronic4you AGB'] },
      other: { summary: 'Es wurde keine geprüfte Händlerrichtlinie ausgewählt. Die Anfrage bittet den Verkäufer oder Hersteller um Auskunft zum passenden Ablauf.', sources: [] }
    },
    releases: [
      { version: 'v0.5.0', date: 'Aktuelle Version', heading: 'Handlungsplan und bevorzugte Lösung', bullets: ['Wählen Sie Austausch gegen ein neues Gerät oder Rückerstattung als Ihren Wunsch.', 'Erhalten Sie händlerspezifische nächste Schritte und ein fertiges deutsches Schreiben.', 'Die gewünschte Lösung hängt von der Prüfung durch den Händler ab.'] },
      { version: 'v0.4.0', date: 'Österreichische Händler', heading: 'MediaMarkt Österreich, Alza.at, electronic4you.at', bullets: ['Berücksichtigt österreichische Händlerinformationen und zeigt offizielle Quellen.'] },
      { version: 'v0.3.0', date: 'Händlerspezifische Entwürfe', heading: 'Supportanfragen für verschiedene Händler', bullets: ['Empfehlungen berücksichtigen die veröffentlichten Hinweise des ausgewählten Händlers.', 'Für andere Verkäufer gilt eine neutrale Rückfrage.'] },
      { version: 'v0.2.0', date: 'SupportDraft MVP', heading: 'Allgemeine Supportanfragen', bullets: ['Formuliert Problembeschreibungen als klare Supportanfragen.', 'Stellt eine gezielte Rückfrage, wenn wichtige Angaben fehlen.', 'Ermöglicht das Kopieren der fertigen Anfrage.'] },
      { version: 'v0.1.0', date: 'Erster Prototyp', heading: 'Technischer BugBrief-Prototyp', bullets: ['Erstellt aus Fehlerbeschreibungen übersichtliche Aufgaben für Entwickler.', 'Speichert den API-Schlüssel auf dem Server.'] }
    ]
  }
};

const supportedLanguages = Object.keys(translations);
const storedLanguage = localStorage.getItem('supportdraft-language');
let currentLanguage = supportedLanguages.includes(storedLanguage) ? storedLanguage : 'ru';
let originalReport = '';
let clarificationHistory = '';
let selectedStore = '';
let selectedOutcome = '';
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
  releaseList.replaceChildren();
  for (const release of translations[currentLanguage].releases) {
    const item = document.createElement('li');
    item.className = 'release-entry';
    const meta = document.createElement('div');
    meta.className = 'release-meta';
    const version = document.createElement('span');
    version.className = 'release-version';
    version.textContent = release.version;
    const date = document.createElement('span');
    date.className = 'release-date';
    date.textContent = release.date;
    meta.append(version, date);
    const heading = document.createElement('h3');
    heading.textContent = release.heading;
    const list = document.createElement('ul');
    for (const bullet of release.bullets) {
      const line = document.createElement('li');
      line.textContent = bullet;
      list.append(line);
    }
    item.append(meta, heading, list);
    releaseList.append(item);
  }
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
    storePolicySources.replaceChildren();
    return;
  }

  storePolicySummary.textContent = details?.summary || store.summary;
  storePolicySources.replaceChildren();
  (store.sources || []).forEach((source, index) => {
    const link = document.createElement('a');
    link.href = source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    const label = details?.sources[index] || source.label;
    const verifiedDate = currentLanguage === 'ru'
      ? new Intl.DateTimeFormat('ru-RU').format(new Date(`${store.verifiedOn}T00:00:00`))
      : currentLanguage === 'de'
        ? new Intl.DateTimeFormat('de-AT').format(new Date(`${store.verifiedOn}T00:00:00`))
        : store.verifiedOn;
    link.textContent = `${label} · ${text('verified')} ${verifiedDate}`;
    storePolicySources.append(link);
  });
}

function updateResultHeading() {
  const labelKeys = {
    ready: 'resultReady',
    clarification: 'resultClarification',
    error: 'resultError',
    loading: 'resultLoading'
  };
  resultLabel.textContent = text(labelKeys[resultState]);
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
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = dictionary[element.dataset.i18n];
  }
  for (const element of document.querySelectorAll('[data-i18n-placeholder]')) {
    element.placeholder = dictionary[element.dataset.i18nPlaceholder];
  }
  for (const element of document.querySelectorAll('[data-i18n-aria-label]')) {
    element.setAttribute('aria-label', dictionary[element.dataset.i18nAriaLabel]);
  }
  updateStoreOptions();
  updateSelectedStore();
  updateCharCount();
  updateResultHeading();
  renderReleaseNotes();
  for (const button of languageButtons) {
    const isSelected = button.dataset.language === currentLanguage;
    button.classList.toggle('is-active', isSelected);
    button.setAttribute('aria-pressed', String(isSelected));
  }
  if (loadingButton) {
    setButtonLabel(loadingButton, loadingButton.id === 'clarification-button' ? 'clarificationLoading' : 'submitLoading');
  } else {
    setButtonLabel(submitButton, 'submit');
    setButtonLabel(clarificationButton, 'clarification');
  }
  if (!copyButton.hidden) copyButton.textContent = requestWasCopied ? text('copied') : text('copyLetter');
}

function setLanguage(language) {
  if (!supportedLanguages.includes(language)) return;
  currentLanguage = language;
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

async function requestTriage(report, store, preferredOutcome, clarification = '') {
  let response;
  try {
    response = await fetch('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report, store, preferredOutcome, clarification, language: currentLanguage })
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
  button.disabled = true;
  setButtonLabel(button, button.id === 'clarification-button' ? 'clarificationLoading' : 'submitLoading');
  result.hidden = false;
  result.classList.add('loading');
  resultState = 'loading';
  updateResultHeading();
  questionContent.hidden = true;
  actionPlanSection.hidden = true;
  letterSection.hidden = true;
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
  const needsClarification = data.status === 'needs_clarification';
  resultState = needsClarification ? 'clarification' : 'ready';
  updateResultHeading();
  questionContent.textContent = data.question;
  questionContent.hidden = !needsClarification;
  const dateQuestion = needsClarification && /\b(date|purchase date|when did you buy|purchase was made|datum|kaufdatum|gekauft am)\b|дат[аыуеой]|когда.{0,20}(куп|приобр|заказ)|числ[оа].{0,20}(покуп|заказ)|покупк.{0,20}дат/i.test(data.question);
  purchaseDateInput.hidden = !dateQuestion;
  clarificationInput.hidden = dateQuestion;
  if (!dateQuestion) purchaseDateInput.value = '';
  actionPlanContent.textContent = data.actionPlan;
  actionPlanSection.hidden = needsClarification;
  letterContent.textContent = data.letter;
  letterSection.hidden = needsClarification;
  letterTranslationContent.textContent = data.letterTranslation || '';
  letterTranslationSection.hidden = needsClarification || currentLanguage !== 'ru' || !data.letterTranslation;
  copyButton.hidden = needsClarification;
  requestWasCopied = false;
  if (!copyButton.hidden) copyButton.textContent = text('copyLetter');
  clarificationForm.hidden = !needsClarification;
  if (needsClarification) {
    clarificationForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    (dateQuestion ? purchaseDateInput : clarificationInput).focus({ preventScroll: true });
  }
}

function showError(error) {
  resultState = 'error';
  updateResultHeading();
  questionContent.textContent = error.message || text('networkError');
  questionContent.hidden = false;
  actionPlanSection.hidden = true;
  letterSection.hidden = true;
  copyButton.hidden = true;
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
    outcomeInput.value = button.dataset.outcome || '';
    storeInput.dispatchEvent(new Event('change'));
    input.dispatchEvent(new Event('input'));
    input.focus();
  });
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(letterContent.textContent);
    requestWasCopied = true;
    copyButton.textContent = text('copied');
  } catch {
    copyButton.textContent = text('copyLetter');
  }
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  originalReport = input.value.trim();
  if (!originalReport) return;
  clarificationHistory = '';

  clarificationForm.hidden = true;
  selectedStore = storeInput.value;
  selectedOutcome = outcomeInput.value;
  showLoading(submitButton);
  try {
    const data = await requestTriage(originalReport, selectedStore, selectedOutcome);
    showTriageResult(data);
  } catch (error) {
    showError(error);
  } finally {
    clearLoading(submitButton);
  }
});

clarificationForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const clarification = purchaseDateInput.hidden ? clarificationInput.value.trim() : purchaseDateInput.value;
  if (!clarification || !originalReport) return;

  showLoading(clarificationButton);
  try {
    const nextClarificationHistory = [clarificationHistory, clarification].filter(Boolean).join('\n');
    const data = await requestTriage(originalReport, selectedStore, selectedOutcome, nextClarificationHistory);
    clarificationHistory = nextClarificationHistory;
    clarificationInput.value = '';
    purchaseDateInput.value = '';
    showTriageResult(data);
  } catch (error) {
    showError(error);
  } finally {
    clearLoading(clarificationButton);
  }
});

applyLanguage();
loadStorePolicies();
