# Auth Page UI Enhancement Plan - Advanced

## Current Work
Enhancing Auth page for simplified signup (email/password only), RLS fix for account creation, consistent medical color palette, and magnificent design (3D tilt, glow effects, parallax hero, image carousel, success toast).

## Key Technical Concepts
- Supabase RLS: Add WITH CHECK policies for INSERT to allow authenticated users to create profiles.
- Tailwind CSS: Consistent palette (primary blue #007BFF, secondary green #28A745, accent teal #20C997) with vars in globals.css.
- Framer Motion: 3D tilt on card hover, parallax mouse follow for hero, carousel auto-slide for medical images.
- Shadcn UI: Simplified forms, custom classes for glow (focus ring with animation).
- Custom CSS: @keyframes for heartbeat/glow in globals.css.

## Relevant Files and Code
- supabase_schema.sql: Update RLS policies to include WITH CHECK for INSERT on users and other tables.
- app/globals.css: Add color vars and keyframes for animations.
- client/src/pages/Auth.tsx: Simplify signup (remove confirmPassword), add tilt/glow/parallax/carousel/success toast.

## Problem Solving
- Signup failure: RLS blocks INSERT; fix with policies like FOR INSERT WITH CHECK (auth.uid() = id).
- Simplified form: Remove confirm field; validate password strength optionally.
- Colors: Use CSS vars for consistency across components.
- Magnificent effects: Framer for tilt/parallax, CSS for glow/heartbeat, simple JS for carousel (3 medical images from Unsplash).
- No new deps; use existing Framer Motion.

## Pending Tasks and Next Steps
- [ ] Edit supabase_schema.sql: Update RLS policies for INSERT.
  - Add "FOR INSERT WITH CHECK (auth.uid() = id)" for users; similar for subscriptions, etc.
  - User runs in Supabase SQL Editor after dropping old policies if needed.
- [ ] Create/Edit app/globals.css: Add Tailwind directives + color vars + @keyframes (heartbeat, glow).
- [ ] Edit client/src/pages/Auth.tsx: Simplify form, add magnificent effects.
  - Hero: Parallax mouse follow, carousel of 3 medical images (auto-slide every 3s).
  - Form: Email/password only for signup, 3D tilt on card, glowing inputs on focus.
  - Success: Show animated toast with checkmark after signup/signin.
- [ ] Test: Run updated schema, browser to /auth, signup with email/password, verify insert in Supabase, check effects (tilt, glow, parallax, carousel).
- [ ] Update TODO: Mark complete.
