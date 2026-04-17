# EventSphere (FSD_PROJEECT)

MERN stack app for formal academic and institutional events: planning, schedules, participants, hackathon submissions, judging, attendance, volunteers, feedback, and reports. No payments or ticketing.

## Prerequisites

- Node.js 18+
- MongoDB Atlas cluster (or local MongoDB) and connection string

## Setup

### 1. Server

```bash
cd server
copy .env.example .env
```

Edit `server/.env`: set `MONGODB_URI`, `JWT_SECRET` (long random string), and optional `CLIENT_URL` (default `http://localhost:5173`).

```bash
npm install
npm run dev
```

API: `http://localhost:5000` — health: `GET /api/health`

### 2. Client

```bash
cd client
npm install
npm run dev
```

App: `http://localhost:5173` (Vite proxies `/api` and `/uploads` to the server in dev.)

### 3. First admin

Registration creates **participant** accounts only. After registering, promote a user to admin:

### This is to create a Admin Role for the first time
"""current admins:
Created new admin user:
  Email:    admin@eventsphere.local
  Password: Admin@123
  Name:     System Admin"""
```bash
cd server
node scripts/promoteAdmin.js you@example.com
```

Or call `PUT /api/users/:id/role` with a JWT from an existing admin.

## Project layout

- `server/` — Express REST API, Mongoose models, JWT auth, file uploads under `server/uploads/`
- `client/` — React (Vite) SPA with role-aware navigation

## API overview

| Area | Routes |
|------|--------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Events | `POST/GET/PUT/DELETE /api/events`, `GET/POST/PUT/DELETE /api/sub-events` |
| People | `GET/PUT /api/users`, participants, teams, volunteers |
| Submissions | `POST/GET /api/submissions` (multipart) |
| Judging | `POST/GET /api/judging/scores`, `POST /api/judging/publish-winners/:eventId` |
| Ops | `POST/GET /api/attendance`, `POST/GET /api/feedback`, `GET /api/dashboard/stats` |

## Name suggestion

**EventSphere** fits a centralized campus hub. Alternatives: **CampusSync**, **ScholarSchedule**, **AcademicPulse Events**.
