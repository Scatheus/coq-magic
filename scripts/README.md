# Scripts

## Seed Glovo menu (`seed-glovo-menu.js`)

Inserts all items from `glovoapp (2).csv` into the Supabase `menu_items` table.

### One-time setup

1. **Get your Supabase service role key**  
   Supabase Dashboard → your project → **Settings** → **API** → under "Project API keys" copy the **`service_role`** key (secret). Do not commit it.

2. **Create or edit `.env`** in the project root (same folder as `package.json`). Add:
   ```env
   REACT_APP_SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...your-service-role-key
   ```
   If `REACT_APP_SUPABASE_URL` is already in `.env.development`, the script will load it. You can put **only** `SUPABASE_SERVICE_ROLE_KEY` in `.env` and leave the rest in `.env.development`.  
   File `.env` is gitignored; do not commit it.

### Run

```bash
npm run seed-glovo
```

To clear existing menu items before inserting (uses service role):

```bash
# Windows PowerShell
$env:CLEAR_MENU="1"; node scripts/seed-glovo-menu.js
```

To only test parsing (no Supabase, no insert):

```bash
$env:DRY_RUN="1"; node scripts/seed-glovo-menu.js
```

After seeding, you can remove `SUPABASE_SERVICE_ROLE_KEY` from `.env` if you want.
