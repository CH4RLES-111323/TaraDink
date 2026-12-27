---
name: backend-engineer
description: Delegate Supabase API client, Auth, Realtime, Club RSVP/Invites, and offline sync tasks to the backend-engineer subagent via /backend-engineer.
---

# `/backend-engineer`

1. If `backend-engineer` is not yet defined in this session, call `define_subagent` (`Name: "backend-engineer"`, `EnableWriteTools: true`, `EnableMCPTools: true`) using `.agents/agents/backend-engineer.md`.
2. Call `invoke_subagent` (`TypeName: "backend-engineer"`, `Role: "Backend Engineer"`) with the user's request.
3. Stop calling tools until the subagent reports back, then summarize its verified changes.
