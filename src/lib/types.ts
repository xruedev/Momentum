export type DayType = "laborable" | "festivo";

// Objectives (hours-based goals)
export interface Objective {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  laborableHours: number;
  festivoHours: number;
  weeklyHours: number; // calculated
  endDate: string; // YYYY-MM-DD format
  totalHours: number; // calculated
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Activities (frequency-based habits)
export interface Activity {
  id: string;
  userId: string;
  name: string;
  description?: string | null;
  frequency: number[]; // array of days [1,2,3,4,5] for Mon-Fri
  totalWeeks: number;
  totalTimes: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyRecord {
  id: string;
  objectiveId?: string | null;
  activityId?: string | null;
  date: string; // YYYY-MM-DD format
  hoursCompleted?: number | null;
  isCompleted?: boolean | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CalendarDay {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD format
  dayType: DayType;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Enhanced types with progress calculations
export interface ObjectiveWithProgress extends Objective {
  totalHoursCompleted: number;
  todayHoursCompleted: number;
  todayHoursPlanned: number;
  todayProgress: number; // 0-100
  globalProgress: number; // 0-100
  weeksRemaining: number;
  hoursPerWeekNeeded: number;
}

export interface ActivityWithProgress extends Activity {
  isCompletedToday: boolean;
  thisWeekCompletions: number;
  thisWeekTarget: number;
  weekProgress: number; // 0-100
  frequencyText: string; // "Lun, Mie, Vie" format
}

// Home page data structures
export interface HomeData {
  objectives: ObjectiveWithProgress[];
  activities: ActivityWithProgress[];
  todayTotalHours: number;
  todayPlannedHours: number;
  todayTotalTasks: number;
  todayCompletedTasks: number;
  todayProgress: number;
  date: string;
  dayType: DayType;
}

export interface WeeklyData {
  objectives: ObjectiveWithProgress[];
  activities: ActivityWithProgress[];
  weekStart: string; // Monday date
  weekEnd: string; // Sunday date
  weekTotalHours: number;
  weekPlannedHours: number;
  weekTotalTasks: number;
  weekCompletedTasks: number;
  weekProgress: number;
  dailyBreakdown: {
    [date: string]: {
      objectives: ObjectiveWithProgress[];
      activities: ActivityWithProgress[];
      totalHours: number;
      plannedHours: number;
      totalTasks: number;
      completedTasks: number;
    };
  };
}

// Objectives page data
export interface ObjectivesData {
  objectives: ObjectiveWithProgress[];
  totalObjectives: number;
  totalHoursCompleted: number;
  totalHoursPlanned: number;
  globalProgress: number;
  objectivesCompletedToday: number;
  objectivesPlannedToday: number;
}

// Activities page data
export interface ActivitiesData {
  activities: ActivityWithProgress[];
  totalActivities: number;
  totalWeeks: number;
  totalTimes: number;
  activitiesCompletedToday: number;
  activitiesPlannedToday: number;
}
