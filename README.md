# 🛡️ Invigilo AI

### AI-Assisted Examination & Monitoring Platform

![React](https://img.shields.io/badge/React-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-FF6F00?style=for-the-badge&logo=tensorflow&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-010101?style=for-the-badge&logo=socket.io)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)

---

## 🌐 Live Application

| Service      | Link                                                              |
| ------------ | ----------------------------------------------------------------- |
| Live Website | [Launch Invigilo AI](https://invigilo-ai-alpha.vercel.app)        |
| Backend API  | [Render Backend](https://invigilo-ai.onrender.com)                |
| Source Code  | [GitHub Repository](https://github.com/Simran-210803/Invigilo-AI) |

> The backend is hosted on Render's free tier and may
> experience a cold-start delay after inactivity.

---

## 📖 Overview

Invigilo AI is a full-stack, AI-assisted online examination
and monitoring platform developed using the MERN stack.

The platform combines examination management, timed
assessments, automated grading, browser-based computer
vision and real-time observation review within a unified
student and administrator workspace.

Unlike traditional video-recording approaches, Invigilo AI
processes camera frames locally within the browser and
stores timestamped observation labels instead of uploading
camera images to the server.

The application is designed as a portfolio prototype
demonstrating the integration of full-stack engineering,
computer vision, authentication, database management
and real-time communication.

---

## ✨ Key Features

### 🎓 Student Portal

- Student registration and secure login
- Personalized student dashboard
- Published examination discovery
- Timed multiple-choice assessments
- Automatic answer saving
- Question navigation and progress tracking
- Server-controlled examination deadlines
- Automatic examination submission on timeout
- Examination results and score history
- Optional AI-assisted monitoring

### 👨‍💼 Administrator Portal

- Role-based administrator authentication
- Examination management dashboard
- Create, edit and delete examination drafts
- Publish and archive examinations
- Question and answer-key management
- Duplicate existing examinations
- Registered student management
- Active examination attempt monitoring
- Observation review dashboard
- Assessment performance summaries
- CSV result export

### 🤖 AI-Assisted Monitoring

- Face presence detection
- Multiple-face detection
- Possible mobile phone detection
- Browser tab-switch observation
- Fullscreen-exit observation
- Timestamped monitoring timeline
- Real-time administrator updates
- Optional camera monitoring with user consent

AI-generated observations require human interpretation
and are not treated as definitive evidence of misconduct.

### 🔐 Security and Privacy

- JWT-based authentication
- Bcrypt password hashing
- Role-based access control
- Protected REST API endpoints
- Server-side examination grading
- Server-controlled assessment deadlines
- Environment variable configuration
- Configurable CORS restrictions
- Browser-side image processing without uploading
  webcam frames

### 🎨 Midnight User Interface

- Dark futuristic dashboard
- Electric-blue visual accents
- Responsive student and administrator portals
- Animated authentication interface
- Password visibility controls
- Interactive assessment progress indicators
- Camera monitoring interface
- Mobile-responsive navigation

---

## 🛠️ Technology Stack

| Category                | Technologies                            |
| ----------------------- | --------------------------------------- |
| Frontend                | React.js, Vite, CSS, Lucide React       |
| Backend                 | Node.js, Express.js                     |
| Database                | MongoDB Atlas, Mongoose                 |
| Authentication          | JWT, bcrypt                             |
| Computer Vision         | TensorFlow.js, MediaPipe Face Detection |
| Object Detection        | COCO-SSD                                |
| Real-Time Communication | Socket.IO                               |
| Frontend Deployment     | Vercel                                  |
| Backend Deployment      | Render                                  |
| Version Control         | Git, GitHub                             |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Student Portal] --> C[React Frontend]
    B[Administrator Portal] --> C

    C --> D[REST APIs]
    C --> E[Socket.IO]

    D --> F[Node.js and Express.js]
    E --> F

    F --> G[(MongoDB Atlas)]

    C --> H[Browser Camera]
    H --> I[TensorFlow.js]
    I --> J[Face and Object Detection]
    J --> K[Observation Labels]
    K --> F

    F --> L[Human Review Dashboard]
```

Camera frames are processed within the browser.
Only monitoring observation labels are transmitted
to the backend.

---

## ⚙️ Application Workflow

1. The student registers or signs in.
2. The administrator creates and publishes an examination.
3. The student selects an available examination.
4. The server initializes a timed examination attempt.
5. The student answers questions, which are saved
   to the database.
6. Optional AI monitoring detects and records
   contextual observations.
7. The administrator receives monitoring updates.
8. The student submits the examination, or the server
   finalizes it after the deadline.
9. The backend calculates the examination score.
10. Results and observations become available for review.

---

## 🗄️ Database Design

Invigilo AI uses MongoDB to manage application records.

| Collection     | Purpose                                 |
| -------------- | --------------------------------------- |
| `users`        | Student and administrator accounts      |
| `exams`        | Exam details, questions and answer keys |
| `attempts`     | Student answers, deadlines and results  |
| `observations` | Monitoring signals and reviewer status  |

Questions are embedded within examination documents,
while grading results are stored in examination attempts.

---

## 📂 Project Structure

```text
Invigilo-AI/
│
├── backend/
│   ├── src/
│   │   ├── auth.js
│   │   ├── config.js
│   │   ├── domain.js
│   │   ├── models.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Admin.jsx
│   │   ├── App.jsx
│   │   ├── Monitor.jsx
│   │   ├── Student.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── style.css
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Local Installation

### Prerequisites

- Node.js
- npm
- MongoDB Atlas or local MongoDB
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Simran-210803/Invigilo-AI.git

cd Invigilo-AI
```

### 2. Configure the Backend

```bash
cd backend

npm install
```

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_private_jwt_secret
CLIENT_ORIGIN=http://localhost:5173

ADMIN_NAME=Invigilo Admin
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_private_admin_password
```

### 3. Initialize Administrator Account

```bash
npm run seed
```

This initializes an administrator account and
a sample practice examination.

### 4. Start the Backend

```bash
npm run dev
```

Backend:

```text
http://localhost:5000
```

### 5. Configure the Frontend

Open a separate terminal from the project root.

```bash
cd frontend

npm install
```

Create a frontend `.env` file:

```env
VITE_API_URL=http://localhost:5000
```

Start the application:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

## 🌍 Deployment

| Component       | Hosting Platform |
| --------------- | ---------------- |
| React Frontend  | Vercel           |
| Express Backend | Render           |
| Database        | MongoDB Atlas    |

### Backend Configuration

```text
Root Directory: backend
Build Command: npm ci
Start Command: npm start
Health Check: /api/health
```

### Frontend Configuration

```text
Root Directory: frontend
Framework: Vite
Build Command: npm run build
Output Directory: dist
```

---

## 🧪 Testing

Run backend unit tests:

```bash
cd backend

npm test
```

Build the frontend:

```bash
cd frontend

npm run build
```

Testing covers examination validation, grade calculation,
answer validation, deadline logic and permitted
monitoring observation types.

---

## 💡 Unique Selling Points

- Complete examination and monitoring workflow
  within a MERN-based platform.
- Browser-based AI inference without a separate
  Python backend.
- Privacy-conscious camera processing.
- Independent student and administrator interfaces.
- Real-time observation updates using Socket.IO.
- Server-controlled examination timing and grading.
- Human review rather than automated misconduct
  conclusions.
- Deployment-ready full-stack architecture.

---

## ⚠️ Current Limitations

- AI observations may be affected by poor lighting,
  camera quality and environmental conditions.
- Pre-trained models may produce false detections.
- Monitoring requires browser camera permission.
- The application requires internet access to load
  AI model files initially.
- Client-side observations can be manipulated.
- AI detection accuracy has not been independently
  benchmarked.
- This is a portfolio prototype, not a validated
  high-stakes examination enforcement system.

---

## 🔮 Future Enhancements

- Custom-trained examination object detection models
- Advanced examination analytics
- Question-bank management
- Randomized examination questions
- Descriptive and subjective examination support
- Institutional account management
- Examination scheduling
- Downloadable PDF reports
- Email notifications
- React Native mobile application
- Multi-institution support

---

## 👩‍💻 Developer

### Simranpreet Kaur Boparai

Full Stack and Mobile Application Developer

- B.Tech Information Technology
- MERN Full Stack Development
- React Native and Expo
- AI-integrated Application Development

GitHub:
https://github.com/Simran-210803

---

If you find this project interesting, consider giving
the repository a ⭐.

**Invigilo AI — Intelligent Assessments. Human Oversight.**
