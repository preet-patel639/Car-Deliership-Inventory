# PROMPTS.md — AI Tooling Chat History

This file documents the prompts used with Claude (Anthropic) while building the DriveHub Car Dealership Inventory System, as required by the kata's AI Usage Policy.

---

## Session Summary

**Tool:** Claude (Anthropic), used in an agentic coding environment with file system and terminal access (able to create files, run `npm install`, run tests, and start servers directly).

**Context provided to the AI:** The full kata brief (`AI_Kata_Car_Dealership_Inventory_System_V2.pdf`), specifying:
- Backend: Node.js/TypeScript (Express/NestJS), a real (non-in-memory) database, JWT auth, and a specific set of REST endpoints for auth, vehicles, and inventory (purchase/restock).
- Frontend: React SPA with HTML5/CSS3/Tailwind.
- Process requirements: TDD (Red-Green-Refactor), clean/SOLID code, Git co-authorship trailers for AI-assisted commits, a README with a "My AI Usage" section, a test report, and this PROMPTS.md file.

---

## Prompt 1 (User)

> Hi, AI, Help me, I want to Build a 1 Project, so Help me, I want to Develop a one Full Stack Website Projects, Its is a this: TDD Kata: Car Dealership Inventory System
>
> so, Help me to Build me to a this Project, Build up & Develop to me a This projects, Give me a Full Code, ZIP file full code. with a proper Folder structure with a code given to me.
>
> work / Develop a website using a this tech stack: Backend: Node.js/TypeScript (with Express/NestJS)
>
> frontend: You must build a modern, single-page application (SPA) to interact with your backend API.
> Technology: You must use HTML5, CSS3, Tailwind, and React js
>
> DATABASE: The application must connect to a database (e.g., PostgreSQL, MongoDB, SQLite). An in-memory database is not sufficient.

**AI response (summarized):** Proposed and began building a full-stack solution:
- Backend: Express + TypeScript, layered architecture (routes → controllers → services → data-access layer), JWT auth with bcrypt password hashing, Zod request validation, centralized error handling.
- Initially scaffolded the database layer with **Prisma + SQLite**.
- Frontend: Vite + React + TypeScript + Tailwind CSS, with an AuthContext, protected routes, a customer dashboard, and an admin panel.
- Wrote Jest + Supertest test suites for both auth and vehicle endpoints before/alongside implementing the corresponding routes (Red-Green-Refactor), then actually ran `npm install`, `npm test`, `tsc --noEmit`, and live `curl` requests against the running server to verify everything worked rather than only generating code.

**Mid-build correction:** While running `prisma generate`, the AI hit a network error — the Prisma engine binary needed to download from `binaries.prisma.sh`, a domain not reachable in the sandboxed dev environment. The AI:
1. Diagnosed the root cause from the error output (403 on the engine binary checksum fetch).
2. Decided to swap the data-access layer to `better-sqlite3` (a pure-JS-installable, synchronous SQLite driver) rather than leave the project unverified.
3. Rewrote `auth.service.ts`, `vehicle.service.ts`, the seed script, and added typed model files (`user.model.ts`, `vehicle.model.ts`, `database.ts`) around raw parameterized SQL.
4. Re-ran the full test suite (20/20 passing) and a manual endpoint smoke test to confirm the swap didn't break behavior.

This is called out explicitly in the README's "My AI Usage" section and "Notes for Reviewers" so it isn't hidden from a reviewer.

---

## Prompt 2 (User)

> Continue

**AI response (summarized):** Continued building the frontend after the backend was fully tested:
- Built out `VehicleCard`, `VehicleFormModal`, `RestockModal`, `Navbar`, and `ProtectedRoute` components.
- Built `LoginPage`, `RegisterPage`, `DashboardPage` (search/filter/purchase), `AdminPanelPage` (add/edit/delete/restock), `HomePage`, and `NotFoundPage`.
- Wired up React Router and an `AuthContext` backed by `localStorage` + JWT.
- Fixed a TypeScript type mismatch (`onRestock` prop expected to return a `Promise<void>`) caught by `tsc -b`.
- Ran `npx vite build` to confirm the production bundle (including compiled Tailwind CSS) builds without errors.
- Hit an ESM/CommonJS config conflict (`postcss.config.js` / `tailwind.config.js` needed `export default` instead of `module.exports` because the frontend `package.json` declares `"type": "module"`); fixed and re-verified the build.
- Wrote `README.md` with setup instructions, the API table, the real test report output, and the "My AI Usage" section.

---

## Prompt 3 (User)

> Continue

**AI response (summarized):** Wrote this `PROMPTS.md` file, then packaged the full `car-dealership-inventory/` folder (backend + frontend + README + PROMPTS.md) into a single downloadable zip and presented it to the user, after a final check that no stray database files or `node_modules` were bundled.

---

## Reflection on AI-Assisted Workflow

Using an agentic coding AI for this kata sped up the "scaffold everything correctly the first time" phase considerably — layered backend architecture, JWT auth, Zod validation, and a full CRUD+search+purchase+restock API were generated consistently with the kata's exact endpoint spec on the first pass. The more valuable part of the workflow, though, was that the AI didn't stop at generating code: it actually installed dependencies, ran the test suite, type-checked both projects, and made real HTTP requests against the running server — which is what surfaced the Prisma network issue and the TypeScript prop-type bug before they became the user's problem to debug. Any AI-generated full-stack scaffold like this should still get a human review pass for architecture decisions (e.g., the Prisma → better-sqlite3 swap, or letting users self-select "Admin" at signup for demo convenience) before being treated as production-ready.
