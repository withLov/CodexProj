# SupportDraft

SupportDraft turns a consumer's rough electronics problem into a source-aware action plan and a professional support letter. It asks focused questions when details are missing, retrieves retailer and jurisdiction-specific references, and validates generated content before returning it. The interface supports Russian, English, and German; users can choose a replacement or refund preference, recipient, assistance language, and tone, dictate the issue, and attach an optional evidence photo. Letters addressed to Austrian retailers are always drafted in German, with a translation in the selected assistance language when needed. A version-history button summarizes releases. See [the product brief](docs/PRODUCT_BRIEF.md) for the demo criteria.

Users can state whether they prefer a replacement or refund. That preference is presented as a request for the retailer to assess, not a guaranteed result. Statutory consumer law stays separate from retailer service guidance, manufacturer warranties, user facts, and AI-generated recommendations.

## Current scope

- Countries: Austria and Germany.
- Retailer references: MediaMarkt Austria, MediaMarkt Germany, Alza.at, and electronic4you.at.
- Unsupported sellers receive neutral guidance and no retailer-specific policy claims.
- Assistance and translation languages: German, English, and Russian. Outgoing letters to Austrian retailers are German.
- The browser app uses the one-request action-plan route, with clarification and follow-up drafting.
- A multi-step case API supports fact extraction, policy analysis, and validated letter generation.
- Cases are stored in memory and cleared when the server restarts.

## Run locally

1. Install Node.js 20 or newer.
2. Install dependencies:

   ```powershell
   npm.cmd ci
   ```

3. Copy `.env.example` to `.env` and add a private API key locally. Keep `.env` out of Git.
4. Start the app:

   ```powershell
   npm.cmd run dev
   ```

5. Open <http://localhost:3000>.

The default model is `gpt-6.2-sol`; set `OPENAI_MODEL` to use another model enabled for your API project. The API key is read only by the server.

## API and knowledge sources

See [API documentation](docs/API.md) for the case workflow, example requests, response shapes, and errors. Retailer and legal references are stored in `src/store-policies.js` and `src/legal-references.js`. Additional source-backed JSON records can be added under `data/policies/`.

Existing retailer summaries from the repository are retained and extended with official source links. The legal summaries use official Austrian and German government sources. The app does not browse the web at request time, decide legal eligibility, or guarantee a remedy.

## Development

- Run `npm.cmd run check` to check syntax and execute the deterministic tests without calling the live API.
- Use a short-lived feature branch and follow the repository review process.
- See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md) for project conventions.

## Demo flows

- Clear: select MediaMarkt Austria, choose a preferred outcome, and describe a coffee machine that leaks during every brew.
- Unclear: select Alza.at and enter "It doesn't work. Help." The agent asks which device is affected and what happened.
- Cross-border: select MediaMarkt Germany and request a German-language draft; the analysis uses German references and does not include Austrian law.
