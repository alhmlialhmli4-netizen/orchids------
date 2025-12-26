import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { userProfile } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await db.select().from(userProfile).limit(1);
    return NextResponse.json(user[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch user profile" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const user = await db.select().from(userProfile).limit(1);
    
    if (user.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await db
      .update(userProfile)
      .set(body)
      .where(eq(userProfile.id, user[0].id));

    const updated = await db.select().from(userProfile).where(eq(userProfile.id, user[0].id)).limit(1);
    return NextResponse.json(updated[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update user profile" }, { status: 500 });
  }
}
