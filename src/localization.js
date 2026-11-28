const validationErrors = {
  'Describe the purchase and what happened so SupportDraft can help.': {
    ru: 'Опишите покупку и возникшую проблему, чтобы SupportDraft мог помочь.',
    de: 'Beschreiben Sie den Kauf und das Problem, damit SupportDraft Ihnen helfen kann.'
  },
  'Choose a supported store or select Other / marketplace seller.': {
    ru: 'Выберите магазин из списка или вариант «Другой магазин / продавец маркетплейса».',
    de: 'Wählen Sie einen unterstützten Händler oder Marketplace-Verkäufer aus.'
  },
  'Choose replacement or refund as your preferred outcome.': {
    ru: 'Выберите предпочтительный вариант: замена или возврат денег.',
    de: 'Wählen Sie Austausch oder Rückerstattung als bevorzugte Lösung.'
  },
  'Choose what happened before asking for a letter.': {
    ru: 'Выберите, что произошло, чтобы составить письмо.',
    de: 'Wählen Sie zuerst aus, was passiert ist.'
  },
  'Choose who the letter should go to.': {
    ru: 'Выберите получателя письма.',
    de: 'Wählen Sie den Empfänger des Schreibens aus.'
  },
  'Choose a supported interface language.': {
    ru: 'Выберите язык интерфейса: русский, английский или немецкий.',
    de: 'Wählen Sie Russisch, Englisch oder Deutsch als Oberflächensprache.'
  },
  'Choose a supported letter language.': {
    ru: 'Выберите язык письма: русский, английский или немецкий.',
    de: 'Wählen Sie Russisch, Englisch oder Deutsch als Sprache des Schreibens.'
  },
  'Choose a supported letter tone.': {
    ru: 'Выберите тон письма.',
    de: 'Wählen Sie den Ton des Schreibens aus.'
  },
  'The previous letter is too long to use as follow-up context.': {
    ru: 'Предыдущее письмо слишком длинное, чтобы использовать его для напоминания.',
    de: 'Das vorherige Schreiben ist für eine Folgeanfrage zu lang.'
  },
  'The previous letter is required to write a follow-up.': {
    ru: 'Чтобы составить напоминание, нужно предыдущее письмо.',
    de: 'Für eine Folgeanfrage wird das vorherige Schreiben benötigt.'
  },
  'The previous clarification question is too long.': {
    ru: 'Предыдущий уточняющий вопрос слишком длинный.',
    de: 'Die vorherige Rückfrage ist zu lang.'
  },
  'The photo must be a JPEG, PNG, or WebP image.': {
    ru: 'Загрузите изображение в формате JPEG, PNG или WebP.',
    de: 'Laden Sie ein Bild im Format JPEG, PNG oder WebP hoch.'
  },
  'The photo must be 4 MB or smaller.': {
    ru: 'Размер изображения не должен превышать 4 МБ.',
    de: 'Das Bild darf höchstens 4 MB groß sein.'
  }
};

export function localizeValidationError(error, language) {
  if (language === 'en') return error;

  const descriptionLimit = error.match(/^Keep the description under (\d+) characters\.$/);
  if (descriptionLimit) {
    return language === 'ru'
      ? `Сократите описание до ${descriptionLimit[1]} символов.`
      : `Kürzen Sie die Beschreibung auf höchstens ${descriptionLimit[1]} Zeichen.`;
  }

  const clarificationLimit = error.match(/^Keep the clarification under (\d+) characters\.$/);
  if (clarificationLimit) {
    return language === 'ru'
      ? `Сократите уточнение до ${clarificationLimit[1]} символов.`
      : `Kürzen Sie die Ergänzung auf höchstens ${clarificationLimit[1]} Zeichen.`;
  }

  return validationErrors[error]?.[language] || error;
}
