# Event Booking Management Frontend

A React-based frontend prototype for a multi-tenant event booking system.

## Features

- **Organization Switcher**: Mock organization selection (no authentication required)
- **Event Management**: Create, view, and manage events with parent event support
- **Resource Management**: View and allocate resources (exclusive, shareable, consumable)
- **Attendee Registration**: Register internal users and external attendees via email
- **Attendance Tracking**: Check-in attendees and view attendance records
- **Reporting Dashboard**: View resource usage, over-allocations, and violations

## Tech Stack

- React 18
- React Router v6
- Axios for API calls
- Vite for build tooling

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure API endpoint (optional):
   - Create a `.env` file in the root directory
   - Add: `VITE_API_BASE_URL=http://localhost:3000`
   - Default is `http://localhost:3000`

3. Start development server:
```bash
npm run dev
```

4. Open your browser to `http://localhost:3000`

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── events/         # Event-related components
│   ├── resources/      # Resource-related components
│   ├── attendees/      # Attendee-related components
│   └── reports/        # Reporting components
├── context/            # React context providers
├── pages/              # Page components
├── services/           # API service layer
├── App.jsx             # Main app component with routing
├── App.css             # Global styles
└── main.jsx            # Entry point
```

## API Integration

The application expects a REST API with the following endpoints:

### Events
- `GET /events` - List events
- `POST /events` - Create event
- `GET /events/:id` - Get event details
- `PATCH /events/:id` - Update event
- `DELETE /events/:id` - Delete event

### Users
- `GET /users` - List users
- `POST /users` - Create user
- `GET /users/:id` - Get user details
- `PATCH /users/:id` - Update user
- `DELETE /users/:id` - Delete user

### Resources
- `GET /resources` - List resources
- `POST /resources` - Create resource
- `GET /resources/:id` - Get resource details
- `PATCH /resources/:id` - Update resource
- `DELETE /resources/:id` - Delete resource

### Registration & Attendance
- `POST /events/:id/register` - Register for event (body: `{ userId }` or `{ email }`)
- `POST /events/:id/check-in` - Check in to event (body: `{ attendeeId }`)
- `GET /events/:id/attendees` - List attendees

### Resource Allocation
- `POST /events/:id/allocate-resource` - Allocate resource to event (body: `{ resourceId, quantity }`)
- `DELETE /events/:id/resources/:resourceId` - Remove resource allocation

### Reporting
- `GET /reports/double-bookings` - Find double-booked users
- `GET /reports/resource-violations` - Detect resource allocation violations
- `GET /reports/resource-utilization` - Compute resource utilization
- `GET /reports/parent-child-validation` - Validate parent-child event constraints
- `GET /reports/external-attendee-thresholds` - Events exceeding external attendee thresholds

## Development Notes

- The application includes mock data fallbacks for development when the backend is unavailable
- All components handle loading, error, and empty states
- The organization context provides organization state management across the app
- Components are separated by feature for maintainability

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

