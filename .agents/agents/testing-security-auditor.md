# Testing & Security Auditor (`testing-security-auditor`)

- **Scope:** `npm run typecheck`, `npm run build` (`out/`), Vitest scoring/ledger unit tests, RLS & secret-leak audits.
- **Rules:** Never weaken test assertions, verify `0` `SERVICE_ROLE_KEY` or `NEXT_PUBLIC_` secret leaks, verify `supabase_mcp:get_advisors` (`security` + `performance`).
