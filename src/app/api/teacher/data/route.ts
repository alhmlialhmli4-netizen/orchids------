import { db } from "@/lib/db";
import { questions, subjects, academicLevels, terms, units, topics } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [qData, sData, lData, tData, uData, topData] = await Promise.all([
      db
        .select({
          id: questions.id,
          text: questions.text,
          type: questions.type,
          topic: questions.topic,
          unit: questions.unit,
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
        .limit(100),
      db.select().from(subjects),
      db.select().from(academicLevels),
      db.select().from(terms),
      db.select().from(units),
      db.select().from(topics),
    ]);

    return NextResponse.json({
      questions: qData,
      subjects: sData,
      levels: lData,
      terms: tData,
      units: uData,
      topics: topData,
    });
  } catch (error) {
    console.error("Failed to fetch teacher data:", error);
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 });
  }
}
