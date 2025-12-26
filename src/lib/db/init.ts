import { createClient } from "@libsql/client";

const client = createClient({
  url: "file:sqlite.db",
});

async function init() {
  // Drop tables to re-initialize with new schema
  await client.execute(`DROP TABLE IF EXISTS questions;`);
  await client.execute(`DROP TABLE IF EXISTS subjects;`);
  await client.execute(`DROP TABLE IF EXISTS academic_levels;`);
  await client.execute(`DROP TABLE IF EXISTS terms;`);
  await client.execute(`DROP TABLE IF EXISTS user_profile;`);
  await client.execute(`DROP TABLE IF EXISTS app_settings;`);
  await client.execute(`DROP TABLE IF EXISTS quiz_attempts;`);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS academic_levels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS terms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      subject_id INTEGER REFERENCES subjects(id),
      level_id INTEGER REFERENCES academic_levels(id),
      term_id INTEGER REFERENCES terms(id),
      type TEXT NOT NULL,
      topic TEXT NOT NULL,
      options TEXT,
      correct_answer TEXT NOT NULL,
      status TEXT DEFAULT 'success',
      created_at INTEGER DEFAULT (CAST(strftime('%s', 'now') AS INTEGER))
    );
  `);

  await client.execute(`
      CREATE TABLE IF NOT EXISTS user_profile (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL DEFAULT 'المتسابق',
        points INTEGER NOT NULL DEFAULT 0,
        coins INTEGER NOT NULL DEFAULT 100,
        gems INTEGER NOT NULL DEFAULT 10,
        streak INTEGER NOT NULL DEFAULT 0,
        avatar TEXT DEFAULT 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed',
        level INTEGER NOT NULL DEFAULT 1,
        exp INTEGER NOT NULL DEFAULT 0,
        last_active INTEGER DEFAULT (CAST(strftime('%s', 'now') AS INTEGER))
      );
    `);


  await client.execute(`
    CREATE TABLE IF NOT EXISTS app_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      theme TEXT NOT NULL DEFAULT 'default',
      difficulty TEXT NOT NULL DEFAULT 'medium',
      question_time INTEGER NOT NULL DEFAULT 30,
      volume INTEGER NOT NULL DEFAULT 80,
      auto_advance INTEGER DEFAULT 1,
      hints_enabled INTEGER DEFAULT 1,
      music_enabled INTEGER DEFAULT 0,
      effects_enabled INTEGER DEFAULT 1,
      notifications_enabled INTEGER DEFAULT 1,
      language TEXT DEFAULT 'ar'
    );
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject TEXT NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      points_earned INTEGER NOT NULL,
      type TEXT NOT NULL,
      icon TEXT DEFAULT '📝',
      created_at INTEGER DEFAULT (CAST(strftime('%s', 'now') AS INTEGER))
    );
  `);

  // Insert default data
  await client.execute(`INSERT INTO subjects (name, icon) VALUES ('الرياضيات', '📐'), ('العلوم', '🧪'), ('اللغة العربية', '📚'), ('الجغرافيا', '🌍');`);
  await client.execute(`INSERT INTO academic_levels (name) VALUES ('الصف الأول الثانوي'), ('الصف الثاني الثانوي'), ('الصف الثالث الثانوي');`);
  await client.execute(`INSERT INTO terms (name) VALUES ('الفصل الأول'), ('الفصل الثاني');`);

  // Initialize default user and settings
  await client.execute(`
    INSERT INTO user_profile (username, points, coins, gems, streak, level, exp, avatar) 
    VALUES ('المتسابق', 12400, 1500, 50, 12, 5, 2500, 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ahmed')
  `);

  await client.execute(`
    INSERT INTO app_settings (theme, difficulty, question_time, volume, auto_advance, hints_enabled, music_enabled, effects_enabled, notifications_enabled) 
    VALUES ('default', 'medium', 30, 80, 1, 1, 0, 1, 1)
  `);

  await client.execute(`
    INSERT INTO quiz_attempts (subject, score, total_questions, points_earned, type, icon) 
    VALUES 
    ('الأحياء', 95, 10, 150, 'win', '🧬'),
    ('أساسيات الهندسة', 40, 5, 20, 'loss', '📐')
  `);

  console.log("Database initialized with metadata tables");
}

init().catch(console.error);
