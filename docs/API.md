# API Reference

Base URL: `http://localhost:5000/api` locally, `https://<your-app>.vercel.app/api` in production.

A Postman collection with every request is in [`OCAI-Awards.postman_collection.json`](./OCAI-Awards.postman_collection.json). Run **Login as user** or **Login as admin** first and the token is saved to the collection automatically.

## Conventions

**Authentication.** Send the JWT returned by register or login as `Authorization: Bearer <token>`.

**Success response**

```json
{
  "success": true,
  "message": "Nomination submitted",
  "data": {},
  "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 }
}
```

`message` and `meta` are only present when relevant.

**Error response**

```json
{
  "success": false,
  "error": {
    "message": "Parent or guardian details are required for nominees aged 8-17",
    "details": [{ "field": "guardian", "message": "Parent or guardian details are required for nominees aged 8-17" }]
  }
}
```

| Status | Meaning |
| --- | --- |
| 400 | Validation failed. `details` lists each invalid field |
| 401 | Missing, invalid or expired token, or wrong credentials |
| 403 | Signed in but the role is not allowed |
| 404 | Resource or route not found |
| 409 | Duplicate (email, award title, or nomination) |
| 422 | Business rule violated (category limit, inactive award, ineligible age group) |
| 429 | Too many sign in attempts |

**Pagination.** List endpoints accept `page` (default 1) and `limit` (default 10, max 100) and return `meta`.

**Enums**

| Name | Values |
| --- | --- |
| Age group | `8-17`, `18-25`, `26-40`, `41-60`, `60+` |
| Track | `Innovation`, `Social Impact`, `Arts & Culture`, `Sports`, `Enterprise`, `Young Achievers` |
| Status | `pending`, `accepted`, `rejected` |
| Nomination type | `self`, `other` |

## Auth

### POST /auth/register

Public. Creates a `user` account. The `role` field is ignored if sent.

```json
{ "name": "Neha Shah", "email": "neha@example.com", "phone": "9876543210", "password": "Secure123" }
```

`phone` is optional. Password needs 8 to 64 characters with at least one letter and one number.

**201** `data: { token, user }`. **409** if the email is taken.

### POST /auth/login

Public.

```json
{ "email": "neha@example.com", "password": "Secure123" }
```

**200** `data: { token, user }`. **401** with a generic message on wrong email or password.

### GET /auth/me

Any signed in user. **200** `data: { user }`.

### POST /auth/logout

Any signed in user. Tokens are stateless, so the client discards its token. **200**.

## Awards

### GET /awards

Public. Active categories only, sorted by title.

| Query | Description |
| --- | --- |
| `q` | Matches title, description or eligibility text |
| `track` | One track |
| `ageGroup` | Categories open to this age group |
| `page`, `limit` | Default limit is 12 |

### GET /awards/:slug

Public. A single active category, for example `/awards/green-champion`.

## Nominations

Requires role `user`. Admin accounts cannot submit nominations.

### POST /nominations

```json
{
  "awardId": "665f1c...",
  "nominationType": "other",
  "nominee": {
    "name": "Kabir Menon",
    "email": "kabir.menon@example.com",
    "mobile": "9876500044",
    "ageGroup": "8-17",
    "socialUrl": "https://www.instagram.com/kabir.builds",
    "bio": "At least 50 characters describing the nominee and their work."
  },
  "guardian": { "name": "Riya Menon", "relation": "Mother", "mobile": "9876500011", "email": "riya@example.com" }
}
```

Rules enforced on the server, in this order:

1. The award must exist (**404**) and be active (**422**).
2. `nominee.ageGroup` must be one of the award's age groups (**422**).
3. The user must not already have a nomination in this award (**409**).
4. The user must have nominated in fewer than 2 distinct awards (**422**).
5. The same nominee email must not already be nominated in this award by anyone (**409**).
6. `guardian` with `name`, `relation` and `mobile` is required when `ageGroup` is `8-17` (**400**) and is discarded for other age groups.

**201** returns the nomination with a generated `nominationId` such as `OCAI26-00042`.

### GET /nominations/me

The signed in user's nominations, newest first. Filter with `status`.

`meta.quota` reports `{ used, limit, remaining, awardIds }` so the UI can show remaining slots and disable categories already used.

### GET /nominations/me/:id

One of the user's own nominations.

## Admin

Requires role `admin`.

### GET /admin/dashboard

```json
{
  "stats": { "totalUsers": 3, "totalNominations": 5, "pending": 2, "accepted": 2, "rejected": 1, "activeAwards": 8 },
  "byAward": [{ "awardId": "...", "title": "Emerging Artist", "count": 2 }],
  "byAgeGroup": [{ "ageGroup": "8-17", "count": 2 }],
  "recent": []
}
```

`totalUsers` counts accounts with role `user`.

### GET /admin/nominations

| Query | Description |
| --- | --- |
| `q` | Nomination ID, nominee name, email or mobile |
| `status` | `pending`, `accepted` or `rejected` |
| `award` | Award id |
| `ageGroup` | Nominee age group |
| `sort` | `newest` (default) or `oldest` |
| `page`, `limit` | Pagination |

### GET /admin/nominations/:id

Full nomination with award, submitting user and reviewer.

### PATCH /admin/nominations/:id/status

```json
{ "status": "rejected", "remarks": "Portfolio link did not open." }
```

`remarks` is required when rejecting (unless the nomination already has one). The reviewer and review time are recorded.

### GET /admin/awards

All categories including inactive ones, each with `nominationCount`. Accepts `q`, `track`, `ageGroup`, `status` (`active` or `inactive`), `page`, `limit`.

### POST /admin/awards

```json
{
  "title": "Community Hero",
  "track": "Social Impact",
  "description": "For people who quietly hold their neighbourhood together.",
  "eligibility": ["Active in the community for at least a year"],
  "ageGroups": ["18-25", "26-40"],
  "isActive": true
}
```

The slug is generated from the title. **409** if the title exists.

### PATCH /admin/awards/:id

Any subset of the create fields. Send `{ "isActive": false }` to close a category.

### GET /admin/users

Accepts `q` (name, email or mobile), `role`, `page`, `limit`. Each user includes `nominationCount`.

### GET /admin/users/:id

`data: { user, nominations }`.

## Health

### GET /health

Public. `{ "success": true, "data": { "status": "ok", "time": "..." } }`
