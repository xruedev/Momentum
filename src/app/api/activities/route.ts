import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { activity, dailyRecord } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { calculateActivitiesData } from "@/lib/activity-utils";
import { getTodayString } from "@/lib/date-utils";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const today = getTodayString();
    
    // Get all activities for the user
    const activities = await db
      .select()
      .from(activity)
      .where(eq(activity.userId, session.user.id))
      .orderBy(desc(activity.createdAt));

    // Get all daily records for activities
    const dailyRecords = await db
      .select()
      .from(dailyRecord)
      .innerJoin(activity, eq(dailyRecord.activityId, activity.id))
      .where(eq(activity.userId, session.user.id));

    // Convert database activities to proper types
    const convertedActivities = activities.map(act => ({
      ...act,
      frequency: act.frequency as number[],
    }));

    // Convert database daily records to proper types
    const convertedDailyRecords = dailyRecords.map(dr => ({
      ...dr.dailyRecord,
      hoursCompleted: dr.dailyRecord.hoursCompleted ? Number(dr.dailyRecord.hoursCompleted) : null,
    }));

    // Calculate activities data
    const activitiesData = calculateActivitiesData(
      convertedActivities,
      convertedDailyRecords,
      today
    );

    return NextResponse.json(activitiesData);
  } catch (error) {
    console.error("Error fetching activities:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const newActivity = await db
      .insert(activity)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        name,
        description,
        frequency: frequency,
      })
      .returning();

    return NextResponse.json({
      ...newActivity[0],
      frequency: newActivity[0].frequency as number[],
    });
  } catch (error) {
    console.error("Error creating activity:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
