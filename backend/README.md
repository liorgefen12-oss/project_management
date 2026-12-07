# Backend

REST API for the project management board, built with Koa, TypeScript, PostgreSQL and Kysely.
tested with Vitest.

Project and task queries each live in their own function files under
`src/database/queries/projects/` and `src/database/queries/tasks/`.
Each directory has an `index.ts` that re-exports its queries for callers.

Task execution fetches the predecessor graph once and reuses it for the execution
check and error message. Internal validation includes cyclic or missing
references; the predecessor-list API keeps its existing response format.

## Getting started

Requirements:

- Node.js 20.19+ (the Docker image uses Node.js 22)
- Docker

1. From the repository root, copy `backend/.env.example` to `backend/.env` and set `JWT_SECRET` (at least 32 characters), and copy `frontend/.env.example` to `frontend/.env`.
2. Run the whole stack from the repository root:

   ```bash
   docker compose --env-file frontend/.env --env-file backend/.env up --build -d --wait
   ```
   - Frontend: http://bookstack.local (`FRONTEND_HOST`, `FRONTEND_PORT` in `frontend/.env`)
   - API: http://localhost:3000 (`BACKEND_PORT`)
   - Database: `localhost:5433` (`APP_DB_PORT`, the PostgreSQL on the computer); the Docker database used by the tests is on `localhost:5434` (`DOCKER_DB_PORT`)

To run the API locally instead (it uses your own PostgreSQL server on `APP_DB_PORT`, no Docker needed):

```bash
cd backend
npm install
npm run dev
```

### Manual database setup

Docker creates the schema for a new database, but does not insert users or audit
actions. In pgAdmin, add a user with an `@outlook.com` email and a bcrypt-hashed
password, and ensure `audit.task_actions` contains these action names:

- `user log in`
- `user log out`
- `project sign in`
- `project sign out`
- `project completed`
- `task completed`
- `task created`
- `project updated` (must use `action_id` 74)
- `popup - unavailable task`

Existing databases keep their data; no automatic seeding is performed.

`src/database/sql_files/01-db-schemas.sql` is the source of truth for the database structure. Docker
runs it only when it creates a new database volume, so schema changes to an existing
database must be applied manually (e.g. run the changed SQL in pgAdmin). The integration tests also build their tables
from this file.

## Environment variables

`.env` is split into base values and URLs built from them with `${VAR}` references
(expanded by `dotenv-expand` in `src/config/loadEnv.ts` and by Docker Compose).
Change a port or credential once and every URL follows. Variables already set in the
real environment take priority over `.env`. The frontend has its own `frontend/.env`
(`FRONTEND_PORT`, `FRONTEND_HOST`, `BACKEND_HOST`, `BACKEND_PORT`); see the [frontend README](../frontend/README.md).

Base values:

- `APP_HOST` — Host name used for the local URLs (`localhost`).
- `BACKEND_PORT` — The port the API listens on (defaults to `3000`). Keep it equal to `BACKEND_PORT` in `frontend/.env`.
- `APP_DB_PORT` — The port of the PostgreSQL server holding the app's data (your local server, `5433`).
- `DOCKER_DB_PORT` — The port the Docker database (used by the tests) is published on, on your computer.
- `DOCKER_HOST_ALIAS` — How the backend container reaches your computer (`host.docker.internal`).
- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` — Database credentials. Docker applies them only when it creates a new volume; recreate the volume (`docker compose --env-file frontend/.env --env-file backend/.env down -v`) after changing them. The password is inserted into URLs as-is, so avoid characters such as `@`, `:`, `/` or `#`.
- `POSTGRES_TEST_DB` — Must stay `fullstack_kysely_test`.
- `JWT_SECRET` — Secret used to sign and verify JWTs (at least 32 characters).

Built from the values above:

- `PORT` — The port the API listens on.
- `DATABASE_URL` — Connection URL for the main `fullstack_db` database.
- `TEST_DATABASE_URL` — Connection URL for `fullstack_kysely_test`, used only by tests.
- `DATABASE_URL_DOCKER` — Connection URL the backend container uses.
- `FRONTEND_ORIGIN` — The frontend address allowed to make API requests (`http://bookstack.local`). Must match `FRONTEND_HOST`/`FRONTEND_PORT` in `frontend/.env` (add `:port` unless it is `80`).

## Scripts

- `npm run dev` — Start the API with hot reload.
- `npm run build` — Compile the backend into `dist/`.
- `npm start` — Run the compiled API.
- `npm test` — Run the test suite.

## API

All endpoints except `/health` and `/users/login` require logging in first.

### Health and login

- `GET /health` — Check that the API is running.
- `POST /users/login` — Log in.
- `POST /users/logout` — Log out.
- `GET /users/me` — Get the currently logged-in user.

### Projects

- `GET /projects` — List projects.
- `POST /projects` — Create a project.
- `GET /projects/:id` — Get a project's details.
- `GET /projects/:id/properties` — Get `project_id`, `remaining_budget`, `spent`, `steps`, `executed_count`, and `task_count`. Spent and steps include executed tasks only; the remaining budget is the current stored project budget, which is reduced when tasks are executed.
- `PATCH /projects/:id` — Update a project.
- `GET /projects/by-name?name=...` — Find a project by name.
- `GET /projects/:id/completed` — Get the user's completion state and whether every task is executed.
- `POST /projects/:id/complete` — Mark a project complete after every task is executed.
- `GET /projects/:id/tasks` — List a project's tasks; optionally filter with `?executed=true` or `?executed=false`.
- `POST /projects/:id/sign-in` — Record entering a project.
- `POST /projects/:id/sign-out` — Record leaving a project.

### Tasks

- `POST /tasks` — Create a task. The server appends it to the end of the board (`position` is not accepted).
- `GET /tasks/:id` — Get a task's details.
- `GET /tasks/:id/description` — Get a task's description.
- `PATCH /tasks/:id` — Update a task.
- `PATCH /tasks/:id/position` — Move a task to a different position.
- `GET /tasks/:id/predecessors` — List the tasks that must come before this task.
- `GET /tasks/:id/executable` — Check whether a task can be executed.
- `POST /tasks/:id/execute` — Execute a task.

### Audit logs

- `GET /audit-logs` — List audit log entries.
- `GET /audit-logs/projects/:id` — Get audit logs for a project.
- `GET /audit-logs/projects/by-name?name=...` — Get audit logs for a project by name.

To try the API, import `fullstack.postman_collection.json` into Postman.

## Business rules

### Project goals

Goals live in `public.project_goals` (`project_id`, `cost`, `steps`, `met`), a 1-1
companion table of `public.projects` keyed by `project_id`. Cost, steps, and met
may be null; either threshold can be configured independently, and a row with both
thresholds null is valid. The API returns goals on the project as
`goals: { steps, cost } | null` and `goals_met`.

The API recalculates `met` (`goals_met`) when a task is executed or created, or a project
is edited. It is `NULL` for incomplete/empty projects or when no thresholds are
configured. Once all tasks are executed, each configured threshold must be strictly
met; equal to a limit means `false`. Project budget, value, and goal changes are logged as `project updated` (`action_id` 74).
Direct task/goal changes in pgAdmin bypass the API and do not automatically
recalculate `met`; use the app for subsequent edits.

- A task can be executed only if all its predecessors are executed and the project's budget covers its cost.
- Executing a task subtracts its cost from the project budget and adds its value to the project value.
- Executed tasks are read-only: they cannot be edited or moved. Other tasks may still be moved across them, which shifts their position.
- A task cannot be positioned on the board before its predecessors.
- All whole numbers (budget, cost, value, steps, position, goals) must fit PostgreSQL's 32-bit `integer` (max 2147483647); larger values return 400.
- A project can be marked completed by the user once all its tasks are executed.
- Logins, logouts, project sign-ins/outs and task executions are recorded in the audit log.

## Project structure

```
src/
  config/        environment loading and cookie settings
  routers/       endpoint definitions
  controllers/   request handlers
  database/      schema, types and queries
  db/            generated database types
  functions/     business rules
  middlewares/   authentication, validation and errors
  schemas/       zod request validation schemas
  tests/         Vitest tests
```

## Tests

The suite covers project and task operations, execution and dependency rules,
and authentication. It includes both mocked controller tests and PostgreSQL
integration tests.

The database tests need the Docker test database running. Start it with the VS Code
task **docker: test db**, or from the repository root:

```bash
docker compose --env-file frontend/.env --env-file backend/.env up -d --wait db
cd backend
npm test
```

Database tests require `TEST_DATABASE_URL` and use an empty, disposable
`fullstack_kysely_test` database with fake data. They are skipped when the
variable is not set.
