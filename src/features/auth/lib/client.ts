import { createAuthClient } from 'better-auth/react';
import {
  convexClient,
  crossDomainClient,
} from '@convex-dev/better-auth/client/plugins';

/**
 * Better Auth client for Convex.
 * 
 * Uses crossDomainClient for cross-domain cookie support (required for SPAs).
 * VITE_CONVEX_SITE_URL ends in .convex.site (not .convex.cloud)
 */
export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_CONVEX_SITE_URL as string,
  plugins: [convexClient(), crossDomainClient()],
});
