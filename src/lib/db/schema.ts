import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const questions = sqliteTable("questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  subject: text("subject").notNull(),
  type: text("type", { enum: ["mcq", "tf"] }).notNull(),
  level: text("level").notNull(),
  term: text("term").notNull(),
  topic: text("topic").notNull(),
  options: text("options"), // Store as JSON string for MCQ
  correctAnswer: text("correct_answer").notNull(), // index for MCQ (as string) or "true"/"false" for TF
  status: text("status").default("success"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
