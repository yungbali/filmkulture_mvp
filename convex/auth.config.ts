/**
 * Film Kulture Convex Auth Configuration
 * 
 * Configures Clerk as the authentication provider.
 * 
 * To enable auth:
 * 1. Create a Clerk account at https://clerk.com
 * 2. Set CLERK_ISSUER_URL in Convex dashboard environment variables
 * 3. Set EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in .env.local
 */

// Only configure auth if CLERK_ISSUER_URL is set
const clerkIssuerUrl = process.env.CLERK_ISSUER_URL;

export default {
  providers: clerkIssuerUrl ? [
    {
      domain: clerkIssuerUrl,
      applicationID: "convex",
    },
  ] : [],
};
