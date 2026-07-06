# Clean Schema Migration Guide

This guide explains **what to run on Supabase** for the production-ready schema (migrations `020`–`022`).

---

## Do you need to run this on Supabase?

**Yes.** The app reads/writes these tables in Supabase. SQL migrations must be executed in your Supabase project SQL Editor (or via Supabase CLI).

---

## What to run (important)

### If you already ran migrations `001`–`019` (existing project)

Run **only these three files**, in order:

| Step | File | Purpose |
|------|------|---------|
| 1 | `supabase/migrations/020_clean_schema_foundation.sql` | New tables: `media`, `themes`, `social_platforms`, `plans`, `subscriptions`, etc. |
| 2 | `supabase/migrations/021_clean_schema_migrate_data.sql` | Moves data from old tables, renames `page_documents` → `profile_documents`, `analytics` → `analytics_events` |
| 3 | `supabase/migrations/022_clean_schema_rls_functions.sql` | RLS policies, updated triggers, `record_profile_view` RPC, backward-compat `analytics` view |
| 4 | `supabase/migrations/023_theme_admin_fields.sql` | Theme builder: `status`, `background_type`, `background_config` |

**Do NOT re-run `001`–`019`** if your database already has them.

### If this is a brand-new Supabase project

Run **all migrations in order** from `001_schema.sql` through `022_clean_schema_rls_functions.sql`.

---

## How to run (Supabase Dashboard)

1. Open [Supabase Dashboard](https://supabase.com) → your project.
2. Go to **SQL Editor** → **New query**.
3. Copy the full contents of `020_clean_schema_foundation.sql` → **Run**.
4. Repeat for `021_clean_schema_migrate_data.sql`.
5. Repeat for `022_clean_schema_rls_functions.sql`.

Each step should end with **Success. No rows returned.** (or similar).

---

## What changes after migration

| Before | After |
|--------|-------|
| `platform_templates` | `themes` (+ `theme_categories`) |
| `page_documents` | `profile_documents` |
| `analytics` | `analytics_events` (read view `analytics` kept for compatibility) |
| `social_links` | `social_profiles` + `social_platforms` |
| `profiles.is_premium` only | `plans` + `subscriptions` (one-way FK) |
| URL strings for avatars | `media` table + `avatar_media_id` (URLs kept during transition) |

---

## Verify migration succeeded

Run in SQL Editor:

```sql
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN (
    'themes', 'media', 'social_profiles', 'profile_documents',
    'analytics_events', 'plans', 'subscriptions', 'template_documents'
  )
ORDER BY table_name;
```

You should see all 8 tables.

```sql
SELECT COUNT(*) AS theme_count FROM themes;
SELECT COUNT(*) AS event_count FROM analytics_events;
```

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `relation "platform_templates" does not exist` on 021 | You already migrated — safe to skip 021 or re-run; the migration checks for table existence. |
| `relation "page_documents" does not exist` | Already renamed to `profile_documents` — OK. |
| `relation "page_builder_templates" does not exist` | Run migration `016_page_builder_documents.sql` first. |
| App shows no themes | Confirm `themes` has rows: `SELECT name FROM themes LIMIT 5;` |
| Analytics not counting | Re-run `022` to refresh `record_profile_view` function. |

---

## Schema reference

See `docs/linktree-schema.md` for the full target data model.
