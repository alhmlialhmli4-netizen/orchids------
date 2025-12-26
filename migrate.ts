import { db } from "./src/lib/db";
import { sql } from "drizzle-orm";

async function migrate() {
  try {
    console.log("Adding column to questions...");
    await db.run(sql`ALTER TABLE questions ADD COLUMN is_system INTEGER DEFAULT 0`).catch(e => console.log("questions error:", e.message));
    
    console.log("Adding column to subjects...");
    await db.run(sql`ALTER TABLE subjects ADD COLUMN is_system INTEGER DEFAULT 0`).catch(e => console.log("subjects error:", e.message));
    
    console.log("Adding column to academic_levels...");
    await db.run(sql`ALTER TABLE academic_levels ADD COLUMN is_system INTEGER DEFAULT 0`).catch(e => console.log("academic_levels error:", e.message));
    
    console.log("Adding column to terms...");
    await db.run(sql`ALTER TABLE terms ADD COLUMN is_system INTEGER DEFAULT 0`).catch(e => console.log("terms error:", e.message));
    
    console.log("Migration attempts finished!");
  } catch (err) {
    console.error("Migration failed:", err.message);
  }
}

migrate();
