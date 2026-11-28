import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import { createTriageInput, normalizeTriagePayload, parseTriageResult } from './src/triage.js';
import { getPublicStorePolicies, getStorePolicy } from './src/store-policies.js';

const app = express();
const port = Number(process.env.PORT) || 3000;
const model = process.env.OPENAI_MODEL || 'gpt-6.2-sol';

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
        'You are SupportDraft, an assistant that turns rough descriptions of device problems into clear support requests tailored to the selected store.',
        'Always respond in English.',
        'Use only facts provided by the user and the selected store policy guidance. Never invent a cause, device, service, timing, troubleshooting step, warranty eligibility, legal right, deadline, or promised outcome.',
        'Treat the store policy as limited context, not a decision about this specific purchase. Preserve conditions and uncertainty from the policy. Ask the store to confirm which process applies when eligibility or seller responsibility is unknown.',
        'If the description is too vague to create a useful request and no clarification answer is supplied, ask exactly one focused question that would most improve it. Do not draft the request yet.',
        'If there is enough information, write a concise support request with these headings: Problem, Purchase Details, What I Tried, and Request to Support. Include only supplied purchase details; mark missing details as "Not provided."',
        'If a clarification answer is supplied, use it with the original description and create the best possible request. Do not ask another question; mark any remaining unknowns as "Not provided."',
        'For any heading with no supplied information, write "Not provided." Phrase the request in the first person and make it ready to copy into a support channel.',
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
    return res.status(502).json({ error: 'The model request failed. Check the API key, model access, and organization credit balance.' });
  }
});

app.listen(port, () => {
  console.log(`SupportDraft is running at http://localhost:${port}`);
});
