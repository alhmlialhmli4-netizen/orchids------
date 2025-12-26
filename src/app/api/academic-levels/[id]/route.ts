import { db } from "@/lib/db";
import { academicLevels, questions } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { eq, count } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const levelId = parseInt(id);

    if (isNaN(levelId)) {
      return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    // Check if it's a system level
    const existing = await db.select().from(academicLevels).where(eq(academicLevels.id, levelId)).limit(1);
    
    if (existing.length === 0) {
      return NextResponse.json({ error: "المرحلة غير موجودة" }, { status: 404 });
    }

    if (existing[0].isSystem) {
      return NextResponse.json({ error: "لا يمكن حذف المراحل الأساسية للنظام" }, { status: 403 });
    }

    // Check for associated questions
    const questionCount = await db
      .select({ val: count() })
      .from(questions)
      .where(eq(questions.levelId, levelId));

    if (questionCount[0].val > 0) {
      return NextResponse.json({ 
        error: `لا يمكن حذف هذه المرحلة لوجود ${questionCount[0].val} سؤال مرتبطة بها. يرجى حذف الأسئلة أولاً.` 
      }, { status: 400 });
    }

    // Attempt deletion
    try {
      await db
        .delete(academicLevels)
        .where(eq(academicLevels.id, levelId));
      
      return NextResponse.json({ message: "تم حذف المرحلة بنجاح" });
    } catch (dbError: any) {
      console.error("Database Delete Error:", dbError);
      // Fallback for SQLITE_READONLY_DBMOVED or other locking issues
      if (dbError.code === 'SQLITE_READONLY_DBMOVED' || dbError.message?.includes('readonly')) {
        return NextResponse.json({ error: "قاعدة البيانات مقفلة حالياً، يرجى المحاولة مرة أخرى بعد ثوانٍ" }, { status: 503 });
      }
      throw dbError;
    }
  } catch (error) {
    console.error("Delete level error:", error);
    return NextResponse.json({ error: "فشل في حذف المرحلة" }, { status: 500 });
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
      return NextResponse.json({ error: "معرف غير صالح" }, { status: 400 });
    }

    const body = await request.json();
    const { name } = body;

    if (!name || name.trim() === "") {
      return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
    }

    const existing = await db.select().from(academicLevels).where(eq(academicLevels.id, levelId)).limit(1);
    
    if (existing.length === 0) {
      return NextResponse.json({ error: "المرحلة غير موجودة" }, { status: 404 });
    }

    if (existing[0].isSystem) {
      return NextResponse.json({ error: "لا يمكن تعديل المراحل الأساسية للنظام" }, { status: 403 });
    }

    try {
      await db
        .update(academicLevels)
        .set({ name: name.trim() })
        .where(eq(academicLevels.id, levelId));

      return NextResponse.json({ id: levelId, name: name.trim() });
    } catch (dbError: any) {
      console.error("Database Update Error:", dbError);
      if (dbError.code === 'SQLITE_READONLY_DBMOVED' || dbError.message?.includes('readonly')) {
        return NextResponse.json({ error: "قاعدة البيانات مقفلة حالياً، يرجى المحاولة مرة أخرى بعد ثوانٍ" }, { status: 503 });
      }
      throw dbError;
    }
  } catch (error) {
    console.error("Update level error:", error);
    return NextResponse.json({ error: "فشل في تحديث المرحلة" }, { status: 500 });
  }
}
