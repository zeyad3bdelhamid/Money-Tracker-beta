import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCreateTransaction,
  validatePatchTransaction,
  validateTransactionBody,
} from '../src/routes/transactions.js';

const validTransaction = {
  title: 'Coffee',
  amount: 350,
  type: 'expense',
  category: 'Food',
  date: '2026-12-09',
};

test('create validation accepts a complete valid transaction', () => {
  assert.equal(validateCreateTransaction(validTransaction), null);
  assert.equal(validateTransactionBody(validTransaction), null);
});

test('create validation rejects missing and invalid fields', () => {
  assert.equal(validateCreateTransaction({}), 'title is required and must be 100 characters or fewer');
  assert.notEqual(validateCreateTransaction({ ...validTransaction, amount: 3.5 }), null);
  assert.notEqual(validateCreateTransaction({ ...validTransaction, amount: 0 }), null);
  assert.notEqual(validateCreateTransaction({ ...validTransaction, type: 'refund' }), null);
  assert.notEqual(validateCreateTransaction({ ...validTransaction, category: '  ' }), null);
  assert.notEqual(validateCreateTransaction({ ...validTransaction, date: '2026-02-30' }), null);
  assert.notEqual(validateCreateTransaction({ ...validTransaction, date: '12-09-2026' }), null);
});

test('create validation rejects unknown fields and accepts title length 100', () => {
  assert.equal(
    validateCreateTransaction({ ...validTransaction, id: 'client-id' }),
    'Unknown field: id',
  );
  assert.equal(
    validateCreateTransaction({ ...validTransaction, title: 'x'.repeat(100) }),
    null,
  );
  assert.notEqual(
    validateCreateTransaction({ ...validTransaction, title: 'x'.repeat(101) }),
    null,
  );
});

test('PATCH validation accepts one or more editable fields', () => {
  assert.equal(validatePatchTransaction({ amount: 400 }), null);
  assert.equal(validatePatchTransaction({ title: 'Lunch', category: 'Food' }), null);
  assert.equal(validatePatchTransaction({ date: '2024-02-29' }), null);
});

test('PATCH validation rejects empty, unknown, and server-controlled fields', () => {
  assert.equal(validatePatchTransaction({}), 'PATCH requires at least one field');
  assert.equal(validatePatchTransaction({ id: 'new-id' }), 'Unknown field: id');
  assert.equal(validatePatchTransaction({ createdAt: '2026-12-09T12:00:00.000Z' }), 'Unknown field: createdAt');
});

test('PATCH validation rejects invalid supplied fields', () => {
  assert.notEqual(validatePatchTransaction({ amount: -1 }), null);
  assert.notEqual(validatePatchTransaction({ type: 'income' + 'bonus' }), null);
  assert.notEqual(validatePatchTransaction({ category: '' }), null);
  assert.notEqual(validatePatchTransaction({ date: '2023-02-29' }), null);
});
