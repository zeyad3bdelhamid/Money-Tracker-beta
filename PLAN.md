
## Project findings

- **Contradiction:** the backend names the app "Money Tracker", while the frontend names it "Money Tracker".
- **Missing in the frontend section:** the first TODO template fields, explicit screens, and main user actions are not fully filled; these have now been resolved as "Money Tracker", a dashboard with summary and transaction list, an add form, and edit/delete actions.
- **Missing/unclear in the backend contract:** category behavior, money precision, date format, PATCH field scope, summary response shape, and seed-data details.
- **Chosen resolutions:**
  - App name: **Money Tracker**
  - Category: **free text**
  - Amounts: **integer cents**
  - Dates: **YYYY-MM-DD**
  - PATCH fields: **title, amount, type, category, and date only**
  - Summary shape: `{ "totalIncome": number, "totalExpenses": number, "balance": number }`
  - Frontend: dashboard summary, transaction list, add form, and edit/delete actions

## Approach

Build the backend contract and tests first, then replace the placeholder React screen with API-backed components. Keep each step independently runnable and committable.

- [x] Step 1: Extend the transaction store with seed data and transaction CRUD support. **Produce:** a dedicated store instance in `backend/src/store.js`, five realistic seed transactions, integer-cent amounts, `YYYY-MM-DD` dates, and `crypto.randomUUID()`-generated IDs. **Test:** run `npm test` and the store tests, including reset behavior.
- [x] Step 2: Define a transaction validation helper in `backend/src/routes/transactions.js` or a small adjacent helper. **Produce:** hand-written validation for required title (maximum 100 characters), positive integer-cent amount, allowed `income`/`expense` type, required category, and strict `YYYY-MM-DD` date. **Test:** use focused route tests for valid and invalid bodies, including unknown and partial-PATCH behavior.
  - Added a small transactions route helper module and focused validation tests. It rejects unknown fields and empty PATCH bodies, and checks real calendar dates rather than only the regex shape.
- [x] Step 3: Add `GET /api/transactions` and `GET /api/transactions/:id`. **Produce:** list and single-record responses, plus 404 responses shaped `{ "error": "..." }` for missing IDs, while keeping all data access through the store. **Test:** use Supertest for 200 responses and 404 cases.
- [x] Step 4: Add `POST /api/transactions`. **Produce:** a 201 JSON response containing the created transaction and server-assigned `id` and `createdAt`. **Test:** valid creation, invalid fields, and confirmation that client-provided `id` or `createdAt` cannot override server values.
- [x] Step 5: Add `PATCH /api/transactions/:id`. **Produce:** partial updates for title, amount, type, category, and date; preserve `id` and `createdAt`; validate supplied fields. **Test:** successful updates, missing IDs, invalid values, and immutability of server-controlled fields.
- [x] Step 6: Add `DELETE /api/transactions/:id`. **Produce:** a 204 response on success and a JSON 404 on a missing ID. **Test:** both success and missing-ID cases with Supertest.
- [x] Step 7: Add `GET /api/summary` and register transaction routes in `backend/src/app.js`. **Produce:** `{ totalIncome, totalExpenses, balance }` calculated from integer-cent values, with numbers expressed in cents. **Test:** totals for seed data and after create/update/delete operations.
- [x] Step 8: Run the complete backend suite and manual API checks. **Produce:** a clean `npm test` run and verified health, list, detail, create, update, summary, delete, and error paths through Supertest or a local HTTP client. **Test:** `npm test` and manual requests.
  - Verified: 31 backend tests pass; live HTTP checks passed for health, list, detail, create, PATCH, summary, DELETE, and missing-record 404 handling.
- [x] Step 9: Update both CLAUDE Project sections to replace TODO text and record the final chosen contract. **Produce:** consistent app names, fields, validation, endpoints, seed data, and frontend screens/actions. **Test:** review both files side-by-side and confirm names and API descriptions match.
- [x] Step 10: Extend `frontend/src/api.js` with functions for all endpoints. **Produce:** `getTransactions`, `getTransaction`, `createTransaction`, `updateTransaction`, `deleteTransaction`, and `getSummary`, using relative `/api` URLs and existing error handling. **Test:** run lint/build and use the running backend to inspect browser Network requests.
- [x] Step 11: Replace the placeholder page with a summary dashboard and loading/error/empty states. **Produce:** the Money Tracker header, income, expense, and balance cards, plus explicit loading, error, and empty UI states. **Test:** run `npm run lint && npm run build` and verify the page in the browser.
- [x] Step 12: Add a controlled add-transaction form and wire it to `POST`. **Produce:** title, amount, type, category, and date inputs, validation feedback, and a disabled saving state. **Test:** add success, failed validation, and list/summary updates after submit.
- [x] Step 13: Add the transaction list and delete actions. **Produce:** a list keyed by stable `id` values, with edit and delete controls. **Test:** rendering, empty state, successful deletion, and delete failure.
  - Added a transaction-list component, stable `id` keys, delete loading/error states, dashboard refresh after deletion, and responsive plain-CSS styling. The Edit control is present but disabled until Step 14.
- [x] Step 14: Add edit behavior using `PATCH`. **Produce:** reusable or inline controlled edit state for editable fields, save/cancel controls, and server-error display. **Test:** successful edit, invalid edit, cancel behavior, and unchanged summary/list consistency.
- [x] Step 15: Polish and verify the complete app. **Produce:** clear plain-CSS styling and responsive, accessible forms/buttons. **Test:** both running servers, lint/build, backend tests, add/edit/delete flows, summary calculations, unknown routes, and server restart reset behavior.
  - Polished the browser title and dashboard error state with a retry action and keyboard focus styles. Live add/edit/delete, summary, unknown-route, and restart-reset checks passed.