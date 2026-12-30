export const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    browser_id TEXT UNIQUE,
    google_sub TEXT UNIQUE,
    email TEXT,
    display_name TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS assignments (
    user_id TEXT NOT NULL,
    date TEXT NOT NULL,
    id TEXT NOT NULL,
    task_id TEXT NOT NULL,
    status TEXT NOT NULL,
    completed_at TEXT,
    reflection_note TEXT,
    mood INTEGER,
    PRIMARY KEY (user_id, date)
  )`,
];
