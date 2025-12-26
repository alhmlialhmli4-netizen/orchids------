import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { quizAttempts, userProfile } from "@/lib/db/schema";
import { desc, sql } from "drizzle-orm";

export async function GET() {
  try {
    const user = await db.select().from(userProfile).limit(1);
    const attempts = await db.select().from(quizAttempts).orderBy(desc(quizAttempts.createdAt)).limit(10);
    
    // Group mastery by subject
    const mastery = await db.select({
      subject: quizAttempts.subject,
      avgScore: sql<number>`avg(${quizAttempts.score})`,
    })
    .from(quizAttempts)
    .groupBy(quizAttempts.subject);

    const userData = user[0] || { 
      username: "مستخدم جديد", 
      points: 0, 
      streak: 0, 
      avatar: "", 
      level: 1,
      exp: 0,
      coins: 0,
      gems: 0
    };

    // Level progression logic
    const currentLevel = userData.level;
    const currentExp = userData.exp;
    const expInCurrentLevel = currentExp % 500;
    const expNeededForNextLevel = 500;
    const progressToNextLevel = Math.round((expInCurrentLevel / expNeededForNextLevel) * 100);

    // Rank logic
    const ranks = ["مبتدئ", "مستكشف", "بارع", "خبير", "نخبة", "أستاذ", "أسطورة"];
    const rankIndex = Math.min(Math.floor((currentLevel - 1) / 5), ranks.length - 1);
    const rankName = ranks[rankIndex];

    return NextResponse.json({
      user: {
        ...userData,
        rankName,
        progressToNextLevel,
        expInCurrentLevel,
        expNeededForNextLevel
      },
      recentActivity: attempts,
      mastery: mastery
    });
  } catch (error) {
    console.error("Reports API Error:", error);
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 });
  }
}
