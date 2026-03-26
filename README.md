# Kandan — Kanban board (internship assessment)

React + Vite + TypeScript + Supabase + TanStack Query + Tailwind + dnd-kit.

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project

## Supabase setup

1. Create a project and copy the **Project URL** and **anon public** key.
2. **Enable anonymous sign-in:** Authentication → Providers → **Anonymous** → enable.
3. Apply the database migration (SQL Editor → paste contents of `supabase/migrations/20250325000000_tasks_rls.sql` → Run), or use the CLI:

   ```bash
   npx supabase link
   npx supabase db push
   ```

4. Create `.env` in the project root:

   ```env
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```

## Run locally

```bash
npm install
npm run dev
```

Guest users are signed in anonymously; Row Level Security ensures each user only sees their own tasks.

## Scripts

- `npm run dev` — Vite dev server
- `npm run build` — Production build
- `npm run lint` — ESLint
