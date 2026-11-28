# SupportDraft

SupportDraft turns rough descriptions of device problems into store-aware action plans and German support letters. Choose MediaMarkt Austria, Alza.at, electronic4you.at, or another seller; select a preferred outcome (replacement or refund); and get a store-specific route with links to published guidance. The app frames the outcome as a request for the store to assess, not as a guarantee. When key details are missing, it asks one focused question before drafting. The **Version history** button summarizes prototype releases. See [the product brief](docs/PRODUCT_BRIEF.md) for the selected idea and demo criteria.

The prototype uses one OpenAI Responses API SDK call per submitted message. The API key stays on the server.

## Run locally

1. Install Node.js 20 or newer.
2. When running the API prototype, create a local `.env` from `.env.example` and add an API key from the organization with the event promotion.
3. Install dependencies and configure the shared Git hooks:

   ```powershell
   npm.cmd install
   npm.cmd run setup:hooks
   ```

4. If you want to run the current prototype, create `.env` only if it does not already exist, add your API key, then use `npm.cmd run dev` and open <http://localhost:3000>.

The prototype uses `gpt-6.2-sol`. `.env` is ignored by Git.

## Team workflow

- Work on a feature branch. Do not commit or push directly to `main`.
- Run `npm.cmd run check` before committing. A pre-commit hook runs the same check automatically after hooks are installed.
- Open a pull request into `main`. The GitHub Actions check must pass before merge.
- Commit subjects must be English/ASCII and no longer than 20 characters.

See [CONTRIBUTING.md](CONTRIBUTING.md), [AGENTS.md](AGENTS.md), and the [idea workshop](docs/IDEA_WORKSHOP.md) for the team rules and product discovery process.
