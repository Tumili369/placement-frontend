# PLACEMENT OS

> **Build Skills. Track Progress. Get Placed.**
> Personal Placement Preparation Command Center for Software Engineering Interviews.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, Recharts, Lucide Icons
- **Backend**: Node.js, Express.js (REST API Base: `/api/v1`)
- **Database**: PostgreSQL (pg pool, UUID primary keys, relational schema)
- **Security**: bcrypt password hashing, HTTP-Only Cookies, JWT authentication, Zod validation
- **Deployment Targets**: Frontend on Vercel, Backend on Render, DB on Neon / Supabase

---

## 🎨 Design System & Palette

- **Background**: `#0B1120` (Deep Developer Navy)
- **Surface**: `#111C2E` (Card & Sidebar Surface)
- **Borders**: `#1E2B40` (Subtle Grid Dividers)
- **Primary Accent**: `#36C98F` (Emerald Green)
- **Secondary Accent**: `#60A5FA` (Code Blue)
- **Warning Accent**: `#FBBF24` (Amber)
- **Fonts**: `Inter` for general typography, `JetBrains Mono` for code & technical data

---

## 🚀 Getting Started (Milestone 1)

### 1. Backend Server Setup
```bash
cd server
npm install
npm run dev
```
The server will run on `http://localhost:5000` with the health check at `http://localhost:5000/api/v1/health`.

### 2. Frontend Client Setup
```bash
cd client
npm install
npm run dev
```
The client will run on `http://localhost:5173` and proxy API calls to the server.

---

## 🗺️ Milestone Roadmap

1. **Milestone 1 (Current)**: React + Vite, Tailwind CSS, Express API setup, dark developer layout, and live frontend-backend handshake.
2. **Milestone 2**: PostgreSQL schema, tables, constraints, UUIDs, and topic seeds.
3. **Milestone 3**: Secure HTTP-only cookie authentication, bcrypt hashing, and route guards.
4. **Milestone 4**: Problem Library with dual Java & Python attempt tracking and filtering.
5. **Milestone 5**: Daily Planner, task completion tracking, and study session timers.
6. **Milestone 6**: Progress Analytics dashboard with real Recharts visualizations.
7. **Milestone 7**: Notes and spaced revision queue with time/space complexity tracking.
8. **Milestone 8**: End-to-end testing, responsive design audit, and cloud deployment guides.
