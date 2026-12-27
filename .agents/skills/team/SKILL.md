---
name: team
description: Route a task to one or more TaraDink subagents (frontend-engineer, database-architect, backend-engineer, testing-security-auditor) via /team.
---

# TaraDink Subagent Router (`/team`)

When the user invokes `/team <agent-or-task>`:

1. **Match the target agent(s):**
   - `frontend` / `ui` / `figma` → `frontend-engineer` (spec: `.agents/agents/frontend-engineer.md`)
   - `db` / `database` / `sql` / `rls` / `migration` → `database-architect` (spec: `.agents/agents/database-architect.md`)
   - `backend` / `api` / `supabase` / `auth` / `realtime` → `backend-engineer` (spec: `.agents/agents/backend-engineer.md`)
   - `test` / `security` / `audit` / `qa` → `testing-security-auditor` (spec: `.agents/agents/testing-security-auditor.md`)
   - If the task spans multiple domains, fan out independent `invoke_subagent` calls in parallel.

2. **Ensure registered:** If the target `TypeName` is not yet registered in the current session, call `define_subagent` first using its `.agents/agents/<name>.md` rules.

3. **Delegate & wait:** Call `invoke_subagent` with a clear prompt, file paths, and expected output, then stop calling tools and report the subagent's result concisely.
