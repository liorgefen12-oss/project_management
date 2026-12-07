# Frontend

Project management board UI, built with React, TypeScript and Vite.

## Getting started

Requires Node.js 20.19+. The [backend](../backend/README.md) must be running at http://localhost:3000.

```bash
cd frontend
npm install
npm run dev
```

Open http://bookstack.local. The dev server reads its settings from `frontend/.env` (copy `frontend/.env.example` first), so change them there rather than in `vite.config.ts`:

- `FRONTEND_PORT` — The port the frontend is served on (Vite in dev, nginx in Docker). `80` hides the port in the browser; Vite and the Docker frontend can't run on it at the same time.
- `FRONTEND_HOST` — The app's name in the browser (`bookstack.local`). Needs the line `127.0.0.1 bookstack.local` in `C:\Windows\System32\drivers\etc\hosts` (edit as Administrator).
- `BACKEND_HOST`, `BACKEND_PORT` — Where Vite's `/api` proxy sends requests. `BACKEND_PORT` must match the one in `backend/.env`.

If you change `FRONTEND_HOST` or `FRONTEND_PORT`, update `FRONTEND_ORIGIN` in `backend/.env` too, or the API will reject the requests (CORS).

To run the frontend in Docker instead, use `docker compose --env-file frontend/.env --env-file backend/.env up --build -d --wait` from the repository root.

## Scripts

- `npm run dev` — Start the development server.
- `npm run build` — Build the frontend for production.

## Features

- Log in and log out
- Validate login, project and task inputs before submission; the backend also validates requests
- Choose a project, or switch between projects
- Project welcome page with a book-stack illustration and creation form
- Create and edit projects, including budget and goals
- The backend supplies project properties, including spent and steps from executed tasks and the current remaining budget.
- See whether a completed project met both its cost and steps goals
- Create, edit, reorder and execute tasks
- Popups that explain why a task can't be executed

## Tech stack

- **React Query**: fetching and caching data from the API
- **React Router**: the url shows the current page and open project
- **Zustand**: one global store for the logged-in user, action errors, and active write locks

### Reads and write blocking

`ErrorClasses.ts` defines frontend input (`ValidationError`), connection
(`ConnectionError`), HTTP (`ApiError`), response-content (`InvalidResponseError`),
and local write-conflict (`ActionInProgressError`) errors. `errorMessage` displays
their messages and preserves the backend's detailed validation messages.
`apiFetch` throws `ConnectionError` when sending fails, `ApiError` for unsuccessful
HTTP responses (preserving their status and valid backend error body), and
`InvalidResponseError` when a successful response cannot be read as JSON.
Malformed error bodies use the HTTP status text, or a status-number message if
the status text is empty. Deliberate cancellations are rethrown unchanged.
Original request and response-reading failures are preserved as the error's
`cause`. Successful JSON is parsed, but its application-specific shape is not
runtime-validated. A 204 response returns without reading a body.

GET requests never set or check `busy`. Data retrieval, task-description views,
and task filters remain available while requests are running.

Project/task mutations use `apiMutation`, which locks the affected project until
the request finishes (including failures). Task writes in one project share
budget, ordering, and completion rules, so they use the same project lock.
Writes to different projects can run concurrently. Conflicting writes are
disabled in the UI and rejected with `ActionInProgressError` if called directly;
this local conflict does not have an HTTP status.

Opening/leaving projects and logging out do not acquire project locks.
Their buttons use their own mutation's pending state, not global `busy`.
Every custom `useMutation` hook handles failures in its own `onError`.
Form hooks expose `errorText` for their components to render; board-action hooks
show popups, and project-visit/logout hooks update the global error banner.
Form messages clear on a new submission, and login reset clears its message when
credentials change. Handlers only coordinate actions and navigation; their
`mutateAsync` catches stop the sequence after an already-reported failure.
GET query errors still use the query's `.error` state.
New project creation also uses its form's pending state because it has no existing
project ID to lock. There are no special session keys or multi-project locks.
Leaving a page clears the action error, but does not release unfinished writes.

## Pages (urls)

| URL | Page |
| --- | --- |
| `/login` | login form (logged-in users are sent to `/projects`) |
| `/projects` | choose or create a project |
| `/projects/:projectId/:projectName` | that project's board; the name part is added automatically and fixed after a rename (unknown ids are sent back to `/projects`) |

Any other url goes to `/projects`; logged-out users are always sent to `/login`.

### Browser Back

Opening an authenticated app URL directly adds `/login` beneath it in the app's history.
Back or Forward onto `/login` signs out of the open project (if any) and logs the user out.
This is handled by the auth container so it still runs when the project container unmounts.
An extra login entry keeps ordinary repeated Back navigation on `/login`, without using
session storage. Browsers can skip synthetic history entries or navigate outside the app,
so this cannot guarantee that the browser's Back button never reaches `about:blank`
or a previous website.

## Project structure

```
src/
  main.tsx      creates the React Query client and the router, renders App
  app.tsx       the routes (url → page)
  containers/   smart components: hold the hooks, state and handler calls, and pass data + callbacks down as props
                  authContainer           login check → redirects to /login or /projects, then renders the matching route
                  userLoggedInContainer   projects list, open/switch/leave project (= change the url), log out → UserLoggedIn page
                  projectBoardContainer   the open project's board: project, tasks, execute/move/complete → ProjectBoard page
  pages/        app screens (login, project selection, board); props only, except login
  components/   reusable UI parts; small forms/panels may call their own hook
  API/          API calls; hooks/ holds the React Query hooks (barrel: index.ts)
  store/        Zustand global state
  handlers/     event-handler logic called by the containers (barrel: index.ts)
  path_navigation/  useProjectUrl (open project ↔ page url) and slugify (project name → url-safe text)
  styles/       CSS files
  pictures/     images
```
