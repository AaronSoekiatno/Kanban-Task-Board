# Kanban task board (internship assessment)

React + Vite + TypeScript + Supabase + TanStack Query + Tailwind + dnd-kit.

## Prereqs

- Node.js 20+
- A [Supabase](https://supabase.com) project

## Supabase setup

1. Create a project and copy the **Project URL** and **anon public** key.
2. **Enable anonymous sign-in:** Authentication → Providers → **Anonymous** → enable.
3. Apply the database migration (SQL Editor → paste contents of `supabase/migrations/20250325000000_tasks_rls.sql` → Run)

4. Create `.env` file in project root:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

## Run locally

```bash
npm install
npm run dev
```

Guest users are signed in anonymously; RLS policies ensure each user can only see their own tasks.

## Scripts

- `npm run dev` — Vite dev server
- `npm run build` — Production build
- `npm run lint` — ESLint

## Deployment on Vercel

This project is a Vite single-page app. Deploy it as a static site build.

### Vercel project settings

1. Framework preset: **Vite**
2. Build command: `npm run build`
3. Output directory: `dist`
4. (Recommended) Node version: **20**

### Environment variables (Vercel dashboard)

Set these environment variables in your Vercel project:

- `VITE_SUPABASE_URL` = your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key

Notes:
- Do not commit `.env` to GitHub.
- Vercel does not use your local `.env` file automatically; you must set variables in the dashboard.

### Local development and deployment workflow

1. Local dev:
   - `npm install`
   - `npm run dev`
2. Production verification (before pushing):
   - `npm run lint`
   - `npm run build`
3. Deploy:
   - Connect your GitHub repo to Vercel
   - Trigger a new deployment after the above checks pass
