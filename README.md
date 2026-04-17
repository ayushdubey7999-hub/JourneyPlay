# JourneyPlay

JourneyPlay is a full-stack travel and OTT booking platform built with Next.js, TypeScript, and MongoDB.

## Project structure

- `frontend/components`: all UI components for pages and dashboards
- `backend/src`: backend business logic (`store`, `auth`, `http`) and MongoDB data layer (`backend/src/db/*`)
- `src/app`: Next.js app routes/pages
- `src/lib`: compatibility bridge modules that re-export backend modules

## What's implemented

### Frontend pages
- **Public**: Landing page with platform overview, featured offerings, and entry points for travelers and partners
- **Travel**: Search/filter offerings, view details, and book with integrated OTT session creation
- **Session viewer**: Live countdown, content catalog, and session extension/top-up UI
- **Traveler account**: Profile, booking history, and active/past OTT sessions
- **Partner dashboard**: Offering management, content bundle, and payout settings
- **Admin panel**: Platform analytics, partner management, booking oversight, and session allocation

### Backend API routes
- **Auth**: `/api/auth/login` (Manus OAuth placeholder), `/api/auth/logout`
- **Bookings**: `GET /api/bookings`, `POST /api/bookings`, `GET /api/bookings/[id]`
- **Sessions**: `GET /api/sessions`, `POST /api/sessions`, `POST /api/sessions/[sessionId]/extend`
- **Partners**: `GET /api/partners`, `POST /api/partners`
- **Content**: `GET /api/content`, `POST /api/content`
- **Admin**: `GET /api/admin/analytics`

### Data layer
- MongoDB-backed store (`src/lib/store.ts`) with async CRUD for users, bookings, sessions, partners, offerings, and content
- Collections mirror SQL table names: `users`, `bookings`, `sessions`, `partners`, `offerings`, `content`
- Automatic index creation for performance (role, owner, text search, status, and sort fields)
- Seed-on-first-run demo data for local development
- Role-based access control in auth helpers and page guards

### Frontend dynamics
- Static list rendering replaced with API-driven loading in interactive surfaces
- Structured API client layer in `src/lib/api-client.ts`
- Loading indicators, error handling, and manual reload controls for dynamic views
- Global client state (`AppStateProvider`) for auth token/session state and reactive refresh signals

## Setup

1. Install dependencies with `npm install`.
2. Start MongoDB locally (default URI `mongodb://127.0.0.1:27017`).
3. Optionally configure:
	- `MONGODB_URI`
	- `MONGODB_DB` (default `journeyplay`)
	- `MONGODB_MEMORY_FALLBACK` (default enabled in development/test; set to `false` to disable)
	- `MONGODB_MEMORY_VERSION` (default `7.0.14` for embedded fallback)
	- `AUTH_TOKEN_SECRET`
4. Run `npm run dev` to start the development server (port 3000).
5. To reseed demo data, run `npm run seed`.

If no MongoDB service is reachable in development/test, the app can auto-start an embedded Mongo fallback. The first run may download a MongoDB binary and can take a few minutes.

## SQL to Mongo migration

Use `src/lib/db/sql-to-mongo-migration.ts` to map SQL-exported rows into MongoDB collections.

Table/collection mapping:
- `users` -> `users`
- `bookings` -> `bookings`
- `sessions` -> `sessions`
- `partners` -> `partners`
- `content` -> `content`

Schema migration rules:
- SQL rows become JSON documents.
- IDs are normalized to string IDs used by the app.
- Relational links are preserved as reference fields (`userId`, `partnerId`, `offeringId`, `bookingId`).
- Nested arrays like tags are stored directly as document fields.

## Validation

- `npm run build` passes with type checking and static generation.
- `npm test` requires an active MongoDB instance at `MONGODB_URI`.
- The app uses Next.js typed routes and async route params.

## Requesting user headers

The demo defaults to the traveler role. To test different roles or users, pass headers in API calls or modify the demo headers:
- `x-user-id`: User ID from the store (e.g., `user-traveler`, `user-partner`, `user-admin`)
- `x-user-role`: Role to assume when not found (e.g., `traveler`, `partner`, `admin`)

Example `curl` with admin headers:
```bash
curl -H "x-user-id: user-admin" -H "x-user-role: admin" http://localhost:3000/api/admin/analytics
```

## Demo data and user flow

1. **Ava Stone** (traveler): Can search offerings, book trips, view active OTT sessions, and extend sessions
2. **Milo Chen** (partner): Can manage offerings under Alpine Rail and upload content
3. **Jordan Patel** (admin): Can view analytics, manage partners, and allocate sessions

## Next steps

- Wire Manus OAuth to a production provider
- Add token refresh/expiry enforcement for auth sessions
- Add integration tests with a Mongo test container
- Add caching for high-volume endpoints and tune indexes from production query plans