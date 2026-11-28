const validationErrors = {
  'Describe the purchase and what happened so SupportDraft can help.': {
    ru: 'Опишите покупку и произошедшее, чтобы SupportDraft мог помочь.',
    de: 'Beschreiben Sie den Kauf und was passiert ist, damit SupportDraft helfen kann.'
  },
  'Choose what happened before asking for a letter.': {
    ru: 'Выберите, что произошло, прежде чем запрашивать письмо.',
    de: 'Wählen Sie aus, was passiert ist, bevor Sie einen Brief anfordern.'
  },
  'Choose who the letter should go to.': {
    ru: 'Выберите, кому адресовать письмо.',
    de: 'Wählen Sie aus, an wen der Brief gerichtet werden soll.'
  },
  'Choose a supported letter language.': {
    ru: 'Выберите поддерживаемый язык письма.',
    de: 'Wählen Sie eine unterstützte Briefsprache aus.'
  },
  'Choose a supported letter tone.': {
    ru: 'Выберите поддерживаемый тон письма.',
    de: 'Wählen Sie einen unterstützten Briefstil aus.'
  },
  'The previous letter is too long to use as follow-up context.': {
    ru: 'Предыдущее письмо слишком длинное для контекста повторного обращения.',
    de: 'Der vorherige Brief ist zu lang für den Kontext des Folgeschreibens.'
  },
  'The photo must be a JPEG, PNG, or WebP image.': {
    ru: 'Фото должно быть в формате JPEG, PNG или WebP.',
    de: 'Das Foto muss im JPEG-, PNG- oder WebP-Format vorliegen.'
  },
  'The photo must be 4 MB or smaller.': {
    ru: 'Фото должно быть не больше 4 MB.',
    de: 'Das Foto darf höchstens 4 MB groß sein.'
  },
  'Describe the problem so SupportDraft can help.': {
    ru: 'Опишите проблему, чтобы SupportDraft мог помочь.',
    de: 'Beschreiben Sie das Problem, damit SupportDraft Ihnen helfen kann.'
  },
  'Choose a supported store or select Other / marketplace seller.': {
    ru: 'Выберите магазин из списка или вариант «Другой магазин / продавец маркетплейса».',
    de: 'Wählen Sie einen unterstützten Händler oder Marketplace-Verkäufer aus.'
  },
  'Choose replacement or refund as your preferred outcome.': {
    ru: 'Выберите предпочтительный вариант: замена или возврат денег.',
    de: 'Wählen Sie Austausch oder Rückerstattung als bevorzugte Lösung.'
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
