# Authentication Setup Guide

This app uses **Better Auth** with **email/password** authentication.

## 🔒 Security Model

- **No public sign-up**: Registration is disabled (`disableSignUp: true`)
- **Manual account creation**: Only pre-approved accounts can log in
- **Enterprise-grade security**: Password hashing, secure sessions, CSRF protection

## 👤 Creating Accounts (One-Time Setup)

To create accounts for you and your fiancée:

### Step 1: Temporarily Enable Sign-Up

Edit `convex/auth.ts`:

```typescript
emailAndPassword: {
  enabled: true,
  requireEmailVerification: false,
  disableSignUp: false,  // ← Change this to false temporarily
},
```

### Step 2: Deploy the Change

```bash
npx convex dev
```

### Step 3: Create Accounts

1. Go to your app (http://localhost:5173)
2. You'll see a "Don't have an account? Sign up" link
3. Create accounts for:
   - **Yourself** (e.g., `you@example.com`)
   - **Your fiancée** (e.g., `fiance@example.com`)

Use strong, unique passwords (consider a password manager).

### Step 4: Disable Sign-Up Again

Edit `convex/auth.ts`:

```typescript
emailAndPassword: {
  enabled: true,
  requireEmailVerification: false,
  disableSignUp: true,  // ← Change back to true
},
```

Deploy again:

```bash
npx convex dev
```

### Step 5: Verify

- The "Sign up" link should now be gone from the login page
- Try logging in with your new accounts
- Attempting to sign up should fail

## 🔑 Password Security Tips

1. **Use a password manager** (Bitwarden, 1Password, etc.)
2. **Generate strong passwords**: 20+ characters, random
3. **Never reuse passwords** from other sites
4. **Store recovery codes** if your password manager offers them

## 🆘 Account Recovery

If you forget a password:

1. Temporarily enable sign-up (as above)
2. Delete the old user from Convex dashboard
3. Re-create the account
4. Disable sign-up again

## 🛡️ Additional Security (Optional)

### Add Email Allowlist

Edit `convex/admin.ts` and add your emails:

```typescript
const ALLOWED_EMAILS = [
  "you@example.com",
  "fiance@example.com",
];
```

This adds an extra layer of security even if sign-up is somehow enabled.

## 📁 Files Modified

- `convex/auth.ts` - Auth configuration with `disableSignUp: true`
- `src/features/auth/pages/LoginPage.tsx` - Removed sign-up UI
- `src/features/auth/providers/AuthProvider.tsx` - Removed signUp function
- `src/features/auth/types/index.ts` - Removed signUp from types
- `convex/admin.ts` - Admin utilities

## ✅ Security Checklist

- [ ] Sign-up disabled in `convex/auth.ts`
- [ ] Sign-up UI removed from login page
- [ ] Two accounts created (you + fiancée)
- [ ] Strong passwords set
- [ ] Tested login works
- [ ] Tested sign-up is blocked
