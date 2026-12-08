# HabitPop! — Playful MERN Habit Building & Streak Tracking Portal

A full-stack **MongoDB, Express.js, React.js, and Node.js** personal productivity portal with a vibrant **claymorphism UI** for building positive habits, tracking daily/weekly/monthly goals, maintaining streaks, unlocking achievement badges, and inspecting visual progress reports.

## Key Features
- **Playful Claymorphism Landing Page**: Hero showcase, filterable **Habit Catalog Preview**, **Interactive Progress Tracking Demo** widget, **Student Testimonials**, and **Enrollment CTA**.
- **User Registration & Login**: JWT-based authentication with `bcryptjs` password hashing, avatar selection, starter habit pre-loading, plus a **1-Click Demo Student Login** (`maya@habitpop.edu` / `password123`) seeded with 28 days of habit history.
- **Create & Manage Personal Habits**: Full CRUD for habits with custom emoji, clay color theme, category, and **Daily, Weekly, or Monthly** target goals.
- **Daily Progress & Check-Ins**: 1-tap toggle or multi-step counter (`+` / `-`) with real-time progress rings and period progress bars.
- **Streak Counter & Achievement Badges**: Automatic current & best streak computation across daily, weekly, and monthly frequencies, plus 8 unlockable achievement badges with XP rewards.
- **Weekly & Monthly Progress Reports**: Period navigation (`Previous` / `Next`), completion rate KPIs, daily activity charts, per-habit target breakdowns, and CSV export.
- **Dashboard Visual Charts**: Daily completion ring, 7-day completion bar chart, 28-day consistency heatmap, and 30-day category breakdown.

## Tech Stack
- **Database**: MongoDB + Mongoose (automatically launches an embedded MongoDB server via `mongodb-memory-server` if `MONGO_URI` is not configured)
- **Backend**: Node.js + Express.js + JWT + bcryptjs
- **Frontend**: React 19 + Vite + React Router + Lucide Icons + Custom Claymorphism CSS

## Quick Start

```bash
# Install root, server, and client dependencies
npm run install:all

# Run both Express API (:5000) and Vite React client (:5173)
npm run dev
```
