# Connecting Noise Storefront to Supabase

## 1. Create a Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Go to **Project Settings → API** and copy:
   - **Project URL** (`https://<ref>.supabase.co`)
   - **anon public key**

## 2. Configure Environment Variables
Fill in `.env` at the project root (created from `.env.example`, ignored by git):

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_PUBLIC_KEY
VITE_DEFAULT_THEME=christmas
```

> Never put `SUPABASE_SERVICE_ROLE_KEY` in `.env` with a `VITE_` prefix — Vite exposes `VITE_*` variables to the browser.

## 3. Run the SQL Files
In **Supabase Dashboard → SQL Editor → New Query**, run these in order:

1. `supabase/schema.sql` — creates all 15 tables, indexes, triggers (`handle_new_user` auto-creates profile + settings + 50 welcome Noise Coins), `is_admin()`, and Row Level Security (RLS) policies.
2. `supabase/seed.sql` — populates the 6 categories, 6 promo codes (including `XMAS15`), 22 products, and 6 initial reviews.

To regenerate `supabase/seed.sql` after editing `src/data/products.js`:
```bash
node scripts/generate-supabase-seed.mjs
```

## 4. Promote Your Admin Account
1. Register your account via **Supabase Auth** (or your app signup flow).
2. Run in SQL Editor:
```sql
update public.profiles set role = 'admin' where email = 'admin@noise.in';
```

## 5. Install the JS Client (when ready to wire up queries)
```bash
npm install @supabase/supabase-js
```
Then initialize with:
```js
import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

Restart `npm run dev` after editing `.env` so Vite loads the new variables.
