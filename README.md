# TaskPilot

Turn a rough task into a practical, prioritized plan. If the request is too vague, TaskPilot asks one useful question before making assumptions.

Built for Codex Build Vienna: Node.js server, one OpenAI Responses API call per submitted task, and a small browser UI. The API key stays on the server.

## Run locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and add an API key from the API organization that has the event promotion.
3. Install dependencies and start the app:

   ```bash
   npm install
   npm run dev
   ```

4. Open <http://localhost:3000>.

The default model is `gpt-6.2-sol`. Set `OPENAI_MODEL=gpt-6.2-astra` in `.env` to use Astra. The key is read only by the server and `.env` is ignored by Git.

## Demo flow

- Clear input: “Plan a two-hour team session to choose an MVP and divide work between four people.” TaskPilot returns a prioritized plan with concrete next steps.
- Unclear input: “Make an app.” TaskPilot should ask one focused question and wait for the answer rather than inventing requirements.

## Team setup

Each developer should use their own API key from the shared API project in their local `.env`. Do not commit `.env` or put API keys in browser code. For a deployed demo, add the key as a server environment secret in the hosting provider.
