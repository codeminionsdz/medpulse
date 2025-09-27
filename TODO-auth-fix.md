# Auth Signup Fix - Steps to Complete

## Overview
Fix the signup form glitch where fields don't appear immediately. Make signup default, separate forms, add confirm password, simplify animations.

## Steps:
- [x] Step 1: Change default activeTab to "signup" in Auth.tsx.
- [x] Step 2: Separate signin and signup forms in TabsContent to avoid shared state issues.
- [x] Step 3: Add confirm password input and validation for signup form.
- [x] Step 4: Simplify tab animations by removing AnimatePresence mode="wait" and using forceRender on TabsContent.
- [x] Step 5: Update labels/placeholders for signup-specific UX.
- [ ] Step 6: Test the changes by running the dev server and verifying fields render on load and tab switch.
- [ ] Step 7: Update this TODO with completion notes.
