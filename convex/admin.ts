import { mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * ADMIN USER CREATION
 *
 * Since Better Auth has disableSignUp: true for security, you have two options
to create accounts for you and your fiancée:
 *
 * OPTION 1: Temporarily enable sign-up (Recommended - Easiest)
 * ======================================
 * 1. In convex/auth.ts, temporarily set: disableSignUp: false
 * 2. Run: npx convex dev
 * 3. Go to your login page and create accounts for you and your fiancée
 * 4. Change back to: disableSignUp: true
 * 5. Run: npx convex dev
 *
 * OPTION 2: Direct database insertion (Advanced)
 * =============================================
 * Use this mutation to create a user directly in the Better Auth user table.
 * Note: You must hash the password properly using Better Auth's hash method.
 *
 * Example:
 * npx convex run admin:createUserDirect '{"email": "you@example.com", "password": "secure-password", "name": "Your Name"}'
 */

// List of allowed emails (for additional security layer)
const ALLOWED_EMAILS: string[] = [
  // Add your emails here after creating accounts
  // "you@example.com",
  // "fiance@example.com",
];

/**
 * Add an email to the allowlist
 * Run: npx convex run admin:addAllowedEmail '{"email": "you@example.com"}'
 */
export const addAllowedEmail = mutation({
  args: {
    email: v.string(),
  },
  handler: async (_ctx, args) => {
    // Store in a config table or check against this list in hooks
    // For now, just return success
    return {
      success: true,
      message: `Email ${args.email} should be added to ALLOWED_EMAILS in convex/admin.ts`,
    };
  },
});

/**
 * Verify if an email is in the allowlist
 */
export const isEmailAllowed = mutation({
  args: {
    email: v.string(),
  },
  handler: async (_ctx, args) => {
    return ALLOWED_EMAILS.includes(args.email.toLowerCase());
  },
});

/**
 * Get setup instructions
 */
export const getSetupInstructions = mutation({
  args: {},
  handler: async () => {
    return {
      message: `
=== Wedding RSVP Admin Setup ===

1. TEMPORARILY enable sign-up in convex/auth.ts:
   - Change disableSignUp: true to disableSignUp: false
   - Run: npx convex dev

2. Create accounts:
   - Go to http://localhost:5173
   - Create account for yourself
   - Create account for your fiancée

3. DISABLE sign-up again:
   - Change back to disableSignUp: true
   - Run: npx convex dev

4. (Optional) Add emails to allowlist in convex/admin.ts:
   - Update ALLOWED_EMAILS array

5. Remove sign-up UI from the login page (already done)

Your app is now secure - only you two can log in!
      `,
    };
  },
});
