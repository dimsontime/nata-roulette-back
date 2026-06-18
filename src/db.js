import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, '..', 'data');
const dbPath = join(dataDir, 'roulette.sqlite');

export const defaultItems = [
  { id: 1, name: 'Шоппер', stock: 2500 },
  { id: 2, name: 'Стикерпак', stock: 3000 },
  { id: 3, name: 'Лимон-лайм', stock: 740 },
  { id: 4, name: 'Фейхоа', stock: 1000 },
  { id: 5, name: 'Груша', stock: 2000 },
  { id: 6, name: 'Саперави', stock: 1000 },
  { id: 7, name: 'Тархун', stock: 740 }
];

mkdirSync(dataDir, { recursive: true });

export const db = new DatabaseSync(dbPath);
db.exec('PRAGMA journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    stock INTEGER NOT NULL CHECK(stock >= 0)
  );
`);

const count = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;

if (count === 0) {
  const insert = db.prepare('INSERT INTO products (id, name, stock) VALUES (?, ?, ?)');

  try {
    db.exec('BEGIN');
    for (const item of defaultItems) insert.run(item.id, item.name, item.stock);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function listProducts() {
  return db.prepare('SELECT id, name, stock FROM products ORDER BY id').all();
}

export function decrementProducts(items) {
  const update = db.prepare(`
    UPDATE products
    SET stock = stock - ?
    WHERE id = ? AND stock >= ?
  `);

  const getById = db.prepare('SELECT id, name, stock FROM products WHERE id = ?');

  try {
    db.exec('BEGIN');

    for (const item of items) {
      const id = Number(item.id);
      const quantity = Number(item.quantity ?? 1);

      if (!Number.isInteger(id) || !Number.isInteger(quantity) || quantity <= 0) {
        const error = new Error('Некорректный id или quantity');
        error.status = 400;
        throw error;
      }

      const product = getById.get(id);
      if (!product) {
        const error = new Error(`Товар с id ${id} не найден`);
        error.status = 404;
        throw error;
      }

      const result = update.run(quantity, id, quantity);
      if (result.changes === 0) {
        const error = new Error(`Недостаточно остатка для товара "${product.name}"`);
        error.status = 409;
        throw error;
      }
    }

    const products = listProducts();
    db.exec('COMMIT');
    return products;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.table(listProducts());
}
