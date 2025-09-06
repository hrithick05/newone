import { config } from './config.js';

console.log('Backend URL:', config.server.backendUrl);
console.log('Frontend URL:', config.server.frontendUrl);
console.log('Google Client ID:', config.google.clientId);
console.log('Callback URL:', `${config.server.backendUrl}/auth/google/callback`);
