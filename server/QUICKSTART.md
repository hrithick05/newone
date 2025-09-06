# 🚀 NEU Glow Bills Backend - Quick Start Guide

## 📋 Prerequisites

1. **Node.js 18+** installed
2. **Supabase account** (free at [supabase.com](https://supabase.com))
3. **Google OAuth credentials** (optional, for Google login)

## ⚡ Quick Setup (5 minutes)

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Wait for it to be ready (2-3 minutes)
4. Go to Settings → API
5. Copy your project URL and API keys

### 3. Configure Environment
```bash
cp env.example .env
```

Edit `.env` file with your Supabase credentials:
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
SESSION_SECRET=your_random_secret_key_here
PORT=8000
FRONTEND_URL=http://localhost:8080
```

### 4. Setup Database
```bash
npm run setup
```

This will:
- Create all database tables
- Set up Row Level Security
- Create demo data
- Verify connection

### 5. Start the Server
```bash
npm run dev
```

Server will start on `http://localhost:8000`

## 🧪 Test the API

### Health Check
```bash
curl http://localhost:8000/health
```

### Register a User
```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## 🎯 Demo Credentials

After running `npm run setup`, you can use:
- **Email**: `demo@neuglowbills.com`
- **Password**: `demo123`

## 🔧 Google OAuth Setup (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:8000/auth/google/callback`
   - `http://localhost:8080/auth/google/callback`
6. Add credentials to `.env`:
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   ```

## 📱 Frontend Integration

The backend is designed to work with your existing frontend. Make sure your frontend's `VITE_API_URL` is set to:
```env
VITE_API_URL=http://localhost:8000
```

## 🚨 Troubleshooting

### Database Connection Issues
- Verify your Supabase URL and keys
- Check if your Supabase project is active
- Ensure you're using the service role key (not anon key) for setup

### Port Already in Use
```bash
# Kill process on port 8000
npx kill-port 8000
```

### Permission Errors
```bash
# On Windows
net stop MongoDB
net start MongoDB

# On Mac/Linux
sudo systemctl restart mongodb
```

## 📚 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/auth/register` | Register user |
| POST | `/auth/login` | Login user |
| GET | `/auth/me` | Get current user |
| POST | `/auth/logout` | Logout user |
| GET | `/auth/google` | Google OAuth |
| GET | `/api/users` | Get all users (admin) |
| GET | `/api/bills` | Get user bills |
| POST | `/api/bills` | Create bill |

## 🎉 You're Ready!

Your backend is now running and ready to handle requests from your frontend. The API provides:

- ✅ User authentication (email/password + Google OAuth)
- ✅ User management and profiles
- ✅ Bill management with categories
- ✅ Subscription system
- ✅ Admin panel functionality
- ✅ Security and rate limiting
- ✅ Database with Row Level Security

## 📞 Need Help?

- Check the full [README.md](./README.md) for detailed documentation
- Review the [database schema](./database/schema.sql)
- Test with the demo credentials
- Check server logs for error details

---

**Happy coding! 🚀**
