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
const releaseList = document.querySelector('#release-list');
const languageButtons = document.querySelectorAll('[data-language]');
const situationError = document.querySelector('#situation-error');
const answerOptions = document.querySelector('#answer-options');
const letterTools = document.querySelector('#letter-tools');
const rightsCard = document.querySelector('#rights-card');
const rightsList = document.querySelector('#rights-list');
const rightsSource = document.querySelector('#rights-source');
const photoInput = document.querySelector('#photo-input');
const photoPreview = document.querySelector('#photo-preview');
const photoThumbnail = document.querySelector('#photo-thumbnail');
const photoName = document.querySelector('#photo-name');
const photoError = document.querySelector('#photo-error');
const micButton = document.querySelector('#mic-button');
const speechLanguage = document.querySelector('#speech-language');
const voiceStatus = document.querySelector('#voice-status');
const speechUnsupported = document.querySelector('#speech-unsupported');

const translations = {
  ru: {
    title: 'SupportDraft — план действий и обращение в поддержку', brandLabel: 'SupportDraft — главная', topNote: 'Понятное обращение — быстрее помощь.',
    eyebrow: 'ОТ ОПИСАНИЯ ПРОБЛЕМЫ К ОБРАЩЕНИЮ В ПОДДЕРЖКУ', titleLineOne: 'Нужна помощь?', titleLineTwo: 'Объясните, что случилось.',
    intro: 'Выберите ситуацию, магазин и желаемый результат. Получите план действий с учётом правил магазина и письмо на выбранном языке.',
    workspaceLabel: 'Помощник по обращениям в поддержку', storeLabel: 'ГДЕ ВЫ КУПИЛИ УСТРОЙСТВО?', chooseStore: 'Выберите магазин',
    marketplaceNote: 'Если товар продавал другой участник маркетплейса, выберите «Другой магазин / продавец маркетплейса».',
    emptyStoreSummary: 'Выберите магазин, чтобы увидеть правила, которые будут учтены в рекомендациях.', outcomeLabel: 'ПРЕДПОЧТИТЕЛЬНЫЙ РЕЗУЛЬТАТ',
    chooseOutcome: 'Выберите предпочтительный вариант', replacementOption: 'Замена на новый товар', refundOption: 'Возврат денег',
    outcomeHint: 'Укажем ваше предпочтение в обращении. Магазин подтвердит доступные варианты после проверки товара.',
    problemLabel: 'ОПИШИТЕ ПОКУПКУ И ПРОБЛЕМУ', problemPlaceholder: 'Что вы купили, когда и что произошло? Укажите, какой результат вам нужен.',
    examplesAriaLabel: 'Примеры описания проблемы', examplesLabel: 'ПОПРОБУЙТЕ ПРИМЕР', clearExample: 'Понятное описание', unclearExample: 'Мало подробностей',
    responseLabel: 'Ответ SupportDraft', resultReady: 'ПЛАН ДЕЙСТВИЙ И ПИСЬМО', resultClarification: 'НУЖНО УТОЧНИТЬ ОДНУ ДЕТАЛЬ',
    resultError: 'НЕ УДАЛОСЬ ПОДГОТОВИТЬ ОТВЕТ', resultLoading: 'ГОТОВЛЮ РЕКОМЕНДАЦИИ', loadingContent: 'Проверяю, каких сведений может не хватать…',
    actionPlanTitle: 'Рекомендуемый план действий', letterTitle: 'Готовое письмо', submit: 'Составить план и письмо', submitLoading: 'Готовлю рекомендации…',
    clarificationLabel: 'ОТВЕТЬТЕ НА ВОПРОС', clarificationPlaceholder: 'Добавьте важную подробность…',
    clarificationHelp: 'SupportDraft учтёт ответ и подготовит план и письмо.', clarification: 'Завершить обращение', clarificationLoading: 'Завершаю обращение…',
    copyLetter: 'Скопировать письмо', copied: 'Скопировано', footerTagline: 'SupportDraft помогает составить обращение. Это не юридическая консультация.',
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
    intro: 'Choose what happened, the store, and your preferred outcome. Get store-specific next steps and a letter in your chosen language.',
    workspaceLabel: 'Support request assistant', storeLabel: 'WHO SOLD THE DEVICE?', chooseStore: 'Choose a store',
    marketplaceNote: 'For marketplace items sold by another business, choose Other / marketplace seller.',
    emptyStoreSummary: 'Choose a store to see the policy context used for your recommendations.', outcomeLabel: 'PREFERRED OUTCOME',
    chooseOutcome: 'Choose your preference', replacementOption: 'A new replacement item', refundOption: 'A refund',
    outcomeHint: 'Your preference will be included in the request. The store confirms which options apply after assessment.',
    problemLabel: 'DESCRIBE THE PURCHASE AND WHAT HAPPENED', problemPlaceholder: 'What did you buy, when, and what happened? Tell us what outcome you want.',
    examplesAriaLabel: 'Example problem descriptions', examplesLabel: 'TRY AN EXAMPLE', clearExample: 'Clear problem', unclearExample: 'Unclear problem',
    responseLabel: 'SupportDraft response', resultReady: 'ACTION PLAN AND LETTER', resultClarification: 'ONE DETAIL NEEDED',
    resultError: 'COULD NOT PREPARE A RESPONSE', resultLoading: 'PREPARING RECOMMENDATIONS', loadingContent: 'Checking which details may be missing…',
    actionPlanTitle: 'Recommended action plan', letterTitle: 'Ready-to-send letter', submit: 'Get action plan and letter', submitLoading: 'Preparing recommendations…',
    clarificationLabel: 'ANSWER THE QUESTION', clarificationPlaceholder: 'Add the detail support needs…',
    clarificationHelp: 'SupportDraft will use this answer to finish the plan and letter.', clarification: 'Finish request', clarificationLoading: 'Finishing request…',
    copyLetter: 'Copy letter', copied: 'Copied', footerTagline: 'SupportDraft helps you prepare a support request. It is not legal advice.',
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
    intro: 'Wählen Sie die Situation, den Händler und Ihre bevorzugte Lösung aus. Erhalten Sie passende nächste Schritte und ein Schreiben in der gewünschten Sprache.',
    workspaceLabel: 'Assistent für Supportanfragen', storeLabel: 'WO WURDE DAS GERÄT GEKAUFT?', chooseStore: 'Händler auswählen',
    marketplaceNote: 'Bei Marketplace-Bestellungen von einem anderen Händler wählen Sie „Anderer Händler / Marketplace-Verkäufer“.',
    emptyStoreSummary: 'Wählen Sie einen Händler, um die berücksichtigten Serviceinformationen zu sehen.', outcomeLabel: 'BEVORZUGTE LÖSUNG',
    chooseOutcome: 'Bevorzugte Lösung auswählen', replacementOption: 'Austausch gegen ein neues Gerät', refundOption: 'Rückerstattung',
    outcomeHint: 'Ihr Wunsch wird in die Anfrage aufgenommen. Der Händler bestätigt nach Prüfung, welche Möglichkeiten bestehen.',
    problemLabel: 'BESCHREIBEN SIE DEN KAUF UND DEN VORFALL', problemPlaceholder: 'Was haben Sie wann gekauft und was ist passiert? Welche Lösung wünschen Sie?',
    examplesAriaLabel: 'Beispiele für Problembeschreibungen', examplesLabel: 'BEISPIEL AUSPROBIEREN', clearExample: 'Klare Beschreibung', unclearExample: 'Unklare Beschreibung',
    responseLabel: 'SupportDraft Antwort', resultReady: 'HANDLUNGSPLAN UND SCHREIBEN', resultClarification: 'EINE ANGABE FEHLT NOCH',
    resultError: 'ANTWORT KONNTE NICHT ERSTELLT WERDEN', resultLoading: 'EMPFEHLUNGEN WERDEN ERSTELLT', loadingContent: 'Prüfe, welche Angaben noch fehlen könnten…',
    actionPlanTitle: 'Empfohlene nächste Schritte', letterTitle: 'Versandfertiges Schreiben', submit: 'Plan und Schreiben erstellen', submitLoading: 'Empfehlungen werden erstellt…',
    clarificationLabel: 'BEANTWORTEN SIE DIE FRAGE', clarificationPlaceholder: 'Ergänzen Sie die fehlende Angabe…',
    clarificationHelp: 'SupportDraft verwendet Ihre Antwort für den Plan und das Schreiben.', clarification: 'Anfrage fertigstellen', clarificationLoading: 'Anfrage wird fertiggestellt…',
    copyLetter: 'Schreiben kopieren', copied: 'Kopiert', footerTagline: 'SupportDraft hilft beim Formulieren einer Supportanfrage. Dies ist keine Rechtsberatung.',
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

const extraTranslations = {
  situationHeading: ['ЧТО ПРОИЗОШЛО?', 'WHAT HAPPENED?', 'WAS IST PASSIERT?'],
  situationNotArrived: ['Заказ не пришёл', 'Package never arrived', 'Paket nicht angekommen'],
  situationDamaged: ['Товар пришёл повреждённым', 'Arrived damaged', 'Beschädigt angekommen'],
  situationDefect: ['Техника сломалась', 'Item stopped working', 'Gerät funktioniert nicht mehr'],
  situationReturn: ['Хочу вернуть покупку', 'I want to return an item', 'Ich möchte einen Artikel zurückgeben'],
  situationRefund: ['Не получил возврат денег', 'Refund has not arrived', 'Rückerstattung nicht erhalten'],
  situationOther: ['Другая ситуация', 'Something else', 'Etwas anderes'],
  situationError: ['Выберите ситуацию, чтобы продолжить.', 'Choose what happened to continue.', 'Wählen Sie eine Situation aus, um fortzufahren.'],
  recipientLabel: ['КОМУ ОТПРАВИТЬ', 'SEND TO', 'EMPFÄNGER'],
  recipientSeller: ['Магазину', 'Seller', 'Händler'],
  recipientManufacturer: ['Производителю', 'Manufacturer', 'Hersteller'],
  recipientMarketplace: ['Маркетплейсу', 'Marketplace', 'Marketplace'],
  letterLanguageLabel: ['ЯЗЫК ПИСЬМА', 'LETTER LANGUAGE', 'SPRACHE DES SCHREIBENS'],
  toneLabel: ['ТОН ПИСЬМА', 'TONE', 'TON'],
  tonePolite: ['Вежливый', 'Polite', 'Höflich'],
  toneFirm: ['Настойчивый', 'Firm', 'Bestimmt'],
  toneFormal: ['Официальный', 'Formal claim', 'Förmliche Beschwerde'],
  manufacturerHint: ['Законная гарантия относится прежде всего к продавцу. Гарантия производителя — отдельное обязательство и зависит от её условий.', 'The legal guarantee is primarily the seller’s responsibility. A manufacturer warranty is separate and depends on its terms.', 'Die gesetzliche Gewährleistung betrifft grundsätzlich den Verkäufer. Eine Herstellergarantie ist davon getrennt und richtet sich nach ihren Bedingungen.'],
  speechLanguageLabel: ['Язык диктовки', 'Dictation language', 'Sprache der Diktierfunktion'],
  startDictation: ['Начать диктовку', 'Start voice dictation', 'Diktat starten'],
  stopDictation: ['Остановить диктовку', 'Stop voice dictation', 'Diktat beenden'],
  dictationReady: ['Нажмите, чтобы надиктовать', 'Tap to dictate', 'Zum Diktieren klicken'],
  listening: ['Слушаю…', 'Listening…', 'Höre zu…'],
  microphoneDenied: ['Нет доступа к микрофону', 'Microphone permission denied', 'Mikrofonzugriff verweigert'],
  dictationStopped: ['Диктовка остановлена', 'Dictation stopped', 'Diktat beendet'],
  speechUnsupported: ['В этом браузере диктовка не поддерживается. Можно ввести описание вручную.', 'Voice dictation is not supported in this browser. You can type your description instead.', 'Diktieren wird in diesem Browser nicht unterstützt. Sie können den Text eingeben.'],
  photoTitle: ['Добавить фото', 'Attach a photo', 'Foto hinzufügen'],
  photoHelp: ['Чек, заказ или повреждение · JPEG, PNG, WebP · до 4 МБ. Фото будет отправлено вместе с описанием для подготовки ответа.', 'Receipt, order, or damage · JPEG, PNG, WebP · up to 4 MB. The photo is sent with your description to draft a response.', 'Beleg, Bestellung oder Schaden · JPEG, PNG, WebP · bis 4 MB. Das Foto wird mit Ihrer Beschreibung zum Erstellen des Entwurfs gesendet.'],
  addPhoto: ['＋ Добавить фото', '＋ Add photo', '＋ Foto hinzufügen'],
  removePhoto: ['Удалить фото', 'Remove photo', 'Foto entfernen'],
  photoInvalid: ['Загрузите фото в формате JPEG, PNG или WebP.', 'Choose a JPEG, PNG, or WebP image.', 'Wählen Sie ein JPEG-, PNG- oder WebP-Bild aus.'],
  photoTooLarge: ['Размер фото не должен превышать 4 МБ.', 'The photo must be 4 MB or smaller.', 'Das Foto darf höchstens 4 MB groß sein.'],
  photoReadError: ['Не удалось прочитать фото. Выберите его ещё раз.', 'Could not read that photo. Choose it again.', 'Das Foto konnte nicht gelesen werden. Wählen Sie es erneut aus.'],
  photoReading: ['Подождите, пока фото загрузится.', 'Wait for the photo to finish loading.', 'Warten Sie, bis das Foto geladen ist.'],
  rightsTitle: ['Общая информация о правах', 'General rights information', 'Allgemeine Informationen zu Ihren Rechten'],
  rightsSourceGuarantees: ['Обзор гарантий ЕС (на английском)', 'EU guarantee overview', 'EU-Überblick zur Gewährleistung'],
  rightsSourceReturns: ['Право на отказ от покупки в ЕС (англ.)', 'EU withdrawal rights overview', 'EU-Überblick zum Widerrufsrecht'],
  rightsSourceDelivery: ['Информация ЕС о доставке и гарантиях (англ.)', 'EU delivery and guarantee information', 'EU-Informationen zu Lieferung und Gewährleistung'],
  copyLetter: ['Скопировать письмо', 'Copy letter', 'Schreiben kopieren'],
  copied: ['Скопировано', 'Copied', 'Kopiert'],
  copyUnavailable: ['Не удалось скопировать письмо.', 'Could not copy the letter.', 'Das Schreiben konnte nicht kopiert werden.'],
  openMail: ['Открыть в почте', 'Open in mail', 'Im E-Mail-Programm öffnen'],
  softer: ['Сделать мягче', 'Softer', 'Höflicher formulieren'],
  firmer: ['Сделать настойчивее', 'Firmer', 'Bestimmter formulieren'],
  followUp: ['Нет ответа? Написать напоминание', 'No reply? Write a follow-up', 'Keine Antwort? Erinnerung schreiben'],
  latestRelease: [
    { version: 'v0.6.0', date: 'Текущая версия', heading: 'Письма по шести ситуациям', bullets: ['Добавлены сценарии для задержанной доставки, повреждения, неисправности, возврата и неполученного возмещения.', 'Можно диктовать описание и приложить фото чека, заказа или повреждения.', 'Добавлены выбор адресата, языка и тона письма, уточняющие вопросы и краткие сведения о правах потребителей.'] },
    { version: 'v0.6.0', date: 'Current version', heading: 'Letters for six purchase issues', bullets: ['Added flows for missing delivery, damage, defects, returns, and refunds not received.', 'Dictate a description or attach a photo of a receipt, order, or damage.', 'Choose the recipient, letter language, and tone; get clarifying questions and plain-language rights notes.'] },
    { version: 'v0.6.0', date: 'Aktuelle Version', heading: 'Schreiben für sechs Kaufsituationen', bullets: ['Neue Abläufe für fehlende Lieferungen, Schäden, Defekte, Rückgaben und ausstehende Erstattungen.', 'Beschreibung diktieren oder ein Foto von Beleg, Bestellung oder Schaden anhängen.', 'Empfänger, Sprache und Ton auswählen; Rückfragen und verständliche Hinweise zu Verbraucherrechten erhalten.'] }
  ]
};

const supportedLanguages = Object.keys(translations);
const storedLanguage = localStorage.getItem('supportdraft-language');
let currentLanguage = supportedLanguages.includes(storedLanguage) ? storedLanguage : 'ru';
let originalReport = '';
let selectedStore = '';
let selectedOutcome = '';
let stores = [];
let storeLoadFailed = false;
let resultState = 'ready';
let loadingButton = null;
let requestWasCopied = false;
const settings = { situation: '', recipient: 'seller', letterLanguage: 'de', tone: 'polite' };
let imageDataUrl = '';
let photoIsReading = false;
let activeRecognition = null;
let latestLetter = '';
let latestSubject = '';
let lastClarification = '';
let lastQuestion = '';
let clarificationHistory = [];

function text(key) {
  const languageIndex = { ru: 0, en: 1, de: 2 }[currentLanguage];
  return translations[currentLanguage][key] ?? extraTranslations[key]?.[languageIndex] ?? key;
}

function updateCharCount() {
  charCount.textContent = `${input.value.length} / ${input.maxLength}`;
}

function renderReleaseNotes() {
  releaseList.replaceChildren();
  const languageIndex = { ru: 0, en: 1, de: 2 }[currentLanguage];
  const releases = [extraTranslations.latestRelease[languageIndex], ...translations[currentLanguage].releases];
  for (const release of releases) {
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
    element.textContent = text(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll('[data-i18n-placeholder]')) {
    element.placeholder = text(element.dataset.i18nPlaceholder);
  }
  for (const element of document.querySelectorAll('[data-i18n-aria-label]')) {
    element.setAttribute('aria-label', text(element.dataset.i18nAriaLabel));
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
  if (micButton) {
    const micLabel = !speechUnsupported.hidden ? 'speechUnsupported' : activeRecognition ? 'stopDictation' : 'startDictation';
    micButton.setAttribute('aria-label', text(micLabel));
  }
  if (voiceStatus && speechUnsupported.hidden) {
    const voiceStateKey = {
      ready: 'dictationReady',
      listening: 'listening',
      denied: 'microphoneDenied',
      stopped: 'dictationStopped'
    }[voiceStatus.dataset.state] || 'dictationReady';
    voiceStatus.textContent = text(voiceStateKey);
  }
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

async function requestTriage(report, store, preferredOutcome, clarification = '', options = {}) {
  let response;
  const answers = options.clarificationHistory || clarificationHistory;
  try {
    response = await fetch('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        report,
        store,
        preferredOutcome,
        clarification: answers.length ? '' : clarification,
        clarificationHistory: answers,
        clarificationQuestion: lastQuestion,
        situation: settings.situation,
        recipient: settings.recipient,
        uiLanguage: currentLanguage,
        letterLanguage: settings.letterLanguage,
        tone: options.tone || settings.tone,
        followUp: options.followUp === true,
        previousLetter: options.previousLetter,
        image: imageDataUrl
      })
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
  letterTools.hidden = true;
  rightsCard.hidden = true;
  clarificationForm.hidden = true;
  requestWasCopied = false;
}

function clearLoading(button) {
  result.classList.remove('loading');
  button.disabled = false;
  loadingButton = null;
  setButtonLabel(button, button.id === 'clarification-button' ? 'clarification' : 'submit');
}

function showTriageResult(data) {
  const needsClarification = data.type === 'question';
  resultState = needsClarification ? 'clarification' : 'ready';
  updateResultHeading();
  questionContent.hidden = !needsClarification;
  actionPlanSection.hidden = needsClarification;
  letterSection.hidden = needsClarification;
  letterTools.hidden = needsClarification;
  rightsCard.hidden = needsClarification || !data.rights?.length;
  requestWasCopied = false;
  clarificationForm.hidden = !needsClarification;
  answerOptions.replaceChildren();

  if (needsClarification) {
    lastQuestion = data.question;
    questionContent.textContent = data.question;
    for (const option of data.options) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'answer-chip';
      button.textContent = option;
      button.addEventListener('click', () => {
        clarificationInput.value = option;
        clarificationInput.focus();
      });
      answerOptions.append(button);
    }
    clarificationInput.focus();
    return;
  }

  actionPlanContent.textContent = data.actionPlan;
  latestSubject = data.subject;
  latestLetter = `${data.subject}\n\n${data.letter}`;
  letterContent.textContent = latestLetter;
  rightsList.replaceChildren();
  for (const right of data.rights || []) {
    const item = document.createElement('li');
    item.textContent = right;
    rightsList.append(item);
  }
  const rightsSourceKey = settings.situation === 'return'
    ? 'rightsSourceReturns'
    : settings.situation === 'not_arrived' ? 'rightsSourceDelivery' : 'rightsSourceGuarantees';
  const rightsPath = settings.situation === 'return'
    ? 'returns/index_en.htm'
    : settings.situation === 'not_arrived' ? 'guarantees/faq/index_en.htm' : 'guarantees/index_en.htm';
  rightsSource.href = `https://europa.eu/youreurope/citizens/consumers/shopping/${rightsPath}`;
  rightsSource.textContent = text(rightsSourceKey);
}

function showError(error) {
  resultState = 'error';
  updateResultHeading();
  questionContent.textContent = error.message || text('networkError');
  questionContent.hidden = false;
  actionPlanSection.hidden = true;
  letterSection.hidden = true;
  letterTools.hidden = true;
  rightsCard.hidden = true;
  clarificationForm.hidden = true;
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

function updateManufacturerHint() {
  const relevant = settings.recipient === 'manufacturer' && ['defect', 'damaged'].includes(settings.situation);
  document.querySelector('#manufacturer-hint').hidden = !relevant;
}

document.querySelectorAll('[data-situation]').forEach((button) => {
  button.addEventListener('click', () => {
    settings.situation = button.dataset.situation;
    document.querySelectorAll('[data-situation]').forEach((item) => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    situationError.hidden = true;
    updateManufacturerHint();
  });
});

document.querySelectorAll('[data-setting]').forEach((group) => {
  group.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-value]');
    if (!button) return;
    settings[group.dataset.setting] = button.dataset.value;
    group.querySelectorAll('button[data-value]').forEach((item) => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    updateManufacturerHint();
  });
});

function showPhotoError(key) {
  photoInput.value = '';
  imageDataUrl = '';
  photoIsReading = false;
  photoPreview.hidden = true;
  photoError.textContent = text(key);
  photoError.hidden = false;
}

photoInput.addEventListener('change', () => {
  photoError.hidden = true;
  const file = photoInput.files?.[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    showPhotoError('photoInvalid');
    return;
  }
  if (file.size > 4 * 1024 * 1024) {
    showPhotoError('photoTooLarge');
    return;
  }

  imageDataUrl = '';
  photoPreview.hidden = true;
  photoIsReading = true;
  const reader = new FileReader();
  reader.addEventListener('load', () => {
    imageDataUrl = String(reader.result || '');
    photoThumbnail.src = imageDataUrl;
    photoName.textContent = file.name;
    photoPreview.hidden = false;
    photoIsReading = false;
  });
  reader.addEventListener('error', () => showPhotoError('photoReadError'));
  reader.readAsDataURL(file);
});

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
  micButton.setAttribute('aria-label', text('speechUnsupported'));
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
    const startingText = input.value.trimEnd();
    recognition.addEventListener('start', () => {
      micButton.classList.add('recording');
      micButton.setAttribute('aria-pressed', 'true');
      micButton.setAttribute('aria-label', text('stopDictation'));
      voiceStatus.dataset.state = 'listening';
      voiceStatus.textContent = text('listening');
    });
    recognition.addEventListener('result', (event) => {
      let transcript = '';
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += `${event.results[index][0].transcript} `;
      }
      input.value = [startingText, transcript.trim()].filter(Boolean).join(startingText ? ' ' : '').slice(0, input.maxLength);
      updateCharCount();
    });
    recognition.addEventListener('error', (event) => {
      voiceStatus.dataset.state = event.error === 'not-allowed' ? 'denied' : 'stopped';
      voiceStatus.textContent = text(voiceStatus.dataset.state === 'denied' ? 'microphoneDenied' : 'dictationStopped');
    });
    recognition.addEventListener('end', () => {
      activeRecognition = null;
      micButton.classList.remove('recording');
      micButton.setAttribute('aria-pressed', 'false');
      micButton.setAttribute('aria-label', text('startDictation'));
      if (voiceStatus.dataset.state === 'listening') {
        voiceStatus.dataset.state = 'ready';
        voiceStatus.textContent = text('dictationReady');
      }
    });
    recognition.start();
  });
}

document.querySelectorAll('[data-example-en]').forEach((button) => {
  button.addEventListener('click', () => {
    input.value = button.getAttribute(`data-example-${currentLanguage}`);
    storeInput.value = button.dataset.store || '';
    outcomeInput.value = button.dataset.outcome || '';
    if (button.dataset.situation) {
      settings.situation = button.dataset.situation;
      document.querySelectorAll('[data-situation]').forEach((item) => {
        item.setAttribute('aria-pressed', String(item.dataset.situation === settings.situation));
      });
    }
    storeInput.dispatchEvent(new Event('change'));
    input.dispatchEvent(new Event('input'));
    updateManufacturerHint();
    input.focus();
  });
});

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(latestLetter);
    requestWasCopied = true;
    copyButton.textContent = text('copied');
  } catch {
    copyButton.textContent = text('copyUnavailable');
  }
});

document.querySelector('#mail-button').addEventListener('click', () => {
  const body = latestLetter.slice(latestSubject.length).trim();
  window.location.href = `mailto:?subject=${encodeURIComponent(latestSubject)}&body=${encodeURIComponent(body)}`;
});

async function redraftLetter(options) {
  if (!originalReport || !selectedStore || !selectedOutcome || !latestLetter) return;
  showLoading(submitButton);
  try {
    const data = await requestTriage(originalReport, selectedStore, selectedOutcome, lastClarification, options);
    showTriageResult(data);
  } catch (error) {
    showError(error);
  } finally {
    clearLoading(submitButton);
  }
}

document.querySelector('#softer-button').addEventListener('click', () => redraftLetter({ tone: 'polite' }));
document.querySelector('#firmer-button').addEventListener('click', () => redraftLetter({ tone: 'firm' }));
document.querySelector('#follow-up-button').addEventListener('click', () => redraftLetter({
  tone: 'formal',
  followUp: true,
  previousLetter: latestLetter
}));

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!settings.situation) {
    situationError.hidden = false;
    document.querySelector('.situation-group').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  if (photoIsReading) {
    photoError.textContent = text('photoReading');
    photoError.hidden = false;
    return;
  }
  if (activeRecognition) {
    const recognition = activeRecognition;
    const stopped = new Promise((resolve) => recognition.addEventListener('end', resolve, { once: true }));
    recognition.stop();
    await stopped;
  }
  originalReport = input.value.trim();
  if (!originalReport) return;

  clarificationForm.hidden = true;
  lastClarification = '';
  lastQuestion = '';
  clarificationHistory = [];
  latestLetter = '';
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
  const clarification = clarificationInput.value.trim();
  if (!clarification || !originalReport) return;

  const nextClarificationHistory = [
    ...clarificationHistory,
    { question: lastQuestion, answer: clarification }
  ];
  showLoading(clarificationButton);
  try {
    const data = await requestTriage(originalReport, selectedStore, selectedOutcome, '', {
      clarificationHistory: nextClarificationHistory
    });
    clarificationHistory = nextClarificationHistory;
    lastClarification = clarification;
    showTriageResult(data);
  } catch (error) {
    showError(error);
  } finally {
    clearLoading(clarificationButton);
  }
});

applyLanguage();
loadStorePolicies();
