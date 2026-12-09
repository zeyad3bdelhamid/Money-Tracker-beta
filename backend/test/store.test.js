import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, transactionStore } from '../src/store.js';

// Made-up data, used only by these tests.
const seed = [
  { id: '1', name: 'First', done: false },
  { id: '2', name: 'Second', done: false },
];

const store = createStore(seed);

// Every test starts from the same data.
beforeEach(() => {
  store.reset();
});

test('create assigns an id and saves the item', () => {
  const created = store.create({ name: 'Third', done: false });

  assert.equal(typeof created.id, 'string');
  assert.notEqual(created.id, '');
  assert.deepEqual(store.getById(created.id), created);
});

test('getById returns undefined for an unknown id', () => {
  assert.equal(store.getById('nope'), undefined);
});

test('update changes only the given fields', () => {
  store.update('1', { done: true });

  assert.deepEqual(store.getById('1'), { id: '1', name: 'First', done: true });
  assert.deepEqual(store.getById('2'), seed[1]);
});

test('remove deletes the item', () => {
  assert.equal(store.remove('1'), true);

  assert.equal(store.getById('1'), undefined);
  assert.deepEqual(store.getAll(), [seed[1]]);
});

test('reset restores the seed data', () => {
  store.create({ name: 'Third', done: false });
  store.update('1', { name: 'Changed' });
  store.remove('2');

  store.reset();

  assert.deepEqual(store.getAll(), seed);
});

test('transaction store starts with five realistic seed transactions', () => {
  transactionStore.reset();
  const transactions = transactionStore.getAll();

  assert.equal(transactions.length, 5);
  for (const transaction of transactions) {
    assert.equal(typeof transaction.id, 'string');
    assert.match(transaction.id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    assert.equal(Number.isInteger(transaction.amount), true);
    assert.equal(transaction.amount > 0, true);
    assert.match(transaction.date, /^\d{4}-\d{2}-\d{2}$/);
  }
});

test('transaction store supports CRUD and reset', () => {
  transactionStore.reset();
  const seedTransactions = transactionStore.getAll();
  const created = transactionStore.create({
    title: 'Coffee',
    amount: 350,
    type: 'expense',
    category: 'Food',
    date: '2026-12-09',
    createdAt: '2026-12-09T12:00:00.000Z',
  });

  assert.equal(typeof created.id, 'string');
  assert.equal(created.title, 'Coffee');
  assert.deepEqual(transactionStore.getById(created.id), created);

  const updated = transactionStore.update(created.id, { amount: 400 });
  assert.equal(updated.amount, 400);
  assert.equal(transactionStore.remove(created.id), true);
  assert.equal(transactionStore.getById(created.id), undefined);

  transactionStore.reset();
  assert.deepEqual(transactionStore.getAll(), seedTransactions);
});
