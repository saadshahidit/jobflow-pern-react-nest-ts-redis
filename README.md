# JobFlow — Background Job Processing Dashboard

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?style=for-the-badge&logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-336791?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7.4-dc382d?style=for-the-badge&logo=redis&logoColor=white)

A full-stack background job processing dashboard built with Node.js, Express, PostgreSQL, and Redis. Submit Email, Export, and Data Transform jobs, watch them process through BullMQ queues in real time, and inspect results on a live React dashboard.

![JobFlow Screenshot](docs/images/screenshot.png)

---

## Features

- **JWT Authentication** — register, login, persistent sessions via localStorage
- **Three Job Types** — Email, Export, and Data Transform jobs processed asynchronously
- **BullMQ Workers** — automatic retries with exponential backoff on failure
- **Live Dashboard** — auto-refreshes every 5 seconds via React Query polling
- **Redis Caching** — job status cached with 10-min TTL; DB skipped on repeated lookups
- **Rate Limiting** — 20 jobs per minute per user enforced via Redis sliding window
- **Protected Routes** — unauthenticated users redirected to `/login`

---

## Tech Stack

| Layer | Technology |
|---|---|
| API server | Node.js, Express 5, TypeScript |
| Database | PostgreSQL 17, Prisma 7 |
| Job queues | BullMQ 5 |
| Cache / Rate limit | Redis 7.4, ioredis |
| Frontend | React 19, Vite 7, TypeScript |
| Styling | Tailwind CSS 4 |
| Data fetching | TanStack Query v5 |

---

## Project Structure

```
.
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # User + Job models
│   └── src/
│       ├── config/index.ts        # typed env config
│       ├── lib/                   # prisma, redis, bullmq instances
│       ├── middleware/            # auth, rate limiter, error handler
│       ├── routes/                # auth, jobs, queues
│       ├── services/              # auth (bcrypt + JWT), jobs (dispatch + cache)
│       ├── workers/               # email, export, transform processors
│       ├── seed.ts                # demo data seeder
│       ├── app.ts                 # Express setup
│       └── index.ts               # entry point
├── frontend/
│   └── src/
│       ├── api/                   # axios client + auth/jobs modules
│       ├── components/
│       │   ├── ui/                # FormField, Input, Select, Textarea, Button
│       │   └── ...                # Layout, StatsCard, QueueStats, JobCard, JobForm
│       ├── context/               # AuthContext (token + user session)
│       ├── hooks/                 # useJobs (React Query, 5s polling)
│       ├── pages/                 # Dashboard, Jobs, Login, Register
│       ├── router/                # AppRouter, PrivateRoute, PublicRoute
│       └── types/
│           ├── user.ts            # User, AuthResponse
│           ├── job.ts             # Job, JobType, JobStatus, JobStats, PaginatedJobs
│           ├── queue.ts           # QueueCounts, QueueStats
│           └── index.ts           # re-exports all
├── docs/images/                   # Screenshots
└── docker-compose.yml             # PostgreSQL + Redis via Docker
```

---

## Getting Started

### Prerequisites

- [Node.js 20+ (tested on v24.13.0)](https://nodejs.org)
- [Docker](https://www.docker.com) — for PostgreSQL and Redis (or install locally)

### 1. Clone the repository

```bash
git clone https://github.com/saadshahidit/job-flow.git
cd job-flow
```

### 2. Set up environment variables

**backend/.env:**

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/job_flow"
JWT_SECRET=your_long_random_secret_here
REDIS_HOST=localhost
REDIS_PORT=6379
```

**frontend/.env:**

```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Start PostgreSQL and Redis

**Option A — Docker (recommended):**

```bash
docker-compose up -d
```

**Option B — Local install:** Make sure PostgreSQL 17 and Redis 7 are running, then create the database:

```bash
psql -U postgres -c "CREATE DATABASE job_flow;"
```

### 4. Install dependencies and start

```bash
# Backend
cd backend
npm install
npm run prisma:migrate
npm run start:dev   # http://localhost:3000

# Frontend (new terminal)
cd frontend
npm install
npm run dev         # http://localhost:5173
```

### 5. Seed demo data (optional)

```bash
cd backend && npm run seed
```

> Demo login — `demo@jobflow.com` / `password123`

Open `http://localhost:5173` in your browser.

---

## API Reference

### Auth — `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register a new user |
| POST | `/login` | Login and receive a JWT |
| GET | `/me` | Get current user (auth required) |

### Jobs — `/api/jobs` (auth required)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Submit a job (rate limited: 20/min) |
| GET | `/` | List jobs with filters and pagination |
| GET | `/stats` | Job counts by status |
| GET | `/:id` | Job detail (Redis-cached status) |

### Queues — `/api/queues` (auth required)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/stats` | BullMQ queue counts per queue |

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |

---

## License

MIT
