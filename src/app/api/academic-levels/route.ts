import { db } from "@/lib/db";
import { academicLevels } from "@/lib/db/schema";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const allLevels = await db.select().from(academicLevels);
    return NextResponse.json(allLevels);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch levels" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    const result = await db.insert(academicLevels).values({ name }).returning();
    return NextResponse.json(result[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create level" }, { status: 500 });
  }
}
