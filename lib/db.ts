// lib/db.ts
import path from 'path';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';

export async function openDB() {
  return open({
    filename: path.join(process.cwd(), 'backend', 'db', 'data.db'), // ← update this
    driver: sqlite3.Database,
  });
}
