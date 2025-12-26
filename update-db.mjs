import { createClient } from "@libsql/client";

async function updateSchema() {
  const client = createClient({
    url: "file:sqlite.db",
  });

  const queries = [
    "ALTER TABLE questions ADD COLUMN is_system INTEGER DEFAULT 0;",
    "ALTER TABLE subjects ADD COLUMN is_system INTEGER DEFAULT 0;",
    "ALTER TABLE academic_levels ADD COLUMN is_system INTEGER DEFAULT 0;",
    "ALTER TABLE terms ADD COLUMN is_system INTEGER DEFAULT 0;"
  ];

  for (const query of queries) {
    try {
      await client.execute(query);
      console.log(`Executed: ${query}`);
    } catch (e) {
      console.error(`Error executing ${query}:`, e.message);
    }
  }
}

updateSchema();
