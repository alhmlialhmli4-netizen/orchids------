import { db } from "@/lib/db";
import { questions, subjects, academicLevels, terms } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [qData, sData, lData, tData] = await Promise.all([
      db
        .select({
          id: questions.id,
          text: questions.text,
          type: questions.type,
          topic: questions.topic,
          options: questions.options,
          correctAnswer: questions.correctAnswer,
          status: questions.status,
          createdAt: questions.createdAt,
          subjectId: questions.subjectId,
          levelId: questions.levelId,
          termId: questions.termId,
          subjectName: subjects.name,
          levelName: academicLevels.name,
          termName: terms.name,
          isSystem: questions.isSystem,
        })
        .from(questions)
        .leftJoin(subjects, eq(questions.subjectId, subjects.id))
        .leftJoin(academicLevels, eq(questions.levelId, academicLevels.id))
        .leftJoin(terms, eq(questions.termId, terms.id))
        .orderBy(desc(questions.createdAt))
        .limit(100), // Limit to improve speed
      db.select().from(subjects),
      db.select().from(academicLevels),
      db.select().from(terms),
    ]);

    return NextResponse.json({
      questions: qData,
      subjects: sData,
      levels: lData,
      terms: tData,
    });
  } catch (error) {
    console.error("Failed to fetch teacher data:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
