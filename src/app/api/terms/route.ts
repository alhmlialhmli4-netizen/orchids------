import { db } from "@/lib/db";
import { terms } from "@/lib/db/schema";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const allTerms = await db.select().from(terms);
    return NextResponse.json(allTerms);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch terms" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    const result = await db.insert(terms).values({ name }).returning();
    return NextResponse.json(result[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create term" }, { status: 500 });
  }
}
