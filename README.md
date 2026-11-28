# BugBrief

Turn a messy bug report into a clear issue a developer can act on. When key details are missing, BugBrief asks one focused question instead of inventing facts.

Built for Codex Build Vienna. The app uses one OpenAI Responses API call per submitted message, through the official Node.js SDK. The API key stays on the server.

## Run locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and add an API key from the API organization with the event promotion.
3. Install dependencies and start the app:

   ```powershell
   npm.cmd install
   Copy-Item .env.example .env
   notepad .env
   npm.cmd run dev
   ```

4. Open <http://localhost:3000>.

The default model is `gpt-6.2-sol`. Set `OPENAI_MODEL=gpt-6.2-astra` in `.env` to use Astra through the API, then restart the server. The key is read only by the server, and `.env` is ignored by Git.

## Demo flow

1. Select **Clear bug report** and submit it. BugBrief should produce a developer-ready issue using only the supplied facts.
2. Select **Unclear report** and submit it. BugBrief should ask one useful question. Answer it in the follow-up field to finish the issue without losing the original report.

## Team setup

Each developer should use their own API key from the shared API project in their local `.env`. Do not commit `.env` or put API keys in browser code. For a deployed demo, add the key as a server environment secret in the hosting provider.

See [the product brief](docs/PRODUCT_BRIEF.md) for the user, workflow, and demo acceptance criteria.
