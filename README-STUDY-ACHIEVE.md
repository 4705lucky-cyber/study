# STUDY ACHIEVE

A personal study planner at `/achieve` inside the existing STUDY repository.

## Features
- Responsive premium study dashboard
- Daily checklist with custom study tasks
- 25-minute focus timer
- Subject grade tracker and average calculation
- Daily study notes
- Automatic browser-only persistence with `localStorage`
- PWA manifest for adding the web app to a mobile home screen

## Personal storage
No account, login, Supabase project, API key, or cloud database is required. Tasks and notes are stored by date in the current browser. Grades are stored in the current browser as well.

Data stays in the same browser profile on the same device. It does not sync across devices or browsers. Clearing browser site data can erase saved records, so export/backup functionality may be added later.

## Deployment
The repository includes a GitHub Actions workflow that builds a static export and deploys it to GitHub Pages when changes are pushed to `main`. The project site URL will be `https://4705lucky-cyber.github.io/study/` after the first successful deployment. In the repository settings, set Pages build and deployment source to **GitHub Actions** if it is not already selected.

## Mobile
The route is responsive and includes a web app manifest. It can be added to the home screen from a supported mobile browser. This is an installable web app, not a native iOS/Android store package.
