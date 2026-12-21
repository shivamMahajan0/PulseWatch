# PulseWatch – Website & API Monitoring Platform

**PulseWatch** is a full-stack website and API monitoring platform designed to track endpoint availability, response times, service outages, recoveries, and incident history.

The platform automatically monitors configured HTTP/HTTPS endpoints, records monitoring results, detects service failures and recoveries, manages incidents, and sends real-time in-app and email notifications when service status changes.

## Key Features

### 1. Website & API Monitoring
- Create, configure, and manage HTTP/HTTPS monitors.
- Customize monitoring intervals and request timeouts.
- Manually trigger monitoring checks.
- Pause and resume monitoring.
- Automated background monitoring.
- Track endpoint availability and service health.

### 2. Monitoring Engine
- Records HTTP response status codes.
- Measures endpoint response times.
- Maintains complete monitoring check history.
- Detects UP and DOWN state transitions.
- Implements retry logic before declaring an outage.

**Retryable failures include:**
- Network errors
- DNS resolution failures
- Request timeouts
- HTTP 408 responses
- HTTP 429 responses
- HTTP 5xx responses

### 3. Incident Management
- Automatically creates incidents when monitored services go DOWN.
- Prevents duplicate active incidents.
- Automatically resolves incidents when services recover.
- Calculates incident duration and downtime.
- Maintains historical records of resolved incidents.

### 4. Dashboard & Analytics
- Overall service health percentage.
- Total monitor count.
- UP and DOWN monitor statistics.
- Active incident count.
- Recent monitor status overview.
- Response-time visualization and charts.
- Recent uptime statistics.
- Average response time.
- Complete recent monitoring history.

### 5. Notification System
- In-app outage notifications.
- Service recovery notifications.
- Email alerts for incidents.
- User-controlled email notification preferences.
- Automated notifications based on service status changes.

### 6. Authentication & Session Management
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based access-token authentication.
- Database-backed refresh-token sessions.
- Refresh-token rotation.
- Protected API endpoints.
- Persistent login sessions.
- Secure logout with session revocation.

## Security – SSRF Protection

PulseWatch implements protection against **Server-Side Request Forgery (SSRF)** to prevent malicious users from using the monitoring engine to access internal network resources.

Monitor URLs are validated both during creation and when monitoring requests are executed.

**Security measures include:**
- Only HTTP and HTTPS protocols are permitted.
- Malformed URLs are rejected.
- Localhost and private network targets are blocked.
- DNS resolution validation.
- Validation of all resolved IP addresses.
- Protection against IPv4-mapped IPv6 addresses.
- Connection pinning to validated IP addresses.
- Manual HTTP redirect handling.
- Redirect destination revalidation.
- Maximum redirect limits.
- Blocking redirects to internal network addresses.
- URLs containing credentials are rejected.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, React Router |
| HTTP Client | Axios |
| Data Visualization | Recharts |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Email Service | Nodemailer |
| HTTP Networking | Undici |
| Network Security | ipaddr.js |
| Testing | Jest, Supertest |
| Test Database | MongoDB Memory Server |

## Automated Testing

The backend includes **42 automated tests across 7 test suites**, covering critical application functionality and security scenarios.

**Test coverage includes:**
- Authentication and login.
- User registration and password security.
- Protected API routes.
- Refresh-token rotation.
- Logout and session revocation.
- Monitor creation and validation.
- Monitor ownership and user isolation.
- URL and DNS security validation.
- Monitor lifecycle management.
- Incident creation and resolution.
- Duplicate incident prevention.
- Notification generation.
- Email notification preferences.
- Email alert behavior.
- Paused monitor handling.
- Missing monitor scenarios.

Run the backend test suite:

```bash
npm test
```

## Project Architecture

```text
pulsewatch/
│
├── backend/
│   └── src/
│       ├── config/
│       ├── features/
│       │   ├── auth/
│       │   └── notifications/
│       ├── middleware/
│       ├── modules/
│       │   ├── auth/
│       │   ├── checks/
│       │   ├── incidents/
│       │   ├── monitors/
│       │   └── users/
│       ├── services/
│       ├── app.js
│       └── server.js
│
└── frontend/
    └── src/
        ├── app/
        ├── features/
        │   ├── auth/
        │   ├── dashboard/
        │   ├── incidents/
        │   ├── monitors/
        │   ├── notifications/
        │   └── settings/
        ├── lib/
        └── shared/
```

## How PulseWatch Works

The monitoring engine follows an automated workflow:

```text
Configured Monitor
        |
        v
Scheduler / Manual Check
        |
        v
URL & DNS Security Validation
        |
        v
HTTP Request Execution
        |
        v
Retry Logic
        |
        v
Store Monitoring Result
        |
        v
Detect Service State Transition
        |
        v
Incident Management
        |
        v
Notifications & Email Alerts
```

### Outage Detection

When a monitored service transitions from UP to DOWN:

```text
UP → DOWN
     |
     v
Create Incident
     |
     v
Generate Notification
     |
     v
Send Email Alert
```

Repeated failed checks do not create duplicate active incidents.

### Service Recovery

When a previously unavailable service becomes operational:

```text
DOWN → UP
       |
       v
Resolve Active Incident
       |
       v
Calculate Downtime
       |
       v
Generate Recovery Notification
       |
       v
Send Recovery Email
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB

### 1. Clone the Repository

```bash
git clone https://github.com/shivamMahajan0/PulseWatch.git

cd PulseWatch
```

### 2. Backend Setup

```bash
cd backend

npm install
```

Create a `.env` file inside the backend directory.

**Environment Configuration:**

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_ACCESS_SECRET=your_access_token_secret

EMAIL=your_email
EMAIL_PASSWORD=your_email_app_password

SENDER_EMAIL=your_sender_email
SENDER_NAME=PulseWatch
```

Start the backend development server:

```bash
npm run dev
```

Backend API:

```text
http://localhost:5000
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Create a `.env` file inside the frontend directory.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

Frontend application:

```text
http://localhost:5173
```

## Production Build

Build the frontend for production:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Application Screenshots

### Dashboard
*Service health overview, monitor statistics, and response-time analytics.*

### Monitor Management
*Create, configure, pause, resume, and manage website and API monitors.*

### Monitor Details & Analytics
*Inspect monitoring history, response times, and endpoint availability.*

### Incident Management
*Track active incidents, resolved incidents, and service downtime.*

### Notifications
*View outage and recovery notifications.*

### Settings
*Manage account settings and notification preferences.*

## What I Learned

Building PulseWatch helped me gain practical experience in:

- Full-stack application architecture.
- REST API development and integration.
- React application development and state management.
- Authentication and session management.
- JWT access and refresh-token mechanisms.
- Background task scheduling.
- HTTP request handling and retry strategies.
- DNS resolution and network security.
- SSRF prevention techniques.
- Service health monitoring.
- Incident lifecycle management.
- Automated email notification systems.
- MongoDB data modeling.
- Integration and API testing.
- Responsive frontend development.
- Production build preparation.

## Author

**Mahajan Shivam**

Full-Stack Developer | MERN Stack | AI & Backend Development

- **GitHub:** [shivamMahajan0](https://github.com/shivamMahajan0)

## License

This project is primarily intended for portfolio, educational, and learning purposes.This project is intended primarily as a portfolio and learning project.
