import { db } from "@/lib/db";
import { purchasedItems, userProfile } from "@/lib/db/schema";
import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // For now, we assume there's only one user (id: 1) as it's a local app
    const userId = 1;
    const items = await db.select().from(purchasedItems).where(eq(purchasedItems.userId, userId));
    return NextResponse.json(items);
  } catch (error) {
    console.error("Failed to fetch purchases:", error);
    return NextResponse.json({ error: "Failed to fetch purchases" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { itemId, itemName, type, price, priceType } = body;
    const userId = 1; // Assuming single user for now

    if (!itemId || !itemName || !type || price === undefined || !priceType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check user balance
    const user = await db.select().from(userProfile).where(eq(userProfile.id, userId)).limit(1);
    if (user.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const currentBalance = priceType === 'coins' ? user[0].coins : user[0].gems;
    if (currentBalance < price) {
      return NextResponse.json({ error: "Insufficient funds" }, { status: 400 });
    }

    // Transaction: Subtract balance and add item
    await db.update(userProfile)
      .set({
        [priceType]: currentBalance - price
      })
      .where(eq(userProfile.id, userId));

    const result = await db.insert(purchasedItems).values({
      userId,
      itemId,
      itemName,
      type,
      quantity: 1,
    }).returning();

    return NextResponse.json({ success: true, item: result[0], newBalance: currentBalance - price });
  } catch (error) {
    console.error("Purchase failed:", error);
    return NextResponse.json({ error: "Purchase failed" }, { status: 500 });
  }
}
