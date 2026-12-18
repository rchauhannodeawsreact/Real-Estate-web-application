# EstateHub - Real Estate Website with Admin Panel

A full-stack real estate platform built with **React** (frontend), **Node.js/Express** (backend), featuring a powerful **Admin Panel** with **multiple theme templates** manageable via the backend.

## Features

### Public Website (Client)
- Beautiful property listings with search & filters
- Property detail pages with image gallery & inquiry form
- Agents directory
- Contact & About pages
- **Dynamic theming** — colors, fonts, and layout update live from backend

### Admin Panel
- Secure JWT authentication
- Dashboard with stats
- Full CRUD for Properties
- Full CRUD for Agents
- **Theme Manager**: 5 pre-built themes + create/edit custom themes
  - Activate any theme site-wide
  - Customize colors, fonts, border radius, header/card/button styles
  - Changes reflect on the public site automatically
- Site settings management (name, hero text, contact info, etc.)

### Storage
- **Secure JSON file storage** (no external database needed)
- Data files stored in `server/data/` (never publicly accessible)
- Atomic writes to prevent corruption
- Automatic seeding on first run

### Pre-built Themes
1. **Modern Minimal** — Clean neutrals, Inter font
2. **Luxury Gold** — Dark elegant with gold accents
3. **Nature Green** — Eco-friendly green tones
4. **Ocean Blue** — Coastal blue palette
5. **Classic Elegance** — Warm traditional design

## Tech Stack
- **Frontend**: React 18 + Vite + React Router + Axios + Lucide Icons
- **Backend**: Node.js + Express
- **Auth**: JWT + bcryptjs
- **Database**: Secure JSON files (`server/data/`)

## Quick Start

### Option A — Run everything from root (recommended)

```bash
# Install all dependencies
npm run install:all

# Start the server, public client, and admin panel on one origin
npm run dev

# Public site: http://localhost:5000/
# Admin panel: http://localhost:5000/admin
# API:         http://localhost:5000/api/health
```

The default command builds both React applications and starts the single
Express process that serves them. API requests use the `/api` route, so the
browser does not need a second origin or a CORS configuration in local use.

For frontend-only development with Vite HMR, start the applications on their
separate development ports instead:

```bash
npm run dev:separate   # server: 5000, client: 3000, admin: 3001

# Stop processes running on the default ports (5000, 3000, 3001) or specific ports
npm stop
npm stop -- 5000
```

### Option B — Run each part separately

```bash
# Backend
cd server && npm install && npm start

# Public website (new terminal)
cd client && npm install && npm run dev

# Admin panel (new terminal)
cd admin && npm install && npm run dev
```

## Docker Deployment

Build and run the production container with Docker Compose (persists JSON data and uploads in named volumes):

```bash
JWT_SECRET="replace-with-a-strong-secret" docker compose up --build -d
```

Or build and run directly with Docker:

```bash
docker build -t estatehub .
docker run -d -p 5000:5000 \
  -e JWT_SECRET="replace-with-a-strong-secret" \
  -v estatehub_data:/app/server/data \
  -v estatehub_uploads:/app/server/uploads \
  --name estatehub-app estatehub
```

## Progressive Web App (PWA)

Both the public website (`/`) and admin portal (`/admin/`) include Web App Manifests, app icons (`192x192`, `512x512`, `maskable`, and `apple-touch-icon`), build-time precached Service Workers (`sw.js`), and offline fallback support. Service workers register automatically in production builds (`npm run build && npm start`).

## Production / Wasmer deployment

The production app runs as one Node process. The root `start` script builds both
Vite applications before starting Express, so the deployment does not depend on
a separate platform-specific build step. Express serves the public site from
`/`, the admin panel from `/admin`, and the API from `/api`.

```bash
wasmer login
wasmer deploy
```

Run `wasmer deploy` from this directory (the directory containing the root
`package.json`). When prompted, select the Node.js application flow and deploy
the local project. Wasmer's Node.js provider uses the package `start` script;
the `prestart` lifecycle script runs `npm run build` first.

The server listens on `0.0.0.0` and uses the `PORT` supplied by Wasmer (with
`5000` as a local default). Set `JWT_SECRET` as a Wasmer secret before using
the admin panel. Do not rely on the example admin credentials in production.

Wasmer Edge instances are ephemeral. The app's JSON files under `server/data`
can reset when an instance is replaced, so use a persistent external database
before relying on it for production data.

### Admin Login
- **Email**: `admin@realestate.com`
- **Password**: `admin123`

## Project Structure
```
real-estate-app/
├── server/
│   ├── data/                 ← JSON database files (private)
│   │   ├── properties.json
│   │   ├── agents.json
│   │   ├── themes.json
│   │   ├── users.json
│   │   ├── settings.json
│   │   └── inquiries.json
│   ├── db.js                 ← Secure JSON file helper
│   ├── index.js
│   └── package.json
├── client/                   ← Public React website
├── admin/                    ← Admin React panel
└── README.md
```

## Security Notes (JSON Storage)
- Data folder is **never** served as static files
- File permissions restricted (owner read/write only)
- Atomic writes (temp file → rename) to reduce corruption risk
- All write operations protected by JWT + admin role
- Path traversal protection in the db helper

## Theme System
1. Themes stored in `data/themes.json`
2. Admin can activate, create, edit, or delete themes
3. Public website fetches the active theme on load and every 30 seconds
4. CSS variables applied dynamically — no page reload needed

## API Documentation

Full API reference is available in **[API.md](./API.md)**.

## API Endpoints (Quick Reference)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Admin login |
| GET | /api/properties | List/filter properties |
| POST/PUT/DELETE | /api/properties | CRUD (admin) |
| GET | /api/themes | All themes |
| GET | /api/themes/active | Active theme |
| POST | /api/themes/:id/activate | Activate theme |
| PUT | /api/settings | Update site settings |

## Production Tips
- Keep `server/data/` outside any public/static directory
- Set a strong `JWT_SECRET` environment variable
- Regularly backup the `data/` folder
- For higher traffic, consider migrating to SQLite or MongoDB Atlas later
