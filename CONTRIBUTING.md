# Contributing

## One-time setup

Install dependencies and activate the repository's local Git hooks in each clone:

```powershell
npm.cmd ci
npm.cmd run setup:hooks
```

The hook configuration is local to your clone. Do not copy `.env` between teammates; each developer creates a local file from `.env.example` when they need to run the API prototype.

## Branch and pull request flow

1. Update `main` and create a short-lived branch:

   ```powershell
   git switch main
   git pull --ff-only origin main
   git switch -c feat/short-description
   ```

2. Make one focused change. Run the quality gate:

   ```powershell
   npm.cmd run check
   ```

3. Commit with an English/ASCII subject of at most 20 characters. The commit hook rejects invalid subjects and the pre-commit hook runs the checks.
4. Push the feature branch and open a pull request into `main`:

   ```powershell
   git push -u origin feat/short-description
   ```

5. Ask one teammate to review. Merge only after review and the required GitHub Actions check pass. Use squash merge and delete the merged feature branch.

Never push directly to `main`, force-push a shared branch, or rewrite shared history.
GitHub Actions runs from pull request events; this workflow does not need a custom webhook.

## Commit subject rules

- Maximum 20 characters, including spaces and punctuation.
- ASCII English letters, digits, spaces, and `:._-` only. No Cyrillic, emoji, or non-ASCII punctuation.
- Keep the message to one short line.

Valid examples:

- `feat: add intake`
- `fix: guard input`
- `docs: add rules`
- `chore: add hooks`

## When a check fails

Do not bypass the hook with `--no-verify`. Read the failure, fix the relevant change, and rerun `npm.cmd run check`. If the failure is unrelated to your branch, report the exact command and output in the pull request and ask for help before proceeding.
