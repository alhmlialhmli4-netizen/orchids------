import { db } from "@/lib/db";
import { academicLevels } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const levelId = parseInt(id);

    if (isNaN(levelId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const existing = await db.select().from(academicLevels).where(eq(academicLevels.id, levelId)).limit(1);
    if (existing.length > 0 && existing[0].isSystem) {
      return NextResponse.json({ error: "Cannot delete system levels" }, { status: 403 });
    }

    const result = await db
      .delete(academicLevels)
      .where(eq(academicLevels.id, levelId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Level not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Level deleted successfully" });
  } catch (error) {
    console.error("Delete level error:", error);
    return NextResponse.json({ error: "Failed to delete level" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const levelId = parseInt(id);

    if (isNaN(levelId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const body = await request.json();
    const { name } = body;

    const existing = await db.select().from(academicLevels).where(eq(academicLevels.id, levelId)).limit(1);
    if (existing.length > 0 && existing[0].isSystem) {
      return NextResponse.json({ error: "Cannot edit system levels" }, { status: 403 });
    }

    const result = await db
      .update(academicLevels)
      .set({ name })
      .where(eq(academicLevels.id, levelId))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Level not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Update level error:", error);
    return NextResponse.json({ error: "Failed to update level" }, { status: 500 });
  }
}
