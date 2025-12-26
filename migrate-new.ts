import { db } from "./src/lib/db";
import { sql } from "drizzle-orm";

async function migrate() {
  try {
    console.log("Adding image_url column to questions...");
    await db.run(sql`ALTER TABLE questions ADD COLUMN image_url TEXT`).catch(e => console.log("image_url error:", e.message));
    
    console.log("Creating purchased_items table...");
    await db.run(sql`
      CREATE TABLE IF NOT EXISTS purchased_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER REFERENCES user_profile(id),
        item_id TEXT NOT NULL,
        item_name TEXT NOT NULL,
        type TEXT NOT NULL,
        quantity INTEGER DEFAULT 1,
        expires_at INTEGER,
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `).catch(e => console.log("purchased_items error:", e.message));
    
    console.log("Migration finished!");
  } catch (err) {
    console.error("Migration failed:", err.message);
  }
}

migrate();
