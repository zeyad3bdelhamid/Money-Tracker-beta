import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { transactionStore } from '../src/store.js';

beforeEach(() => {
  transactionStore.reset();
});

test('GET /api/health returns ok', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('unknown /api route returns a JSON 404', async () => {
  const response = await request(app).get('/api/nope');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Route not found' });
});

test('broken JSON returns a JSON 400', async () => {
  const response = await request(app)
    .post('/api/health')
    .set('Content-Type', 'application/json')
    .send('{ broken');

  assert.equal(response.status, 400);
  assert.equal(typeof response.body.error, 'string');
});

test('GET /api/transactions returns all transactions', async () => {
  const response = await request(app).get('/api/transactions');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, transactionStore.getAll());
});

test('GET /api/transactions/:id returns one transaction', async () => {
  const [seedTransaction] = transactionStore.getAll();
  const response = await request(app).get(`/api/transactions/${seedTransaction.id}`);

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, seedTransaction);
});

test('GET /api/transactions/:id returns 404 for a missing transaction', async () => {
  const response = await request(app).get('/api/transactions/missing-id');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Transaction not found' });
});

test('GET /api/summary returns seed totals in cents', async () => {
  const response = await request(app).get('/api/summary');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, {
    totalIncome: 625000,
    totalExpenses: 163000,
    balance: 462000,
  });
});

test('GET /api/summary reflects create, update, and delete operations', async () => {
  const createdResponse = await request(app)
    .post('/api/transactions')
    .send({
      title: 'Bonus',
      amount: 10000,
      type: 'income',
      category: 'Work',
      date: '2026-12-09',
    });

  assert.equal(createdResponse.status, 201);

  let summaryResponse = await request(app).get('/api/summary');
  assert.deepEqual(summaryResponse.body, {
    totalIncome: 635000,
    totalExpenses: 163000,
    balance: 472000,
  });

  const updatedResponse = await request(app)
    .patch(`/api/transactions/${createdResponse.body.id}`)
    .send({ amount: 12000, type: 'expense' });

  assert.equal(updatedResponse.status, 200);

  summaryResponse = await request(app).get('/api/summary');
  assert.deepEqual(summaryResponse.body, {
    totalIncome: 625000,
    totalExpenses: 175000,
    balance: 450000,
  });

  const deletedResponse = await request(app)
    .delete(`/api/transactions/${createdResponse.body.id}`);

  assert.equal(deletedResponse.status, 204);

  summaryResponse = await request(app).get('/api/summary');
  assert.deepEqual(summaryResponse.body, {
    totalIncome: 625000,
    totalExpenses: 163000,
    balance: 462000,
  });
});

test('POST /api/transactions creates a transaction', async () => {
  const input = {
    title: 'Coffee',
    amount: 350,
    type: 'expense',
    category: 'Food',
    date: '2026-12-09',
  };

  const response = await request(app).post('/api/transactions').send(input);

  assert.equal(response.status, 201);
  assert.equal(response.body.title, input.title);
  assert.equal(response.body.amount, input.amount);
  assert.equal(response.body.type, input.type);
  assert.equal(response.body.category, input.category);
  assert.equal(response.body.date, input.date);
  assert.equal(typeof response.body.id, 'string');
  assert.notEqual(response.body.id, '');
  assert.equal(typeof response.body.createdAt, 'string');
  assert.equal(transactionStore.getById(response.body.id).createdAt, response.body.createdAt);
});

test('POST /api/transactions rejects invalid fields', async () => {
  const response = await request(app)
    .post('/api/transactions')
    .send({
      title: 'Coffee',
      amount: -350,
      type: 'expense',
      category: 'Food',
      date: '2026-12-09',
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'amount must be a positive integer number of cents');
});

test('POST /api/transactions rejects client-provided id', async () => {
  const response = await request(app)
    .post('/api/transactions')
    .send({
      title: 'Coffee',
      amount: 350,
      type: 'expense',
      category: 'Food',
      date: '2026-12-09',
      id: 'client-id',
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'Unknown field: id');
});

test('POST /api/transactions rejects client-provided createdAt', async () => {
  const response = await request(app)
    .post('/api/transactions')
    .send({
      title: 'Coffee',
      amount: 350,
      type: 'expense',
      category: 'Food',
      date: '2026-12-09',
      createdAt: '2000-01-01T00:00:00.000Z',
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'Unknown field: createdAt');
});

test('PATCH /api/transactions/:id updates supplied fields', async () => {
  const [seedTransaction] = transactionStore.getAll();
  const response = await request(app)
    .patch(`/api/transactions/${seedTransaction.id}`)
    .send({
      title: 'Updated Salary',
      amount: 525000,
      category: 'Salary',
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.title, 'Updated Salary');
  assert.equal(response.body.amount, 525000);
  assert.equal(response.body.category, 'Salary');
  assert.equal(response.body.type, seedTransaction.type);
  assert.equal(response.body.date, seedTransaction.date);
  assert.equal(response.body.id, seedTransaction.id);
  assert.equal(response.body.createdAt, seedTransaction.createdAt);
});

test('PATCH /api/transactions/:id returns 404 for a missing transaction', async () => {
  const response = await request(app)
    .patch('/api/transactions/missing-id')
    .send({ amount: 400 });

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Transaction not found' });
});

test('PATCH /api/transactions/:id rejects invalid supplied fields', async () => {
  const [seedTransaction] = transactionStore.getAll();
  const response = await request(app)
    .patch(`/api/transactions/${seedTransaction.id}`)
    .send({ amount: -1 });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'amount must be a positive integer number of cents');
});

test('PATCH /api/transactions/:id rejects server-controlled fields', async () => {
  const [seedTransaction] = transactionStore.getAll();
  const response = await request(app)
    .patch(`/api/transactions/${seedTransaction.id}`)
    .send({
      id: 'replacement-id',
      createdAt: '2000-01-01T00:00:00.000Z',
    });

  assert.equal(response.status, 400);
  assert.equal(response.body.error, 'Unknown field: id');
});

test('DELETE /api/transactions/:id removes a transaction', async () => {
  const [seedTransaction] = transactionStore.getAll();
  const response = await request(app)
    .delete(`/api/transactions/${seedTransaction.id}`);

  assert.equal(response.status, 204);
  assert.equal(response.text, '');
  assert.equal(transactionStore.getById(seedTransaction.id), undefined);
});

test('DELETE /api/transactions/:id returns 404 for a missing transaction', async () => {
  const response = await request(app)
    .delete('/api/transactions/missing-id');

  assert.equal(response.status, 404);
  assert.deepEqual(response.body, { error: 'Transaction not found' });
});
