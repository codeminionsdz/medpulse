# Admin Panel Supabase Integration Plan

## Current Work
The plan to connect the Admin Panel to Supabase for full CRUD operations on quizzes, exams, years, modules; live stats; recent activity; and pending payments with actions has been approved. Updated App.tsx with new admin routes (imports for new pages added, causing temp TS errors until pages created).

## Key Technical Concepts
- Supabase client for direct DB queries (from lib/supabaseClient.ts).
- TanStack Query (React Query) for fetching/mutations with auto-refetch/invalidation.
- Cloudinary for exam file uploads (lib/cloudinary.ts).
- React Router (wouter) for new admin routes.
- Existing schema (supabase_schema.sql) matches requirements; RLS enabled but permissive.
- Admin auth currently password-based; integrate with Supabase user roles.

## Relevant Files and Code
- client/src/pages/admin-dashboard.tsx: Contains mock stats, recent activities, pending payments; quick action buttons. Will replace mocks with queries/mutations.
  - Example mock: const mockStats = { totalStudents: 1247, ... };
- client/src/App.tsx: Routes /admin to AdminPanel (password gate). Added new routes like /admin/years.
  - Updated: <Route path="/admin/years" component={AdminYears} /> etc.
- client/src/components/app-sidebar.tsx: Admin menu stubs (e.g., { title: "Quizzes", url: "/admin/quizzes" }). Make functional.
- client/src/lib/supabaseClient.ts: Ready for use; env vars set.
- client/src/lib/cloudinary.ts: For exam uploads.
- No existing CRUD pages; will create admin-*.tsx.

## Problem Solving
- No prior Supabase integration in admin; all mock data to be removed.
- Queries: Use supabase.from('table').select('*') with joins (e.g., quizzes with modules/years).
- Mutations: supabase.from('table').insert/update/delete; batch for questions.
- Stats: Aggregate queries like supabase.from('users').select('count(*)').eq('role', 'student').
- Recent activity: Union or multiple queries for last 5 from subscriptions/quizzes/exams.
- Pending payments: Query subscriptions where status='pending', join users; mutations for approve/reject.
- Auth: Update AdminPanel to check supabase.auth.user() and role='admin'.
- TS errors in App.tsx due to missing pages; resolve by creating stubs/files.

## Pending Tasks and Next Steps
- [x] Update App.tsx: Add routes for /admin/years, /admin/modules, /admin/quizzes, /admin/exams, /admin/subscriptions, /admin/payments. Quote: "Add routes /admin/years, /admin/modules, /admin/quizzes, /admin/exams, /admin/subscriptions, /admin/payments."
- [ ] Update app-sidebar.tsx: Ensure admin menu links navigate correctly (already have urls).
- [ ] Update admin-dashboard.tsx: Replace mockStats with useQuery for live counts/SUM; mockRecentActivities with combined query; mockPendingPayments with query + approve/reject useMutation (invalidate on success). Remove all mocks.
- [ ] Create admin-years.tsx: Table/list of years; forms for create/update/delete; integrate with Supabase CRUD.
- [ ] Create admin-modules.tsx: Nested under years (select year_id); CRUD for modules.
- [ ] Create admin-quizzes.tsx: List quizzes with joins (select quizzes.*, modules.*, years.*); create form with title/description/module select/questions array; insert quiz then batch insert questions.
- [ ] Create admin-exams.tsx: List exams with joins; create form with Cloudinary file upload (save secure_url to exam_file_url).
- [ ] Integrate admin auth: Update AdminPanel to use Supabase auth and check role='admin' instead of hardcoded password.
- [ ] Test: Run npm run dev; browser: Navigate to /admin, verify live data loads, test CRUD (create quiz/exam, approve payment), check refetch on updates, console for errors. Quote: "npm run dev, browser test CRUD (create quiz/exam, approve payment, verify live updates), check console for errors."
