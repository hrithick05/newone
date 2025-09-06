// Configuration file for the server
export const config = {
  supabase: {
    url: process.env.SUPABASE_URL || 'https://rgzayyygfmecdcrhingi.supabase.co',
    anonKey: process.env.SUPABASE_ANON_KEY || 'your-anon-key-here',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-service-role-key-here'
  },
  server: {
    port: process.env.PORT || 8000,
    nodeEnv: process.env.NODE_ENV || 'development',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:8080',
    backendUrl: process.env.BACKEND_URL || 'http://localhost:8000'
  },
  session: {
    secret: process.env.SESSION_SECRET || 'your-session-secret-here'
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || 'your-google-client-id-here',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'your-google-client-secret-here'
  }
};

export default config;
