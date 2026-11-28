# Database Schema

MongoDB with Mongoose. Four collections.

```
users 1 ──── * nominations * ──── 1 awards
                  │
                  └── reviewedBy ──> users (admin)

counters  (sequence for nomination IDs)
```

## users

| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, 2 to 80 characters |
| `email` | String | Required, unique, lowercased |
| `phone` | String | Optional |
| `password` | String | bcrypt hash (cost 12), never returned (`select: false`) |
| `role` | String | `user` (default) or `admin`, indexed |
| `lastLoginAt` | Date | Updated on sign in |
| `createdAt`, `updatedAt` | Date | Timestamps |

## awards

| Field | Type | Notes |
| --- | --- | --- |
| `title` | String | Required, unique |
| `slug` | String | Unique, generated from title, used in URLs |
| `track` | String | Enum of six tracks, indexed |
| `description` | String | Required, up to 600 characters |
| `eligibility` | [String] | At least one criterion |
| `ageGroups` | [String] | At least one of `8-17`, `18-25`, `26-40`, `41-60`, `60+` |
| `isActive` | Boolean | Default `true`. Inactive awards are hidden from the public list and reject new nominations |
| `createdAt`, `updatedAt` | Date | Timestamps |

## nominations

| Field | Type | Notes |
| --- | --- | --- |
| `nominationId` | String | Unique, format `OCAI26-00001` |
| `user` | ObjectId → users | Who submitted it |
| `award` | ObjectId → awards | Category |
| `nominationType` | String | `self` or `other` |
| `nominee.name` | String | Required |
| `nominee.email` | String | Required, lowercased |
| `nominee.mobile` | String | Required, 10 to 15 digits |
| `nominee.ageGroup` | String | Required, enum |
| `nominee.socialUrl` | String | Required, http or https |
| `nominee.bio` | String | Required, 50 to 1200 characters |
| `guardian` | Object | `name`, `relation`, `mobile`, optional `email`. Present only for age group `8-17` |
| `status` | String | `pending` (default), `accepted`, `rejected` |
| `remarks` | String | Admin note shown to the nominator |
| `reviewedBy` | ObjectId → users | Admin who last changed the status |
| `reviewedAt` | Date | When the status last changed |
| `createdAt`, `updatedAt` | Date | Timestamps. `createdAt` is the submission date |

### Indexes

| Index | Purpose |
| --- | --- |
| `{ nominationId: 1 }` unique | Lookup and uniqueness of the public ID |
| `{ user: 1, award: 1 }` unique | One nomination per user per category |
| `{ award: 1, "nominee.email": 1 }` unique | The same person cannot be nominated twice in a category |
| `{ status: 1 }`, `{ user: 1 }`, `{ award: 1 }`, `{ createdAt: -1 }` | Admin filters and sorting |

A `pre('validate')` hook also rejects a minor's nomination without guardian details, so the rule holds even outside the API.

## counters

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | String | Sequence name, `nomination` |
| `seq` | Number | Incremented atomically with `findOneAndUpdate` + `$inc` + `upsert` |

Using an atomic counter rather than counting documents keeps IDs unique under concurrent submissions.

## Business rules and where they live

| Rule | Enforced by |
| --- | --- |
| Maximum two distinct categories per user | `services/nomination.service.js` (distinct award count) |
| No duplicate nomination by the same user in a category | Service check and unique index `{ user, award }` |
| No duplicate nominee in a category | Service check and unique index `{ award, nominee.email }` |
| Guardian required for 8 to 17 | Zod schema, Mongoose `pre('validate')` hook, and the form |
| Age group must match the award | Service check |
| Inactive awards closed | Service check |
| Unique nomination ID | Atomic counter and unique index |

## Sample data

`npm run seed` loads fictional data from [`server/src/seed/data.js`](../server/src/seed/data.js):

- 1 admin (from `ADMIN_*` environment variables)
- 3 users: `riya@example.com`, `arjun@example.com`, `sana@example.com`, all with password `User@2026`
- 9 award categories across all six tracks, one of them inactive
- 4 nominations covering every status and one minor with guardian details

Running the seed clears the existing collections first.
