# HabitFlow — Modern MERN Habit Building & Streak Tracking Portal

A full-stack **MongoDB, Express.js, React.js, and Node.js** personal productivity portal with a clean, modern SaaS UI for building positive habits, tracking daily/weekly/monthly goals, maintaining streaks, unlocking achievement badges, and inspecting visual progress reports.

## Key Features
- **Modern SaaS Landing Page**: Clean hero preview, filterable **Habit Templates** catalog, **Interactive Tracker Demo** widget, **Student Feedback**, and account enrollment CTA.
- **Individual User Registration & Login**: JWT-based authentication with `bcryptjs` password hashing. Each user registers with their own email and password saved in MongoDB, starts with a clean workspace (plus optional starter templates), and sees only their own habits, streaks, reports, and badges on login. Includes a **Try Demo Account** option (`maya@habitpop.edu` / `password123`) seeded with 28 days of sample history.
- **Create & Manage Personal Habits**: Full CRUD for habits with Lucide vector icons, color accents, categories, and **Daily, Weekly, or Monthly** target goals.
- **Daily Progress & Check-Ins**: 1-click completion or multi-step counter (`+` / `-`) with live completion rings and period progress bars.
- **Streak Counter & Achievement Badges**: Automatic current & best streak tracking across daily, weekly, and monthly frequencies, plus 8 unlockable achievement badges with XP rewards.
- **Weekly & Monthly Progress Reports**: Window navigation (`Previous` / `Next`), completion rate KPIs, daily activity bar charts, per-habit target breakdowns, and CSV export.
- **Dashboard Visual Charts**: Daily completion ring, 7-day completion bar chart, 28-day consistency heatmap, and 30-day category breakdown.

## Tech Stack
- **Database**: MongoDB + Mongoose (`habitflow` database via `MONGO_URI` in `server/.env` or `server/.env.example`, with automatic SRV DNS fallback on Windows and `mongodb-memory-server` fallback if unreachable)
- **Backend**: Node.js + Express.js + JWT + `bcryptjs`
- **Frontend**: React 19 + Vite + React Router + Lucide Icons + Modern CSS (`Plus Jakarta Sans` & `Inter`)

## Project Structure
```text
├── client/                 # React + Vite frontend
│   └── src/
│       ├── api/            # Fetch client with JWT bearer header
│       ├── components/     # Navbar, HabitCard, HabitModal, HabitIcon, Charts, landing/
│       ├── context/        # AuthContext
│       ├── pages/          # LandingPage, AuthPage, DashboardPage, HabitsPage, ReportsPage, BadgesPage
│       ├── styles/         # modern.css design tokens & layout
│       └── utils/          # Theme palette, icon keys, initials & local date helpers
└── server/                 # Express + Mongoose backend
    ├── .env.example        # Environment config (PORT, JWT_SECRET, MONGO_URI, CLIENT_ORIGIN)
    ├── src/
    │   ├── config/db.js    # MongoDB connection (external MONGO_URI + SRV/memory fallback)
    │   ├── middleware/     # JWT auth middleware
    │   ├── models/         # User, Habit, HabitLog schemas
    │   ├── routes/         # authRoutes, habitRoutes, reportRoutes
    │   └── utils/          # habitEngine, badges, userStats, catalogTemplates, seedDemo
    └── tests/              # Automated API & per-user isolation tests (node --test)
```

## Quick Start

```bash
# Install root, server, and client dependencies
npm run install:all

# Run both Express API (:5000) and Vite React client (:5173)
npm run dev
```

Open **http://localhost:5173/** in your browser.

### Database Configuration
The server automatically reads `server/.env` (if present) and falls back to `server/.env.example`:
```env
PORT=5000
JWT_SECRET=your_secret_key
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/
CLIENT_ORIGIN=http://localhost:5173
```

## Verification Commands
```bash
# Run backend API & per-user isolation tests
npm --prefix server test

# Build frontend production bundle
npm --prefix client run build
```
