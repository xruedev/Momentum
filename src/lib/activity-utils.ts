import { Activity, DailyRecord, ActivityWithProgress } from "./types";
import { getWeekStart, getWeekEnd, getDateString } from "./date-utils";

/**
 * Convert frequency array to readable text
 */
export function getFrequencyText(frequency: number[]): string {
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'];
  return frequency
    .sort((a, b) => a - b)
    .map(day => dayNames[day])
    .join(', ');
}

/**
 * Check if a day is in the activity frequency
 */
export function isDayInFrequency(dayOfWeek: number, frequency: number[]): boolean {
  return frequency.includes(dayOfWeek);
}

/**
 * Check if an activity should be done on a specific date
 */
export function shouldDoActivityOnDate(
  activity: Activity,
  date: Date
): boolean {
  const dayOfWeek = date.getDay();
  return isDayInFrequency(dayOfWeek, activity.frequency);
}

/**
 * Check if an activity is completed today
 */
export function isCompletedToday(
  activity: Activity,
  dailyRecords: DailyRecord[],
  today: string
): boolean {
  const todayRecord = dailyRecords.find(
    record => record.activityId === activity.id && record.date === today
  );

  return todayRecord ? Boolean(todayRecord.isCompleted) : false;
}

/**
 * Calculate this week's completions for an activity
 */
export function getThisWeekCompletions(
  activity: Activity,
  dailyRecords: DailyRecord[],
  today: string
): number {
  const todayDate = new Date(today);
  const weekStart = getWeekStart(todayDate);
  const weekEnd = getWeekEnd(todayDate);
  
  let completions = 0;
  const currentDate = new Date(weekStart);
  
  while (currentDate <= weekEnd) {
    const dateString = getDateString(currentDate);
    const record = dailyRecords.find(
      r => r.activityId === activity.id && r.date === dateString
    );
    
    if (record && record.isCompleted) {
      completions++;
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return completions;
}

/**
 * Calculate this week's target for an activity
 */
export function getThisWeekTarget(
  activity: Activity,
  today: string
): number {
  const todayDate = new Date(today);
  const weekStart = getWeekStart(todayDate);
  const weekEnd = getWeekEnd(todayDate);
  
  let target = 0;
  const currentDate = new Date(weekStart);
  
  while (currentDate <= weekEnd) {
    if (shouldDoActivityOnDate(activity, currentDate)) {
      target++;
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return target;
}

/**
 * Calculate week progress percentage
 */
export function calculateWeekProgress(completed: number, target: number): number {
  if (target === 0) return 0;
  return Math.min(Math.round((completed / target) * 100), 100);
}

/**
 * Calculate total weeks since activity creation
 */
export function calculateTotalWeeks(activity: Activity): number {
  const today = new Date();
  const created = new Date(activity.createdAt);
  const daysDiff = Math.floor((today.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
  return Math.floor(daysDiff / 7);
}

/**
 * Calculate total times completed
 */
export function getTotalTimesCompleted(
  activity: Activity,
  dailyRecords: DailyRecord[]
): number {
  return dailyRecords
    .filter(record => record.activityId === activity.id && record.isCompleted)
    .length;
}

/**
 * Enhance an activity with progress data
 */
export function enhanceActivityWithProgress(
  activity: Activity,
  dailyRecords: DailyRecord[],
  today: string
): ActivityWithProgress {
  const isCompletedTodayValue = isCompletedToday(activity, dailyRecords, today);
  const thisWeekCompletions = getThisWeekCompletions(activity, dailyRecords, today);
  const thisWeekTarget = getThisWeekTarget(activity, today);
  const weekProgress = calculateWeekProgress(thisWeekCompletions, thisWeekTarget);
  const totalWeeks = calculateTotalWeeks(activity);
  const totalTimes = getTotalTimesCompleted(activity, dailyRecords);
  const frequencyText = getFrequencyText(activity.frequency);

  return {
    ...activity,
    isCompletedToday: isCompletedTodayValue,
    thisWeekCompletions,
    thisWeekTarget,
    weekProgress,
    totalWeeks,
    totalTimes,
    frequencyText,
  };
}

/**
 * Calculate activities page data
 */
export function calculateActivitiesData(
  activities: Activity[],
  dailyRecords: DailyRecord[],
  today: string
): {
  activities: ActivityWithProgress[];
  totalActivities: number;
  totalWeeks: number;
  totalTimes: number;
  activitiesCompletedToday: number;
  activitiesPlannedToday: number;
} {
  const enhancedActivities = activities.map(activity =>
    enhanceActivityWithProgress(activity, dailyRecords, today)
  );

  const totalActivities = activities.length;
  const totalWeeks = enhancedActivities.reduce(
    (total, activity) => total + activity.totalWeeks,
    0
  );
  const totalTimes = enhancedActivities.reduce(
    (total, activity) => total + activity.totalTimes,
    0
  );
  const activitiesCompletedToday = enhancedActivities.filter(
    activity => activity.isCompletedToday
  ).length;
  const activitiesPlannedToday = enhancedActivities.filter(
    activity => activity.thisWeekTarget > 0
  ).length;

  return {
    activities: enhancedActivities,
    totalActivities,
    totalWeeks,
    totalTimes,
    activitiesCompletedToday,
    activitiesPlannedToday,
  };
}