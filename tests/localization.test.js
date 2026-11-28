import assert from 'node:assert/strict';
import test from 'node:test';
import { localizeValidationError } from '../src/localization.js';

test('localizes validation errors in Russian and German', () => {
  assert.equal(
    localizeValidationError('Describe the purchase and what happened so SupportDraft can help.', 'ru'),
    'Опишите покупку и возникшую проблему, чтобы SupportDraft мог помочь.'
  );
  assert.equal(
    localizeValidationError('Choose a supported store or select Other / marketplace seller.', 'de'),
    'Wählen Sie einen unterstützten Händler oder Marketplace-Verkäufer aus.'
  );
  assert.equal(
    localizeValidationError('Choose who the letter should go to.', 'ru'),
    'Выберите получателя письма.'
  );
});

test('localizes character limits while preserving the limit value', () => {
  assert.equal(localizeValidationError('Keep the description under 4000 characters.', 'ru'), 'Сократите описание до 4000 символов.');
  assert.equal(localizeValidationError('Keep the clarification under 1000 characters.', 'de'), 'Kürzen Sie die Ergänzung auf höchstens 1000 Zeichen.');
});

test('keeps English validation errors unchanged', () => {
  const error = 'Choose replacement or refund as your preferred outcome.';
  assert.equal(localizeValidationError(error, 'en'), error);
});
