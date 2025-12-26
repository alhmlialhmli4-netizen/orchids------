import { db } from "@/lib/db";
import { questions } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { desc, eq, like, or } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query");

    let results;
    if (query) {
      results = await db
        .select()
        .from(questions)
        .where(
          or(
            like(questions.text, `%${query}%`),
            like(questions.subject, `%${query}%`),
            like(questions.topic, `%${query}%`)
          )
        )
        .orderBy(desc(questions.createdAt));
    } else {
      results = await db.select().from(questions).orderBy(desc(questions.createdAt));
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
    const { text, subject, type, level, term, topic, options, correctAnswer } = body;

    if (!text || !subject || !type || !level || !term || !topic || !correctAnswer) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await db.insert(questions).values({
      text,
      subject,
      type,
      level,
      term,
      topic,
      options: options ? JSON.stringify(options) : null,
      correctAnswer,
    }).returning();

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to create question:", error);
    return NextResponse.json({ error: "Failed to create question" }, { status: 500 });
  }
}
