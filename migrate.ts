import { db } from "./src/lib/db";
import { sql } from "drizzle-orm";

async function migrate() {
  console.log("Starting migration...");
  try {
    await db.run(sql`ALTER TABLE questions ADD COLUMN is_system INTEGER DEFAULT 0`);
    console.log("Added is_system to questions");
  } catch (e) { console.log("is_system might already exist in questions"); }

  try {
    await db.run(sql`ALTER TABLE subjects ADD COLUMN is_system INTEGER DEFAULT 0`);
    console.log("Added is_system to subjects");
  } catch (e) { console.log("is_system might already exist in subjects"); }

  try {
    await db.run(sql`ALTER TABLE academic_levels ADD COLUMN is_system INTEGER DEFAULT 0`);
    console.log("Added is_system to academic_levels");
  } catch (e) { console.log("is_system might already exist in academic_levels"); }

  try {
    await db.run(sql`ALTER TABLE terms ADD COLUMN is_system INTEGER DEFAULT 0`);
    console.log("Added is_system to terms");
  } catch (e) { console.log("is_system might already exist in terms"); }

  await db.run(sql`UPDATE questions SET is_system = 1`);
  await db.run(sql`UPDATE subjects SET is_system = 1`);
  await db.run(sql`UPDATE academic_levels SET is_system = 1`);
  await db.run(sql`UPDATE terms SET is_system = 1`);
  
  console.log("Migration completed successfully!");
}

migrate();
