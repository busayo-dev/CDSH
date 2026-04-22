# CDSH Frontend - Setup & Deployment Guide

## Project Overview

The Career Development and Sustainability Hub (CDSH) Frontend is a modern, enterprise-grade React application built with Vite, TypeScript, and Tailwind CSS. It provides a complete user experience for:

- **Admin Portal**: Comprehensive management of users, opportunities, events, applications, achievements, and notifications
- **Student Portal**: Dashboard, profile management, opportunity browsing, event registration, achievements, and notifications
- **Guest Access**: Public home page, opportunity browsing, and event browsing (with login prompts for actions)

## Technology Stack

- **Frontend Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui
- **Routing**: Wouter
- **HTTP Client**: Axios
- **Charts**: Recharts
- **Notifications**: Sonner
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod

## Project Structure

```
cdsh-frontend/
├── client/
│   ├── public/              # Static assets (favicon, robots.txt)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React contexts (Auth, Theme)
│   │   ├── hooks/           # Custom React hooks
│   │   ├── lib/             # Utility functions and API service
│   │   ├── pages/           # Page components
│   │   │   ├── admin/       # Admin pages
│   │   │   ├── student/     # Student pages
│   │   │   ├── Home.tsx     # Guest home page
│   │   │   ├── Opportunities.tsx  # Guest opportunities
│   │   │   └── Events.tsx   # Guest events
│   │   ├── App.tsx          # Main router
│   │   ├── main.tsx         # React entry point
│   │   └── index.css        # Global styles and design tokens
│   └── index.html
├── server/
│   └── index.ts             # Express server for production
├── package.json
└── tsconfig.json
```

## Environment Setup

### Prerequisites

- Node.js 18+ (LTS recommended)
- pnpm 10+
- Backend API running (Flask server)

### Installation

1. **Clone and navigate to project**
   ```bash
   cd cdsh-frontend
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Create .env file**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables**
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_APP_TITLE=CDSH
   VITE_APP_LOGO=https://your-logo-url.png
   ```

## Development

### Start Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

### TypeScript Type Checking

```bash
pnpm check
```

### Format Code

```bash
pnpm format
```

## Features Implementation

### Admin Panel

**Authentication**
- Secure login with JWT tokens
- Protected routes with role-based access control
- Auto-redirect to login on token expiry

**Dashboard**
- System overview with key metrics
- Application status charts
- Event attendance tracking
- Sustainability metrics

**User Management**
- View all users with search and filtering
- Edit user information
- Delete users with confirmation
- Advanced filters: role, joined date

**Opportunity Management**
- Full CRUD operations
- Search by title, category, location
- Filter by type, status, deadline
- Sort and paginate results
- Export to CSV/JSON

**Event Management**
- Create, update, delete events
- Search and filter capabilities
- Participant tracking
- Export functionality

**Application Management**
- View all student applications
- Update application status
- Filter by status and date
- Statistics dashboard

**Achievement Management**
- Create and manage badges
- Set achievement criteria
- Track achievement progress
- Export achievement data

**Notification System**
- Broadcast notifications to all users
- Send targeted notifications
- Notification history

### Student Portal

**Authentication**
- Secure signup with email verification
- Login with JWT token management
- Profile completion tracking

**Dashboard**
- Key statistics overview
- Application status pie chart
- Activity trend charts
- Recent activity feed
- Profile completion progress

**Profile Management**
- View and edit personal information
- Update academic details
- Manage skills and interests
- Avatar management

**Opportunity Management**
- Browse all opportunities
- Advanced search and filtering
- Apply for opportunities
- Track application status
- Withdraw applications
- Pagination and sorting

**Event Management**
- Browse upcoming events
- Register for events
- View event details
- Track registrations
- Unregister from events

**Achievements**
- View earned badges
- Track achievement progress
- Print achievements to PDF
- Achievement statistics

**Notifications**
- View all notifications
- Filter by type
- Mark as read/unread
- Delete notifications

### Guest Access

**Home Page**
- Hero section with CTA
- Feature overview
- How it works section
- Statistics dashboard
- Call-to-action buttons

**Opportunity Browsing**
- Search and filter opportunities
- View opportunity details
- Login prompt to apply

**Event Browsing**
- Search and filter events
- View event details
- Login prompt to register

## API Integration

The frontend communicates with the Flask backend via REST API. Key endpoints:

### Authentication
- `POST /api/auth/login` - Admin login
- `POST /api/auth/register` - Student registration
- `POST /api/auth/login` - Student login (with role parameter)

### Admin Endpoints
- `GET /api/admin/users` - List users
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- Similar patterns for opportunities, events, applications, achievements

### Student Endpoints
- `GET /api/student/dashboard/stats` - Dashboard statistics
- `GET /api/student/applications` - List applications
- `POST /api/student/applications` - Create application
- `DELETE /api/student/applications/:id` - Withdraw application
- Similar patterns for events, achievements, notifications

### Public Endpoints
- `GET /api/opportunities` - List opportunities (public)
- `GET /api/events` - List events (public)

## Search, Filter, Sort & Pagination

All management pages implement:

**Search**
- Real-time search across multiple fields
- Case-insensitive matching

**Filtering**
- Advanced filter panel with collapsible UI
- Multiple simultaneous filters
- Date range filters
- Select/checkbox filters
- Active filter counter

**Sorting**
- Click column headers to sort
- Ascending/descending toggle
- Works with all data types

**Pagination**
- Customizable items per page (10, 25, 50, 100)
- First/Previous/Next/Last navigation
- Smart page number display
- Auto-reset on filter/search changes

## Export Functionality

Admin pages support data export:

**CSV Export**
- Proper escaping for special characters
- All filtered data included
- Automatic timestamp in filename

**JSON Export**
- Structured data format
- Suitable for data analysis
- Automatic timestamp in filename

## Print Functionality

Student achievements can be printed:

- Professional PDF layout
- Badge icons and descriptions
- Earned date information
- Print-optimized styling
- Multi-page support

## Authentication Flow

1. **Admin Login**
   - Navigate to `/admin/login`
   - Enter credentials
   - JWT token stored in localStorage
   - Redirect to admin dashboard

2. **Student Login/Signup**
   - Navigate to `/student/login` or `/student/signup`
   - Create account or login
   - JWT token stored in localStorage
   - Redirect to student dashboard

3. **Guest Access**
   - Home page accessible at `/`
   - Browse opportunities at `/opportunities`
   - Browse events at `/events`
   - Login prompt on action attempts

4. **Token Management**
   - Tokens stored in localStorage
   - Auto-refresh on expiry
   - Redirect to login on 401 response

## Responsive Design

The application is fully responsive:

- **Mobile**: Single column layout, touch-friendly buttons
- **Tablet**: Two-column layouts, optimized spacing
- **Desktop**: Full multi-column layouts, hover effects

## Performance Optimization

- Code splitting with React.lazy()
- Image optimization with CDN URLs
- Memoization of expensive computations
- Debounced search and filter inputs
- Efficient pagination

## Deployment

### Build for Production

```bash
pnpm build
```

This creates an optimized build in the `dist/` directory.

### Production Server

The application includes an Express server for production:

```bash
npm run start
```

The server serves static files and handles client-side routing.

### Environment Variables for Production

```env
NODE_ENV=production
VITE_API_BASE_URL=https://api.cdsh.com/api
VITE_APP_TITLE=CDSH
VITE_APP_LOGO=https://cdn.cdsh.com/logo.png
```

## Troubleshooting

### API Connection Issues

1. Verify backend is running
2. Check `VITE_API_BASE_URL` in `.env`
3. Ensure CORS is enabled on backend
4. Check browser console for error messages

### Login Issues

1. Verify credentials are correct
2. Check token storage in browser DevTools
3. Clear localStorage and try again
4. Check backend auth endpoint

### Build Errors

1. Run `pnpm install` to ensure dependencies are installed
2. Run `pnpm check` to verify TypeScript
3. Clear node_modules and reinstall: `rm -rf node_modules && pnpm install`
4. Check for conflicting versions in package.json

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Security Considerations

- JWT tokens stored in localStorage (consider httpOnly cookies for production)
- CORS properly configured
- Input validation on all forms
- SQL injection prevention (handled by backend)
- XSS protection via React's built-in escaping

## Contributing

1. Follow the existing code structure
2. Use TypeScript for type safety
3. Run `pnpm format` before committing
4. Ensure `pnpm check` passes
5. Test all changes locally

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review backend API documentation
3. Check browser console for errors
4. Contact development team

## License

Proprietary - Career Development and Sustainability Hub
