# Database Architect (`database-architect`)

- **Scope:** Supabase Postgres schema (`vizchsgiwcyzqlscuusy`), migrations, covering FK indexes, `(select auth.uid())` RLS policies, atomic RPCs, Realtime publications.
- **Rules:** No overlapping permissive `SELECT` policies (`FOR ALL` + `FOR SELECT`), `search_path = public` on `security definer` functions, verify via `supabase_mcp:get_advisors`.
