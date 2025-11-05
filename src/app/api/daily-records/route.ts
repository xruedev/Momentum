import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { dailyRecord, objective, activity } from "@/lib/schema";
import { eq, and } from "drizzle-orm";
import { auth } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { objectiveId, activityId, date, hoursCompleted, isCompleted, notes } = body;

    if (!date || (!objectiveId && !activityId)) {
      return NextResponse.json(
        { error: "Date and either objectiveId or activityId are required" },
        { status: 400 }
      );
    }

    // Verify the objective or activity belongs to the user
    if (objectiveId) {
      const objectiveRecord = await db
        .select()
        .from(objective)
        .where(and(eq(objective.id, objectiveId), eq(objective.userId, session.user.id)))
        .limit(1);

      if (objectiveRecord.length === 0) {
        return NextResponse.json(
          { error: "Objective not found" },
          { status: 404 }
        );
      }

      if (hoursCompleted === undefined) {
        return NextResponse.json(
          { error: "Hours completed is required for objectives" },
          { status: 400 }
        );
      }
    }

    if (activityId) {
      const activityRecord = await db
        .select()
        .from(activity)
        .where(and(eq(activity.id, activityId), eq(activity.userId, session.user.id)))
        .limit(1);

      if (activityRecord.length === 0) {
        return NextResponse.json(
          { error: "Activity not found" },
          { status: 404 }
        );
      }

      if (isCompleted === undefined) {
        return NextResponse.json(
          { error: "Completion status is required for activities" },
          { status: 400 }
        );
      }
    }

    // Check if a record already exists for this objective/activity and date
    const existingRecord = await db
      .select()
      .from(dailyRecord)
      .where(and(
        eq(dailyRecord.date, date),
        objectiveId ? eq(dailyRecord.objectiveId, objectiveId) : eq(dailyRecord.activityId, activityId)
      ))
      .limit(1);

    let result;
    if (existingRecord.length > 0) {
      // Update existing record
      // For objectives, add to existing hours; for activities, update completion status
      const updatedHours = objectiveId && hoursCompleted !== undefined
        ? (parseFloat(existingRecord[0].hoursCompleted || '0') + hoursCompleted).toString()
        : (hoursCompleted ? hoursCompleted.toString() : null);
      
      result = await db
        .update(dailyRecord)
        .set({
          hoursCompleted: updatedHours,
          isCompleted: isCompleted !== undefined ? isCompleted : existingRecord[0].isCompleted,
          notes: notes !== undefined ? notes : existingRecord[0].notes,
          updatedAt: new Date(),
        })
        .where(eq(dailyRecord.id, existingRecord[0].id))
        .returning();
    } else {
      // Create new record
      result = await db
        .insert(dailyRecord)
        .values({
          id: crypto.randomUUID(),
          objectiveId: objectiveId || null,
          activityId: activityId || null,
          date,
          hoursCompleted: hoursCompleted ? hoursCompleted.toString() : null,
          isCompleted,
          notes,
        })
        .returning();
    }

    return NextResponse.json(result[0]);
  } catch (error) {
    console.error("Error creating/updating daily record:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const recordId = searchParams.get("id");

    if (!recordId) {
      return NextResponse.json(
        { error: "Record ID is required" },
        { status: 400 }
      );
    }

    // Verify the record belongs to the user
    const record = await db
      .select()
      .from(dailyRecord)
      .leftJoin(objective, eq(dailyRecord.objectiveId, objective.id))
      .leftJoin(activity, eq(dailyRecord.activityId, activity.id))
      .where(and(
        eq(dailyRecord.id, recordId),
        objective ? eq(objective.userId, session.user.id) : eq(activity.userId, session.user.id)
      ))
      .limit(1);

    if (record.length === 0) {
      return NextResponse.json(
        { error: "Record not found" },
        { status: 404 }
      );
    }

    await db
      .delete(dailyRecord)
      .where(eq(dailyRecord.id, recordId));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting daily record:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
