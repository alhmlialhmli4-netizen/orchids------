import { db } from "@/lib/db";
import { units } from "@/lib/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  const allUnits = await db.select().from(units);
  return NextResponse.json(allUnits);
}

export async function POST(request: Request) {
  try {
    const { name, subjectId } = await request.json();
    const result = await db.insert(units).values({ name, subjectId: parseInt(subjectId) }).returning();
    return NextResponse.json(result[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create unit" }, { status: 500 });
  }
}
