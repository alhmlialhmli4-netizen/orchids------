import { db } from "@/lib/db";
import { questions, subjects, academicLevels, terms } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { desc, eq, like, or } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    let results;
    
    const baseQuery = db
      .select({
        id: questions.id,
        text: questions.text,
        type: questions.type,
        topic: questions.topic,
        unit: questions.unit,
        options: questions.options,
        correctAnswer: questions.correctAnswer,
        imageUrl: questions.imageUrl,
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
      .leftJoin(terms, eq(questions.termId, terms.id));

    if (query) {
      results = await baseQuery
        .where(
          or(
            like(questions.text, `%${query}%`),
            like(questions.topic, `%${query}%`),
            like(subjects.name, `%${query}%`)
          )
        )
        .orderBy(desc(questions.createdAt));
    } else {
      results = await baseQuery.orderBy(desc(questions.createdAt));
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Failed to fetch questions:", error);
    return NextResponse.json({ error: "Failed to fetch questions" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { text, subjectId, type, levelId, termId, topic, unit, options, correctAnswer, imageUrl } = body;

    if (!text || !subjectId || !type || !levelId || !termId || !topic || !correctAnswer) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.insert(questions).values({
      text,
      subjectId: parseInt(subjectId),
      type,
      levelId: parseInt(levelId),
      termId: parseInt(termId),
      topic,
      unit: unit || "الوحدة الأولى",
      options: options ? JSON.stringify(options) : null,
      correctAnswer,
      imageUrl,
    }).returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to create question:", error);
    return NextResponse.json({ error: "Failed to create question" }, { status: 500 });
  }
}
