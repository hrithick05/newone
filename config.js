// Configuration file for the server
export const config = {
  supabase: {
    url: process.env.SUPABASE_URL || 'your-supabase-url-here',
    anonKey: process.env.SUPABASE_ANON_KEY || 'your-supabase-anon-key-here',
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || 'your-supabase-service-role-key-here'
  },
  server: {
    port: process.env.PORT || 10000,
    nodeEnv: process.env.NODE_ENV || 'production',
    frontendUrl: process.env.FRONTEND_URL || 'https://flowbill-n1cefhz6u-hrithicks-projects-be453f76.vercel.app',
    backendUrl: process.env.BACKEND_URL || 'https://newone-d9vs.onrender.com'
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