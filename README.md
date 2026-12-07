# Projects Management Board

A fullstack web app for managing projects and their tasks.
Users can:

- log in,
- choose a project, and
- plan, edit and execute the project's tasks.
  Each project has a budget and value, and each task has a cost, a value and predecessor tasks.
  A task can only be executed once its predecessors are done and the budget covers its cost.

## Tools

- **Frontend:** React, TypeScript, Vite, Tanstack Query, React Router, Zustand
- **Backend:** Koa, TypeScript, Kysely, Vitest
- **Database:** PostgreSQL 17
- **Infrastructure:** Docker Compose

### Requirements

- docker
- Node.js

## Getting started

1. Copy `backend/.env.example` to `backend/.env` and set `JWT_SECRET` (at least 32 characters).
   Copy `frontend/.env.example` to `frontend/.env`.
2. run:

   ```bash
   docker compose --env-file frontend/.env --env-file backend/.env up --build -d --wait
   ```

3. For a new database, use pgAdmin to add the required audit actions and a user
   with a bcrypt-hashed password, as described in the [backend README](backend/README.md).
   Existing databases retain their data.
4. Open http://bookstack.local (see `FRONTEND_HOST` in frontend/.env) and log in with an existing database user.

To stop: `docker compose --env-file frontend/.env --env-file backend/.env down`.

## VS Code launch configurations

Select a configuration in **Run and Debug**, then press **F5**:

- **Launch full app (dev):** Development mode. Vite and the backend run directly
  on your computer and watch for source changes; no Docker containers are used.
  The backend connects to your own PostgreSQL server (`APP_DB_PORT` in `backend/.env`).
- **Launch full app in Docker (production build):** Builds and runs all three
  services in Docker.
  - Vite builds the frontend files,
  - nginx serves them, and
  - Node.js runs the compiled backend.
    Rebuild to include source changes.

Both run locally, open http://bookstack.local, and use the same database.
They use the same ports, so only one runs at a time: starting one first stops the other
(tasks **docker: stop app containers** and **dev: stop servers** in `.vscode/tasks.json`).
Ending the Docker debug session runs **docker: stop caddy** to free ports 80 and 443.
Starting dev mode also stops Caddy, the Docker backend, and the Docker frontend;
the database container is left running.

Both Dockerfiles use two stages, so the final images contain only what is needed
to run:

- **Frontend:** a Node.js stage builds the app with Vite; the final image is nginx
  serving only the built `dist` files.
- **Backend:** a Node.js stage compiles the TypeScript; the final image has only the
  production dependencies and the compiled JavaScript, run with Node.js.

## Project structure

```
backend/          REST API      → see backend/README.md
frontend/         React app     → see frontend/README.md
backend/src/database/sql_files/02-create-test-db.sql creates the empty test database (new Docker volumes only)
backend/src/database/sql_files/01-db-schemas.sql   database schema (new Docker volumes and integration tests)
frontend/src/pictures/  frontend images
docker-compose.yml
```

For development instructions, see the [backend README](backend/README.md) and the [frontend README](frontend/README.md).
