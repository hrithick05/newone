# NEU Glow Bills - Backend API

A comprehensive backend API for the NEU Glow Bills shopping bill management system, built with Express.js and Supabase.

## 🚀 Features

- **Authentication System**: Email/password and Google OAuth
- **User Management**: Profile management, subscription handling
- **Bill Management**: CRUD operations for shopping bills
- **Subscription System**: Multiple pricing tiers (Free, Basic, Standard, Premium)
- **Admin Panel**: User management and statistics
- **Security**: Rate limiting, CORS, Helmet, session management
- **Database**: Supabase PostgreSQL with Row Level Security

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account and project

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd neu-glow-bills-main/server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new Supabase project
   - Run the SQL schema from `database/schema.sql` in your Supabase SQL editor
   - Get your project URL and API keys

4. **Environment Configuration**
   ```bash
   cp env.example .env
   ```
   
   Fill in your environment variables:
   ```env
   # Supabase Configuration
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   
   # Server Configuration
   PORT=8000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:8080
   
   # Session Configuration
   SESSION_SECRET=your_super_secret_session_key_here
   
   # Google OAuth Configuration
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   
   # JWT Configuration
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRES_IN=7d
   ```

## 🚀 Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

The server will start on `http://localhost:8000` (or your configured PORT).

## 📚 API Endpoints

### Authentication Routes (`/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| GET | `/auth/google` | Google OAuth login | No |
| GET | `/auth/google/callback` | Google OAuth callback | No |
| GET | `/auth/me` | Get current user | Yes |
| POST | `/auth/logout` | Logout user | Yes |
| GET | `/auth/status` | Check auth status | No |

### User Routes (`/api/users`)

| Method | Endpoint | Description | Auth Required | Admin Required |
|--------|----------|-------------|---------------|----------------|
| GET | `/api/users` | Get all users | Yes | Yes |
| GET | `/api/users/:id` | Get user by ID | Yes | No* |
| PUT | `/api/users/:id` | Update user profile | Yes | No* |
| DELETE | `/api/users/:id` | Delete user | Yes | Yes |
| PUT | `/api/users/:id/subscription` | Update subscription | Yes | Yes |
| GET | `/api/users/stats/overview` | Get user statistics | Yes | Yes |

*Users can only access their own data unless they're admin

### Bill Routes (`/api/bills`)

| Method | Endpoint | Description | Auth Required | Subscription Required |
|--------|----------|-------------|---------------|----------------------|
| GET | `/api/bills` | Get user's bills | Yes | No |
| GET | `/api/bills/:id` | Get bill by ID | Yes | No |
| POST | `/api/bills` | Create new bill | Yes | Free+ |
| PUT | `/api/bills/:id` | Update bill | Yes | No |
| DELETE | `/api/bills/:id` | Delete bill | Yes | No |
| GET | `/api/bills/stats/overview` | Get bill statistics | Yes | No |
| POST | `/api/bills/bulk` | Bulk create bills | Yes | Basic+ |

## 🗄️ Database Schema

### Users Table
- `id` (UUID, Primary Key)
- `email` (VARCHAR, Unique)
- `username` (VARCHAR, Unique)
- `name` (VARCHAR)
- `avatar_url` (TEXT)
- `is_active` (BOOLEAN)
- `last_login` (TIMESTAMP)
- `login_count` (INTEGER)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Profiles Table
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `phone` (VARCHAR)
- `address` (TEXT)
- `preferences` (JSONB)

### Subscriptions Table
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `plan` (VARCHAR: free, basic, standard, premium)
- `status` (VARCHAR: active, inactive, cancelled)
- `start_date` (TIMESTAMP)
- `end_date` (TIMESTAMP)
- `billing_cycle` (VARCHAR)

### Bills Table
- `id` (UUID, Primary Key)
- `user_id` (UUID, Foreign Key)
- `merchant_name` (VARCHAR)
- `amount` (DECIMAL)
- `currency` (VARCHAR)
- `category` (VARCHAR)
- `bill_date` (DATE)
- `items_count` (INTEGER)
- `image_url` (TEXT)
- `ocr_data` (JSONB)

## 🔐 Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configured for frontend domain
- **Helmet**: Security headers
- **Session Management**: Secure session cookies
- **Row Level Security**: Database-level access control
- **Input Validation**: Request validation with express-validator
- **Authentication**: Passport.js with local and Google strategies

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `SUPABASE_URL` | Supabase project URL | Yes | - |
| `SUPABASE_ANON_KEY` | Supabase anonymous key | Yes | - |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes | - |
| `PORT` | Server port | No | 8000 |
| `NODE_ENV` | Environment | No | development |
| `FRONTEND_URL` | Frontend URL for CORS | No | http://localhost:8080 |
| `SESSION_SECRET` | Session secret key | Yes | - |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Yes | - |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Yes | - |
| `JWT_SECRET` | JWT secret key | Yes | - |
| `JWT_EXPIRES_IN` | JWT expiration time | No | 7d |

## 🧪 Testing

```bash
# Health check
curl http://localhost:8000/health

# Test authentication
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","username":"testuser","email":"test@example.com","password":"password123"}'
```

## 📝 API Response Format

### Success Response
```json
{
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "error": "Error Type",
  "message": "Error description",
  "details": [ ... ]
}
```

## 🚀 Deployment

### Environment Setup
1. Set `NODE_ENV=production`
2. Configure production database
3. Set secure session secrets
4. Configure CORS for production domain

### Docker (Optional)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 8000
CMD ["npm", "start"]
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email support@neuglowbills.com or create an issue in the repository.

---

**Built with ❤️ for NEU Glow Bills**
