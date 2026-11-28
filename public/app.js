const form = document.querySelector('#task-form');
const input = document.querySelector('#task-input');
const submitButton = document.querySelector('#submit-button');
const charCount = document.querySelector('#char-count');
const result = document.querySelector('#result');
const resultContent = document.querySelector('#result-content');
const resultLabel = document.querySelector('#result-label');

input.addEventListener('input', () => {
  charCount.textContent = `${input.value.length} / 3000`;
});

document.querySelectorAll('[data-example]').forEach((button) => {
  button.addEventListener('click', () => {
    input.value = button.dataset.example;
    input.dispatchEvent(new Event('input'));
    input.focus();
  });
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const task = input.value.trim();
  if (!task) return;

  submitButton.disabled = true;
  submitButton.innerHTML = '<span>Думаю…</span><span aria-hidden="true">↗</span>';
  result.hidden = false;
  result.classList.add('loading');
  resultLabel.textContent = 'СОБИРАЮ ОТВЕТ';
  resultContent.textContent = 'Смотрю, что уже понятно, и подбираю следующий полезный шаг…';

  try {
    const response = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Запрос не удался. Попробуй ещё раз.');

    resultLabel.textContent = 'ТВОЙ СЛЕДУЮЩИЙ ШАГ';
    resultContent.textContent = data.answer;
  } catch (error) {
    resultLabel.textContent = 'НЕ УДАЛОСЬ ПОЛУЧИТЬ ОТВЕТ';
    resultContent.textContent = error.message;
  } finally {
    result.classList.remove('loading');
    submitButton.disabled = false;
    submitButton.innerHTML = '<span>Составить план</span><span aria-hidden="true">↗</span>';
  }
});
