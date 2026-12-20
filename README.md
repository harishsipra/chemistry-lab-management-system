# 3DChem — 3D Virtual Chemistry Laboratory

A full-stack MERN and Three.js web application for interactive 3D chemistry experiments, volumetric titrations, chemical safety reference (SDS), practical report journals, timed quizzes, and live classroom sessions.

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM, Axios, Lucide React, Recharts, Canvas Confetti
- **3D Engine:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Backend:** Node.js, Express.js, Socket.IO, Helmet, CORS, Express Rate Limit, Multer
- **Database & Auth:** MongoDB, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Deployment:** Local Node/Vite dev (`concurrently`) and Vercel serverless (`vercel.json`, `api/index.js`)

## Key Features

- **3D Virtual Lab (`/virtual-lab`):** Interactive Three.js laboratory workbench with OrbitControls, camera presets, glassware & instruments (beakers, conical flasks, burette stand, Bunsen burner, digital pH meter, digital scale, magnetic stirrer, condenser, fume hood), and animated reactions (color shifts, bubbling, steam plumes, golden-rain precipitates).
- **Curriculum & Reference:** Seeded experiments, chemical inventory with GHS hazard/SDS data, apparatus catalog, learning resources (including embedded YouTube practical guides), and an interactive 118-element Periodic Table modal.
- **Assessments & Journals:** Timed chemistry quizzes with server-side grading, practical report drafting/submission, and teacher grading with feedback.
- **Live Classrooms (`/classroom`):** Real-time Socket.IO chat & announcements with automatic REST polling fallback when running in serverless environments.
- **Role-Based Portals:** Dedicated dashboards for `student`, `teacher`, and `admin` accounts plus audit logging.

## Project Structure

```text
├── api/                # Vercel serverless entrypoint (exports server/app.js)
├── client/             # React + Vite frontend & Three.js 3D components
│   ├── public/
│   └── src/
├── server/             # Express API, Mongoose models, Socket.IO & seed scripts
│   ├── api/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   └── utils/
├── package.json        # Root scripts (dev, build, seed, test)
└── vercel.json         # Root Vercel build & API rewrite configuration
```

## Local Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   Copy `server/.env.example` to `server/.env` and set your `MONGODB_URI` and `JWT_SECRET`.

3. **Seed the database (optional if MongoDB is empty — auto-seeds on first API request):**
   ```bash
   npm run seed
   ```

4. **Run frontend and backend in development:**
   ```bash
   npm run dev
   ```
   - Frontend (Vite): `http://localhost:5173`
   - Backend API health check: `http://localhost:5000/api/health`

5. **Run automated backend API tests:**
   ```bash
   npm test
   ```

6. **Build the client for production:**
   ```bash
   npm run build
   ```

## Vercel Deployment Notes

- Root `vercel.json` builds `client/dist` via `npm run build --prefix client` and routes `/api/*` and `/uploads/*` to `/api/index.js`.
- Configure `MONGODB_URI` and `JWT_SECRET` in Vercel Project Environment Variables.
