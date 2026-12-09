# Workshop Starter Project

A starting point for building a small full-stack web app in JavaScript:

- `backend/`: a Node.js + Express API
- `frontend/`: a React app built with Vite

It doesn't do anything app-specific yet. The page shows a title and whether the frontend can reach the backend. The rest is yours to build.

## Before you build

Fill in the **Project** section of both of these files:

- `backend/CLAUDE.md`
- `frontend/CLAUDE.md`

They describe your app: its name, data, screens and API endpoints. Claude Code reads them and follows them. The endpoint list in `backend/CLAUDE.md` is the source of truth for the API.

## Requirement

[Node.js](https://nodejs.org/) LTS (version 22 or newer). Check yours with `node -v`.

## Install and run

You need **two terminals**, both opened in the project's root folder. Leave both running.

**Terminal 1: backend**

```bash
cd backend
npm install
npm run dev
```

You should see `Server listening on http://localhost:3001`.

**Terminal 2: frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. You should see **My App** and **Backend: connected**. If it says **Backend: not reachable**, check that terminal 1 is still running, then reload the page.

Press `Ctrl+C` in a terminal to stop its server. You only need `npm install` the first time.

## Tests and checks

Backend tests:

```bash
cd backend
npm test
```

The frontend has no automated tests. Check it with:

```bash
cd frontend
npm run lint
npm run build
```

## Your data is temporary

There is no database. All data is kept in memory, so it **resets every time the backend restarts**. With `npm run dev`, that includes every time you save a backend file that the server uses. This is expected.
