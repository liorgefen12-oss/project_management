# Frontend

Project management board UI, built with React, TypeScript and Vite.

## Getting started

Requires Node.js 20.19+. The [backend](../backend/README.md) must be running at http://localhost:3000.

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The dev server reads `FRONTEND_PORT` and `BACKEND_PORT` from `backend/.env`; `FRONTEND_PORT` also builds the backend's allowed address (`FRONTEND_ORIGIN`), so change the port there rather than in `vite.config.ts`.

To run the frontend in Docker instead, use `docker compose --env-file backend/.env up --build -d --wait` from the repository root.

## Scripts

- `npm run dev` — Start the development server.
- `npm run build` — Build the frontend for production.

## Features

- Log in and log out
- Choose a project, or switch between projects
- Responsive project welcome page with a book-stack illustration and creation form
- Create and edit projects, including budget and goals
- See whether a completed project met both its cost and steps goals
- Create, edit, reorder and execute tasks
- Popups that explain why a task can't be executed

## Tech stack

- **React Query**: fetching and caching data from the API
- **React Router**: the url shows the current page and open project
- **Zustand**: global state (logged-in user)

## Pages (urls)

| URL | Page |
| --- | --- |
| `/login` | login form (logged-in users are sent to `/projects`) |
| `/projects` | choose or create a project |
| `/projects/:projectId/:projectName` | that project's board; the name part is added automatically and fixed after a rename (unknown ids are sent back to `/projects`) |

Any other url goes to `/projects`; logged-out users are always sent to `/login`.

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
  API/          API calls; hooks/ holds the React Query hooks (barrel: allHooks.ts)
  store/        Zustand global state
  handlers/     event-handler logic called by the containers (barrel: allHandlers.ts)
  path_navigation/  useProjectUrl (open project ↔ page url) and slugify (project name → url-safe text)
  styles/       CSS files
  pictures/     images
```
