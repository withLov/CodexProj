import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';

const app = express();
const port = Number(process.env.PORT) || 3000;
const model = process.env.OPENAI_MODEL || 'gpt-6.2-sol';
const maxReportLength = 4000;

app.use(express.json({ limit: '20kb' }));
app.use(express.static('public'));

app.post('/api/triage', async (req, res) => {
  const report = typeof req.body?.report === 'string' ? req.body.report.trim() : '';
  const clarification = typeof req.body?.clarification === 'string' ? req.body.clarification.trim() : '';

  if (!report) {
    return res.status(400).json({ error: 'Describe the bug so BugBrief can help.' });
  }
  if (report.length > maxReportLength) {
    return res.status(400).json({ error: `Keep the bug report under ${maxReportLength} characters.` });
  }
  if (clarification.length > 1000) {
    return res.status(400).json({ error: 'Keep the clarification under 1000 characters.' });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: 'Add OPENAI_API_KEY to your local .env file and restart the server.' });
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model,
      instructions: [
        'You are BugBrief, an assistant that turns software bug reports into useful developer issues.',
        'Always respond in English.',
        'Use only facts provided by the user. Never invent an environment, reproduction step, expected behavior, actual behavior, severity, or root cause.',
        'If the report is too vague to create a useful issue and no clarification answer is supplied, ask exactly one focused question that would most improve the report. Do not produce an issue yet.',
        'If there is enough information, create a concise issue with these headings: Summary, Impact, Environment, Steps to Reproduce, Expected Behavior, Actual Behavior, Evidence, and First Check.',
        'If a clarification answer is supplied, use it with the original report and create the best possible issue. Do not ask another question; mark any remaining unknowns as "Not provided."',
        'For any heading with no supplied information, write "Not provided." Keep the first check as a cautious next investigation step, not a claimed root cause.',
        'Keep the issue practical and scannable. Do not add generic advice or a long explanation.',
        'Return status "needs_clarification" when asking your one question. Return status "ready" when returning the issue.'
      ].join(' '),
      input: [
        `Bug report:\n${report}`,
        clarification ? `User's answer to the clarification question:\n${clarification}` : ''
      ].filter(Boolean).join('\n\n'),
      text: {
        format: {
          type: 'json_schema',
          name: 'bugbrief_result',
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

    return res.json(JSON.parse(response.output_text));
  } catch (error) {
    console.error('Responses API request failed:', error?.message || error);
    return res.status(502).json({ error: 'The model request failed. Check the API key, model access, and organization credit balance.' });
  }
});

app.listen(port, () => {
  console.log(`BugBrief is running at http://localhost:${port}`);
});
