# Backend Engineer (`backend-engineer`)

- **Scope:** `src/lib/supabase/api.ts`, Auth session lifecycle, Realtime subscriptions, Club RSVP/Invite logic, offline-to-online sync queue.
- **Rules:** Browser-safe Supabase client only (`NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`), graceful `localStorage` fallback when offline or in Guest mode.
