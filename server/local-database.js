// The database behind the forms when the site runs on this computer: one SQLite file, data/meridian.db
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openDatabase(file) {
  mkdirSync(dirname(file), { recursive: true });
  const fresh = !existsSync(file);
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 4000;
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY,
      created_at TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      company TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'answered', 'closed'))
    );
    CREATE INDEX IF NOT EXISTS enquiries_created ON enquiries (created_at);
    CREATE TABLE IF NOT EXISTS subscribers (
      email TEXT PRIMARY KEY,
      created_at TEXT NOT NULL
    );`);
  const enquiry = db.prepare('INSERT INTO enquiries (created_at, name, email, phone, company, message) VALUES (?, ?, ?, ?, ?, ?)');
  const subscriber = db.prepare('INSERT INTO subscribers (email, created_at) VALUES (?, ?) ON CONFLICT (email) DO NOTHING');
  const save = {
    contact: (e, at = new Date().toISOString()) => enquiry.run(at, e.name, e.email, e.phone ?? '', e.company || 'meridian', e.message),
    newsletter: (e, at = new Date().toISOString()) => subscriber.run(e.email, at),
  };
  // Bring over what the forms saved before there was a database. The old files stay where they are.
  if (fresh) {
    for (const [name, put] of [['messages', save.contact], ['newsletter', save.newsletter]]) {
      const old = join(dirname(file), `${name}.jsonl`);
      if (!existsSync(old)) continue;
      for (const line of readFileSync(old, 'utf8').split('\n').filter(Boolean)) { const { at, ...e } = JSON.parse(line); put(e, at); }
    }
  }
  return { save, close: () => db.close() };
}
