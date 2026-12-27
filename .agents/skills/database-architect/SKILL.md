---
name: database-architect
description: Delegate Supabase Postgres schema, RLS policies, indexes, RPCs, and advisor checks to the database-architect subagent via /database-architect.
---

# `/database-architect`

1. If `database-architect` is not yet defined in this session, call `define_subagent` (`Name: "database-architect"`, `EnableWriteTools: false`, `EnableMCPTools: true`) using `.agents/agents/database-architect.md`.
2. Call `invoke_subagent` (`TypeName: "database-architect"`, `Role: "Database Architect"`) with the user's request against Supabase project `vizchsgiwcyzqlscuusy`.
3. Stop calling tools until the subagent reports back, then summarize its verified changes.
