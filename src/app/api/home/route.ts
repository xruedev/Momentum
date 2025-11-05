import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { objective, activity, dailyRecord, calendarDay } from "@/lib/schema";
import { eq, desc, or } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { calculateHomeData } from "@/lib/objective-utils";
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
    
    // Get all objectives for the user
    const objectives = await db
      .select()
      .from(objective)
      .where(eq(objective.userId, session.user.id))
      .orderBy(desc(objective.createdAt));

    // Get all activities for the user
    const activities = await db
      .select()
      .from(activity)
      .where(eq(activity.userId, session.user.id))
      .orderBy(desc(activity.createdAt));

    // Get all daily records
    const dailyRecords = await db
      .select()
      .from(dailyRecord)
      .leftJoin(objective, eq(dailyRecord.objectiveId, objective.id))
      .leftJoin(activity, eq(dailyRecord.activityId, activity.id))
      .where(
        or(
          eq(objective.userId, session.user.id),
          eq(activity.userId, session.user.id)
        )
      );

    // Get all calendar days for the user
    const calendarDays = await db
      .select()
      .from(calendarDay)
      .where(eq(calendarDay.userId, session.user.id));

    // Convert database objectives to proper types
    const convertedObjectives = objectives.map(obj => ({
      ...obj,
      laborableHours: Number(obj.laborableHours),
      festivoHours: Number(obj.festivoHours),
      weeklyHours: Number(obj.weeklyHours),
      totalHours: Number(obj.totalHours),
    }));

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

    // Calculate home data
    const homeData = calculateHomeData(
      convertedObjectives,
      convertedActivities,
      convertedDailyRecords,
      calendarDays,
      today
    );

    return NextResponse.json(homeData);
  } catch (error) {
    console.error("Error fetching home data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
