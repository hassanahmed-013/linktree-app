# LinkHub Project — Folder & File Guide

This document explains **what every folder and file does** in this project, and **how they work together step by step**.

---

## Table of Contents

1. [How the app works (big picture)](#1-how-the-app-works-big-picture)
2. [Root config files](#2-root-config-files)
3. [`app/` — Pages, API routes, layouts](#3-app--pages-api-routes-layouts)
4. [`components/` — Reusable UI](#4-components--reusable-ui)
5. [`lib/` — Business logic & helpers](#5-lib--business-logic--helpers)
6. [`src/` — Page builder module (TypeScript)](#6-src--page-builder-module-typescript)
7. [`scripts/` — Dev utilities](#7-scripts--dev-utilities)
8. [Folder tree (quick reference)](#8-folder-tree-quick-reference)

---

## 1. How the app works (big picture)

This is a **Linktree-style SaaS** built with **Next.js 14 App Router**, **Supabase** (auth + database), and **Cloudinary** (image uploads).

### Step-by-step: what happens when someone visits your site

```
User opens a URL
       │
       ▼
middleware.js          ← Checks auth cookies, protects /dashboard & /settings
       │
       ▼
app/layout.js          ← Wraps every page (fonts, Providers, global CSS)
       │
       ▼
app/[route]/page.js    ← Server Component loads data from Supabase
       │
       ▼
*Client.jsx            ← Client Component handles forms, clicks, animations
       │
       ▼
lib/*                  ← Shared helpers (auth, profiles, links, analytics)
       │
       ▼
Supabase / Cloudinary  ← Database, auth, file storage
```

### Main user flows

| Flow | Path | What happens |
|------|------|--------------|
| **Landing** | `/` | Home page loads templates, shows marketing sections |
| **Sign up / Sign in** | `/register`, `/login` | Supabase auth, redirect to dashboard |
| **Dashboard** | `/dashboard` | User manages links, theme, analytics |
| **Public profile** | `/username` | Visitors see user's link page |
| **Page editor** | `/dashboard/editor` | Visual page builder (TypeScript module) |
| **Admin** | `/admin-panel/*` | Super-admin manages users, templates, reports |
| **API** | `/api/*` | Server endpoints for auth, tracking, uploads |

---

## 2. Root config files

| File | Purpose |
|------|---------|
| `package.json` | Project name, npm scripts (`dev`, `build`, `start`), dependencies |
| `next.config.js` | Next.js settings (Cloudinary images, dev cache off for OneDrive) |
| `tailwind.config.js` | Tailwind CSS theme, colors, plugins |
| `postcss.config.js` | PostCSS pipeline for Tailwind |
| `tsconfig.json` | TypeScript config (used by `src/` page-builder module) |
| `middleware.js` | Runs on every request — session refresh, route protection |
| `AGENTS.md` / `CLAUDE.md` | AI coding rules for this repo |

---

## 3. `app/` — Pages, API routes, layouts

The `app/` folder is the **heart of Next.js App Router**. Each folder = a URL segment. A `page.js` file = the page content.

> **Route groups** like `(auth)` organize files **without changing the URL**.  
> `app/(auth)/login/page.js` still serves `/login`, not `/auth/login`.

---

### `app/layout.js`
- **Root layout** for the entire site
- Loads `globals.css`, Inter font, and wraps children in `<Providers>`
- Sets site metadata (title, description)

### `app/globals.css`
- Global Tailwind styles and CSS variables

### `app/page.js`
- **Home page** (`/`)
- Checks if user is logged in, loads public templates
- Renders marketing sections: hero, features, pricing, footer

---

### `app/(auth)/` — Authentication pages (route group)

Grouped together for organization. URLs stay the same.

| File | URL | What it does |
|------|-----|--------------|
| `(auth)/login/page.js` | `/login` | Server: redirects if already logged in |
| `(auth)/login/LoginClient.jsx` | — | Client: email/password form, Supabase sign-in |
| `(auth)/register/page.js` | `/register` | Server: redirects logged-in users to dashboard |
| `(auth)/register/RegisterClient.jsx` | — | Client: sign-up form, email confirmation |
| `(auth)/forgot-password/page.js` | `/forgot-password` | Client: sends password reset email |
| `(auth)/reset-password/page.js` | `/reset-password` | Client: sets new password from email link |

**Login flow step by step:**
1. User visits `/login`
2. `page.js` checks session → if logged in, redirect to `/dashboard`
3. `LoginClient.jsx` submits credentials to Supabase
4. On success → redirect to `/dashboard`

---

### `app/auth/callback/`

| File | URL | What it does |
|------|-----|--------------|
| `auth/callback/route.js` | `/auth/callback` | OAuth / email confirmation handler — exchanges code for session, redirects to dashboard |

> Keep this at `app/auth/callback` (not inside `(auth)`) so the URL stays `/auth/callback`.

---

### `app/dashboard/` — User dashboard

| File | URL | What it does |
|------|-----|--------------|
| `dashboard/page.js` | `/dashboard` | Server: loads user profile, links, templates |
| `dashboard/DashboardClient.jsx` | — | Client: link management, theme picker, analytics preview |
| `dashboard/loading.js` | — | Loading skeleton while page loads |
| `dashboard/error.js` | — | Error boundary for dashboard |
| `dashboard/editor/page.tsx` | `/dashboard/editor` | Server: auth check, loads page document |
| `dashboard/editor/EditorPageClient.tsx` | — | Client: mounts the page builder from `src/modules/page-builder` |

**Dashboard flow step by step:**
1. User visits `/dashboard`
2. `middleware.js` ensures they have a session
3. `page.js` fetches profile + links from Supabase
4. `DashboardClient.jsx` renders editable link list, theme, share tools

---

### `app/settings/`

| File | URL | What it does |
|------|-----|--------------|
| `settings/page.js` | `/settings` | Server: requires login, loads profile |
| `settings/SettingsClient.jsx` | — | Client: username, avatar, account settings |

---

### `app/[username]/` — Public profile pages

| File | URL | What it does |
|------|-----|--------------|
| `[username]/page.js` | `/yourname` | Server: fetches profile + links by username |
| `[username]/ProfileClient.jsx` | — | Client: renders public link page with theme |
| `[username]/loading.js` | — | Loading state |

**Public profile flow:**
1. Visitor opens `yoursite.com/john`
2. `page.js` looks up `john` in Supabase `profiles` table
3. Loads their links, theme, social icons
4. `ProfileClient.jsx` renders the styled page
5. Click tracking goes to `/api/track-click`

---

### Marketing pages

| Folder | URL | Files | Purpose |
|--------|-----|-------|---------|
| `learn/` | `/learn` | `page.js`, `LearnClient.jsx`, `loading.js`, `error.js` | Educational / tutorial content |
| `templates/` | `/templates` | `page.js`, `TemplatesClient.jsx`, `loading.js`, `error.js` | Browse design templates |
| `marketplace/` | `/marketplace` | `page.js`, `MarketplaceClient.jsx`, `loading.js`, `error.js` | Integrations marketplace |
| `pricing/` | `/pricing` | `page.js`, `PricingClient.jsx`, `loading.js`, `error.js` | Pricing plans |
| `products/` | `/products` | `page.js`, `ProductsClient.jsx`, `loading.js`, `error.js` | Product features page |

Each marketing page follows the same pattern:
- `page.js` — Server Component (loads data)
- `*Client.jsx` — Client Component (interactivity)
- `loading.js` / `error.js` — UX states

---

### `app/admin-panel/` — Super admin console

Protected by `verifySuperAdmin()` in the layout.

| File / Folder | URL | What it does |
|---------------|-----|--------------|
| `admin-panel/layout.js` | — | Sidebar nav, admin auth check |
| `admin-panel/page.js` | `/admin-panel` | Admin dashboard overview |
| `admin-panel/users/` | `/admin-panel/users` | Manage user accounts |
| `admin-panel/templates/` | `/admin-panel/templates` | Manage platform templates |
| `admin-panel/link-presets/` | `/admin-panel/link-presets` | Manage link icon presets |
| `admin-panel/blacklist/` | `/admin-panel/blacklist` | Shadow-ban / blacklist users |
| `admin-panel/reports/` | `/admin-panel/reports` | User-submitted profile reports |
| `admin-panel/analytics/` | `/admin-panel/analytics` | Platform-wide analytics |

Each sub-page has:
- `page.js` — Server entry
- `*AdminClient.jsx` — Admin UI with tables, actions

---

### `app/api/` — Backend API routes

Each `route.js` inside a folder = one HTTP endpoint.

| Route | Method | Purpose |
|-------|--------|---------|
| `api/auth/login/route.js` | POST | Server-side login (form POST redirect) |
| `api/auth/register/route.js` | POST | Server-side registration |
| `api/auth/signout/route.js` | GET/POST | Clears session cookies |
| `api/check-username/route.js` | GET | Check if username is available |
| `api/upload-avatar/route.js` | POST | Upload profile photo to Cloudinary |
| `api/apply-template/route.js` | POST | Apply a template to user profile |
| `api/track-view/route.js` | POST | Record profile page view |
| `api/track-click/route.js` | POST | Record link click |
| `api/report-profile/route.js` | POST | Submit abuse report |
| `api/admin/health/route.js` | GET | Admin system health check |

**API flow example (track click):**
1. Visitor clicks a link on public profile
2. Client sends POST to `/api/track-click`
3. Route validates request, inserts row in Supabase
4. Returns success — user is redirected to destination URL

---

### `app/actions/`

| File | Purpose |
|------|---------|
| `actions/auth.js` | Server Actions (`'use server'`) for login/logout from forms |

Server Actions run on the server when called from Client Components — alternative to API routes.

---

## 4. `components/` — Reusable UI

Shared React components used across multiple pages. **Not tied to a single route.**

### Root-level components

| File | Purpose |
|------|---------|
| `Providers.jsx` | Wraps app with toast notifications, theme context |
| `AuthShell.jsx` | Shared layout wrapper for login/register pages |
| `AddLinkForm.jsx` | Form to add a new link in dashboard |
| `LinkCard.jsx` | Single link display card |
| `LinkIcon.jsx` | Renders social/platform icons |
| `LinkPresetPicker.jsx` | Picker for link icon presets |
| `ThemePicker.jsx` | Theme selection UI |
| `ThemeCustomizer.jsx` | Advanced theme customization |
| `AnalyticsChart.jsx` | User analytics chart (Recharts) |
| `AdminAnalyticsChart.jsx` | Admin-level analytics chart |
| `ShareModal.jsx` | Share profile QR / link modal |
| `EmbedFrame.jsx` | Embeds external content (YouTube, etc.) |
| `SignOutButton.jsx` | Logout button |
| `SocialIconForm.jsx` | Form for social media links |
| `HomeHeroCta.jsx` | Home page call-to-action buttons |
| `HomeNavbar.jsx` | Simplified navbar for home |
| `PageTransition.jsx` | Page transition animations |
| `FadeInMessage.jsx` | Animated error/success messages |
| `ProfileSkeleton.jsx` | Loading skeleton for profiles |

### `components/marketing/`

Marketing site UI — landing page, nav, hero, pricing, footer.

| File | Purpose |
|------|---------|
| `SiteNavbar.jsx` / `SiteNavbarClient.jsx` | Main site navigation |
| `NavMegaMenu.jsx` | Dropdown mega menu |
| `HomeHero.jsx` | Hero section on home page |
| `MarketingHero.jsx` | Reusable hero for sub-pages |
| `MarketingShell.jsx` | Layout wrapper for marketing pages |
| `MarketingBackground.jsx` | Animated background |
| `FeaturesGrid.jsx` | Feature cards grid |
| `FeatureCard.jsx` | Single feature card |
| `ProductFeatures.jsx` | Product feature list |
| `PricingCards.jsx` / `PricingPlansGrid.jsx` | Pricing display |
| `PricingComparison.jsx` | Plan comparison table |
| `TemplatesPreviewStrip.jsx` | Template carousel on home |
| `TemplatePhonePreview.jsx` | Phone mockup for templates |
| `TemplatesPageClient.jsx` | Templates page client UI |
| `MarketplaceTeaser.jsx` | Marketplace preview on home |
| `MarketplaceGrid.jsx` / `MarketplacePageClient.jsx` | Marketplace UI |
| `ApplyTemplateButton.jsx` | Button to apply a template |
| `LandingFooter.jsx` | Site footer with links |
| `ScrollReveal.jsx` | Scroll-triggered animations |
| `MotionLink.jsx` | Animated Next.js Link |
| `MarketingLoading.jsx` / `MarketingError.jsx` | Loading & error states |

### `components/dashboard/`

| File | Purpose |
|------|---------|
| `DraggablePreviewLinks.jsx` | Drag-and-drop link reordering preview |

### `components/marketplace/`

| File | Purpose |
|------|---------|
| `SocialLinksGrid.jsx` | Grid of social integrations |
| `EmbedIntegrationCard.jsx` | Card for embed-type integrations |

### `components/admin/`

| File | Purpose |
|------|---------|
| `AdminDashboardLive.jsx` | Live stats on admin dashboard |

---

## 5. `lib/` — Business logic & helpers

Server-safe utilities imported by pages, API routes, and components. **No React UI here.**

### Core files

| File | Purpose |
|------|---------|
| `auth.js` | `getSessionUser()`, `requireAuth()` — session helpers for Server Components |
| `profile.js` | Load authenticated user's profile from Supabase |
| `profile-public.js` | Sanitize profile data for public display |
| `profile-url.js` | Build public profile URLs |
| `links.js` | Link CRUD helpers, filter public links |
| `themes.js` | Theme definitions and helpers |
| `theme-settings.js` | User theme customization settings |
| `templates.js` | Template loading and application |
| `platform-templates.js` | Built-in platform template catalog |
| `builtin-template-names.js` | List of default template names |
| `analytics.js` | Server-side analytics queries |
| `analytics-client.js` | Client-side analytics tracking helpers |
| `analytics-charts.js` | Chart data formatting |
| `marketing-data.js` | Static marketing page content |
| `marketing-pages.js` | Marketing page metadata |
| `pricing-plans.js` | Pricing tier definitions |
| `marketplace-integrations.js` | Marketplace integration catalog |
| `embed-types.js` | Supported embed types (YouTube, Spotify, etc.) |
| `adminCheck.js` | `verifySuperAdmin()` — admin access guard |
| `admin-health.js` | Admin health check logic |
| `cloudinary.js` | Cloudinary upload helpers |
| `qr-download.js` | QR code generation for profile sharing |
| `utils.js` | General utility functions |
| `timeout.js` | Promise timeout wrapper |

### `lib/supabase/` — Database & auth clients

| File | Purpose |
|------|---------|
| `client.js` | Browser Supabase client (Client Components) |
| `server.js` | Server Supabase client (Server Components, API routes) |
| `service.js` | Service-role client (admin operations, bypasses RLS) |
| `auth.js` | Auth-specific Supabase helpers |
| `middleware.js` | Supabase session refresh for middleware |
| `route-handler.js` | Helper for API route Supabase setup |

### `lib/api/` — API utilities

| File | Purpose |
|------|---------|
| `validate-request.js` | Request body validation (Zod schemas) |
| `error-response.js` | Standardized API error responses |

### `lib/security/`

| File | Purpose |
|------|---------|
| `rate-limit.js` | Rate limiting for API routes |
| `sanitize.js` | Input sanitization |

### `lib/validation/`

| File | Purpose |
|------|---------|
| `schemas.js` | Zod validation schemas for forms and API |

---

## 6. `src/` — Page builder module (TypeScript)

A self-contained **visual page editor** used at `/dashboard/editor`. Written in TypeScript with Zustand state management.

### `src/components/ui/`

Shadcn-style UI primitives used by the page builder:

| File | Purpose |
|------|---------|
| `button.tsx` | Button component |
| `input.tsx` | Input field |
| `label.tsx` | Form label |
| `badge.tsx` | Badge/tag |
| `tabs.tsx` | Tab navigation |
| `separator.tsx` | Visual divider |
| `scroll-area.tsx` | Scrollable container |

### `src/lib/`

| File | Purpose |
|------|---------|
| `utils.ts` | `cn()` className merge helper (Tailwind) |

### `src/modules/page-builder/`

The main page builder module. See also `ARCHITECTURE.md` inside this folder.

| Folder / File | Purpose |
|---------------|---------|
| `index.ts` | Public exports for the module |
| `ARCHITECTURE.md` | Detailed technical architecture doc |
| **components/editor/** | |
| `PageBuilderShell.tsx` | Main editor shell — layout of all panels |
| `EditorCanvas.tsx` | Drag-and-drop canvas (dnd-kit + react-rnd) |
| `ComponentLibrarySidebar.tsx` | Block palette — add new blocks |
| `PropertiesPanel.tsx` | Edit selected block properties |
| `ThemeEditorPanel.tsx` | Edit page theme colors/fonts |
| `EditorToolbar.tsx` | Top toolbar (save, undo, preview) |
| **hooks/** | |
| `use-page-builder.ts` | Main hook connecting store to UI |
| `use-autosave.ts` | Auto-saves document every 2 seconds |
| `use-realtime-sync.ts` | Supabase realtime sync |
| **store/** | |
| `page-builder-store.ts` | Zustand store (document, history, UI state) |
| **registry/** | |
| `block-registry.ts` | Register block types (text, image, button, etc.) |
| `defaults.ts` | Default block content and styles |
| **services/** | |
| `page-document.service.ts` | Load/save page documents to Supabase |
| **types/** | |
| `document.ts` | Page document type definitions |
| `blocks.ts` | Block type definitions |
| `editor.ts` | Editor UI state types |
| `theme.ts` | Theme type definitions |

**Page builder flow step by step:**
1. User opens `/dashboard/editor`
2. `EditorPageClient.tsx` mounts `<PageBuilderShell />`
3. Document loads from Supabase via `page-document.service.ts`
4. User drags blocks onto `EditorCanvas`
5. Changes stored in Zustand store
6. `use-autosave.ts` saves to Supabase every 2 seconds
7. Public profile can render the saved page document

---

## 7. `scripts/` — Dev utilities

| File | Purpose |
|------|---------|
| `clean-next-cache.js` | Deletes `.next` cache (fixes stale build issues) |
| `kill-port.js` | Kills process on port 3000 before dev restart |
| `elevate-test.js` | Test script for admin elevation |
| `fetch-profiles.js` | Utility to fetch profiles from Supabase |

Used by npm scripts in `package.json`:
- `npm run dev` → cleans cache, starts dev server
- `npm run dev:fresh` → kills port 3000, cleans cache, starts dev

---

## 8. Folder tree (quick reference)

```
linktree/
├── app/                          ← Next.js App Router (pages + API)
│   ├── layout.js                 ← Root layout
│   ├── globals.css               ← Global styles
│   ├── page.js                   ← Home page (/)
│   │
│   ├── (auth)/                   ← Auth route group (URLs unchanged)
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   │
│   ├── auth/
│   │   └── callback/             ← OAuth callback (/auth/callback)
│   │
│   ├── dashboard/                ← User dashboard
│   │   └── editor/               ← Visual page builder
│   │
│   ├── settings/                 ← Account settings
│   ├── [username]/               ← Public profile pages
│   │
│   ├── learn/                    ← Marketing pages
│   ├── templates/
│   ├── marketplace/
│   ├── pricing/
│   ├── products/
│   │
│   ├── admin-panel/              ← Super admin console
│   │   ├── users/
│   │   ├── templates/
│   │   ├── link-presets/
│   │   ├── blacklist/
│   │   ├── reports/
│   │   └── analytics/
│   │
│   ├── api/                      ← Backend API routes
│   │   ├── auth/
│   │   ├── admin/
│   │   └── ... (track, upload, etc.)
│   │
│   └── actions/
│       └── auth.js               ← Server Actions
│
├── components/                   ← Shared React UI
│   ├── marketing/                ← Landing page components
│   ├── dashboard/                ← Dashboard-specific UI
│   ├── marketplace/              ← Marketplace UI
│   ├── admin/                    ← Admin UI
│   └── *.jsx                     ← Root shared components
│
├── lib/                          ← Business logic & helpers
│   ├── supabase/                 ← Database clients
│   ├── api/                      ← API utilities
│   ├── security/                 ← Rate limit, sanitize
│   └── validation/               ← Zod schemas
│
├── src/                          ← TypeScript modules
│   ├── components/ui/            ← UI primitives
│   ├── lib/                      ← TS utilities
│   └── modules/page-builder/     ← Visual page editor
│
├── scripts/                      ← Dev utility scripts
├── middleware.js                 ← Auth & route protection
├── next.config.js
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── package.json
```

---

## Where to put new code?

| You are building… | Put it in… |
|-------------------|-----------|
| A new page (e.g. `/about`) | `app/about/page.js` |
| Auth-related pages (same URLs) | `app/(auth)/your-page/` |
| A URL that must stay `/auth/...` | `app/auth/your-route/` |
| An API endpoint | `app/api/your-endpoint/route.js` |
| Reusable UI used on many pages | `components/` |
| Database/auth helper (no UI) | `lib/` |
| A big feature module | `src/modules/your-feature/` |
| Admin-only page | `app/admin-panel/your-section/` |

---

*Last updated: after auth pages were moved into `app/(auth)/` route group.*
