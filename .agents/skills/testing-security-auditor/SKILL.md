---
name: testing-security-auditor
description: Delegate unit tests, typecheck, static export build, RLS/secret audits, and Supabase advisor checks to testing-security-auditor via /testing-security-auditor.
---

# `/testing-security-auditor`

1. If `testing-security-auditor` is not yet defined in this session, call `define_subagent` (`Name: "testing-security-auditor"`, `EnableWriteTools: true`, `EnableMCPTools: true`) using `.agents/agents/testing-security-auditor.md`.
2. Call `invoke_subagent` (`TypeName: "testing-security-auditor"`, `Role: "Testing & Security Auditor"`) with the user's request.
3. Stop calling tools until the subagent reports back, then summarize its verified findings.
