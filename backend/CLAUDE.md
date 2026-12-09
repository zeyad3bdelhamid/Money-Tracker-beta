# Backend — CLAUDE.md

## Who you're working with

The developers on this project are **new to JavaScript and Node.js**. This is a learning workshop: understanding the code matters as much as the code working.

- After every change, explain in a few plain sentences what you changed and why.
- When you use a JavaScript feature they may not know (async/await, promises, destructuring, arrow functions, modules, spread `...`), explain it in one or two lines the first time it appears.
- Work in small steps: do one thing, verify it, then stop and summarize. Don't build anything that wasn't asked for.
- If a request is unclear or conflicts with this file, ask before writing code.

## Project

* App name: Money Tracker
* What it does: A simple personal finance dashboard that lets users track income and expenses, manage transactions, and view a calculated financial summary. No login, authentication, or user accounts.
* Resource(s) and fields:
    Transaction {
      id,
      title,
      amount,
      type: "income" | "expense",
      category,
      date,
      createdAt
    }
* Amount contract: `amount` is a positive, safe integer number of cents. For example, $85.00 is represented as `8500`.
* Date contract: `date` must be a real calendar date in strict `YYYY-MM-DD` format.
* Validation rules:
    * title is required, must be a string after trimming, and must be at most 100 characters.
    * amount must be a positive integer number of cents.
    * type must be `"income"` or `"expense"`.
    * category is required and must be free text (a non-empty string).
    * date must be a valid real date in `YYYY-MM-DD` format.
    * POST and PATCH reject unknown fields. PATCH allows only `title`, `amount`, `type`, `category`, and `date`, and rejects an empty object.
* Endpoints:
    * GET /api/health: return backend health.
    * GET /api/transactions: list all transactions.
    * GET /api/transactions/:id: get one transaction.
    * POST /api/transactions: create one transaction; server assigns `id` and `createdAt`.
    * PATCH /api/transactions/:id: partially update `title`, `amount`, `type`, `category`, or `date`; preserve `id` and `createdAt`.
    * DELETE /api/transactions/:id: delete one transaction.
    * GET /api/summary: return `{ "totalIncome": number, "totalExpenses": number, "balance": number }` in cents.
* Error response shape: `{ "error": "Human-readable message" }`.
* Seed data: 5 realistic transactions in memory, including salary, rent, groceries, freelance work, and a metro pass. Amounts use integer cents and dates use `YYYY-MM-DD`.

Stack

* Node.js LTS
* Plain JavaScript (no TypeScript)
* Express 5
* ES Modules
* No database; all data lives in memory.
* Node.js built-in test runner + Supertest.

## Stack

- Node.js (LTS), **plain JavaScript, no TypeScript**
- ES modules (`import` / `export`, `"type": "module"` in `package.json`)
- Express 5
- Tests: Node's built-in test runner (`node:test`) + `supertest`
- **No database:** all data lives in memory

## Structure

```
backend/
  src/
    app.js        # creates and exports the Express app (does NOT call listen)
    server.js     # imports app and listens on PORT (default 3001)
    store.js      # in-memory store: the ONLY place that touches the data
    routes/       # one file per resource, e.g. routes/books.js
  test/           # *.test.js files
  package.json
```

## Commands

- `npm run dev`: start with auto-restart (`node --watch src/server.js`)
- `npm start`: start without auto-restart
- `npm test`: run all tests

## Rules

### Data

- All data access goes through `store.js` (`getAll`, `getById`, `create`, `update`, `remove`, `reset`). Routes never read or change the arrays directly.
- Data resets on every server restart. That is expected. Seed data loads on startup so the app is never empty.
- Generate ids with `crypto.randomUUID()`.
- Tests call `reset()` before each test so every test starts from the same data.

### API

- Every route starts with `/api`.
- JSON in, JSON out.
- Status codes: `200` OK, `201` created, `204` deleted, `400` invalid input, `404` not found.
- Every error response has the shape `{ "error": "Human-readable message" }`.
- Validate every request body by hand inside the route (no validation library). Never trust input from the client.

### Tests

- Every endpoint gets tests: the happy path plus at least one error case (`400` or `404`).
- Write or update the tests in the same step as the code they cover.
- Run `npm test` after every change and report the result.
- **Never delete, skip or weaken a failing test to make it pass.** If a test looks wrong, explain why and ask first.

### Dependencies

- Allowed: `express`, and `supertest` as a dev dependency. For anything else, **ask first**, explain why it's needed, and confirm the package really exists on npm.
- Don't add packages for things Node already provides (`crypto`, `fetch`, `node:test`, `node:assert`).

### Don'ts

- No database, ORM, authentication, or Docker.
- No `cors` package. The frontend reaches the API through the Vite proxy.
- No secrets, keys or credentials in code.
- Don't modify files in `frontend/` unless asked.
