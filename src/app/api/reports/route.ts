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
      coins: 0,
      gems: 0
    };

    return NextResponse.json({
      user: userData,
      recentActivity: attempts,
      mastery: mastery
    });
  } catch (error) {
    console.error("Reports API Error:", error);
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 });
  }
}
