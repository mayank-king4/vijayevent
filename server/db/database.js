import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env.js';

let dbInstance = null;

export function getDb() {
  if (!dbInstance) {
    const dir = path.dirname(env.DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    dbInstance = new DatabaseSync(env.DB_PATH);
    dbInstance.exec('PRAGMA journal_mode = WAL;');
    dbInstance.exec('PRAGMA foreign_keys = ON;');
  }
  return dbInstance;
}

export function queryAll(sql, params = []) {
  const stmt = getDb().prepare(sql);
  return stmt.all(...params);
}

export function queryOne(sql, params = []) {
  const stmt = getDb().prepare(sql);
  return stmt.get(...params) ?? null;
}

export function execute(sql, params = []) {
  const stmt = getDb().prepare(sql);
  return stmt.run(...params);
}
