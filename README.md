# SwiftParcel — Courier Booking & Tracking System (ITUE301 · Set A)

- **Student Name:** Aum Devendra Pandya
- **Student ID:** `24IT058`
- **Course:** ITUE301 — Advanced Web Development Frameworks (Set A)
- **Repository:** [Aum3136/itue301-exam-24it058-C1](https://github.com/Aum3136/itue301-exam-24it058-C1)

---

## Architecture & Folder Structure

```text
AWDF_EXTERNAL_EXAM/
├── backend/
│   ├── config/          # MongoDB Atlas connection & Gujarat hub seeder
│   ├── events/          # Node EventEmitter ('parcel-booked' async listener)
│   ├── middleware/      # requestLogger, authGuard, authorize, validateParcel, errorHandler
│   ├── models/          # Mongoose schemas (Customer, Hub, Parcel) with indexes & virtuals
│   ├── routes/          # Versioned REST routers (/api/v1/auth, /hubs, /parcels)
│   ├── utils/           # Shared node-cache instance (stdTTL: 60s)
│   ├── .env.example     # Environment variable template
│   ├── package.json
│   └── server.js        # Express entry point & middleware registration pipeline
├── frontend/
│   ├── src/
│   │   ├── api/         # Fetch API client with Bearer JWT attachment & error parsing
│   │   ├── components/  # NavBar, ProtectedRoute, ParcelCard (presentational)
│   │   ├── context/     # AuthContext (JWT decoding, role state, localStorage persistence)
│   │   ├── pages/       # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy)
│   │   ├── App.jsx      # React Router v6 routes + React.lazy / Suspense boundary
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Environment Setup & Run Instructions

### 1. Backend (`/backend`)

Create `backend/.env` from `backend/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/swiftparcel?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=1h
```

Install dependencies and start the Express server (auto-seeds the 4 Gujarat hubs on first boot):

```bash
cd backend
npm install
npm run dev
```

### 2. Frontend (`/frontend`)

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Install dependencies and start the Vite development server:

```bash
cd frontend
npm install
npm run dev
```

---

## Task 1 & Task 2 — Frontend Architecture & Code-Splitting Analysis

### Component Design & Role Routing

- **`AuthContext` (`src/context/AuthContext.jsx`):** Persists JWT and decoded user identity (`id`, `name`, `email`, `role`) across reloads and exposes `login()`, `register()`, and `logout()`.
- **`ProtectedRoute` (`src/components/ProtectedRoute.jsx`):** Guards `/book` and `/my-parcels` for authenticated users and restricts `/agent` strictly to `role === 'agent'`, redirecting unauthorized requests to `/login` or `/my-parcels`.
- **`ParcelCard` (`src/components/ParcelCard.jsx`):** Purely presentational component receiving `parcel` and `onCancel` props—contains zero API calls or internal state.

### Lazy Loading & Vite Production Bundle Comparison

`AgentPanel` is imported via `React.lazy(() => import('./pages/AgentPanel'))` inside a `<Suspense>` fallback boundary in `App.jsx` so customers never download agent dispatch code on initial page load.

| Build Configuration | Main JS Bundle (`dist/assets/index-*.js`) | Main JS Gzip | Lazy Chunk (`AgentPanel-*.js`) | Lazy Chunk Gzip | Modules Transformed | Build Time |
| --- | --- | --- | --- | --- | --- | --- |
| **Without `React.lazy()` (Eager Import)** | 180.02 kB | 57.60 kB | Bundled in main | — | 39 | 992 ms |
| **With `React.lazy()` (Code-Split)** | 178.12 kB | 57.61 kB | 3.20 kB | 1.25 kB | 40 | 982 ms |

**Initial Payload Reduction:** Moving `AgentPanel` out of the entry graph reduced the initial JavaScript payload by **1.90 kB (1.06%)** (`180.02 kB -> 178.12 kB`) and deferred the **3.20 kB (1.25 kB gzipped)** agent chunk until `/agent` is explicitly navigated to, as verified under Chrome DevTools 3G throttling (`AgentPanel.jsx` loaded on demand via `App.jsx:9`).

---

## Task 3 — MongoDB Schema Design & Richardson Maturity Model

### Data Models & Indexes

- **`Customer`:** `{ name, email (unique), passwordHash (select: false), role ('customer' | 'agent', default: 'customer'), createdAt }` — pre-save bcrypt hook hashes passwords and `toJSON` strips `passwordHash`.
- **`Hub`:** `{ name, city, pincode (6-digit regex), isOperational (Boolean, default: true) }`.
- **`Parcel`:** `{ trackingId (unique SP-prefixed ID), customerId (ref: Customer), originHubId (ref: Hub), destinationCity, weightKg (0.1–50), serviceType ('standard' | 'express'), charge, status ('booked' | 'in-transit' | 'out-for-delivery' | 'delivered' | 'cancelled'), createdAt }`
  - **Compound Index:** `{ customerId: 1, createdAt: -1 }` optimizes `GET /api/v1/parcels/my` sorted by newest shipment first without an in-memory sort.
  - **Virtual Property (`estimatedDays`):** Computes `2` days for `express` service and `5` days for `standard` service dynamically without persisting redundant fields.

### Richardson Maturity Model Assessment

This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model: it models distinct domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and maps operations to semantically accurate HTTP methods (`GET`, `POST`, `PATCH`) alongside granular status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while stopping short of Level 3 because responses return structured JSON payloads rather than hypermedia HATEOAS control links.

---

## Task 4 — Express Middleware Pipeline & Error Handling

Middleware executes in strict order inside `server.js`:

1. `requestLogger` (global `res.on('finish')` timing & status logger)
2. `cors()` & `express.json()`
3. Versioned routers (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) with route-level `authGuard`, `authorize(...roles)`, and `validateParcel` (rejects invalid booking payloads with `400` prior to any database call)
4. Terminal `404` route handler and centralized error handler returning `{ success: false, message }` with zero stack traces leaked in responses.

---

## Task 5 — Caching Benchmark & Asynchronous Event-Driven Notifications

### `GET /api/v1/hubs` In-Memory Cache Benchmark (`node-cache`, `stdTTL: 60s`)

`GET /api/v1/hubs` checks `hubCache.get('all_hubs')` before querying MongoDB Atlas and sets the `X-Cache` response header (`MISS` on database read, `HIT` on cached read). Any `PATCH /api/v1/hubs/:id` toggle immediately executes `hubCache.del('all_hubs')` to prevent stale hub availability data.

| Run # | Cache Status (`X-Cache`) | Response Time (ms) | Notes |
| --- | --- | --- | --- |
| **Run 1** | `MISS` | 646 ms | Initial cold MongoDB Atlas query & cache population |
| **Run 2** | `HIT` | 9 ms | Served directly from in-memory `node-cache` |
| **Run 3** | `MISS` | 61 ms | Cache invalidated after `PATCH /api/v1/hubs/:id` toggle |
| **Run 4** | `HIT` | 8 ms | Served directly from in-memory `node-cache` |
| **Run 5** | `MISS` | 57 ms | Cache invalidated after second `PATCH /api/v1/hubs/:id` toggle |
| **Average (MISS / Warm MISS)** | `MISS` | **254.7 ms** (59.0 ms warm) | Direct MongoDB Atlas query latency |
| **Average (HIT)** | `HIT` | **8.5 ms** | **96.7% overall latency reduction** (85.6% vs. warm DB queries) |

### Asynchronous `EventEmitter` Notification Flow

When `POST /api/v1/parcels` persists a booking, the route handler immediately returns `201 Created` and emits `'parcel-booked'` on `parcelEvents`. An asynchronous listener simulates dispatch notification (`setTimeout` 400 ms) out-of-band, verified in server logs where `[POST] [/api/v1/parcels] [201]` is logged before `[NOTIFY] done`.
