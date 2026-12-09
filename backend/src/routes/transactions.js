import express from 'express';
import { transactionStore } from '../store.js';

const router = express.Router();

export const CREATE_TRANSACTION_FIELDS = [
  'title',
  'amount',
  'type',
  'category',
  'date',
];

export const PATCH_TRANSACTION_FIELDS = [...CREATE_TRANSACTION_FIELDS];

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) {
    return false;
  }

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return day <= daysInMonth[month - 1];
}

function validateUnknownFields(body, allowedFields) {
  const unknownField = Object.keys(body).find((field) => !allowedFields.includes(field));
  return unknownField ? `Unknown field: ${unknownField}` : null;
}

export function validateTransactionBody(body, { partial = false } = {}) {
  if (!isPlainObject(body)) {
    return 'Request body must be a JSON object';
  }

  const allowedFields = partial ? PATCH_TRANSACTION_FIELDS : CREATE_TRANSACTION_FIELDS;
  const unknownFieldError = validateUnknownFields(body, allowedFields);
  if (unknownFieldError) {
    return unknownFieldError;
  }

  if (partial && Object.keys(body).length === 0) {
    return 'PATCH requires at least one field';
  }

  if (!partial || Object.hasOwn(body, 'title')) {
    if (
      typeof body.title !== 'string'
      || body.title.trim().length === 0
      || body.title.length > 100
    ) {
      return 'title is required and must be 100 characters or fewer';
    }
  }

  if (!partial || Object.hasOwn(body, 'amount')) {
    if (
      !Number.isSafeInteger(body.amount)
      || body.amount <= 0
    ) {
      return 'amount must be a positive integer number of cents';
    }
  }

  if (!partial || Object.hasOwn(body, 'type')) {
    if (body.type !== 'income' && body.type !== 'expense') {
      return 'type must be income or expense';
    }
  }

  if (!partial || Object.hasOwn(body, 'category')) {
    if (typeof body.category !== 'string' || body.category.trim().length === 0) {
      return 'category is required';
    }
  }

  if (!partial || Object.hasOwn(body, 'date')) {
    if (!isValidDate(body.date)) {
      return 'date must be a valid YYYY-MM-DD date';
    }
  }

  return null;
}

export function validateCreateTransaction(body) {
  return validateTransactionBody(body);
}

export function validatePatchTransaction(body) {
  return validateTransactionBody(body, { partial: true });
}

router.get('/transactions', (req, res) => {
  res.json(transactionStore.getAll());
});

router.get('/summary', (req, res) => {
  const transactions = transactionStore.getAll();
  const totalIncome = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0);
  const totalExpenses = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0);

  res.json({
    totalIncome,
    totalExpenses,
    balance: totalIncome - totalExpenses,
  });
});

router.get('/transactions/:id', (req, res) => {
  const transaction = transactionStore.getById(req.params.id);

  if (!transaction) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  return res.json(transaction);
});

router.post('/transactions', (req, res) => {
  const validationError = validateCreateTransaction(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const transaction = transactionStore.create({
    title: req.body.title,
    amount: req.body.amount,
    type: req.body.type,
    category: req.body.category,
    date: req.body.date,
    createdAt: new Date().toISOString(),
  });

  return res.status(201).json(transaction);
});

router.patch('/transactions/:id', (req, res) => {
  const validationError = validatePatchTransaction(req.body);

  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const existingTransaction = transactionStore.getById(req.params.id);
  if (!existingTransaction) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  const changes = {};
  for (const field of PATCH_TRANSACTION_FIELDS) {
    if (Object.hasOwn(req.body, field)) {
      changes[field] = req.body[field];
    }
  }

  return res.json(transactionStore.update(req.params.id, changes));
});

router.delete('/transactions/:id', (req, res) => {
  const removed = transactionStore.remove(req.params.id);

  if (!removed) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  return res.status(204).send();
});

export default router;
