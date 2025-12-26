import { db } from "@/lib/db";
import { questions } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const questionId = parseInt(id);

    if (isNaN(questionId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await request.json();
    const { text, subjectId, type, levelId, termId, topic, unit, options, correctAnswer, imageUrl, status } = body;

    // Check if it's a system question
    const existing = await db.select().from(questions).where(eq(questions.id, questionId)).limit(1);
    if (existing.length > 0 && existing[0].isSystem) {
      return NextResponse.json({ error: "Cannot modify system questions" }, { status: 403 });
    }

    const result = await db
      .update(questions)
      .set({
        ...(text && { text }),
        ...(subjectId && { subjectId: parseInt(subjectId) }),
        ...(type && { type }),
        ...(levelId && { levelId: parseInt(levelId) }),
        ...(termId && { termId: parseInt(termId) }),
        ...(topic && { topic }),
        ...(unit && { unit }),
        ...(options && { options: JSON.stringify(options) }),
        ...(correctAnswer && { correctAnswer }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(status && { status }),
      })
      .where(eq(questions.id, questionId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Failed to update question:", error);
    return NextResponse.json({ error: "Failed to update question" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const questionId = parseInt(id);

    if (isNaN(questionId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    // Check if it's a system question
    const existing = await db.select().from(questions).where(eq(questions.id, questionId)).limit(1);
    if (existing.length > 0 && existing[0].isSystem) {
      return NextResponse.json({ error: "Cannot delete system questions" }, { status: 403 });
    }

    const result = await db
      .delete(questions)
      .where(eq(questions.id, questionId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Question deleted successfully" });
  } catch (error) {
    console.error("Failed to delete question:", error);
    return NextResponse.json({ error: "Failed to delete question" }, { status: 500 });
  }
}
