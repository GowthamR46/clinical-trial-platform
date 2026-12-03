# AI-Powered Clinical Trial Management & Patient Engagement Platform

An educational/project prototype inspired by clinical-trial management
software. **This is not a certified medical or regulatory product.**

## Stack

- **Frontend:** React + Vite + TypeScript + Tailwind CSS v4 + Framer Motion + Three.js/R3F (Phase 7) + Recharts
- **Backend:** Node.js + Express 5 + TypeScript + JWT auth + bcrypt
- **Database:** PostgreSQL + Prisma ORM
- **AI:** separate AI service layer (Phase 6), never called directly from the frontend

## Project structure

```
clinical-trial-platform/
├── frontend/          React app (Vite)
├── backend/           Express API
│   └── prisma/        schema.prisma, seed.ts, migrations/
├── docker-compose.yml Local Postgres
└── README.md
```

## Getting started

### 1. Start Postgres

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # edit JWT secrets before anything beyond local dev
npm install
npm run prisma:generate
npm run prisma:migrate    # creates the database schema
npm run prisma:seed       # loads fictional demo data
npm run dev                # http://localhost:4000
```

Demo accounts created by the seed script (password for all: `Password123!`):

| Role | Email |
|---|---|
| Admin | admin@ctms.dev |
| Trial Manager | manager@ctms.dev |
| Investigator | investigator@ctms.dev |
| Patient | patient@ctms.dev |

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

## Build phases

This project is built incrementally rather than as one giant codebase.

- [x] **Phase 1** — project scaffold, Prisma schema, frontend/backend setup, basic routing
- [x] **Phase 2** — authentication, JWT, RBAC, user management
- [x] **Phase 3** — trials, sites, investigators, patients
- [x] **Phase 4** — visits, eCRF, eConsent, questionnaires, eCOA
- [x] **Phase 5** — notifications, documents, monitoring dashboard, reports
- [x] **Phase 6** — AI document summarization, missing-data detection, analytics assistant
- [ ] **Phase 7** — 3D UI, animations, responsive design, security hardening
- [ ] **Phase 8** — testing, seed data polish, documentation, deployment config

## API surface (Phases 1–4)

All endpoints are prefixed `/api`. Endpoints below Phase 4 respond `501` with a
`{ "message": "<Feature> is not implemented yet (arriving in <Phase>)." }` body
until their phase lands — the full route surface is live so the frontend can
already point at real paths.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Users (ADMIN) | `GET|POST /users`, `GET|PATCH /users/:id`, `POST /users/:id/activate`, `POST /users/:id/deactivate` |
| Trials | `GET|POST /trials`, `GET|PATCH /trials/:id`, `POST /trials/:id/archive` |
| Sites | `GET|POST /sites`, `GET|PATCH /sites/:id` |
| Investigators | `GET /investigators`, `GET|PATCH /investigators/:id` (dashboard counts included) |
| Patients | `GET|POST /patients`, `GET /patients/:id`, `POST /patients/:id/enroll`, `PATCH /patients/enrollments/:trialPatientId` |
| Visits | `GET|POST /visits`, `GET|PATCH /visits/:id` |
| eCRF | `GET|POST /ecrf/templates`, `GET /ecrf/templates/:id`, `GET|POST /ecrf/submissions`, `GET /ecrf/submissions/:id`, `PATCH /ecrf/submissions/:id/responses`, `POST /ecrf/submissions/:id/submit`, `POST /ecrf/submissions/:id/review` |
| eConsent | `GET /econsent/:trialPatientId`, `POST /econsent`, `POST /econsent/:trialPatientId/sign` (patient), `POST /econsent/:trialPatientId/withdraw` |
| Questionnaires (staff) | `GET|POST /questionnaires`, `GET /questionnaires/:id`, `POST /questionnaires/:id/assign`, `GET /questionnaires/assignments` |
| eCOA (patient) | `GET /ecoa`, `GET /ecoa/:assignmentId`, `POST /ecoa/:assignmentId/submit` |
| Audit trail (ADMIN/TRIAL_MANAGER) | `GET /audit` |

## Notes

- All demo/clinical data is fictional. Never use real patient information.
- The eConsent workflow is explicitly labeled in its API responses as an educational prototype, not a legally/regulatorily certified consent process (spec section 14).
- The AI assistant retrieves data only through controlled backend functions — it never executes arbitrary SQL.
- `backend/prisma/schema.prisma` was written and validated by hand in this environment because the sandbox's network allowlist doesn't include Prisma's engine CDN; run `npm run prisma:generate` / `prisma:migrate` on a machine with normal network access before `npm run dev` will boot successfully.
