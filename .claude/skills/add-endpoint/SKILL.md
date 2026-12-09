---
name: add-endpoint
description: Add one backend endpoint step by step, with validation, tests, docs and the matching api.js function.
argument-hint: <description of the endpoint>
disable-model-invocation: true
---

# Add one endpoint

Endpoint wanted: $ARGUMENTS

First read `backend/CLAUDE.md` and `frontend/CLAUDE.md` and follow them. Running this skill counts as asking you to change `frontend/` for steps d and e only.

Do the steps **in order**. After each one, report in a few plain sentences what you did, explain any new JavaScript concept in one or two lines, then **stop and wait** for the participant to say to continue.

## a. Check

- If nothing was described, or the method, path, fields, validation or response is unclear, ask. Do not guess.
- Look in the Endpoints list in `backend/CLAUDE.md` (lines starting "e.g." are only examples) and in `backend/src/routes/`. If the endpoint is already listed or built, say what you found and ask what to do.
- State the plan: method, path, request body, success response and error cases.

## b. Store

- In `backend/src/store.js`, reuse the resource's store if there is one. If not, add one at the bottom with `createStore`, with 3–5 seed records (each with an `id` from `crypto.randomUUID()`).
- Only the store touches the data. Run `npm test` in `backend/`.

## c. Route and tests

Write the route and its tests together, in this one step.

**Route**

- Add it in `backend/src/routes/<resource>.js` using `express.Router()`. For a new file, mount it in `src/app.js` above the 404 handler.
- Validate by hand. `req.body` is `undefined` when no JSON is sent, so start from `req.body ?? {}`. Check types, empty text and allowed values. Pass only the expected fields to the store.
- Errors are `{ "error": "Human-readable message" }`. Status codes: `200` OK, `201` created, `204` deleted, `400` invalid input, `404` not found.

**Tests**

- In `backend/test/<resource>.test.js`, use `node:test` and `supertest`, and call the store's `reset()` in `beforeEach`.
- Cover the happy path and at least one `400` or `404` case.
- Run `npm test` and report the real result. If a test fails, fix the code. Never delete, skip or weaken a test.

## d. Endpoint lists

- Add the endpoint to the Endpoints list in `backend/CLAUDE.md`.
- If `frontend/CLAUDE.md` has its own endpoint list, add it there too. If it only points to the backend list, leave it as it is and say so.

## e. Frontend function

- Add one function in `frontend/src/api.js`, using the `request` helper already there and a relative `/api/...` URL. Do not build any screen.
- Run `npm run lint` and `npm run build` in `frontend/`.

## f. Summary

In plain language: what the endpoint does, which files changed, the test result, and one way to try it.
