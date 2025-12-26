import { db } from "./src/lib/db";
import { sql } from "drizzle-orm";

async function migrate() {
  try {
    console.log("Starting manual migration...");
    await db.run(sql`ALTER TABLE questions ADD COLUMN is_system INTEGER DEFAULT 0`);
    await db.run(sql`ALTER TABLE subjects ADD COLUMN is_system INTEGER DEFAULT 0`);
    await db.run(sql`ALTER TABLE academic_levels ADD COLUMN is_system INTEGER DEFAULT 0`);
    await db.run(sql`ALTER TABLE terms ADD COLUMN is_system INTEGER DEFAULT 0`);
    console.log("Migration finished successfully!");
  } catch (err) {
    console.error("Migration failed:", err.message);
  }
}

migrate();
