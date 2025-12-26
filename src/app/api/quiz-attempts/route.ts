import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { quizAttempts, userProfile } from "@/lib/db/schema";
import { eq, sql } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { subject, score, totalQuestions, pointsEarned, type, icon } = body;

    // Insert quiz attempt
    const attempt = await db.insert(quizAttempts).values({
      subject,
      score,
      totalQuestions,
      pointsEarned,
      type,
      icon: icon || '📝',
    }).returning();

    // Update user points and exp
    const user = await db.select().from(userProfile).limit(1);
    if (user.length > 0) {
      await db.update(userProfile)
        .set({
          points: sql`${userProfile.points} + ${pointsEarned}`,
          exp: sql`${userProfile.exp} + ${pointsEarned}`,
          lastActive: new Date(),
        })
        .where(eq(userProfile.id, user[0].id));
    }

    return NextResponse.json(attempt[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to save quiz attempt" }, { status: 500 });
  }
}
