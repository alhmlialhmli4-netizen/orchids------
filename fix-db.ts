import { db } from "./src/lib/db";
import { sql } from "drizzle-orm";

async function fix() {
  try {
    const tableInfo = await db.run(sql`PRAGMA table_info(questions)`);
    console.log("Current columns:", tableInfo.rows.map(r => r.name));
    
    const columns = tableInfo.rows.map(r => r.name);
    
    if (!columns.includes('unit')) {
      console.log("Adding unit column...");
      await db.run(sql`ALTER TABLE questions ADD COLUMN unit TEXT DEFAULT 'الوحدة الأولى'`);
    }
    
    if (!columns.includes('topic')) {
      console.log("Adding topic column...");
      await db.run(sql`ALTER TABLE questions ADD COLUMN topic TEXT DEFAULT 'عام'`);
    }
    
    console.log("Done!");
  } catch (err) {
    console.error("Fix failed:", err);
  }
}

fix();