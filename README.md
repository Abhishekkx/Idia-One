# OCAI Awards 2026: Nomination & Management System

A full-stack MERN application for the OCAI Awards 2026. Nominators register, browse award categories and submit nominations for themselves or someone else. Admins review every nomination, manage award categories and look up registered users.

Submitted for the **IdiaOne Events Internal Assessment, Round 02** (MERN Stack Developer).

| | |
| --- | --- |
| Live deployment | _add the Vercel URL_ |
| Demo video | _add the video link_ |
| Repository | https://github.com/Abhishekkx/Idia-One |

## Contents

1. [Technology](#technology)
2. [Customer application](#customer-application)
3. [Business logic](#business-logic)
4. [Admin application](#admin-application)
5. [Backend APIs](#backend-apis)
6. [Technical expectations](#technical-expectations)
7. [Experience-based expectations](#experience-based-expectations)
8. [Submission checklist](#submission-checklist)
9. [Project structure](#project-structure)
10. [Getting started](#getting-started)
11. [Testing](#testing)
12. [Deployment](#deployment)
13. [Design and motion](#design-and-motion)

## Technology

| Area | Required | Used |
| --- | --- | --- |
| Frontend | React.js | React 19, React Router 7, Vite, Axios, Lucide icons |
| Backend | Node.js & Express.js | Node.js 20+, Express 5 |
| Database | MongoDB & Mongoose | MongoDB Atlas, Mongoose 8 |
| Language | JavaScript / TypeScript | JavaScript (ES modules) |
| API architecture | REST API | REST with a consistent JSON response shape |
| Authentication | JWT | JWT bearer tokens, bcrypt password hashing |
| Version control | Git | Git, hosted on GitHub |
| Validation | | Zod on the server, matching checks in the forms |
| Testing | | Vitest, Supertest, mongodb-memory-server, Testing Library |
| Hosting | | Vercel (client and serverless API) with MongoDB Atlas |

## Customer application

### User authentication

| Requirement | Implementation |
| --- | --- |
| User registration | `/register` with name, email, optional mobile and password |
| User login and logout | `/login`; sign out from the header clears the session |
| Form validation | Field-level errors in every form, repeated on the server |
| Protected dashboard | `/dashboard` and `/nominate` require a signed-in user; admins are sent to `/admin` |

### Award listing

| Requirement | Implementation |
| --- | --- |
| Categories loaded from the database | `/awards` reads active categories from MongoDB |
| Title, description and eligibility | Each card shows all three, plus the accepted age groups |
| Search and filter | Search by text, filter by track and age group, server-side pagination |
| Nominate Now button | Opens the form with that category selected; shows when a category is already used or the limit is reached |

### Nomination form

| Requirement | Implementation |
| --- | --- |
| Nominate self or someone | Toggle between Myself and Someone else; Myself fills in the account details |
| Nominee name | Required |
| Award category | Required; categories already used are disabled |
| Age group | Required; limited to the groups the chosen category accepts |
| Mobile number and email | Required and validated |
| Social media profile URL | Required, must be an http or https link |
| Introduction or short biography | 50 to 1,200 characters with a live counter |
| Submit nomination | Returns the new nomination ID and shows it straight away |

### My nominations

Each nomination shows its **nomination ID**, **award title**, **nominee information**, **submission date** and **status** (Pending, Accepted or Rejected, shown as Under review, Accepted or Not selected), plus the admin's remark once a decision is made. The page filters by status and shows how many of the two nominations are used.

## Business logic

Every rule is validated on the backend; the forms repeat the checks for faster feedback.

| Rule | How it is enforced |
| --- | --- |
| A user can nominate in a maximum of two distinct categories | `server/src/services/nomination.service.js` counts distinct awards per user before saving |
| Duplicate nominations are prevented | Unique index on `{ user, award }` and on `{ award, nominee.email }`, plus service checks with clear messages |
| Parent or guardian information appears for ages 8 to 17 | The form shows the guardian section; the Zod schema and a Mongoose hook reject a minor without guardian details |
| A unique nomination ID is generated automatically | Atomic counter in the `counters` collection, format `OCAI26-00001` |
| Business rules are validated on the backend | Zod schemas, service checks and database indexes; the API returns 400, 409 or 422 with a readable message |

Additional rules: the nominee's age group must be one the category accepts, closed categories reject nominations, admins cannot submit nominations, and a remark is required to reject a nomination.

## Admin application

| Area | Requirement | Implementation |
| --- | --- | --- |
| Dashboard | Total registered users, total, pending, accepted and rejected nominations | `/admin` stat cards, plus nominations by category and by age group and the latest submissions |
| Nomination management | View all, search and filter, view details, accept or reject, add remarks | `/admin/nominations`: search by ID, name, email or mobile; filter by status, category and age; sort by date; detail drawer with accept, reject, reset and remarks |
| Award management | Create, edit, manage eligibility, activate or deactivate | `/admin/awards`: create and edit form with an eligibility list and age group picker; open and close switch on each row |
| User management | View users, view user details and their nominations | `/admin/users`: search and paginate users; detail drawer lists each user's nominations |

## Backend APIs

All required endpoints are implemented. Full request and response examples are in [docs/API.md](docs/API.md), and every request is in the Postman collection [docs/OCAI-Awards.postman_collection.json](docs/OCAI-Awards.postman_collection.json).

### Required endpoints

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Register user | Public |
| POST | `/api/auth/login` | Authenticate user | Public |
| GET | `/api/awards` | Fetch award categories | Public |
| POST | `/api/nominations` | Submit nomination | User |
| GET | `/api/nominations/me` | Fetch user's nominations | User |
| GET | `/api/admin/dashboard` | Fetch dashboard statistics | Admin |
| GET | `/api/admin/nominations` | Fetch all nominations | Admin |
| PATCH | `/api/admin/nominations/:id/status` | Update nomination status | Admin |
| POST | `/api/admin/awards` | Create award category | Admin |
| PATCH | `/api/admin/awards/:id` | Update award category | Admin |

### Supporting endpoints

| Method | Endpoint | Purpose | Access |
| --- | --- | --- | --- |
| GET | `/api/health` | Health check | Public |
| GET | `/api/auth/me` | Current user | Signed in |
| POST | `/api/auth/logout` | Sign out | Signed in |
| GET | `/api/awards/:slug` | One award category | Public |
| GET | `/api/nominations/me/:id` | One of the user's nominations | User |
| GET | `/api/admin/nominations/:id` | Nomination details | Admin |
| GET | `/api/admin/awards` | All categories with nomination counts | Admin |
| GET | `/api/admin/users` | Registered users | Admin |
| GET | `/api/admin/users/:id` | User details and nominations | Admin |

### Response format

```json
{ "success": true, "message": "Nomination submitted", "data": {}, "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 } }
```

```json
{ "success": false, "error": { "message": "Parent or guardian details are required for nominees aged 8-17", "details": [{ "field": "guardian", "message": "..." }] } }
```

## Technical expectations

| Expectation | Where |
| --- | --- |
| Proper MongoDB schema design | Four collections with references, enums and indexes: [docs/DATABASE.md](docs/DATABASE.md) |
| Authentication and role-based access control | `server/src/middleware/auth.js`: JWT verification and `authorize('admin' \| 'user')` on every protected route |
| Password hashing | bcrypt with cost 12 in a Mongoose pre-save hook; passwords are never returned |
| Server-side validation | Zod schemas for every body, query and route parameter in `server/src/validators` |
| Structured API responses and error handling | `sendSuccess` helper and one error handler that maps validation, cast, duplicate-key and custom errors to clear status codes |
| Reusable components and modular architecture | Server split into config, models, validators, middleware, services, controllers and routes; client into pages, components, hooks, context and lib |
| Environment variable configuration | `server/.env.example`; secrets live only in `server/.env` and the Vercel settings |
| Responsive and professional UI/UX | Checked at desktop, tablet and 390px phone widths; keyboard focus styles and reduced-motion support |

Security extras: Helmet headers, CORS allow list, a 100 KB body limit, rate limiting on login and registration, escaped search input, and no role can be set through registration.

## Experience-based expectations

| Requirement | Status |
| --- | --- |
| Customer application | Done |
| Admin nomination management | Done |
| Backend and database integration | Done |
| Authentication and authorization | Done |
| Award management | Done |
| User management | Done |
| Server-side pagination and filtering | Done: awards, my nominations, admin nominations, admin awards and users all page and filter in MongoDB |
| API documentation | Done: [docs/API.md](docs/API.md) and the Postman collection |
| Automated testing | Done: 32 API tests and 18 interface tests |

## Submission checklist

| Item | Location |
| --- | --- |
| Complete frontend and backend source code | `client/` and `server/` |
| GitHub repository link | https://github.com/Abhishekkx/Idia-One |
| Database schema and sample data | [docs/DATABASE.md](docs/DATABASE.md) and [server/src/seed/data.js](server/src/seed/data.js), loaded with `npm run seed` |
| Postman API collection or API documentation | [docs/OCAI-Awards.postman_collection.json](docs/OCAI-Awards.postman_collection.json) and [docs/API.md](docs/API.md) |
| README with installation instructions | This file |
| Application demonstration video | Link at the top of this file |
| Live deployment link | Link at the top of this file |

All names, emails and phone numbers in the sample data are fictional. The app is not connected to any production system.

## Project structure

```
.
├── api/index.js              Vercel serverless entry that exports the Express app
├── client/                   React application
│   ├── public/photos/        Licensed photographs
│   └── src/
│       ├── api/              Axios instance and endpoint functions
│       ├── components/       Forms, cards, records, intro, layout and UI kit
│       ├── context/          Auth and toast providers
│       ├── hooks/            Data loading, debounce, quota and scroll effects
│       ├── lib/              Constants, formatting, validation, photos, tracks
│       ├── pages/            Public, nominator, auth and admin pages
│       └── styles/           global.css and motion.css
├── server/                   Express API
│   ├── src/
│   │   ├── config/           Environment and database connection
│   │   ├── controllers/      Request handlers
│   │   ├── middleware/       Auth, validation and error handling
│   │   ├── models/           User, Award, Nomination, Counter
│   │   ├── routes/           Route definitions
│   │   ├── seed/             Sample data and seed script
│   │   ├── services/         Nomination business rules
│   │   ├── utils/            Constants, errors, responses
│   │   └── validators/       Zod schemas
│   └── tests/                API test suites
├── docs/                     API reference, database schema, Postman collection
└── vercel.json               Build, install and routing for Vercel
```

## Getting started

### Requirements

- Node.js 20 or newer
- A MongoDB connection string (MongoDB Atlas free tier works). Without one, development falls back to a temporary in-memory database with the sample data.

### 1. Install

```bash
git clone https://github.com/Abhishekkx/Idia-One.git
cd Idia-One
npm install
```

One install covers both workspaces, `server` and `client`.

### 2. Configure

```bash
cp server/.env.example server/.env
```

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string, for example `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/ocai-awards` |
| `JWT_SECRET` | Long random string used to sign tokens |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `PORT` | API port, default `5000` |
| `CLIENT_URL` | Allowed CORS origins, comma separated |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seed script |

Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

### 3. Load sample data

```bash
npm run seed
```

This clears the app's collections and loads 9 award categories (one closed), 3 users, 1 admin and 4 nominations covering every status.

| Role | Email | Password | State |
| --- | --- | --- | --- |
| Admin | `admin@ocai.test` | `Admin@2026` | |
| User | `riya@example.com` | `User@2026` | Both nominations used |
| User | `arjun@example.com` | `User@2026` | One nomination left |
| User | `sana@example.com` | `User@2026` | One nomination left |

### 4. Run

```bash
npm run dev
```

- Client: http://localhost:5173
- API: http://localhost:5000/api

Vite proxies `/api` to the API, so the client needs no extra configuration.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | API and client together with live reload |
| `npm run seed` | Reset and load the sample data |
| `npm test` | API and interface test suites |
| `npm run build` | Production build of the client |
| `npm run lint` | Lint the client |

## Testing

```bash
npm test
```

**API, 32 tests** (Vitest, Supertest, in-memory MongoDB, no setup needed; the first run downloads a MongoDB binary):

- registration, login, token checks and role access
- award listing with search, track, age group and pagination
- the two-category limit, duplicate prevention by user and by nominee, the guardian rule and age eligibility
- sequential nomination IDs
- admin dashboard counts, status updates with remarks, nomination detail and user management

**Interface, 18 tests** (Vitest and Testing Library):

- form validation helpers and payload building
- the nomination form: age groups per category, guardian section, self prefill, disabled used categories, submitted payload
- the nomination record: ID, award, nominee, date, status and remarks

## Deployment

The client is served as static files and the Express app runs as one serverless function at `/api`. [vercel.json](vercel.json) sets the install, build and routing.

1. **MongoDB Atlas.** Create a free cluster, add a database user with read and write access, and allow `0.0.0.0/0` under Network Access (Vercel functions have no fixed IPs). Copy the connection string and add the database name `ocai-awards`.
2. **Seed Atlas once** from your machine with that `MONGODB_URI` in `server/.env`: `npm run seed`.
3. **Import the repository in Vercel.** Keep the root directory as `./` and set the application preset to **Other** so the repository's `vercel.json` is used.
4. **Environment variables:** `MONGODB_URI`, `JWT_SECRET` and `NODE_ENV=production`.
5. **Deploy**, then open `https://<project>.vercel.app/api/health` to confirm the API reaches the database. After changing a variable, redeploy.

## Design and motion

- Awards-night palette: near-black and warm white with a gold accent, set in Cormorant Garamond for headings and Manrope for text
- Opening sequence on the first visit of each session: a gold trophy draws itself, then OCAI and Awards 2026 rise in (tap to skip)
- Home page: full-bleed hero with a live countdown, a ticker of categories, category cards, a band of large words that moves with the scroll, a sticky "how it works" story, count-up figures, an FAQ and a closing call to action
- Scroll motion without a library ([useScrollEffects.js](client/src/hooks/useScrollEffects.js), [motion.css](client/src/styles/motion.css)): reveals from the left, right, below or as a clip that replay from above when scrolling back up; the hero, orbit ring and closing card move with the scroll; the active step lights up; the header hides while scrolling down and returns on the way up
- Every animation is switched off under `prefers-reduced-motion`
- Photographs are licensed stand-ins from Wikimedia Commons, credited at `/credits`; replace them with IdiaOne's own event photographs in `client/public/photos` before a public launch
