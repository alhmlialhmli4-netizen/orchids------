import { createClient } from "@libsql/client";

async function checkColumns() {
  const client = createClient({ url: "file:sqlite.db" });
  try {
    const res = await client.execute("PRAGMA table_info(questions)");
    console.log("Columns in questions table:");
    console.table(res.rows.map(r => ({ name: r.name, type: r.type })));
  } catch (err) {
    console.error("Failed to check columns:", err);
  } finally {
    client.close();
  }
}

checkColumns();
