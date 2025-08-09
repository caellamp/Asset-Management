# Asset Management System

A full‑stack web application for managing asset requests in an organization. Users request assets and track statuses; administrators review and take actions. This README consolidates all docs (frontend and backend) into a single place for GitHub.

## Features

### User Features

- **Authentication**: Secure login/signup with email and password
- **Dashboard**: Overview of request statistics and recent activity
- **Asset Browsing**: View available assets and their details
- **Request Management**: Submit new asset requests with reasons
- **Request Tracking**: View pending, approved, and rejected requests
- **Request Cancellation**: Cancel pending requests

### Admin Features

- **Request Management**: View all requests from all users
- **Approval/Rejection**: Approve or reject pending requests
- **Rejection Reasons**: Provide detailed reasons for rejections
- **Request Overview**: Statistics and filtering capabilities

## Tech Stack

### Backend

- **Node.js** with Express.js
- **PostgreSQL** database
- **Passport.js** for authentication
- **bcrypt** for password hashing
- **Express-session** for session management

### Frontend

- **React.js** with functional components and hooks
- **React Router** for navigation
- **Axios** for API communication
- **CSS3** with modern styling and animations

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn package manager

## Installation

### 1. Clone the repository

```bash
git clone <repository-url>
cd Asset
```

### 2. Backend setup

```bash
cd server
npm install
```

Create a `.env` file in the server directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=asset_management
DB_USER=postgres
DB_PASSWORD=your_password

# Session Configuration
SESSION_SECRET=your_session_secret_key_here

# Google OAuth Configuration (optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback
```

### 3. Database setup

1. Create a PostgreSQL database:

```sql
CREATE DATABASE asset_management;
```

2. Run the setup script:

```bash
psql -U postgres -d asset_management -f setup_database.sql
```

Or manually run the SQL commands from `server/setup_database.sql`.

### 4. Frontend setup

```bash
cd asset-management
npm install
```

## Running the application

### 1. Start the backend server

```bash
cd server
npm run dev
```

The server will start on `http://localhost:5000`

### 2. Start the frontend dev server

```bash
cd asset-management
npm run dev
```

The frontend will start on `http://localhost:5173`

## Usage

### For Users

1. **Sign Up/Login**: Create an account or log in with existing credentials
2. **Browse Assets**: Go to the Assets page to view available items
3. **Request Assets**: Click "Request Asset" on any available asset
4. **Track Requests**: View your requests in the Pending, Approved, or Rejected pages
5. **Cancel Requests**: Cancel pending requests if needed

### For Administrators

1. **Access Admin Panel**: Click the "Admin" link in the navigation
2. **Review Requests**: View all pending requests from users
3. **Approve/Reject**: Use the action buttons to approve or reject requests
4. **Provide Feedback**: Add rejection reasons when rejecting requests

## Sample Data

The application comes with sample data:

### Users

- **John Doe** (john@example.com) - password: password123
- **Jane Smith** (jane@example.com) - password: password123
- **Bob Wilson** (bob@example.com) - password: password123

### Assets

- Laptop Dell XPS 13 (Available)
- MacBook Pro 16" (Available)
- iPad Pro 12.9" (Unavailable)
- iPhone 15 Pro (Available)
- Samsung Galaxy S24 (Available)
- Dell Monitor 27" (Available)
- Logitech MX Master Mouse (Available)
- Apple AirPods Pro (Unavailable)
- Sony WH-1000XM4 Headphones (Available)
- Canon EOS R5 Camera (Unavailable)

### Sample Requests

- Various requests with different statuses (pending, approved, rejected)

## API endpoints

### Authentication

- `POST /signup` - Register a new user
- `POST /login` - Login with email/password
- `GET /logout` - Logout user
- `GET /user` - Get current user info

### Assets

- `GET /api/assets` - Get all assets

### Requests

- `GET /api/requests` - Get user's requests
- `GET /api/requests/pending` - Get pending requests
- `GET /api/requests/approved` - Get approved requests
- `GET /api/requests/rejected` - Get rejected requests
- `POST /api/requests` - Create new request
- `PUT /api/requests/:id/status` - Update request status
- `DELETE /api/requests/:id` - Cancel request

### Dashboard

- `GET /api/dashboard/stats` - Get dashboard statistics

### Admin

- `GET /api/admin/requests` - Get all requests (admin only)


## Chatbot

- Renders globally for authenticated users from `asset-management/src/App.jsx`.
- Calls the backend `POST /api/chat`.
- Answers some DB-powered intents without OpenAI (e.g., total assets, pending/approved/rejected/total requests, unavailable assets, device categories, last 3 requests).
- To enable broader AI answers, set `OPENAI_API_KEY` in `server/.env`.

## Troubleshooting

### Common Issues

1. **Database Connection Error**

   - Ensure PostgreSQL is running
   - Check database credentials in `.env` file
   - Verify database exists

2. **Authentication Issues**

   - Clear browser cookies
   - Check session configuration
   - Verify user credentials

3. **CORS Errors**

   - Ensure backend is running on port 5000
   - Check CORS configuration in server.js

4. **Frontend not loading**
   - Check if backend server is running
   - Verify API base URL in `src/services/api.js`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request
