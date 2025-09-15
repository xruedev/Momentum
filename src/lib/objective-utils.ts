import { Objective, DailyRecord, CalendarDay, ObjectiveWithProgress, DayType, ActivityWithProgress, Activity } from "./types";
import { getDefaultDayType, getDateString, getDaysBetween } from "./date-utils";
import { enhanceActivityWithProgress } from "./activity-utils";

/**
 * Calculate weekly hours for an objective
 */
export function calculateWeeklyHours(laborableHours: number, festivoHours: number): number {
  return (laborableHours * 5) + (festivoHours * 2);
}

/**
 * Calculate total hours for an objective based on end date
 */
export function calculateTotalHours(
  laborableHours: number,
  festivoHours: number,
  endDate: string
): number {
  const today = new Date();
  const end = new Date(endDate);
  const weeksRemaining = Math.ceil(getDaysBetween(today, end) / 7);
  const weeklyHours = calculateWeeklyHours(laborableHours, festivoHours);
  return weeklyHours * weeksRemaining;
}

/**
 * Calculate planned hours for an objective on a specific date
 */
export function getPlannedHoursForDate(
  objective: Objective,
  date: Date,
  calendarDays: CalendarDay[] = []
): number {
  const dateString = getDateString(date);
  const calendarDay = calendarDays.find(cd => cd.date === dateString);
  const dayType = calendarDay?.dayType || getDefaultDayType(date);

  return dayType === "laborable" 
    ? objective.laborableHours 
    : objective.festivoHours;
}

/**
 * Calculate total planned hours for an objective up to a specific date
 */
export function getTotalPlannedHours(
  objective: Objective,
  endDate: Date,
  calendarDays: CalendarDay[] = []
): number {
  const startDate = new Date(objective.createdAt);
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  
  let totalPlanned = 0;
  for (let i = 0; i < totalDays; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(currentDate.getDate() + i);
    totalPlanned += getPlannedHoursForDate(objective, currentDate, calendarDays);
  }

  return totalPlanned;
}

/**
 * Calculate total completed hours for an objective
 */
export function getTotalCompletedHours(
  objective: Objective,
  dailyRecords: DailyRecord[]
): number {
  return dailyRecords
    .filter(record => record.objectiveId === objective.id && record.hoursCompleted)
    .reduce((total, record) => total + Number(record.hoursCompleted || 0), 0);
}

/**
 * Calculate today's completed hours for an objective
 */
export function getTodayCompletedHours(
  objective: Objective,
  dailyRecords: DailyRecord[],
  today: string
): number {
  const todayRecord = dailyRecords.find(
    record => record.objectiveId === objective.id && record.date === today
  );

  return todayRecord ? Number(todayRecord.hoursCompleted || 0) : 0;
}

/**
 * Calculate progress percentage
 */
export function calculateProgress(completed: number, planned: number): number {
  if (planned === 0) return 0;
  return Math.min(Math.round((completed / planned) * 100), 100);
}

/**
 * Calculate global progress for an objective
 */
export function calculateGlobalProgress(objective: Objective, totalCompleted: number): number {
  return calculateProgress(totalCompleted, objective.totalHours);
}

/**
 * Calculate today's progress for an objective
 */
export function calculateTodayProgress(objective: Objective, todayCompleted: number, todayPlanned: number): number {
  return calculateProgress(todayCompleted, todayPlanned);
}

/**
 * Calculate weeks remaining until end date
 */
export function calculateWeeksRemaining(endDate: string): number {
  const today = new Date();
  const end = new Date(endDate);
  return Math.max(0, Math.ceil(getDaysBetween(today, end) / 7));
}

/**
 * Calculate hours per week needed to reach goal
 */
export function calculateHoursPerWeekNeeded(
  objective: Objective,
  totalCompleted: number
): number {
  const remainingHours = objective.totalHours - totalCompleted;
  const weeksRemaining = calculateWeeksRemaining(objective.endDate);
  
  if (weeksRemaining === 0) return 0;
  return remainingHours / weeksRemaining;
}

/**
 * Enhance an objective with progress data
 */
export function enhanceObjectiveWithProgress(
  objective: Objective,
  dailyRecords: DailyRecord[],
  calendarDays: CalendarDay[],
  today: string
): ObjectiveWithProgress {
  const todayDate = new Date(today);
  const totalCompleted = getTotalCompletedHours(objective, dailyRecords);
  // const totalPlanned = getTotalPlannedHours(objective, todayDate, calendarDays);
  const todayCompleted = getTodayCompletedHours(objective, dailyRecords, today);
  const todayPlanned = getPlannedHoursForDate(objective, todayDate, calendarDays);
  const weeksRemaining = calculateWeeksRemaining(objective.endDate);
  const hoursPerWeekNeeded = calculateHoursPerWeekNeeded(objective, totalCompleted);

  return {
    ...objective,
    totalHoursCompleted: totalCompleted,
    todayHoursCompleted: todayCompleted,
    todayHoursPlanned: todayPlanned,
    todayProgress: calculateTodayProgress(objective, todayCompleted, todayPlanned),
    globalProgress: calculateGlobalProgress(objective, totalCompleted),
    weeksRemaining,
    hoursPerWeekNeeded,
  };
}

/**
 * Calculate home page data
 */
export function calculateHomeData(
  objectives: Objective[],
  activities: Activity[],
  dailyRecords: DailyRecord[],
  calendarDays: CalendarDay[],
  today: string
): {
  objectives: ObjectiveWithProgress[];
  activities: ActivityWithProgress[];
  todayTotalHours: number;
  todayPlannedHours: number;
  todayTotalTasks: number;
  todayCompletedTasks: number;
  todayProgress: number;
  date: string;
  dayType: DayType;
} {
  const enhancedObjectives = objectives.map(objective =>
    enhanceObjectiveWithProgress(objective, dailyRecords, calendarDays, today)
  );

  const enhancedActivities = activities.map(activity =>
    enhanceActivityWithProgress(activity, dailyRecords, today)
  );

  const todayDate = new Date(today);
  const todayTotalHours = enhancedObjectives.reduce(
    (total, objective) => total + objective.todayHoursCompleted,
    0
  );
  const todayPlannedHours = enhancedObjectives.reduce(
    (total, objective) => total + objective.todayHoursPlanned,
    0
  );
  const todayTotalTasks = enhancedObjectives.length + enhancedActivities.length;
  const todayCompletedTasks = enhancedObjectives.filter(
    objective => objective.todayHoursCompleted > 0
  ).length + enhancedActivities.filter(
    activity => activity.isCompletedToday
  ).length;
  const todayProgress = calculateProgress(todayTotalHours, todayPlannedHours);
  const dayType = getDefaultDayType(todayDate);

  return {
    objectives: enhancedObjectives,
    activities: enhancedActivities,
    todayTotalHours,
    todayPlannedHours,
    todayTotalTasks,
    todayCompletedTasks,
    todayProgress,
    date: today,
    dayType,
  };
}
