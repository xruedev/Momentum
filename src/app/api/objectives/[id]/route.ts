import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { objective } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { calculateWeeklyHours, calculateTotalHours } from "@/lib/objective-utils";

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
    const { name, description, laborableHours, festivoHours, endDate } = body;

    if (!name || !laborableHours || !festivoHours || !endDate) {
      return NextResponse.json(
        { error: "Name, laborable hours, festivo hours, and end date are required" },
        { status: 400 }
      );
    }

    // Verify the objective belongs to the user
    const existingObjective = await db
      .select()
      .from(objective)
      .where(and(eq(objective.id, params.id), eq(objective.userId, session.user.id)))
      .limit(1);

    if (existingObjective.length === 0) {
      return NextResponse.json(
        { error: "Objective not found" },
        { status: 404 }
      );
    }

    // Calculate weekly and total hours
    const weeklyHours = calculateWeeklyHours(laborableHours, festivoHours);
    const totalHours = calculateTotalHours(laborableHours, festivoHours, endDate);

    const updatedObjective = await db
      .update(objective)
      .set({
        name,
        description: description || null,
        laborableHours: laborableHours.toString(),
        festivoHours: festivoHours.toString(),
        weeklyHours: weeklyHours.toString(),
        endDate,
        totalHours: totalHours.toString(),
        updatedAt: new Date(),
      })
      .where(eq(objective.id, params.id))
      .returning();

    return NextResponse.json({
      ...updatedObjective[0],
      laborableHours: Number(updatedObjective[0].laborableHours),
      festivoHours: Number(updatedObjective[0].festivoHours),
      weeklyHours: Number(updatedObjective[0].weeklyHours),
      totalHours: Number(updatedObjective[0].totalHours),
    });
  } catch (error) {
    console.error("Error updating objective:", error);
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

    // Verify the objective belongs to the user
    const existingObjective = await db
      .select()
      .from(objective)
      .where(and(eq(objective.id, params.id), eq(objective.userId, session.user.id)))
      .limit(1);

    if (existingObjective.length === 0) {
      return NextResponse.json(
        { error: "Objective not found" },
        { status: 404 }
      );
    }

    await db
      .delete(objective)
      .where(eq(objective.id, params.id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting objective:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
