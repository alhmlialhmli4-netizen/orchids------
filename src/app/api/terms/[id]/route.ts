import { db } from "@/lib/db";
import { terms } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    const existing = await db.select().from(terms).where(eq(terms.id, parseInt(id))).limit(1);
    if (existing.length > 0 && existing[0].isSystem) {
      return NextResponse.json({ error: "Cannot delete system terms" }, { status: 403 });
    }

    const result = await db
      .delete(terms)
      .where(eq(terms.id, parseInt(id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Term not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Term deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete term" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name } = body;

    const existing = await db.select().from(terms).where(eq(terms.id, parseInt(id))).limit(1);
    if (existing.length > 0 && existing[0].isSystem) {
      return NextResponse.json({ error: "Cannot edit system terms" }, { status: 403 });
    }

    const result = await db
      .update(terms)
      .set({ name })
      .where(eq(terms.id, parseInt(id)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Term not found" }, { status: 404 });
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update term" }, { status: 500 });
  }
}
