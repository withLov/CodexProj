# Repository Instructions

## Product direction

- The final product idea is undecided. Treat the current BugBrief app as a provisional technical spike.
- Do not expand or rename the product direction until the team records its choice in `docs/PRODUCT_BRIEF.md`.
- Use `docs/IDEA_WORKSHOP.md` to help the team compare practical, demoable ideas.

## Language and collaboration

- Keep source code, UI text, comments, commit subjects, pull request titles, and Markdown documentation in English.
- Work on a short-lived feature branch. Never commit or push directly to `main`.
- Commit subjects must contain only ASCII English letters, digits, spaces, and `:._-`; keep the entire subject at 20 characters or fewer.
- Open a pull request for every change to `main` and request review from another teammate.

## Safety and secrets

- Never add `.env`, API keys, passwords, personal tokens, or private credit codes to Git.
- Do not run `git reset --hard`, `git clean`, force-push, delete a shared branch, or rewrite shared history.
- Inspect the current branch and working tree before editing. Preserve all existing user changes.
- Do not change repository settings or delete project files without explicit team approval.

## Quality gate

- Run `npm run check` before committing. The installed pre-commit hook enforces this locally.
- Do not commit when syntax checks or self-tests fail. Fix the failure or revert only the change that caused it.
- Add or update tests for changed deterministic logic. Do not make tests depend on a live API key or spend API credits.
- GitHub Actions must pass on the pull request before it can merge into `main`.
