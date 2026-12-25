# Invigilo AI — Midnight UI edition

This update changes the frontend only. Backend routes, database models, authentication, exam scoring and existing MongoDB data are unchanged. No dependency changes are required.

## Apply to the working app without changing your .env files

1. Extract this ZIP into a separate temporary folder.
2. Stop the existing frontend dev server with Ctrl+C.
3. Back up your current frontend/src folder.
4. Copy the contents of the new frontend/src folder into your existing project's frontend/src folder, replacing matching files.
5. Copy the new frontend/index.html to the existing frontend/index.html.
6. Copy the new frontend/public/favicon.svg to your existing frontend/public/favicon.svg.
7. Keep your existing frontend/.env and backend/.env files and database unchanged.
8. Open your existing frontend folder in VS Code, run npm run dev, and refresh the site.

The ZIP also contains the complete original MERN backend and frontend setup in case you prefer a fresh installation. Never overwrite your locally configured .env files with placeholders.

## Verification

Production Vite build and four existing backend unit tests passed. The updated UI was tested with mock API responses in headless Chromium: student sign-in, password visibility, starting the exam, saving answers, question navigation, submitting the exam, admin sign-in, dashboard, editor, review navigation, and mobile navigation/width checks. Mock tests do not verify live MongoDB, camera models or production hosting. Keep your working backend running and check those in your existing local app.

UI features: new dark/blue login design; password visibility; active sidebar and page-specific breadcrumb; dark form/table styling; average score ring derived from real attempt data; exam progress, timer, question navigator and camera framing; mobile menu and reduced-motion preference support.
