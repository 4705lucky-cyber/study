# STUDY ACHIEVE

A responsive study planner route inside the existing STUDY repository.

## Included
- Premium responsive dashboard at `/achieve`
- Daily study checklist with custom task creation
- Focus timer (25-minute session)
- Subject grade tracker and average calculation
- Guest mode with browser-local persistence
- Supabase email/password authentication and cloud task storage when configured
- PWA manifest for adding the web app to a mobile home screen

## Supabase setup
1. Create a Supabase project.
2. Run `supabase/study-achieve-schema.sql` in the Supabase SQL Editor.
3. Add these environment variables to your local `.env.local` and deployment environment:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Enable Email authentication in Supabase Auth settings.
5. Deploy the updated app. Open `/achieve`.

Without Supabase variables, the app remains usable in guest mode and saves the checklist and notes in the current browser. Cloud login and cross-device sync require the setup above.

## Mobile
The route is responsive and has a PWA manifest. It can be added to the home screen from a supported mobile browser. This is an installable web app, not a native iOS/Android store package.
