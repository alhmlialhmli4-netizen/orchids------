import { createClient } from "@libsql/client";

async function testQuery() {
  const client = createClient({ url: "file:sqlite.db" });
  try {
    const res = await client.execute("SELECT is_system FROM questions LIMIT 1");
    console.log("Success! Data:", res.rows);
  } catch (err) {
    console.error("Query failed:", err.message);
  } finally {
    client.close();
  }
}

testQuery();
