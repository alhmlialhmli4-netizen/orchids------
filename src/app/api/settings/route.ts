import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { appSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await db.select().from(appSettings).limit(1);
    return NextResponse.json(settings[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const settings = await db.select().from(appSettings).limit(1);
    
    if (settings.length === 0) {
      return NextResponse.json({ error: "Settings not found" }, { status: 404 });
    }

    await db
      .update(appSettings)
      .set(body)
      .where(eq(appSettings.id, settings[0].id));

    const updated = await db.select().from(appSettings).where(eq(appSettings.id, settings[0].id)).limit(1);
    return NextResponse.json(updated[0]);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
