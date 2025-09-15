import { pgTable, text, timestamp, boolean, decimal, date, pgEnum, integer, jsonb } from "drizzle-orm/pg-core";

// Enums
export const dayTypeEnum = pgEnum("day_type", ["laborable", "festivo"]);

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("emailVerified"),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

// Objectives (hours-based goals)
export const objective = pgTable("objective", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  laborableHours: decimal("laborableHours", { precision: 10, scale: 2 }).notNull(),
  festivoHours: decimal("festivoHours", { precision: 10, scale: 2 }).notNull(),
  weeklyHours: decimal("weeklyHours", { precision: 10, scale: 2 }).notNull(), // calculated
  endDate: date("endDate").notNull(),
  totalHours: decimal("totalHours", { precision: 10, scale: 2 }).notNull(), // calculated
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// Activities (frequency-based habits)
export const activity = pgTable("activity", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  frequency: jsonb("frequency").notNull(), // array of days [1,2,3,4,5] for Mon-Fri
  totalWeeks: integer("totalWeeks").notNull().default(0),
  totalTimes: integer("totalTimes").notNull().default(0),
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

// Daily records for both objectives and activities
export const dailyRecord = pgTable("dailyRecord", {
  id: text("id").primaryKey(),
  objectiveId: text("objectiveId")
    .references(() => objective.id, { onDelete: "cascade" }),
  activityId: text("activityId")
    .references(() => activity.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  // For objectives: hours completed on this day
  hoursCompleted: decimal("hoursCompleted", { precision: 10, scale: 2 }),
  // For activities: whether it was completed on this day
  isCompleted: boolean("isCompleted"),
  // Optional notes for the day
  notes: text("notes"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export const calendarDay = pgTable("calendarDay", {
  id: text("id").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  date: date("date").notNull(),
  dayType: dayTypeEnum("dayType").notNull(),
  // Optional: custom notes for this day
  notes: text("notes"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});
