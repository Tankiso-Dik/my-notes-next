# My Notes (Next.js + Proxy)

## Run locally

- Install deps: `npm install`
- Create `.env.local` with:
  - `BASEROW_TOKEN=your_token`
  - `BASEROW_TABLE_ID=your_table_id`
  - `NEXT_PUBLIC_BASEROW_TABLE_ID=your_table_id`
  - `BASEROW_URL=https://api.baserow.io/api`
- Dev: `npm run dev`

The app calls `/api/baserow/...` which proxies to Baserow and injects the token server-side, so it never appears in the browser network tab.

## Deploy to Vercel

1. Push this folder to a repo.
2. Import into Vercel as a Next.js project.
3. Set Environment Variables in Vercel (Project Settings → Environment Variables):
   - `BASEROW_TOKEN`
   - `BASEROW_TABLE_ID`
   - `NEXT_PUBLIC_BASEROW_TABLE_ID`
   - `BASEROW_URL` (default `https://api.baserow.io/api`)
4. Deploy. The `/api/baserow` route runs server-side and forwards Baserow requests (token never exposed to the browser).
5. Post-deploy checklist:
   - Open `/api/health` → should return `{ ok: true }`.
   - Confirm `/api/baserow/...` calls succeed (200s) and token is not visible in the browser.
   - UI loads the tree; CRUD + autosave + move still work.

## Notes

- UI matches the Vite version: tree, CRUD, move modal, markdown editor with debounced autosave.
- All client requests hit the proxy at `/api/baserow` and never include the token.
- During dev, proxy logs each request to the console.
