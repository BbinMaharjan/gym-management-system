# Gym Management System - Documentation

## Project Overview
A full-stack gym management application with role-based access control (RBAC), built with:
- **Frontend:** React + Vite + Tailwind CSS + Ant Design + Redux Toolkit + React Query
- **Backend:** Node.js + Express.js + MongoDB (Mongoose)
- **Database:** MongoDB

## Project Structure

```
gym/
├── package.json              Root scripts
├── server/                   Express API
│   ├── src/
│   │   ├── config/           DB connection
│   │   ├── models/           Mongoose schemas
│   │   ├── routes/           Express routes
│   │   ├── controllers/      Route controllers
│   │   ├── middleware/       Auth, upload, error handling
│   │   └── seeds/            SuperAdmin seed script
│   └── server.js
├── client/                   React + Vite app
│   ├── src/
│   │   ├── api/              Axios API calls
│   │   ├── components/       Layout, ProtectedRoute, PermissionGate
│   │   ├── store/            Redux Toolkit (auth)
│   │   ├── pages/            Login, Dashboard, Members, Equipment, Users, Plans
│   │   ├── hooks/            useAuth, usePermission
│   │   └── types/            TypeScript types
│   └── vite.config.ts
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Members
- `GET /api/members` - Get all members (with search)
- `GET /api/members/:id` - Get member by ID
- `POST /api/members` - Create new member
- `PUT /api/members/:id` - Update member
- `DELETE /api/members/:id` - Delete member
- `POST /api/members/:id/assign-plan` - Assign membership plan

### Plans
- `GET /api/plans` - Get all membership plans
- `GET /api/plans/:id` - Get plan by ID

### Dashboard
- `GET /api/dashboard/summary` - Dashboard summary stats
- `GET /api/dashboard/revenue-trend` - Revenue trend data
- `GET /api/dashboard/attendance-trend` - Attendance trend data
- `GET /api/dashboard/member-growth` - Member growth data
- `GET /api/dashboard/payment-methods` - Payment methods breakdown
- `GET /api/dashboard/shift-distribution` - Shift distribution data

### Upload
- Members photo upload: `POST /api/members` with multipart/form-data
- Max file size: 5MB (configured in `server/src/middleware/upload.js`)
- Allowed types: jpeg, jpg, png, webp

## Default SuperAdmin Credentials

- **Email:** superadmin@gym.com
- **Password:** SuperAdmin@123

## Running the Application

### Prerequisites
- Node.js 18+
- MongoDB running locally or MongoDB Atlas URI

### Installation
```bash
npm run install:all
# or manually:
cd server && npm install
cd ../client && npm install
```

### Database Setup
Ensure MongoDB is running, or set your MongoDB URI in `.env` file.

### Seed SuperAdmin
```bash
npm run seed
```

### Start Servers
```bash
# Start backend (port 5000)
cd server && npm run dev

# Start frontend (port 3000 or 3001)
cd client && npm run dev
```

Access the app at `http://localhost:3001`

## UI Pages

### 1. Login Page (`/login`)
- Dark gradient background (`#0a0e27`)
- Glassmorphism card with blurred background
- Gym Manager logo (fire icon inside circular badge)
- Email and password input fields
- "Sign In" primary button with gradient blue color
- Error alert display

### 2. Dashboard (`/`)
- Statistics cards row (6 cards):
  - Active Members
  - Monthly Revenue
  - Today's Attendance
  - Expiring This Week
  - Total Equipment
  - Total Members
- Charts area:
  - Revenue Trend (Area chart)
  - Attendance Trend (Bar chart)
  - Member Growth (Bar chart)
  - Payment Methods (Pie chart)
  - Shift Distribution (Pie chart)
- Custom tooltips with styled content

### 3. Members Management (`/members`)
- Table or card view toggle
- Search functionality
- Add Member button (permission-based)
- Members displayed with columns: Photo, Membership #, Name, Phone, Email, Plan, Status, Expiry Date, Actions
- Member cards with avatar, name, membership number, contact info, plan tag, status tag
- Add/Edit modal with photo upload (Ant Design Upload component)
- View modal for detailed member information

### 4. Member Details Modal
- Full member information in Descriptions layout
- Photo avatar at top
- Phone, Email, Address, DOB, Gender, Blood Group, Shift
- Membership Plan name and price
- Plan Start/Expiry Dates
- Emergency Contact information
- Created At timestamp

## Key Features

### Member Management
- CRUD operations for members
- Membership plan assignment
- Photo upload with validation (jpg, png, webp max 5MB)
- Status tracking (active, expired, frozen)
- Emergency contact information

### Membership Plans
- Multiple plan types (Basic, Premium, Annual, Monthly Unlimited)
- Pricing and duration configuration
- Feature per-plan configuration

### Dashboard Analytics
- Summary statistics
- Trend charts (revenue, attendance, member growth)
- Payment method breakdown
- Shift distribution

### Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Permission-based routing
- Login attempt limiting

## Upload Configuration

### Server-side (`server/src/middleware/upload.js`)
- Storage destination: `server/uploads/members/`
- File filter: jpeg, jpg, png, webp
- Max file size: 5MB (5 * 1024 * 1024)
- Filename: `timestamp-random.ext`

### Client-side (`client/src/pages/Members/Members.tsx`)
- Ant Design Upload component
- `beforeUpload={() => false}` - disabled for now (needs server configuration update for larger files)
- Max count: 1 photo per member

## Sample Documents Created

### 1. `sample-members.json`
5 sample member records with complete data including:
- Membership numbers, names, contacts, demographics
- Membership plan references
- Plan start/expiry dates
- Status tracking
- Photo placeholders

### 2. `sample-plans.json`
4 membership plan configurations:
- Basic Plan ($29.99, 30 days)
- Premium Plan ($49.99, 30 days)
- Annual Plan ($399.99, 365 days)
- Monthly Unlimited ($79.99, 30 days)

### 3. `membership-agreement-template.docx`
Official membership agreement template with:
- Member personal information
- Plan selection
- Payment information
- Member rules and acknowledgments
- Signature fields

### 4. `attendance-record-template.docx`
Daily attendance tracking template with:
- Member check-in/check-out times
- Shift information
- Workout details
- Trainer notes
- Member status

## Screenshot & Video Capture Guide

### How to Capture Screenshots
- **Windows:** `Win + Shift + S` (select area), `Print Screen` (full screen)
- **Mac:** `Cmd + Shift + 4` (select area), `Cmd + Shift + 3` (full screen)
- **Browser:** Install "GoFullPage" extension for full-page captures

### How to Record Video (under 90 seconds, under 100MB)
- **Windows:** Xbox Game Bar (`Win + G`), then `Win + Alt + R` to start/stop
- **macOS:** `Cmd + Shift + 5` - Record Entire Screen or Selected Portion
- **Browser Extensions:** Loom, ShareX, OBS Studio

### Recommended Video Content (up to 60 seconds)
1. Login page navigation
2. Dashboard overview with statistics cards and charts
3. Members page table/card view toggle
4. Add Member modal with photo upload
5. Member detail view

## API Testing

### Test with curl/powershell
```powershell
# Get all members
Invoke-RestMethod -Method GET -Uri 'http://localhost:5000/api/members'

# Get dashboard summary
Invoke-RestMethod -Method GET -Uri 'http://localhost:5000/api/dashboard/summary'

# Login
Invoke-RestMethod -Method POST -Uri 'http://localhost:5000/api/auth/login' -Body @{email="superadmin@gym.com"; password="SuperAdmin@123"}
```

## Error Handling

### Default Error Responses
- 404: `{ error: 'Route not found' }`
- Validation errors: Detailed field errors
- Authentication errors: `{ error: 'Invalid credentials' }`
- Upload errors: `{ error: 'Message' }`

### Rate Limiting
- Login endpoint: 10 attempts per 15 minutes
- Other endpoints: Standard Express rate limit

## Development

### Available Scripts

**Root:**
- `npm run dev` - Start both frontend and backend
- `npm run build` - Build frontend

**Server:**
- `npm run dev` - Start with nodemon
- `npm start` - Start production
- `npm run seed` - Seed SuperAdmin

**Client:**
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run lint` - Lint with oxlint
- `npm run preview` - Preview production build

## File Size Limits

Based on requirements:
- **Images:** Up to 10MB, less than 4,000 pixels width/height
- **Video:** Up to 100MB, less than 90 seconds (recommended <60 seconds)

Current server config limits image uploads to 5MB. To support up to 10MB images, update `server/src/middleware/upload.js`:
```javascript
limits: { fileSize: 10 * 1024 * 1024 }
```