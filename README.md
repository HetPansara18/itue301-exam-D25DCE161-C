# SwiftParcel Courier Booking & Tracking

SwiftParcel is a React/Vite client and Express/MongoDB API for parcel booking, tracking, and delivery-agent updates.

## Prerequisites

- Node.js 20 or newer and npm (the React Router version requires Node.js 20)
- MongoDB Community Server running locally, or a MongoDB connection string

## Configuration

Copy `.env.example` to `backend/.env` (PowerShell: `Copy-Item .env.example backend\.env`) and set `MONGO_URI` and a private `JWT_SECRET`. Do not commit `backend/.env`. The Vite client defaults to `http://localhost:5000`; set `VITE_API_URL` in `frontend/.env` only if the API runs elsewhere.

## Run locally

1. Start MongoDB.
2. In `backend`, run `npm.cmd install`, then `npm.cmd run seed` to create three sample hubs.
3. Start the API with `node server.js` (or `npm start`) from `backend`.
4. In `frontend`, run `npm.cmd install`, then `npm.cmd run dev`.
5. Open the Vite URL. Register a customer, then create an agent account directly in MongoDB by changing a customer's `role` to `agent`; log in again to use `/agent`.

The API listens on port 5000 by default. `GET /api/v1/health` checks server availability. All endpoints are under `/api/v1`.

## API outline

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/v1/auth/register` | Public |
| POST | `/api/v1/auth/login` | Public |
| GET | `/api/v1/hubs` | Public |
| PATCH | `/api/v1/hubs/:id` | Agent |
| POST | `/api/v1/parcels` | Customer |
| GET | `/api/v1/parcels/my` | Customer |
| PATCH | `/api/v1/parcels/:id/cancel` | Owner |
| PATCH | `/api/v1/parcels/:id/status` | Agent |

Protected API routes use `Authorization: Bearer <token>`. Register always creates a customer; assign `role: "agent"` to an account in MongoDB for agent access.

## Richardson Maturity Model

This API reaches **Level 2**: it exposes resource-oriented URIs and uses HTTP methods and status codes to represent operations and outcomes. It does not implement hypermedia controls (Level 3).

## Performance and runtime evidence

The eager comparison and lazy-loaded builds were both measured with the current dependencies. To reproduce the final build on Windows, run `npm.cmd run build` in `frontend`; the agent panel should be emitted as its own lazy-loaded chunk.

| Build | Main JavaScript bundle |
|---|---:|
| Before lazy loading | 196.18 kB (eager-load comparison build) |
| After lazy loading | 196.07 kB (local production build) |

The lazy build also emitted a separate AgentPanel chunk (1.58 kB). Capture the build output from your machine because generated filenames can differ. The bundle-size reduction is small because the panel is lightweight; the primary benefit is loading it only when requested.

| `GET /api/v1/hubs` cache result | Run 3 MISS and 3 HIT requests in Postman and record response times |
|---|---:|
| MISS average | Not measured |
| HIT average | Not measured |

Interpret the actual averages here after collecting them; do not compare fabricated timings. For code-split evidence, inspect the Vite build output and capture the browser Network panel with Slow 3G throttling, opening `/agent` only after initial load. For cache evidence, compare the response-time averages and confirm `X-Cache: MISS` then `X-Cache: HIT`. Capture Postman/API and MongoDB document evidence after running locally.

Example asynchronous console log order for a booking: the HTTP request logger records completion before `[NOTIFY] done`, because notification work is emitted in the background. Capture actual output from the running server for the report.

## Scaling analysis

An in-process node-cache is not shared between three backend instances, so a request routed to another instance can see a stale/missing cache entry and invalidation on one instance will not clear the others. Replace it with a shared Redis cache. The in-process EventEmitter likewise delivers notifications only on the instance that handled the booking and loses work on process restart; use a durable shared queue such as BullMQ/Redis (or a managed message broker) with independent workers. With shared infrastructure, API instances can remain stateless and horizontally scaled.

## Exam evidence and submission checklist

- Build evidence: the table above records eager and lazy build sizes from this workspace; capture your own build output for the report.
- Capture My Parcels with badges/filter, a successful `POST /api/v1/parcels` (201), and a 400 or 409 validation/duplicate response.
- Capture the build output showing a separate AgentPanel chunk, and DevTools Network under Slow 3G showing that chunk loading only when `/agent` is opened.
- Capture cache response headers/timings, console output showing POST completion before `[NOTIFY] done`, and a saved Parcel in MongoDB Compass.
- Put the collected screenshots in the PDF named `[RollNo]_SetA_Report.pdf`. Submit it with the public repository URL and final commit SHA using the faculty Google Form. This workspace cannot publish a public repository or submit the form for you.

## Test

Run `npm.cmd test` from `backend` for focused business-rule tests. API integration requires a running MongoDB instance.
