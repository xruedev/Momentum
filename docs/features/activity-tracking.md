# Activity Tracking System

## Overview
The activity tracking system is the core feature of Momentum, allowing users to create, manage, and track progress on personal activities and learning goals.

## Features

### Activity Types
- **Hours Activities**: For activities that require accumulating time (e.g., studying, practicing an instrument, exercise)
- **Binary Activities**: For tasks that are either done or not done each day (e.g., daily reading, meditation)

### Activity Management
- Create activities with custom names and descriptions
- Set target hours for hours-type activities
- Define planned hours for laborable and festivo days
- Edit and delete existing activities
- Toggle activity status (active/inactive)

### Daily Progress Tracking
- Quick time entry for hours activities
- One-click completion toggle for binary activities
- Multiple entries per day supported
- Edit or delete previous entries
- Visual progress indicators

## Key Components

### Database Schema
- `activity` table: Stores activity definitions
- `dailyRecord` table: Stores daily progress entries
- `calendarDay` table: Manages day type classification (laborable/festivo)

### API Endpoints
- `GET /api/activities`: Fetch dashboard data with progress calculations
- `POST /api/activities`: Create new activity
- `PUT /api/activities/[id]`: Update existing activity
- `DELETE /api/activities/[id]`: Delete activity
- `POST /api/daily-records`: Create/update daily record
- `DELETE /api/daily-records`: Delete daily record

### UI Components
- `ActivityCard`: Displays individual activity with progress and quick actions
- `CreateActivityModal`: Form for creating new activities
- `EditActivityModal`: Form for editing existing activities
- `AddTimeModal`: Quick time entry for hours activities

## Usage Examples

### Creating a Hours Activity
```typescript
const activity = {
  name: "Estudiar inglés",
  description: "Práctica diaria de inglés",
  type: "hours",
  targetHours: 100,
  plannedHoursLaborable: 2,
  plannedHoursFestivo: 4
};
```

### Recording Daily Progress
```typescript
// For hours activity
const record = {
  activityId: "activity-id",
  date: "2024-01-15",
  hoursCompleted: 1.5
};

// For binary activity
const record = {
  activityId: "activity-id", 
  date: "2024-01-15",
  isCompleted: true
};
```

## Progress Calculations

### Today's Progress
- Calculated as: (hours completed today / hours planned today) * 100
- For binary activities: 100% if completed, 0% if not

### Global Progress
- Calculated as: (total hours completed / target hours) * 100
- Only applicable to hours-type activities

### Planned Hours Calculation
- Uses day type classification (laborable/festivo)
- Automatically applies correct planned hours based on date
- Supports custom calendar day overrides

## Configuration

### Environment Variables
- `POSTGRES_URL`: Database connection string
- `GOOGLE_CLIENT_ID`: OAuth credentials
- `GOOGLE_CLIENT_SECRET`: OAuth credentials

### Database Setup
```bash
npm run db:generate  # Generate migrations
npm run db:migrate   # Apply migrations
```

## Future Enhancements
- Activity categories and tags
- Recurring activity templates
- Activity sharing and collaboration
- Advanced analytics and insights
- Mobile app integration
