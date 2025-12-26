import { db } from "@/lib/db";
import { topics } from "@/lib/db/schema";
import { NextResponse } from "next/server";

export async function GET() {
  const allTopics = await db.select().from(topics);
  return NextResponse.json(allTopics);
}

export async function POST(request: Request) {
  try {
    const { name, unitId } = await request.json();
    const result = await db.insert(topics).values({ name, unitId: parseInt(unitId) }).returning();
    return NextResponse.json(result[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create topic" }, { status: 500 });
  }
}
