import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "6955b9362eaa2b7e9f36b3ef", 
  requiresAuth: true // Ensure authentication is required for all operations
});
