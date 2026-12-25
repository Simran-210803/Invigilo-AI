# Invigilo AI — MERN examination platform

A full-stack **portfolio prototype** for timed multiple-choice practice examinations and voluntary AI-assisted monitoring. Rebuilt from the original Python/WebSocket proctoring application into a JavaScript MERN architecture. Uses the MERN stack, Socket.IO, TensorFlow.js, MediaPipe's TFJS face detector, and COCO-SSD. No Python or separate AI service is needed.

## What works by design
- Student registration and sign-in; privately seeded administrator account; bcrypt password hashes, JWT-based API access and server-side role checks.
- Administrator: create/edit/delete drafts, publish exams, archive published exams, duplicate existing exams to create revised versions, list registered students, review attempts and export CSV results.
- Student: list published assessments, start or resume one attempt per exam, save answers individually, navigate questions, submit and view results.
- Server-owned deadline, snapshots of questions at attempt start, grading on the backend, automatic timeout submission even if the student closes the browser (on next request or periodic sweep).
- Browser-side camera detection using TensorFlow.js face detection and COCO-SSD possible-phone observations. Optional consent, tab and fullscreen events while monitoring is live; face signals require three consecutive observations and phone signals two.
- MongoDB persistence for users, exams, attempts (including grading and answers) and observation labels; reviewer acknowledgements and timestamps.
- Authenticated Socket.IO notifications update the admin view (polling fallback). No live camera images or biometric identifiers are sent to the backend.
- A seed command creates a real administrator and a published five-question practice exam.

This prototype is for voluntary demonstrations, **not real exam enforcement**. AI outputs can be inaccurate, are client-reported and spoofable, and are never used to calculate grades or determine cheating. No gaze tracking, facial recognition, microphone recording, device lockdown or evidence-image storage. Model files are downloaded by the browser when monitoring is enabled and require internet access; no API key is needed. Monitoring is optional, and a blocked camera/model does not stop the exam. Student account and result data, including observation labels, persist in your MongoDB database until you delete them; use synthetic data only. A production institution would require further privacy/retention controls, security auditing, accessibility validation, model evaluation and institutional review.

## Architecture

```
React / Vite (frontend)
  | HTTPS REST (JWT) + Socket.IO admin notifications
  v
Node.js / Express (backend) ---- MongoDB Atlas
  |
  +-- Auth, exam CRUD, save answers, timeouts, grade, review

Browser camera -> TFJS face detection / COCO-SSD
               -> label + attempt ID only -> backend
```

## 1. Setup (Windows PowerShell)

Install Node.js 22 LTS (or compatible Node >=20.19), npm, and obtain a MongoDB Atlas connection string. Python is not needed. Open the extracted **Invigilo-AI-MERN** folder in VS Code.

Use the same Atlas cluster as your other projects but select a separate database by using the database name **invigilo_ai** after the hostname and before `?` in the connection string:

```text
mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/invigilo_ai?retryWrites=true&w=majority
```

This is an example only. Replace the whole URI with your own, preserving existing query parameters; URL-encode special characters in database credentials. Ensure your current IP is permitted in Atlas Network Access; use a separate database user with read/write privileges limited to this database where feasible. Do not paste the URI into chat or commit it.

### Terminal 1 — backend

```powershell
cd backend
npm install
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

In **backend/.env** paste your actual Atlas URI, generated JWT secret and choose a **private administrator email and password**. Example placeholders (replace all):

```dotenv
PORT=5000
MONGO_URI=<your Atlas connection string with invigilo_ai database>
JWT_SECRET=<generated 64-character hex secret>
CLIENT_ORIGIN=http://localhost:5173
ADMIN_EMAIL=<your chosen admin email>
ADMIN_PASSWORD=<your chosen password, at least 10 characters>
ADMIN_NAME=Invigilo Admin
```

Then run:
```powershell
npm run seed
npm run dev
```
The seed command creates the initial administrator and a sample exam; rerunning does not reset an existing admin password. Never register a student with the same email as the admin. After successful seeding you can remove ADMIN_PASSWORD from the .env file.

Expected console: `Invigilo AI API running on port 5000`. Verify http://localhost:5000/api/health reports ok.

### Terminal 2 — frontend

Open a new terminal from the project root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:5173. Sign in with the administrator account configured above. To experience student mode, sign out and register a separate student email. Open another tab or browser profile to test reviewer updates; because sessionStorage can be copied when opening a new tab, use a separate profile/private window or sign out in that tab before registering.

If Vite selects port 5174 or another port, update backend CLIENT_ORIGIN to that exact origin and restart it (or use port 5173). Camera permission needs localhost or HTTPS. The first model loading may take time. If it fails, use the exam without monitoring.

### Quick smoke test
1. Sign in as admin, create a draft with 2+ questions, save, edit, publish.
2. Sign in separately as a student, start that exam, answer questions, refresh to check persistence.
3. Optionally enable camera monitoring and wait for model loading. In the admin browser confirm observations update, then mark one reviewed.
4. Submit the assessment and verify grading/CSV. Try a one-minute exam to test automatic timeout.
5. Confirm a student cannot access the admin routes. Confirm the browser network does not transmit image data.

## 2. Tests

```powershell
cd backend
npm test
```

Pure Node tests check exam validation, answer-key redaction, grading, answer indexes, observation whitelist and timeout logic. They do not require MongoDB. For frontend: `cd frontend`, `npm install`, `npm run build`. Both dependency installations and the production frontend build succeeded in the development environment. Integration smoke tests require a real MongoDB database and browser.

## 3. GitHub

Create an empty GitHub repository named **Invigilo-AI**. From the extracted project root:
```powershell
git init
git add .
git status
git commit -m "Build Invigilo AI MERN examination platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/Invigilo-AI.git
git push -u origin main
```
Before committing, confirm your .env secrets, model caches and node_modules are not listed. If you already have a repository with this name, use its existing remote and commit this code as a new revision rather than force-pushing.

Suggested topics: mern-stack, reactjs, nodejs, expressjs, mongodb, socketio, tensorflowjs, exam-platform, ai-proctoring, computer-vision.

## 4. Render backend

Create a Web Service from the GitHub repo:
- Runtime: Node
- Root directory: backend
- Build command: npm ci
- Start command: npm start
- Health check path: /api/health

Environment variables: MONGO_URI (the same demo database used locally), JWT_SECRET (a private random string), CLIENT_ORIGIN (initially http://localhost:5173, later your exact Vercel production origin). Set NODE_VERSION to a supported Node 22 release if needed. Render supplies PORT; do not hardcode the deployed port. Configure Atlas network access for the actual Render outbound IP ranges, not a permanent unrestricted rule. If you seeded the admin using the same Atlas database locally, it already exists online: no need to expose ADMIN_PASSWORD on Render or run a seed on every deploy. Free services have cold starts and resource limits; use as a portfolio demo only.

## 5. Vercel frontend

Import the same repository:
- Framework preset: Vite
- Root directory: frontend
- Install command: npm ci
- Build command: npm run build
- Output directory: dist
- VITE_API_URL: your actual Render HTTPS base URL, without /api

After deployment, copy the Vercel production origin (for example, https://your-project.vercel.app) and use it as Render's CLIENT_ORIGIN. You can comma-separate localhost and the live origin if you need both. Redeploy the backend. The Vercel URL is the user-facing link; Render is only the API. Use the exact deployed URLs, not the example addresses. Never put MONGO_URI, JWT_SECRET, or ADMIN_PASSWORD in Vercel/VITE_ variables. See hosting docs https://render.com/docs/deploy-node-express-app and https://vercel.com/docs/frameworks/frontend/vite for current platform details.

## API reference

| Method & route | Access |
| --- | --- |
| GET /api/health | Public |
| POST /api/auth/register, /api/auth/login | Public |
| GET /api/auth/me | Authenticated |
| GET /api/exams, /api/attempts | Student |
| POST /api/exams/:id/start | Student |
| GET /api/attempts/:id | Owner only |
| PUT /api/attempts/:id/answer | Owner only |
| POST /api/attempts/:id/submit | Owner only |
| GET/POST /api/attempts/:id/observations | Owner only |
| GET/POST /api/admin/exams | Admin |
| PUT/DELETE /api/admin/exams/:id | Admin |
| POST /api/admin/exams/:id/publish, /archive | Admin |
| GET /api/admin/students, /api/admin/attempts | Admin |
| GET /api/admin/attempts/:id/observations | Admin |
| PATCH /api/admin/observations/:id/review | Admin |

Admin data lists at most 300 recent attempts and 500 students. CSV contains the current filtered list. Admin is a role, not a shared reviewer token. Student passwords and correct-answer keys are not exposed by student endpoints. Express handles typical request/body limits and authentication; this is not a production-grade security assessment.

## Validation status
Four pure backend unit tests passed. All backend JavaScript and frontend JSX parsed successfully. Dependency lockfiles were generated, both npm ci commands succeeded, and the Vite production build completed (large lazy AI chunk warning only). Mongoose schema/model smoke checks passed. Complete application testing against Atlas and browser camera inference remains unverified; the local headless browser binary was unavailable. No live deployment was performed.
