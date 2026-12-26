# TaraDink

Mobile-first pickleball PWA for social open play, `0-0-2` live scoring, friendly bet-game ledgers, and 9:16 IG/FB Story share cards.

## Deployment (Cloudflare Pages via GitHub)
- **Production:** Automatically deployed to `https://taradink.pages.dev` on merge/push to `main`.
- **Previews:** Automatically deployed by Cloudflare Pages for every feature branch push or pull request.
- **Build command:** `npm run build`
- **Build output directory:** `out`
- Do **not** use `wrangler deploy` or recreate a Cloudflare Worker.

## Local Development
```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
