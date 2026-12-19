// Node.js 24 includes SQLite. Everything is stored in one local file.
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const seed = require('./public/catalog');
const db = new DatabaseSync(path.join(__dirname, 'store.sqlite'));

db.exec(`
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY, title TEXT, category TEXT, price INTEGER, featured INTEGER
  );
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY, title TEXT, published TEXT, picture TEXT, description TEXT
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY, customer TEXT, email TEXT, phone TEXT, address TEXT,
    total INTEGER, created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY, order_id INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id), garment_size TEXT, qty INTEGER, unit_price INTEGER
  );
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY, customer TEXT, email TEXT, phone TEXT, subject TEXT,
    message TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);

// Fill a new database once. Later launches keep edits to the catalogue.
if (!db.prepare('PRAGMA user_version').get().user_version) {
  db.exec('BEGIN');
  const product = db.prepare('INSERT INTO products VALUES (?, ?, ?, ?, ?)');
  for (const p of seed.products) product.run(p.id,p.title,p.category,p.price,p.featured);
  const post = db.prepare('INSERT INTO posts VALUES (?, ?, ?, ?, ?)');
  for (const p of seed.posts) post.run(p.id,p.title,p.published,p.picture,p.description);
  db.exec('PRAGMA user_version = 1; COMMIT');
}

function list(table) {
  const sql = table === 'products' ? 'SELECT * FROM products ORDER BY id' : 'SELECT * FROM posts ORDER BY id';
  return db.prepare(sql).all();
}

function message(data) {
  db.prepare('INSERT INTO messages (customer,email,phone,subject,message) VALUES (?,?,?,?,?)')
    .run(data.customer,data.email,data.phone,data.subject,data.message);
  return {ok:true};
}

function order(data) {
  // Use database prices and save the order and its items together.
  db.exec('BEGIN IMMEDIATE');
  try {
    const lookup = db.prepare('SELECT price FROM products WHERE id=?');
    let total = 0;
    for (const item of data.items) {
      const product = lookup.get(item.id);
      if (!product) {
        db.exec('ROLLBACK');
        return null;
      }
      item.price = product.price;
      total += item.price * item.qty;
    }
    const receipt = db.prepare('INSERT INTO orders (customer,email,phone,address,total) VALUES (?,?,?,?,?)')
      .run(data.customer,data.email,data.phone,data.address,total);
    const id = receipt.lastInsertRowid;
    const insert = db.prepare('INSERT INTO order_items (order_id,product_id,garment_size,qty,unit_price) VALUES (?,?,?,?,?)');
    for (const item of data.items) insert.run(id,item.id,item.size,item.qty,item.price);
    db.exec('COMMIT');
    return {id,total};
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
module.exports = {list,message,order};
