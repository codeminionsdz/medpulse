# Auth Page UI Enhancement - Implementation Steps

## Pending Tasks
- [x] Edit supabase_schema.sql: Update RLS policies for INSERT
  - Drop existing "Allow all operations" policies for user-related tables
  - Add SELECT USING (true) for users, subscriptions, favorites, quiz_attempts, exam_attempts
  - Add INSERT WITH CHECK (auth.uid() = id/user_id) for users, subscriptions, favorites, quiz_attempts, exam_attempts
  - Add UPDATE/DELETE USING (auth.uid() = id/user_id) for users, subscriptions, favorites, quiz_attempts, exam_attempts
  - Keep permissive policies for years, modules, quizzes, questions, exams, subscription_offers
- [ ] Edit client/src/pages/Auth.tsx: Simplify form and add magnificent effects
  - Remove confirmPassword input field and related logic from signup form
  - Add 3D tilt effect to auth card on hover using Framer Motion
  - Apply glow effect to input fields on focus using input-glow class
  - Implement parallax mouse follow on hero section
  - Create auto-sliding image carousel for the 3 medical images
  - Add success toast notification after successful signup/signin
- [ ] Test: Run updated schema in Supabase, test auth flow, verify effects
- [ ] Update TODO: Mark complete
