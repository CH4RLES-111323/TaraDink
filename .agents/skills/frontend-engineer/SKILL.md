---
name: frontend-engineer
description: Delegate UI, Coastal Court styling, Figma parity, and PWA frontend tasks to the frontend-engineer subagent via /frontend-engineer.
---

# `/frontend-engineer`

1. If `frontend-engineer` is not yet defined in this session, call `define_subagent` (`Name: "frontend-engineer"`, `EnableWriteTools: true`, `EnableMCPTools: false`) using `.agents/agents/frontend-engineer.md`.
2. Call `invoke_subagent` (`TypeName: "frontend-engineer"`, `Role: "Frontend Engineer"`) with the user's request.
3. Stop calling tools until the subagent reports back, then summarize its verified changes.
