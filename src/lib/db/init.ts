import { createClient } from "@libsql/client";

const client = createClient({
  url: "file:sqlite.db",
});

async function init() {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      subject TEXT NOT NULL,
      type TEXT NOT NULL,
      level TEXT NOT NULL,
      term TEXT NOT NULL,
      topic TEXT NOT NULL,
      options TEXT,
      correct_answer TEXT NOT NULL,
      status TEXT DEFAULT 'success',
      created_at INTEGER DEFAULT (CAST(strftime('%s', 'now') AS INTEGER))
    );
  `);
  console.log("Database initialized");
}

init().catch(console.error);
