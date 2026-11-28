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
  const input = normalizeTriagePayload(req.body);
  if (!input.ok) return res.status(400).json({ error: input.error });
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: 'Add OPENAI_API_KEY to your local .env file and restart the server.' });
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model,
      instructions: [
        'You are SupportDraft, an assistant that prepares a store-specific action plan and a ready-to-send support letter for a faulty device.',
        'Write all user-facing output in formal German appropriate for Austria.',
        'Use only facts supplied by the user and the selected store policy guidance. Never invent a cause, purchase detail, warranty eligibility, legal right, deadline, contact channel, shipping route, or promised outcome.',
        'Treat store policy as limited guidance, not a decision about this purchase. Preserve its conditions. The user\'s preferred outcome (replacement with a new item or refund) is a request to the store, not a guaranteed entitlement. Ask the store to confirm whether it can grant that outcome after assessing the item.',
        'If the problem description is too vague to create a useful plan and letter, and no clarification answer is supplied, ask exactly one focused question in the question field. Leave action_plan and letter empty.',
        'If there is enough information, create an action_plan with 2 to 4 concrete numbered steps. Recommend the correct store-specific path (for example, online form, repair center, manufacturer service, or contacting a marketplace seller), what to include or bring when stated in policy, and when to state the preferred outcome. Do not tell the user to ship or return a device unless the selected policy supports that route.',
        'Create a separate concise German letter in the letter field with a subject, a formal greeting that names the selected store, the supplied issue and purchase details, troubleshooting tried, and the selected preferred outcome. Phrase replacement as "Austausch gegen ein neues Gerät" and refund as "Rückerstattung des Kaufpreises". Use these greetings: "Sehr geehrtes MediaMarkt-Team," for MediaMarkt Austria; "Sehr geehrtes Alza.at-Kundenservice-Team," for Alza.at; "Sehr geehrtes electronic4you-Service-Team," for electronic4you.at; "Sehr geehrte Damen und Herren," for the neutral seller. Ask the store to assess the device and confirm the next steps and whether the preferred outcome is available.',
        'For missing details, write "Nicht angegeben". If a clarification answer is supplied, use it with the original report and do not ask another question.',
        'Do not diagnose the problem or state that the user qualifies for warranty coverage, replacement, or refund. Keep the plan practical and the letter ready to copy.',
        'Return status "needs_clarification" when asking your one question. Return status "ready" when returning both the plan and letter.'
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
              letter: { type: 'string' }
            },
            required: ['status', 'question', 'action_plan', 'letter'],
            additionalProperties: false
          }
        }
      },
      max_output_tokens: 1600
    });

    return res.json(parseTriageResult(response.output_text));
  } catch (error) {
    console.error('Responses API request failed:', error?.message || error);
    return res.status(502).json({ error: 'The model request failed. Check the API key, model access, and organization credit balance.' });
  }
});

app.listen(port, () => {
  console.log(`SupportDraft is running at http://localhost:${port}`);
});
