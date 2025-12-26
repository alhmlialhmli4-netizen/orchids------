import { db } from "@/lib/db";
import { subjects } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const subjectId = parseInt(id);
    
    if (isNaN(subjectId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const existing = await db.select().from(subjects).where(eq(subjects.id, subjectId)).limit(1);
    if (existing.length > 0 && existing[0].isSystem) {
      return NextResponse.json({ error: "Cannot delete system subjects" }, { status: 403 });
    }

    const result = await db
      .delete(subjects)
      .where(eq(subjects.id, subjectId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Subject deleted successfully" });
  } catch (error) {
    console.error("Delete subject error:", error);
    return NextResponse.json({ error: "Failed to delete subject" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const subjectId = parseInt(id);
    
    if (isNaN(subjectId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await request.json();
    const { name, icon } = body;

    const existing = await db.select().from(subjects).where(eq(subjects.id, subjectId)).limit(1);
    if (existing.length > 0 && existing[0].isSystem) {
      return NextResponse.json({ error: "Cannot edit system subjects" }, { status: 403 });
    }

    const result = await db
      .update(subjects)
      .set({ name, icon })
      .where(eq(subjects.id, subjectId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Update subject error:", error);
    return NextResponse.json({ error: "Failed to update subject" }, { status: 500 });
  }
}
