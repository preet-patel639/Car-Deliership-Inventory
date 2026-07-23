# DriveHub — Car Dealership Inventory System

A full-stack, TDD-driven Car Dealership Inventory System built as part of the "TDD Kata: Car Dealership Inventory System" exercise.

- **Backend:** Node.js + TypeScript + Express, JWT authentication, SQLite (file-based, persistent) via `better-sqlite3`
- **Frontend:** React + TypeScript + Tailwind CSS (Vite)
- **Testing:** Jest + Supertest, following a Red-Green-Refactor TDD workflow

---

## 1. Project Overview

DriveHub lets a dealership manage its vehicle inventory and lets customers browse and purchase vehicles:

- **Customers (USER role):** register/login, browse all vehicles, search/filter by make, model, category, or price range, and purchase a vehicle (disabled automatically when stock hits zero).
- **Admins (ADMIN role):** everything a customer can do, plus add, edit, delete, and restock vehicles from a dedicated Admin Panel.

Authentication is handled with JWTs; protected API routes require a valid `Authorization: Bearer <token>` header, and admin-only routes additionally check the user's role.

> **Note on the database:** The original kata suggested PostgreSQL/MongoDB/SQLite via an ORM like Prisma. This implementation uses **SQLite through `better-sqlite3`** instead of Prisma, because Prisma's query engine requires downloading a platform binary from `binaries.prisma.sh` at `prisma generate` time, which was not reachable from the sandboxed environment this project was developed in. `better-sqlite3` gives the same guarantee — a real, file-based, persistent database (not in-memory) — without that external dependency, and it works out of the box with a plain `npm install`.

---

## 2. Folder Structure

```
car-dealership-inventory/
├── backend/
│   ├── src/
│   │   ├── controllers/       # Request/response handling
│   │   ├── services/          # Business logic
│   │   ├── db/                # SQLite connection + data-access models
│   │   ├── middleware/        # auth, validation, error handling
│   │   ├── routes/            # Express routers
│   │   ├── utils/             # JWT, ApiError, async handler, Zod validators
│   │   ├── tests/             # Jest + Supertest test suites
│   │   ├── app.ts             # Express app factory (used by tests)
│   │   └── server.ts          # Entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/         # Navbar, VehicleCard, modals, ProtectedRoute
│   │   ├── pages/               # Home, Login, Register, Dashboard, AdminPanel
│   │   ├── context/             # AuthContext
│   │   ├── services/            # Axios API clients
│   │   └── App.tsx / main.tsx
│   ├── package.json
│   └── .env.example
├── README.md
└── PROMPTS.md
```

---

## 3. Setup & Run Locally

### Prerequisites
- Node.js 18+ and npm

### Backend

```bash
cd backend
npm install
cp .env.example .env      # edit JWT_SECRET if you like
npm run seed               # creates an admin user + sample vehicles
npm run dev                 # starts the API on http://localhost:5000
```

Seeded admin login: **admin@dealership.com** / **Admin@123**

Run the backend test suite:

```bash
npm test
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env       # points VITE_API_BASE_URL at the backend
npm run dev                  # starts the app on http://localhost:5173
```

Open `http://localhost:5173`, register a new account (choose "Customer" or "Admin" at signup), or log in with the seeded admin account above.

---

## 4. API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Log in, receive a JWT |
| GET | `/api` | Public | API root check; returns a welcome message |
| GET | `/api/vehicles` | User/Admin | List all vehicles |
| GET | `/api/vehicles/search` | User/Admin | Search by `make`, `model`, `category`, `minPrice`, `maxPrice` |
| POST | `/api/vehicles` | User/Admin | Add a vehicle |
| PUT | `/api/vehicles/:id` | User/Admin | Update a vehicle |
| DELETE | `/api/vehicles/:id` | Admin only | Delete a vehicle |
| POST | `/api/vehicles/:id/purchase` | User/Admin | Purchase (decrease quantity) |
| POST | `/api/vehicles/:id/restock` | Admin only | Restock (increase quantity) |

---

## 5. Test Report

Backend test suite (`npm test` inside `backend/`), last run result:

```
PASS src/tests/vehicle.test.ts
  Vehicle API
    Authentication guard
      ✓ rejects requests without a token
    POST /api/vehicles
      ✓ allows an authenticated user to add a vehicle
      ✓ rejects invalid vehicle payloads
    GET /api/vehicles and /api/vehicles/search
      ✓ lists all vehicles
      ✓ searches vehicles by category
      ✓ searches vehicles by price range
    PUT /api/vehicles/:id
      ✓ updates a vehicle
      ✓ returns 404 when updating a non-existent vehicle
    DELETE /api/vehicles/:id
      ✓ allows an admin to delete a vehicle
      ✓ forbids a non-admin user from deleting a vehicle
    POST /api/vehicles/:id/purchase
      ✓ decreases quantity on purchase
      ✓ rejects a purchase that exceeds available stock
    POST /api/vehicles/:id/restock
      ✓ allows an admin to restock a vehicle
      ✓ forbids a non-admin user from restocking

PASS src/tests/auth.test.ts
  Auth API
    POST /api/auth/register
      ✓ registers a new user and returns a token
      ✓ rejects registration with an invalid email
      ✓ rejects a duplicate email registration
    POST /api/auth/login
      ✓ logs in a registered user with correct credentials
      ✓ rejects login with an incorrect password
      ✓ rejects login for a non-existent user

Test Suites: 2 passed, 2 total
Tests:       20 passed, 20 total
```

The API and frontend production build were also manually smoke-tested end-to-end (register → create vehicle → list → search → purchase → restock) to confirm the full request/response cycle works outside of the test environment.

---

## 6. My AI Usage

**AI tool used:** Claude (Anthropic), used directly inside an agentic coding environment with file/terminal access.

**How it was used:**
- Scaffolded the entire project structure (backend layered architecture — routes/controllers/services/db/middleware/utils — and the frontend pages/components/context/services structure) from the kata requirements document.
- Generated the Express + TypeScript backend, including JWT auth, role-based middleware, Zod request validation, and a SQLite data-access layer.
- Wrote the Jest + Supertest test suites covering auth and vehicle endpoints (registration, login, CRUD, search, purchase, restock, and role-based access control), and ran them to confirm all 20 tests pass.
- Diagnosed and worked around an environment issue where Prisma's engine binary download was blocked, pivoting the data layer to `better-sqlite3` so the whole stack could be installed and tested with a plain `npm install` and no external binary fetch.
- Built the React + Tailwind frontend: auth context, protected routes, dashboard with live search/filter, an admin panel with add/edit/delete/restock modals, and consistent Tailwind styling.
- Verified correctness by actually running `npm test`, `tsc --noEmit`/`tsc -b`, and a production `vite build`, and by hitting the running API with real HTTP requests, rather than only generating code from a template.

**Reflection:** AI assistance made it possible to stand up a complete, working full-stack scaffold — backend, tests, and frontend — in one focused session, while still following TDD discipline (tests were written alongside each feature and run continuously rather than added as an afterthought). The most valuable part of the workflow was using the AI to *verify* its own output (running the test suite, type-checking, and doing real HTTP smoke tests) rather than trusting generated code blindly; that loop caught a Prisma environment issue and a TypeScript type mismatch that would otherwise have shipped broken. The main limitation is that AI-generated code still needs a human (or, here, a second verification pass) to review architecture decisions like the swap from Prisma to better-sqlite3, and to decide product details like making "role" self-selectable at signup for demo purposes.

---

## 7. Notes for Reviewers

- Passwords are hashed with bcrypt before storage; plaintext passwords are never logged or returned by the API.
- JWTs are stored in `localStorage` on the frontend for simplicity; for a production system, httpOnly cookies would be a stronger choice.
- The registration form lets a new user pick "Customer" or "Admin" for ease of grading/testing this kata. In a real product, admin roles would be provisioned separately, not self-selected at signup.
- Screenshots are not included in this text-based deliverable; run the app locally (see Section 3) to see it in action.
