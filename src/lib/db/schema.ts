import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const questions = sqliteTable("questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  subjectId: integer("subject_id").references(() => subjects.id),
  levelId: integer("level_id").references(() => academicLevels.id),
  termId: integer("term_id").references(() => terms.id),
  type: text("type", { enum: ["mcq", "tf"] }).notNull(),
    topic: text("topic").notNull(),
    unit: text("unit").default("الوحدة الأولى"),
    options: text("options"), // Store as JSON string for MCQ
  correctAnswer: text("correct_answer").notNull(), // index for MCQ (as string) or "true"/"false" for TF
  imageUrl: text("image_url"),
  status: text("status").default("success"),
  isSystem: integer("is_system", { mode: "boolean" }).default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const purchasedItems = sqliteTable("purchased_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").references(() => userProfile.id),
  itemId: text("item_id").notNull(),
  itemName: text("item_name").notNull(),
  type: text("type").notNull(), // 'boost', 'avatar', 'theme', etc.
  quantity: integer("quantity").default(1),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const subjects = sqliteTable("subjects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  icon: text("icon"),
  isSystem: integer("is_system", { mode: "boolean" }).default(false),
});

export const academicLevels = sqliteTable("academic_levels", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  isSystem: integer("is_system", { mode: "boolean" }).default(false),
});

export const terms = sqliteTable("terms", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  isSystem: integer("is_system", { mode: "boolean" }).default(false),
});

export const units = sqliteTable("units", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  subjectId: integer("subject_id").references(() => subjects.id),
});

export const topics = sqliteTable("topics", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  unitId: integer("unit_id").references(() => units.id),
});

export const notifications = sqliteTable("notifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type", { enum: ["info", "success", "warning", "error"] }).default("info"),
  isRead: integer("is_read", { mode: "boolean" }).default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const userProfile = sqliteTable("user_profile", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().default("المتسابق"),
  points: integer("points").notNull().default(0),
  coins: integer("coins").notNull().default(100),
  gems: integer("gems").notNull().default(10),
  streak: integer("streak").notNull().default(0),
  avatar: text("avatar").default("https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed"),
  level: integer("level").notNull().default(1),
  exp: integer("exp").notNull().default(0),
  lastActive: integer("last_active", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const appSettings = sqliteTable("app_settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  theme: text("theme").notNull().default("dark-red"),
  difficulty: text("difficulty").notNull().default("medium"),
  questionTime: integer("question_time").notNull().default(30),
  volume: integer("volume").notNull().default(80),
  autoAdvance: integer("auto_advance", { mode: "boolean" }).default(true),
  hintsEnabled: integer("hints_enabled", { mode: "boolean" }).default(true),
  musicEnabled: integer("music_enabled", { mode: "boolean" }).default(false),
  effectsEnabled: integer("effects_enabled", { mode: "boolean" }).default(true),
  notificationsEnabled: integer("notifications_enabled", { mode: "boolean" }).default(true),
  language: text("language").default("ar"),
});

export const quizAttempts = sqliteTable("quiz_attempts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subject: text("subject").notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  pointsEarned: integer("points_earned").notNull(),
  type: text("type", { enum: ["win", "loss"] }).notNull(),
  icon: text("icon").default("📝"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});
