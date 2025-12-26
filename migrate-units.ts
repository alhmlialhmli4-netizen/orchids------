import { db } from "./src/lib/db";
import { sql } from "drizzle-orm";

async function migrate() {
  try {
    console.log("Creating units table...");
    await db.run(sql`CREATE TABLE IF NOT EXISTS units (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      subject_id INTEGER REFERENCES subjects(id)
    )`);

    console.log("Creating topics table...");
    await db.run(sql`CREATE TABLE IF NOT EXISTS topics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      unit_id INTEGER REFERENCES units(id)
    )`);

    console.log("Migration finished!");
  } catch (err) {
    console.error("Migration failed:", err.message);
  }
}

migrate();
