const validationErrors = {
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
