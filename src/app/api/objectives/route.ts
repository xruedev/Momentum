import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { objective, dailyRecord } from "@/lib/schema";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { calculateWeeklyHours, calculateTotalHours } from "@/lib/objective-utils";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    
    // Get all objectives for the user
    const objectives = await db
      .select()
      .from(objective)
      .where(eq(objective.userId, session.user.id))
      .orderBy(desc(objective.createdAt));

    // Get all daily records for objectives
    const dailyRecords = await db
      .select()
      .from(dailyRecord)
      .innerJoin(objective, eq(dailyRecord.objectiveId, objective.id))
      .where(eq(objective.userId, session.user.id));


    // Convert database objectives to proper types
    const convertedObjectives = objectives.map(obj => ({
      ...obj,
      laborableHours: Number(obj.laborableHours),
      festivoHours: Number(obj.festivoHours),
      weeklyHours: Number(obj.weeklyHours),
      totalHours: Number(obj.totalHours),
    }));

    // Convert database daily records to proper types
    const convertedDailyRecords = dailyRecords.map(dr => ({
      ...dr.dailyRecord,
      hoursCompleted: dr.dailyRecord.hoursCompleted ? Number(dr.dailyRecord.hoursCompleted) : null,
    }));

    // Calculate objectives data
    const objectivesData = {
      objectives: convertedObjectives,
      totalObjectives: convertedObjectives.length,
      totalHoursCompleted: convertedDailyRecords.reduce(
        (total, record) => total + (record.hoursCompleted || 0),
        0
      ),
      totalHoursPlanned: convertedObjectives.reduce(
        (total, obj) => total + obj.totalHours,
        0
      ),
      globalProgress: 0, // Will be calculated in the frontend
      objectivesCompletedToday: 0, // Will be calculated in the frontend
      objectivesPlannedToday: 0, // Will be calculated in the frontend
    };

    return NextResponse.json(objectivesData);
  } catch (error) {
    console.error("Error fetching objectives:", error);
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
    const { name, description, laborableHours, festivoHours, endDate } = body;

    if (!name || !laborableHours || !festivoHours || !endDate) {
      return NextResponse.json(
        { error: "Name, laborable hours, festivo hours, and end date are required" },
        { status: 400 }
      );
    }

    // Calculate weekly and total hours
    const weeklyHours = calculateWeeklyHours(laborableHours, festivoHours);
    const totalHours = calculateTotalHours(laborableHours, festivoHours, endDate);

    const newObjective = await db
      .insert(objective)
      .values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        name,
        description,
        laborableHours: laborableHours.toString(),
        festivoHours: festivoHours.toString(),
        weeklyHours: weeklyHours.toString(),
        endDate,
        totalHours: totalHours.toString(),
      })
      .returning();

    return NextResponse.json({
      ...newObjective[0],
      laborableHours: Number(newObjective[0].laborableHours),
      festivoHours: Number(newObjective[0].festivoHours),
      weeklyHours: Number(newObjective[0].weeklyHours),
      totalHours: Number(newObjective[0].totalHours),
    });
  } catch (error) {
    console.error("Error creating objective:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
