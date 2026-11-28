import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import { createTriageInput, normalizeTriagePayload, parseTriageResult } from './src/triage.js';
import { getPublicStorePolicies, getStorePolicy } from './src/store-policies.js';

const app = express();
const port = Number(process.env.PORT) || 3000;
const model = 'gpt-6.2-sol';

app.use(express.json({ limit: '20kb' }));
app.use(express.static('public'));

app.get('/api/stores', (_req, res) => res.json(getPublicStorePolicies()));

app.post('/api/triage', async (req, res) => {
  const language = req.body?.language === 'ru' ? 'ru' : 'en';
  const input = normalizeTriagePayload(req.body);
  if (!input.ok) {
    const translations = {
      'Describe the problem so SupportDraft can help.': 'Опишите проблему, чтобы SupportDraft мог помочь.',
      'Keep the description under 4000 characters.': 'Сократите описание до 4000 символов.',
      'Keep the clarification under 1000 characters.': 'Сократите уточнение до 1000 символов.',
      'Choose a supported store or select Other / marketplace seller.': 'Выберите магазин из списка или вариант «Другой магазин / продавец маркетплейса».'
    };
    return res.status(400).json({ error: language === 'ru' ? translations[input.error] || input.error : input.error });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({
      error: language === 'ru'
        ? 'Добавьте OPENAI_API_KEY в локальный файл .env и перезапустите сервер.'
        : 'Add OPENAI_API_KEY to your local .env file and restart the server.'
    });
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model,
      instructions: [
        'You are SupportDraft, an assistant that turns rough descriptions of device problems into clear support requests tailored to the selected store.',
        language === 'ru' ? 'Всегда отвечай на русском языке.' : 'Always respond in English.',
        'Use only facts provided by the user and the selected store policy guidance. Never invent a cause, device, service, timing, troubleshooting step, warranty eligibility, legal right, deadline, or promised outcome.',
        'Treat the store policy as limited context, not a decision about this specific purchase. Preserve conditions and uncertainty from the policy. Ask the store to confirm which process applies when eligibility or seller responsibility is unknown.',
        'If the description is too vague to create a useful request and no clarification answer is supplied, ask exactly one focused question that would most improve it. Do not draft the request yet.',
        language === 'ru'
          ? 'Если данных достаточно, составь краткое обращение с разделами: «Проблема», «Сведения о покупке», «Что я уже пробовал(а)» и «Просьба к поддержке». Включай только предоставленные сведения о покупке; неизвестные данные обозначай как «Не указано».'
          : 'If there is enough information, write a concise support request with these headings: Problem, Purchase Details, What I Tried, and Request to Support. Include only supplied purchase details; mark missing details as "Not provided."',
        language === 'ru'
          ? 'Если пользователь ответил на уточняющий вопрос, объедини его ответ с исходным описанием и подготовь обращение. Не задавай новых вопросов; оставшиеся неизвестные данные обозначай как «Не указано».'
          : 'If a clarification answer is supplied, use it with the original description and create the best possible request. Do not ask another question; mark any remaining unknowns as "Not provided."',
        language === 'ru'
          ? 'Для разделов, о которых нет сведений, напиши «Не указано». Сформулируй обращение от первого лица, чтобы его можно было скопировать и отправить в поддержку.'
          : 'For any heading with no supplied information, write "Not provided." Phrase the request in the first person and make it ready to copy into a support channel.',
        'Keep the request practical and scannable. Do not diagnose the problem or add generic advice.',
        'Return status "needs_clarification" when asking your one question. Return status "ready" when returning the request.'
      ].join(' '),
      input: createTriageInput(input.report, input.clarification, getStorePolicy(input.store)),
      text: {
        format: {
          type: 'json_schema',
          name: 'supportdraft_result',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              status: { type: 'string', enum: ['needs_clarification', 'ready'] },
              content: { type: 'string' }
            },
            required: ['status', 'content'],
            additionalProperties: false
          }
        }
      },
      max_output_tokens: 1000
    });

    return res.json(parseTriageResult(response.output_text));
  } catch (error) {
    console.error('Responses API request failed:', error?.message || error);
    return res.status(502).json({
      error: language === 'ru'
        ? 'Не удалось получить ответ от модели. Проверьте API-ключ, доступ к модели и баланс организации.'
        : 'The model request failed. Check the API key, model access, and organization credit balance.'
    });
  }
});

app.listen(port, () => {
  console.log(`SupportDraft is running at http://localhost:${port}`);
});
