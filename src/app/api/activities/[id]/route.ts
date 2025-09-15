import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { activity } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, description, frequency } = body;

    if (!name || !frequency || !Array.isArray(frequency)) {
      return NextResponse.json(
        { error: "Name and frequency are required" },
        { status: 400 }
      );
    }

    // Verify the activity belongs to the user
    const existingActivity = await db
      .select()
      .from(activity)
      .where(and(eq(activity.id, params.id), eq(activity.userId, session.user.id)))
      .limit(1);

    if (existingActivity.length === 0) {
      return NextResponse.json(
        { error: "Activity not found" },
        { status: 404 }
      );
    }

    const updatedActivity = await db
      .update(activity)
      .set({
        name,
        description: description || null,
        frequency: frequency,
        updatedAt: new Date(),
      })
      .where(eq(activity.id, params.id))
      .returning();

    return NextResponse.json({
      ...updatedActivity[0],
      frequency: updatedActivity[0].frequency as number[],
    });
  } catch (error) {
    console.error("Error updating activity:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Verify the activity belongs to the user
    const existingActivity = await db
      .select()
      .from(activity)
      .where(and(eq(activity.id, params.id), eq(activity.userId, session.user.id)))
      .limit(1);

    if (existingActivity.length === 0) {
      return NextResponse.json(
        { error: "Activity not found" },
        { status: 404 }
      );
    }

    await db
      .delete(activity)
      .where(eq(activity.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting activity:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
