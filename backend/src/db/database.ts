import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

/**
 * File-based SQLite database (persistent, not in-memory) using
 * better-sqlite3 - a synchronous, dependency-light SQLite driver.
 *
 * The DB file path is controlled by DATABASE_URL / DATABASE_PATH env
 * vars so tests can point at an isolated file separate from dev data.
 */
const getDbPath = (): string => {
  if (process.env.NODE_ENV === 'test') {
    return path.join(__dirname, '..', '..', 'test.db');
  }
  return process.env.DATABASE_PATH ?? path.join(__dirname, '..', '..', 'dev.db');
};

const dbPath = getDbPath();

// Start fresh for test runs so tests are deterministic
if (process.env.NODE_ENV === 'test' && fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
}

export const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export const initSchema = (): void => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'USER',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      make TEXT NOT NULL,
      model TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
};

initSchema();
