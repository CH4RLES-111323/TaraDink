# TaraDink — Repository Agent Instructions

## Git Workflow Rule (Mandatory)
- **Never** run `git merge` into `main` (or any other base branch), **never** run `git push origin main`, and **never** auto-merge a PR unless explicitly instructed in that exact user message.
- Always work on a feature/fix branch off `main` (e.g., `feat/...`, `fix/...`, `chore/...`):
  1. Create or switch to the branch off `main`.
  2. Make changes, run checks/builds (`npm run typecheck` and `npm run build`), and commit to that branch only.
  3. Push **only** to that branch (`git push -u origin <branch-name>`).
  4. Stop and let the user review and merge manually via GitHub PR or local merge.

## Hosting & Build
- Hosted on **Cloudflare Pages** (`https://taradink.pages.dev`) via GitHub auto-deploys (`main` = production, branches/PRs = previews).
- Do **not** run `wrangler deploy` or recreate a Cloudflare Worker.
- Build command: `npm run build` (`output: "export"` → `out/`).
