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

    return NextResponse.json({
      user: user[0],
      recentActivity: attempts,
      mastery: mastery
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 });
  }
}
