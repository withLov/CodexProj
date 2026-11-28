import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';

const app = express();
const port = Number(process.env.PORT) || 3000;
const model = process.env.OPENAI_MODEL || 'gpt-6.2-sol';

app.use(express.json({ limit: '20kb' }));
app.use(express.static('public'));

app.post('/api/plan', async (req, res) => {
  const task = typeof req.body?.task === 'string' ? req.body.task.trim() : '';

  if (!task) {
    return res.status(400).json({ error: 'Опиши задачу, чтобы я мог помочь.' });
  }
  if (task.length > 3000) {
    return res.status(400).json({ error: 'Сократи описание до 3000 символов.' });
  }
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: 'Добавь OPENAI_API_KEY в локальный .env и перезапусти сервер.' });
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model,
      instructions: [
        'You are TaskPilot, a concise planning assistant. Help users turn a task into a plan they can act on.',
        'If the task is too vague to make a useful plan, ask exactly one specific clarifying question and do not invent missing requirements.',
        'If there is enough context, give a short title, a one-sentence goal, 3 to 6 prioritized steps, and a clear first action.',
        'Use the same language as the user. Prefer concrete actions and mention assumptions briefly when they matter.'
      ].join(' '),
      input: task,
      max_output_tokens: 700
    });

    return res.json({ answer: response.output_text });
  } catch (error) {
    console.error('Responses API request failed:', error?.message || error);
    return res.status(502).json({ error: 'Не удалось получить ответ от модели. Проверь API-ключ, доступ к модели и баланс организации.' });
  }
});

app.listen(port, () => {
  console.log(`TaskPilot is running at http://localhost:${port}`);
});
