# Dashboard Feature

## Overview
The dashboard is the main interface of Momentum, providing a focused view of today's activities and quick access to progress tracking.

## Features

### Today's Focus
- Displays all activities planned for today
- Shows current progress for each activity
- Provides quick action buttons for immediate progress entry
- Real-time progress calculations

### Summary Cards
- **Today's Progress**: Overall completion percentage and hours
- **Activities Count**: Number of activities planned for today
- **Day Type**: Indicates whether today is laborable or festivo
- **Time Summary**: Total hours completed vs planned

### Activity Cards
Each activity card displays:
- Activity name and description
- Today's progress bar and percentage
- Global progress bar and percentage
- Quick action button (Add Time or Mark Complete)
- Edit button for activity management

### Quick Actions
- **Hours Activities**: "Add Time" button opens time entry modal
- **Binary Activities**: "Mark Complete" button toggles completion status
- **Multiple Entries**: Support for adding time multiple times per day
- **Instant Feedback**: Progress updates immediately after action

## Key Components

### Dashboard Page (`/dashboard`)
- Main dashboard interface
- Fetches and displays today's activities
- Handles quick actions and progress updates
- Responsive grid layout for activity cards

### Activity Card Component
- Displays individual activity information
- Handles quick action interactions
- Shows progress indicators
- Manages edit and time entry modals

### Progress Calculation
- Real-time progress updates
- Automatic day type detection
- Planned hours calculation based on day type
- Visual progress indicators

## Data Flow

1. **Page Load**: Fetch today's activities and progress data
2. **Quick Action**: User clicks action button
3. **API Call**: Send progress update to backend
4. **Data Refresh**: Reload dashboard data
5. **UI Update**: Display updated progress

## API Integration

### Dashboard Data Endpoint
```typescript
GET /api/activities
// Returns: DashboardData with activities, progress, and summary
```

### Progress Update Endpoint
```typescript
POST /api/daily-records
// Body: { activityId, date, hoursCompleted?, isCompleted? }
```

## Responsive Design

### Mobile Layout
- Single column activity cards
- Touch-friendly action buttons
- Optimized modal sizes
- Swipe-friendly interface

### Desktop Layout
- Multi-column grid (1-3 columns based on screen size)
- Hover effects and interactions
- Keyboard navigation support
- Efficient use of screen space

## User Experience

### Quick Entry
- Minimal clicks required for progress entry
- Intuitive time input (hours and minutes)
- Clear visual feedback
- Error handling and validation

### Progress Visualization
- Color-coded progress bars
- Percentage indicators
- Clear completion status
- Visual hierarchy

### Navigation
- Easy access to activity creation
- Quick navigation to big picture view
- Consistent header navigation
- Breadcrumb-style navigation

## Performance

### Data Loading
- Efficient API calls
- Minimal data transfer
- Client-side caching
- Optimistic updates

### UI Responsiveness
- Fast action responses
- Smooth animations
- Loading states
- Error handling

## Future Enhancements
- Drag and drop activity reordering
- Bulk progress entry
- Activity templates
- Quick activity creation shortcuts
- Advanced filtering and sorting
