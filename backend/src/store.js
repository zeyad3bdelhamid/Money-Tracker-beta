import crypto from 'node:crypto';

// An in-memory store. Data is lost when the server restarts.
//
// How to use it for your own resource (add this at the bottom of this file):
//
//   export const bookStore = createStore([
//     { id: crypto.randomUUID(), title: 'Dune', author: 'Frank Herbert' },
//   ]);
//
// Then in src/routes/books.js:
//
//   import { bookStore } from '../store.js';
//   const books = bookStore.getAll();
//
export function createStore(seedItems = []) {
  // structuredClone makes a deep copy, so changes never touch the seed data.
  let items = structuredClone(seedItems);

  return {
    // Every method returns copies: the only way to change data is through the store.
    getAll() {
      return structuredClone(items);
    },

    // Returns the item, or undefined if there is no item with that id.
    getById(id) {
      return structuredClone(items.find((item) => item.id === id));
    },

    create(data) {
      // `id` comes last so that it overrides any id sent in `data`.
      const item = { ...structuredClone(data), id: crypto.randomUUID() };
      items.push(item);
      return structuredClone(item);
    },

    // Changes only the fields in `changes`. Returns undefined if not found.
    update(id, changes) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return undefined;
      }
      items[index] = { ...items[index], ...structuredClone(changes), id };
      return structuredClone(items[index]);
    },

    // Returns true if an item was removed, false if not found.
    remove(id) {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) {
        return false;
      }
      items.splice(index, 1);
      return true;
    },

    reset() {
      items = structuredClone(seedItems);
    },
  };
}

export const transactionStore = createStore([
  {
    id: crypto.randomUUID(),
    title: 'Monthly Salary',
    amount: 500000,
    type: 'income',
    category: 'Salary',
    date: '2026-12-01',
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: crypto.randomUUID(),
    title: 'Apartment Rent',
    amount: 150000,
    type: 'expense',
    category: 'Housing',
    date: '2026-12-02',
    createdAt: '2026-12-02T10:00:00.000Z',
  },
  {
    id: crypto.randomUUID(),
    title: 'Weekly Groceries',
    amount: 8500,
    type: 'expense',
    category: 'Food',
    date: '2026-12-04',
    createdAt: '2026-12-04T18:30:00.000Z',
  },
  {
    id: crypto.randomUUID(),
    title: 'Freelance Design Work',
    amount: 125000,
    type: 'income',
    category: 'Freelance',
    date: '2026-12-06',
    createdAt: '2026-12-06T14:15:00.000Z',
  },
  {
    id: crypto.randomUUID(),
    title: 'Metro Pass',
    amount: 4500,
    type: 'expense',
    category: 'Transportation',
    date: '2026-12-08',
    createdAt: '2026-12-08T08:45:00.000Z',
  },
]);
