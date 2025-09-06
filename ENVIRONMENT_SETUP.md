# Authentication Setup Guide

## Required Environment Variables for Authentication

### 1. Supabase Configuration (Required)
Get these from your Supabase project dashboard:

```bash
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

**How to get these:**
1. Go to your Supabase project dashboard
2. Go to Settings > API
3. Copy the Project URL for `SUPABASE_URL`
4. Copy the `anon public` key for `SUPABASE_ANON_KEY`
5. Copy the `service_role secret` key for `SUPABASE_SERVICE_ROLE_KEY`

### 2. Server Configuration (Required)
```bash
PORT=8000
NODE_ENV=development
FRONTEND_URL=http://localhost:8080
BACKEND_URL=http://localhost:8000
SESSION_SECRET=your-super-secret-session-key-change-this-in-production
```

### 3. Frontend Configuration (Required)
```bash
VITE_API_URL=http://localhost:8000
VITE_NODE_ENV=development
```

## Quick Setup

### 1. Backend Setup
```bash
# Copy the example file
cp server/env.example server/.env

# Edit server/.env and add your Supabase credentials
```

### 2. Frontend Setup
```bash
# Copy the example file
cp env.example .env

# Edit .env if needed
```

### 3. Start the Application
```bash
# Terminal 1 - Backend
cd server
node index.js

# Terminal 2 - Frontend
npm run dev
```

## Optional: Google OAuth
If you want Google login:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create OAuth 2.0 credentials
3. Add to `server/.env`:
```bash
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## Your Current Setup
- Supabase project: `https://rgzayyygfmecdcrhingi.supabase.co`
- Backend: `http://localhost:8000`
- Frontend: `http://localhost:8080`
