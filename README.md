# OCAI Awards 2026

Nomination and management system for the OCAI Awards. Nominators register, browse award categories, and submit nominations for themselves or someone else. Admins review every nomination, manage categories and look up users.

Built with MongoDB, Express, React and Node.js, and deployable to Vercel as a single project.

**Live demo:** _add your Vercel URL here_
**Demo video:** _add your video link here_

## Features

**Nominator app**

- Register, sign in and sign out with JWT sessions and client plus server validation
- Award categories loaded from the database with search, track filter, age group filter and server-side pagination
- Nomination form for self or someone else, with the age group list limited to what the chosen award accepts
- Parent or guardian section that appears for the 8 to 17 age group and is required by the API
- My Nominations dashboard listing each nomination with its ID, award, nominee, submission date and status, plus a counter of remaining nominations

**Admin app**

- Overview with registered users, total, pending, accepted and rejected nominations, and breakdowns by category and age group
- Nomination management with search, status, category and age filters, sorting and pagination
- Detail drawer with full nominee and guardian information, accept, reject or reset to pending, and admin remarks
- Award management: create, edit, manage eligibility criteria and age groups, open or close a category
- User management with search and a detail view listing each user's nominations

## Business rules

All rules are enforced by the API. The UI mirrors them for faster feedback.

| Rule | How |
| --- | --- |
| A user can nominate in at most **two distinct categories** | Service check on distinct awards per user |
| **No duplicate nominations** | Unique index on `{ user, award }` and on `{ award, nominee.email }`, plus service checks with clear messages |
| **Guardian details** required for age group **8 to 17** | Zod schema, Mongoose hook and the form |
| **Unique nomination ID** generated automatically | Atomic counter, format `OCAI26-00001` |
| Age group must be eligible for the award | Service check |
| Closed categories reject nominations | Service check |
| A remark is required to reject | Admin controller |
| Only admins reach admin routes; admins cannot nominate | Role middleware |

## Tech stack

| Area | Choice |
| --- | --- |
| Frontend | React 19, React Router 7, Vite, Axios, Lucide icons, hand-written CSS |
| Backend | Node.js, Express 5, Zod validation, Helmet, CORS, express-rate-limit |
| Database | MongoDB with Mongoose 8 |
| Auth | JWT (Bearer), bcrypt password hashing, role-based access |
| Tests | Vitest, Supertest and mongodb-memory-server for the API; Vitest and Testing Library for the UI |
| Hosting | Vercel (static client and serverless API) with MongoDB Atlas |

## Project structure

```
.
├── api/index.js              Vercel serverless entry, exports the Express app
├── client/                   React app
│   └── src/
│       ├── api/              Axios instance and endpoint functions
│       ├── components/       NominationForm, NominationRecord, AwardItem, layout and UI kit
│       ├── context/          Auth and toast providers
│       ├── hooks/            useAsync, useDebounce, useQuota
│       ├── lib/              Constants, formatting, validation
│       ├── pages/            Public, nominator and admin pages
│       └── styles/
├── server/                   Express API
│   ├── src/
│   │   ├── config/           Environment and database connection
│   │   ├── controllers/
│   │   ├── middleware/       Auth, validation, errors
│   │   ├── models/           User, Award, Nomination, Counter
│   │   ├── routes/
│   │   ├── seed/             Sample data and seed script
│   │   ├── services/         Nomination business rules
│   │   ├── utils/
│   │   └── validators/       Zod schemas
│   └── tests/
├── docs/                     API reference, database schema, Postman collection
└── vercel.json
```

## Getting started

### Requirements

- Node.js 20 or newer
- A MongoDB connection string (MongoDB Atlas free tier or a local MongoDB)

### 1. Install

```bash
git clone https://github.com/Abhishekkx/Idia-One.git
cd Idia-One
npm install
```

This installs both workspaces (`server` and `client`).

### 2. Configure

```bash
cp server/.env.example server/.env
```

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `PORT` | API port, default `5000` |
| `CLIENT_URL` | Allowed CORS origin(s), comma separated |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seed script |

Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

### 3. Seed sample data

```bash
npm run seed
```

This clears the collections and loads fictional sample data.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@ocai.test` | `Admin@2026` |
| User | `riya@example.com` | `User@2026` (both nominations used) |
| User | `arjun@example.com` | `User@2026` (one nomination left) |
| User | `sana@example.com` | `User@2026` |

### 4. Run

```bash
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000/api

Vite proxies `/api` to the API, so no extra configuration is needed.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | API and client together with live reload |
| `npm run seed` | Reset and load sample data |
| `npm test` | API and UI test suites |
| `npm run build` | Production build of the client |
| `npm run lint` | Lint the client |

## Testing

```bash
npm test
```

- **API (32 tests):** registration, login, token checks, role access, award filters and pagination, the two category limit, duplicate prevention, guardian rule, nomination ID sequence, admin dashboard counts, status updates with remarks, and user management. Runs against an in-memory MongoDB, so no database setup is needed. The first run downloads a MongoDB binary.
- **UI (18 tests):** form validation helpers, the nomination form (age groups per award, guardian section, self prefill, disabled used categories, payload) and the ticket component.

## API

Full reference in [docs/API.md](docs/API.md). Import [docs/OCAI-Awards.postman_collection.json](docs/OCAI-Awards.postman_collection.json) into Postman to try every endpoint.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Authenticate user |
| GET | `/api/auth/me` | Signed in | Current user |
| POST | `/api/auth/logout` | Signed in | Sign out |
| GET | `/api/awards` | Public | Fetch award categories |
| GET | `/api/awards/:slug` | Public | One award category |
| POST | `/api/nominations` | User | Submit nomination |
| GET | `/api/nominations/me` | User | Fetch user's nominations |
| GET | `/api/nominations/me/:id` | User | One of the user's nominations |
| GET | `/api/admin/dashboard` | Admin | Dashboard statistics |
| GET | `/api/admin/nominations` | Admin | Fetch all nominations |
| GET | `/api/admin/nominations/:id` | Admin | Nomination details |
| PATCH | `/api/admin/nominations/:id/status` | Admin | Update nomination status |
| GET | `/api/admin/awards` | Admin | All categories with counts |
| POST | `/api/admin/awards` | Admin | Create award category |
| PATCH | `/api/admin/awards/:id` | Admin | Update award category |
| GET | `/api/admin/users` | Admin | Registered users |
| GET | `/api/admin/users/:id` | Admin | User details and nominations |

## Database

Schema, indexes and where each rule is enforced: [docs/DATABASE.md](docs/DATABASE.md). Sample data: [server/src/seed/data.js](server/src/seed/data.js).

## Deploying to Vercel

The client is served as static files and the Express app runs as one serverless function at `/api`. `vercel.json` sets the build and routing.

1. **MongoDB Atlas.** Create a free cluster, add a database user, and under Network Access allow `0.0.0.0/0` (Vercel functions do not have fixed IPs). Copy the connection string and add a database name, for example `/ocai-awards`.
2. **Seed Atlas once** from your machine with `MONGODB_URI` in `server/.env` pointing to Atlas: `npm run seed`.
3. **Import the repository** in Vercel. Keep the root directory as the repository root. Build settings are read from `vercel.json`.
4. **Environment variables** in Vercel project settings: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN` (optional) and `NODE_ENV=production`. `CLIENT_URL` is not needed because the client and API share a domain.
5. **Deploy**, then open `https://<your-app>.vercel.app/api/health` to confirm the API can reach the database.

The database connection is cached between invocations so warm requests reuse it.

## Security notes

- Passwords hashed with bcrypt and never returned by the API
- Roles cannot be set through registration
- Every request body, query and route parameter is validated with Zod
- Search input is escaped before it is used in a regular expression
- Helmet headers, a 100 KB body limit, and rate limiting on sign in and registration
- Production errors do not leak stack traces

## Design

- Awards-night palette: near-black and warm white with a gold accent, set in Cormorant Garamond for headings and Manrope for text
- Home page: full-bleed hero with a live countdown, a scrolling ticker of categories, category cards, a sticky "how it works" story with a scroll progress line, count-up figures, an FAQ and a closing call to action
- An opening sequence on the first visit of each session: a gold trophy draws itself, then OCAI and Awards 2026 rise in before the page is revealed (tap to skip)
- Scroll motion without a library (`client/src/hooks/useScrollEffects.js`, `client/src/styles/motion.css`): elements reveal from the left, right, below or as a clip, and replay from above when you scroll back up; the hero photograph, copy and gold orbit move with the scroll; a band of large words slides in opposite directions; the step nearest the centre lights up; the closing card grows into place; the header hides while scrolling down and returns on the way up
- Inner pages share a dark banner, sticky filters, card grids and a two-column nomination form with a guide panel
- Every animation is switched off under `prefers-reduced-motion`
- Photographs of a real auditorium, a stage microphone and theatre seats

The three photographs are licensed stand-ins from Wikimedia Commons, credited at `/credits`. Replace them with IdiaOne's own event photographs in `client/public/photos` before a public launch.

## Notes

All names, emails and phone numbers in the sample data are fictional.
