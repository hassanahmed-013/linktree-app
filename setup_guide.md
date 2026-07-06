# Supabase Linktree Setup & Admin Guide

This guide details step-by-step instructions on how to set up your project database, configure auth, run the application locally, and access both the creator dashboard and the system admin console.

---

## 1. Setting Up Supabase Database

You need to execute the schema setup scripts in your Supabase dashboard to create the tables, triggers, policies, and helper functions.

### Step 1: Run the Primary Schema
1. Open your **Supabase Dashboard** (https://supabase.com).
2. Select your project.
3. On the left sidebar, click on **SQL Editor** (represented by a query terminal icon `SQL`).
4. Click **New Query** -> **New Blank Query**.
5. Copy the contents of `supabase/migrations/001_schema.sql` from your workspace, paste it into the editor, and click **Run**.
6. You should see a success message: `"Success. No rows returned."`

### Step 2: Run the Admin Control Setup
1. Create a new blank query in the SQL Editor.
2. Copy the contents of `supabase/migrations/002_admin_setup.sql` from your workspace, paste it, and click **Run**.
3. This creates the administrative columns (`role`, `is_banned`, `is_verified`), establishes security definer routines, and configures policies.

### Step 3: Run the Username Cascade Trigger
1. Create a new blank query in the SQL Editor.
2. Copy the contents of `supabase/migrations/003_username_cascade.sql` from your workspace, paste it, and click **Run**.
3. This sets up an automatic trigger to cascade `username` modifications on the `profiles` table to the `analytics` table, ensuring user analytics history is preserved when changing usernames in settings.

### Step 4: Run the Content Moderation Setup
1. Create a new blank query in the SQL Editor.
2. Copy the contents of `supabase/migrations/004_moderation.sql` from your workspace, paste it, and click **Run**.
3. This adds the `status` column check constraint, sets up the `blacklisted_domains` and `profile_reports` tables, secures them with RLS policies, and updates user administration listing procedures.

### Step 5: Run the Marketplace Analytics RPC
1. Create a new blank query in the SQL Editor.
2. Copy the contents of `supabase/migrations/005_marketplace_rpc.sql` from your workspace, paste it, and click **Run**.
3. This defines a Postgres RPC function to count views per user from the `analytics` table, which prevents marketplace listing crashes and improves aggregation speeds.

### Step 6: Run the Dynamic Platform Templates Migration
1. Create a new blank query in the SQL Editor.
2. Copy the contents of `supabase/migrations/006_platform_templates.sql` from your workspace, paste it, and click **Run**.
3. This creates the `platform_templates` table, sets up RLS policies (public read, super-admin mutate), and seeds the default layout presets (e.g. Minimalist Pearl, Frosted Glassmorphism, Neon Dark Matrix).

### Step 7: Run the Premium Templates & Real Analytics Views Migration
1. Create a new blank query in the SQL Editor.
2. Copy the contents of `supabase/migrations/007_premium_and_analytics.sql` from your workspace, paste it, and click **Run**.
3. This adds `is_premium` to profiles, adds `visitor_hash` and `is_unique` to analytics, and binds a trigger function to block free accounts from activating premium templates and protect the `is_premium` column from self-elevations.

### Steps 8–19 (if not already applied)

Run each file in `supabase/migrations/` from `008` through `019` in numeric order. These add profile views, link presets, page builder, security hardening, and embed link types.

### Step 20: Clean Schema Foundation (required for production schema)

1. Create a new blank query in the SQL Editor.
2. Copy and run `supabase/migrations/020_clean_schema_foundation.sql`.
3. Creates `media`, `themes`, `social_platforms`, `plans`, `subscriptions`, `template_documents`, `daily_profile_stats`, and related lookup tables.

### Step 21: Clean Schema Data Migration

1. Copy and run `supabase/migrations/021_clean_schema_migrate_data.sql`.
2. Migrates data from legacy tables, renames `page_documents` → `profile_documents`, `analytics` → `analytics_events`.

### Step 22: Clean Schema RLS & Functions

1. Copy and run `supabase/migrations/022_clean_schema_rls_functions.sql`.
2. Applies RLS, updates signup/view triggers, and creates a backward-compatible `analytics` read view.

### Step 23: Theme Admin Builder Fields

1. Copy and run `supabase/migrations/023_theme_admin_fields.sql`.
2. Adds `status` (draft/published/archived), `background_type`, and `background_config` to `themes`.

> **Already on migrations 001–019?** Run **only steps 20–23** — do not re-run earlier migrations.
>
> Full details: see `docs/SCHEMA_MIGRATION.md`.

---

## 2. Environment Configuration

Create a file named `.env.local` in your project root (if it doesn't already exist) and populate it with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

### Where to find these in Supabase:
1. Go to your **Project Settings** (gear icon at the bottom of the left sidebar).
2. Click on **API**.
3. Under **Project API Keys**, copy:
   - **URL** -> Paste as `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public** -> Paste as `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## 3. Running the App Locally

Open your terminal in the project directory (`C:\Users\Hp\OneDrive\Desktop\linktree`) and run:

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

The application will be accessible at: http://localhost:3000

---

## 4. Creator Account Creation & Log In

Since the admin dashboard requires authentication, you need to create an account first.

### Step 1: Sign Up
1. Open http://localhost:3000/register in your browser.
2. Enter your Email Address and Password (min 8 characters).
3. Click **Sign Up**.
4. Once verified/logged in, you will be redirected to http://localhost:3000/dashboard.

### Step 2: Access the User Dashboard
- Access your links, customize background/text/button colors, and view real-time click metrics.
- Changes show up in the **Live Preview** phone frame on the right side of the screen instantly.

---

## 5. Elevating to Super Admin & Admin Panel Access

To protect user safety and access global analytics, you need to elevate an account to `super_admin` in the database.

### Step 1: Elevate User to Admin
1. Open your **Supabase Dashboard**.
2. Click on **Table Editor** (grid icon in the left sidebar).
3. Click on the **profiles** table.
4. Locate the row containing your creator account.
5. Double-click the **role** column for your row (currently reads `'user'`), change it to `'super_admin'`, and press Enter or save.

### Step 2: Access the Admin Panel
1. Navigate to: http://localhost:3000/admin-panel
2. You will be greeted by the **System Control Console** displaying:
   - **Dashboard Overview**: Total Platform Users, Created Links, Views, and Clicks.
   - **User Management**: A searchable list of all users. Click **Verify** to award them a blue checkmark, or click **Ban** to suspend their public profile.
   - **Templates Manager**: Create and delete visual template presets dynamically with background CSS gradients, custom text colors, button shape styles, and premium checkboxes.
3. If a banned user's public page is visited, a suspension notice is shown. If a verified user's page is visited, a blue checkmark is displayed next to their name. Any deleted templates will degrade gracefully on active profiles to default settings without crashing the client.

### Step 3: Access the Templates Manager
1. Navigate to: http://localhost:3000/admin-panel/templates
2. From this dashboard, as a Super Admin, you can:
   - Add new custom platform layouts with color pickers, CSS gradient support, and button corner configurations.
   - Set templates as "Premium Only" (Pro Custom tier).
   - Delete active templates. Profiles using deleted templates will gracefully degrade to standard minimalist styling without throwing rendering errors.
