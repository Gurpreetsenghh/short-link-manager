# Short Link Manager

Internal tool to create short links, track clicks, and view stats. Built with
React + TypeScript (frontend) and Express + SQLite (backend).

## Setup

**1. Backend**
```bash
cd server
npm install
cp ../.env.example .env
npm run dev
```
Runs on http://localhost:3000

**2. Frontend** (new terminal)
```bash
cd client
npm install
npm run dev
```
Runs on http://localhost:5173 — open this in your browser.

No database setup needed — SQLite file (`server/data.sqlite`) is created automatically
on first run.

## Stack

- **Frontend:** React + TypeScript + Vite, recharts for the click chart
- **Backend:** Node + Express + TypeScript
- **DB:** SQLite (`better-sqlite3`), raw SQL, no ORM

## Features

- Create a link (destination URL, optional custom slug, optional click cap)
- `GET /r/:slug` redirects and logs the click; returns 410 if capped/disabled
- List view with server-side search + pagination
- Detail view with clicks-per-day chart (last 7 days, UTC)
- Disable/enable and delete links

## API

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/links` | Create a link |
| GET | `/api/links?q=&page=&limit=` | List, search, paginate |
| GET | `/api/links/:id` | Detail + 7-day click stats |
| PATCH | `/api/links/:id` | Disable/enable |
| DELETE | `/api/links/:id` | Delete |
| GET | `/r/:slug` | Redirect + log click (410 if capped/disabled) |

Full request/response shapes and schema: see `PROJECT_SPEC.md`.

## Notes

- No auth, no deployment — single trusted local user, per spec.