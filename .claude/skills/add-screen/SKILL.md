---
name: add-screen
description: Build one React view that gets its data through api.js, then check it with lint, build and a click-through.
argument-hint: <description of the view>
disable-model-invocation: true
---

# Add one screen

View wanted: $ARGUMENTS

First read `frontend/CLAUDE.md`, the Endpoints list in `backend/CLAUDE.md` and `frontend/src/api.js`, and follow those rules. Change files in `frontend/` only.

## 1. Plan

- If nothing was described or it is unclear, ask first.
- List the endpoints the view needs. **Never invent one.** If one is not in the Endpoints list, or its route is not in `backend/src/routes/`, stop, say which is missing, and suggest `/add-endpoint` or building it first.
- Say which components you will create and where they will appear. Wait for an OK.

## 2. Build

- One component per file in `frontend/src/components/`, named like `BookList.jsx`. Show it from `App.jsx`, with no router. If a component passes about 100 lines, suggest splitting it.
- Get data only through functions in `api.js`. **Never call `fetch` in a component.** If a listed endpoint has no function yet, add it to `api.js`.
- A view that loads data shows all three states: **loading**, **error** and **empty**.
- Forms use controlled inputs, disable the submit button while saving, and show the server's error message.
- List items use the record's `id` as `key`, never the position in the list.
- Semantic HTML (`<button>`, `<form>`, a `<label>` for every input). Plain CSS in `index.css`. No new packages and no `dangerouslySetInnerHTML`.

## 3. Check

Run `npm run lint` and `npm run build` in `frontend/`. Fix problems and report the final results.

## 4. Tell the participant

- What you changed and why, in plain language.
- Each new React or JavaScript concept, in one or two lines.
- Exactly how to check it: both servers running (`npm run dev` in `backend/` and in `frontend/`), open http://localhost:5173, then numbered steps saying **what to click or type** and **what they should see**. Include the empty and error cases that apply (for example, stop the backend and reload to see the error state).
- Remind them to look for errors in the browser console.
