# NEU Glow Bills - Complete Setup Guide

This guide will help you set up the complete NEU Glow Bills application with OAuth authentication, similar to your previous project.

## Project Structure

```
neu-glow-bills-main/
├── src/                          # React Frontend
│   ├── components/
│   │   ├── ui/                   # Shadcn UI components
│   │   ├── Navbar.tsx           # Updated with auth
│   │   └── ProtectedRoute.tsx   # New auth protection
│   ├── contexts/
│   │   └── AuthContext.tsx      # New authentication context
│   ├── pages/
│   │   ├── Login.tsx            # Updated with OAuth
│   │   ├── Home.tsx             # Updated with auth
│   │   └── ...
│   └── ...
├── server/                       # Express Backend
│   ├── config/
│   │   └── passport.js          # OAuth configuration
│   ├── middleware/
│   │   └── auth.js              # Auth middleware
│   ├── models/
│   │   └── User.js              # User model with OAuth
│   ├── routes/
│   │   ├── auth.js              # Auth routes
│   │   └── users.js             # User management
│   ├── package.json             # Server dependencies
│   ├── index.js                 # Server entry point
│   └── README.md                # Server documentation
└── ...
```

## Features Implemented

### 🔐 Authentication System
- **Traditional Authentication**: Email/password registration and login
- **Google OAuth 2.0**: One-click Google sign-in
- **Session Management**: Secure session-based authentication
- **Password Security**: bcrypt hashing with salt rounds
- **Route Protection**: Protected routes with authentication checks

### 👤 User Management
- **User Registration**: Full name, username, email, password
- **Profile Management**: Avatar support, subscription tracking
- **User Statistics**: Login count, last login tracking
- **Account Linking**: OAuth accounts can be linked to existing users

### 🛡️ Security Features
- **Rate Limiting**: Prevents abuse and brute force attacks
- **CORS Protection**: Configured for frontend URL
- **Helmet Security**: Security headers for production
- **Environment Variables**: Sensitive data protection
- **Session Security**: HttpOnly cookies, secure sessions

## Quick Start

### 1. Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Copy environment template
cp env.example .env

# Edit .env with your credentials
# - MongoDB URI
# - Google OAuth credentials
# - Session secret
```

### 2. Frontend Setup

```bash
# In the root directory
npm install

# Copy environment template
cp env.example .env

# Edit .env with your API URL
VITE_API_URL=http://localhost:8000
```

### 3. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add redirect URI: `http://localhost:8000/auth/google/callback`
6. Copy credentials to server `.env`

### 4. MongoDB Setup

**Option A: MongoDB Atlas (Recommended)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a cluster
3. Get connection string
4. Add to server `.env`

**Option B: Local MongoDB**
1. Install MongoDB locally
2. Start MongoDB service
3. Use `mongodb://localhost:27017/neu-glow-bills`

### 5. Run the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## Environment Variables

### Server (.env)
```env
# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/neu-glow-bills

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Security
SESSION_SECRET=your_super_secret_session_key

# Server
PORT=8000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000
VITE_NODE_ENV=development
```

## API Endpoints

### Authentication
- `POST /register` - User registration
- `POST /login` - User login
- `GET /auth/google` - Google OAuth
- `GET /auth/google/callback` - OAuth callback
- `POST /auth/logout` - Logout
- `GET /auth/me` - Current user
- `GET /auth/status` - Auth status

### User Management
- `GET /api/users` - List users (paginated)
- `POST /api/users` - Create user
- `GET /api/users/:id` - Get user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## User Model Schema

```javascript
{
  username: String,           // Required for traditional auth
  email: String (unique),     // Required
  password: String (hashed),  // Required for traditional auth
  googleId: String (unique),  // For OAuth users
  name: String,              // Required
  avatar: String,            // Optional, from Google
  subscription: {
    plan: String,            // 'free', 'basic', 'standard', 'premium'
    status: String,          // 'active', 'inactive', 'cancelled', 'expired'
    startDate: Date,
    endDate: Date
  },
  isActive: Boolean,
  lastLogin: Date,
  loginCount: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## Authentication Flow

### Traditional Login
1. User enters email/password
2. Frontend sends POST to `/login`
3. Server validates credentials
4. Session created, user logged in
5. Redirect to `/home`

### Google OAuth
1. User clicks "Continue with Google"
2. Redirect to `/auth/google`
3. Google OAuth flow
4. Callback to `/auth/google/callback`
5. User created/linked, session established
6. Redirect to `/home`

### Registration
1. User fills registration form
2. Frontend sends POST to `/register`
3. Server creates user account
4. User automatically logged in
5. Redirect to `/home`

## Frontend Components

### AuthContext
- Manages authentication state
- Provides login/logout functions
- Handles API communication
- Automatic auth checking

### ProtectedRoute
- Wraps protected pages
- Redirects unauthenticated users
- Shows loading state during auth check

### Updated Login Page
- Toggle between login/register
- Google OAuth button
- Form validation
- Error handling

### Updated Navbar
- User profile display
- Logout functionality
- Avatar support

## Security Features

### Backend Security
- **bcrypt**: Password hashing with salt rounds
- **Passport.js**: Secure authentication strategies
- **express-session**: Session management
- **helmet**: Security headers
- **express-rate-limit**: Rate limiting
- **CORS**: Cross-origin protection

### Frontend Security
- **Protected Routes**: Authentication required
- **Secure API Calls**: Credentials included
- **Error Handling**: User-friendly error messages
- **Input Validation**: Form validation

## Testing the Implementation

### 1. Test Traditional Authentication
1. Go to `http://localhost:5173`
2. Click "Sign Up" tab
3. Fill registration form
4. Verify account creation and auto-login
5. Test logout and login

### 2. Test Google OAuth
1. Click "Continue with Google"
2. Complete Google OAuth flow
3. Verify account creation/linking
4. Test logout and re-login

### 3. Test Route Protection
1. Try accessing `/home` without login
2. Verify redirect to login page
3. Login and verify access granted

### 4. Test User Profile
1. Check navbar shows user info
2. Verify avatar display (if from Google)
3. Test logout functionality

## Troubleshooting

### Common Issues

**MongoDB Connection Error**
```bash
# Check MongoDB URI format
# Ensure MongoDB is running
# Verify network access (Atlas)
```

**Google OAuth Error**
```bash
# Verify OAuth credentials
# Check redirect URI configuration
# Ensure Google+ API is enabled
```

**CORS Issues**
```bash
# Verify FRONTEND_URL in server .env
# Check VITE_API_URL in frontend .env
# Ensure credentials are included
```

**Session Issues**
```bash
# Check SESSION_SECRET is set
# Verify cookie settings
# Check session store configuration
```

## Production Deployment

### Environment Variables
- Set `NODE_ENV=production`
- Use secure `SESSION_SECRET`
- Configure production MongoDB URI
- Set production `FRONTEND_URL`

### Security Checklist
- [ ] Secure session secret
- [ ] HTTPS enabled
- [ ] CORS configured for production domain
- [ ] Rate limiting enabled
- [ ] Helmet security headers
- [ ] Environment variables secured

## Next Steps

1. **Database Integration**: Connect bills and subscription data
2. **Payment Integration**: Add payment processing
3. **File Upload**: Implement bill image upload
4. **Analytics**: Add user analytics and reporting
5. **Admin Panel**: Create admin interface
6. **Email Service**: Add email notifications
7. **Testing**: Add unit and integration tests

## Support

For issues or questions:
1. Check the server README.md
2. Review environment configuration
3. Verify OAuth setup
4. Check MongoDB connection
5. Review console logs for errors

The implementation provides a solid foundation for a production-ready application with secure authentication and user management.


