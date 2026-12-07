# Dominova — Sales Lead Tracking, Employee & Revenue Platform

A production-ready internal Sales Lead Tracking, Employee Management, and Revenue Management platform built with React, TypeScript, Tailwind CSS, and Supabase, configured for Vercel deployment.

## Architecture & Modules

- **Authentication & Role-Based Access (`src/features/auth`)**: Supabase Auth with `admin`, `higher_official`, and `employee` roles, plus server-side PIN verification (`supabase/functions/verify-pin`) with rate limiting and lockout.
- **Employee Management (`src/features/employees`)**: Admin-only employee provisioning (`supabase/functions/create-employee`), reporting hierarchy, status management (`active`, `inactive`, `archived`), and safe deletion checks.
- **Excel Lead Import (`src/features/leads/components/ImportWizard.tsx`)**: Drag-and-drop `.xlsx`/`.xls`/`.csv` parsing, column mapping, validation, duplicate detection (normalized phone + organization name), batch chunked insert, and downloadable error report.
- **Lead Allocation (`src/features/leads/components/AllocationInterface.tsx`)**: Bulk and manual lead distribution via transactional RPC (`allocate_leads_tx` / `reassign_lead_tx`) with configurable batch limits and full assignment history.
- **Employee Lead Workspace (`src/features/leads/pages/LeadDetailPage.tsx`)**: Clickable Google Business Profile link button, client response status, interest tracking (Yes/No + 10–100%), multi-select service interest (`service_catalog` + Other), sample status, INR quoted price, timestamped notes, and activity log.
- **Follow-ups & Sales Pipeline (`src/features/followups`, `src/features/pipeline`)**: Follow-up scheduling/reminders (Today, Upcoming, Overdue, Completed) and drag-and-drop Kanban + Table sales pipeline.
- **Advance Payments, Deals & Projects (`src/features/payments`, `src/features/deals`, `src/features/projects`)**: Advance payment submission with proof upload, Admin verification queue (`verify_payment_tx`), deal balance tracking, project completion tracking (`update_project_progress_tx`), and configurable 10% post-completion calculation (`financial_adjustments`).
- **Admin Dashboard, Analytics, Reports & Settings (`src/features/dashboard`, `src/features/analytics`, `src/features/reports`, `src/features/settings`)**: Real-time KPIs, Recharts analytics, Excel/CSV exports, Realtime notifications, Service Catalog management, Higher Official PIN configuration, and Audit Logs.

## Setup & Deployment

### 1. Supabase Setup
1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Run the SQL migrations in order in the Supabase SQL Editor (or via `supabase db push`):
   - `supabase/migrations/00001_initial_schema.sql`
   - `supabase/migrations/00002_rls_policies.sql`
   - `supabase/migrations/00003_functions_and_storage.sql`
3. Deploy the Edge Functions (`supabase functions deploy verify-pin` and `supabase functions deploy create-employee`).
4. Create your first Admin user in Supabase Auth, then set their `role` to `'admin'` in `public.profiles`.

### 2. Local Development
1. Copy `.env.example` to `.env.local` and set:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
2. Run:
   ```bash
   npm install
   npm run dev
   ```

### 3. Vercel Deployment
1. Import the repository into Vercel.
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
3. Deploy (`vercel.json` is preconfigured for SPA routing and security headers).
