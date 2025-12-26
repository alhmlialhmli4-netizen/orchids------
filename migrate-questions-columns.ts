import { db } from "./src/lib/db";
import { sql } from "drizzle-orm";

async function migrate() {
  try {
    console.log("Adding unit and topic columns to questions table...");
    
    // Check if columns already exist or just try adding them
    try {
      await db.run(sql`ALTER TABLE questions ADD COLUMN topic TEXT DEFAULT 'عام'`);
      console.log("Added topic column");
    } catch (e) {
      console.log("topic column might already exist:", e.message);
    }

    try {
      await db.run(sql`ALTER TABLE questions ADD COLUMN unit TEXT DEFAULT 'عام'`);
      console.log("Added unit column");
    } catch (e) {
      console.log("unit column might already exist:", e.message);
    }

    console.log("Migration finished!");
  } catch (err) {
    console.error("Migration failed:", err.message);
  }
}

migrate();
