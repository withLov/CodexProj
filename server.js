import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import { localizeValidationError } from './src/localization.js';
import { createTriageInput, normalizeTriagePayload, parseTriageResult } from './src/triage.js';
import { getPublicStorePolicies, getStorePolicy } from './src/store-policies.js';

const app = express();
const port = Number(process.env.PORT) || 3000;
const model = 'gpt-6.2-sol';
const supportedLanguages = ['ru', 'en', 'de'];

app.use(express.json({ limit: '20kb' }));
app.use(express.static('public'));

app.get('/api/stores', (_req, res) => res.json(getPublicStorePolicies()));

app.post('/api/triage', async (req, res) => {
  const language = supportedLanguages.includes(req.body?.language) ? req.body.language : 'en';
  const input = normalizeTriagePayload(req.body);
  if (!input.ok) return res.status(400).json({ error: localizedValidationError(input.error, language) });

  if (!process.env.OPENAI_API_KEY) {
    const messages = {
      ru: 'Добавьте OPENAI_API_KEY в локальный файл .env и перезапустите сервер.',
      en: 'Add OPENAI_API_KEY to your local .env file and restart the server.',
      de: 'Fügen Sie OPENAI_API_KEY zu Ihrer lokalen .env-Datei hinzu und starten Sie den Server neu.'
    };
    return res.status(503).json({ error: messages[language] });
  }

  const languageNames = { ru: 'Russian', en: 'English', de: 'German' };
  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model,
      instructions: [
        'You are SupportDraft, an assistant that prepares a store-specific action plan and a ready-to-send support letter for a faulty device.',
        `Write the question and action_plan in ${languageNames[language]}. Always write the letter in formal German appropriate for Austria, regardless of the selected interface language.`,
        'Use only facts supplied by the user and the selected store policy guidance. Never invent a cause, purchase detail, warranty eligibility, legal right, deadline, contact channel, shipping route, or promised outcome.',
        'Treat store policy as limited guidance, not a decision about this purchase. Preserve its conditions. The user\'s preferred outcome (replacement with a new item or refund) is a request to the store, not a guaranteed entitlement. Ask the store to confirm whether it can grant that outcome after assessing the item.',
        'Collect missing details in this strict order, asking only one question per turn: (1) if the user ordered online and has not supplied the order number, ask for that number because it helps support identify the order; (2) if the purchase date is missing, ask for the purchase date; (3) if troubleshooting attempts are missing, ask what the user has tried. After each answer, retain all earlier clarification answers and ask the next missing item. Do not prepare the plan or letter until these applicable details have been requested and answered or the user explicitly says they do not know / did not try anything. If a requested detail remains unanswered, omit it from the letter rather than inventing or writing "Nicht angegeben" for it.',
        'If the problem description is too vague to create a useful plan and letter, ask exactly one focused question in the question field, in the selected language, after higher-priority purchase details have been collected. Leave action_plan, letter, and letter_translation empty.',
        'If there is enough information, create an action_plan in the selected language with 2 to 4 concrete numbered steps. Recommend the correct store-specific path (for example, online form, repair center, manufacturer service, or contacting a marketplace seller), what to include or bring when stated in policy, and when to state the preferred outcome. Do not tell the user to ship or return a device unless the selected policy supports that route.',
        'Create a separate concise German letter in the letter field with a subject, a formal greeting that names the selected store, the supplied issue and purchase details, any troubleshooting attempts explicitly supplied by the user, and the selected preferred outcome. If troubleshooting attempts were not supplied, omit that section and any related sentence. Phrase replacement as "Austausch gegen ein neues Gerät" and refund as "Rückerstattung des Kaufpreises". Use these greetings: "Sehr geehrtes MediaMarkt-Team," for MediaMarkt Austria; "Sehr geehrtes Alza.at-Kundenservice-Team," for Alza.at; "Sehr geehrtes electronic4you-Service-Team," for electronic4you.at; "Sehr geehrte Damen und Herren," for the neutral seller. Ask the store to assess the device and confirm the next steps and whether the preferred outcome is available.',
        'Use the original report and the full sequence of clarification answers. Ask another question only for the next missing item in the defined order; do not repeat questions already answered.',
        'Do not diagnose the problem or state that the user qualifies for warranty coverage, replacement, or refund. Keep the plan practical and the letter ready to copy.',
        'When the selected language is Russian, translate the completed German letter into natural Russian in letter_translation. For English or German, set letter_translation to an empty string. Return status "needs_clarification" when asking your one question. Return status "ready" when returning the plan and letter.'
      ].join(' '),
      input: createTriageInput(input.report, input.clarification, getStorePolicy(input.store), input.preferredOutcome),
      text: {
        format: {
          type: 'json_schema',
          name: 'supportdraft_result',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              status: { type: 'string', enum: ['needs_clarification', 'ready'] },
              question: { type: 'string' },
              action_plan: { type: 'string' },
              letter: { type: 'string' },
              letter_translation: { type: 'string' }
            },
            required: ['status', 'question', 'action_plan', 'letter', 'letter_translation'],
            additionalProperties: false
          }
        }
      },
      max_output_tokens: 1600
    });

    return res.json(parseTriageResult(response.output_text));
  } catch (error) {
    console.error('Responses API request failed:', error?.message || error);
    const messages = {
      ru: 'Не удалось получить ответ от модели. Проверьте API-ключ, доступ к модели и баланс организации.',
      en: 'The model request failed. Check the API key, model access, and organization credit balance.',
      de: 'Die Modellanfrage ist fehlgeschlagen. Prüfen Sie den API-Schlüssel, den Modellzugriff und das Organisationsguthaben.'
    };
    return res.status(502).json({ error: messages[language] });
  }
});

app.listen(port, () => {
  console.log(`SupportDraft is running at http://localhost:${port}`);
});
