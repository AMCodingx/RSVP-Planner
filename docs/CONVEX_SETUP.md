# Convex + Better Auth Setup Guide

This project has been migrated from Supabase to Convex with Better Auth.

## Prerequisites

- Node.js 18+
- A Convex account (sign up at [convex.dev](https://convex.dev))

## Setup Instructions

### 1. Install Dependencies

Dependencies are already installed in `package.json`:
- `convex`
- `better-auth`
- `@convex-dev/better-auth`

### 2. Initialize Convex

Run the Convex development server:

```bash
npx convex dev
```

This will:
- Create a new Convex project (or connect to existing)
- Set up environment variables in `.env.local`
- Generate the Convex client code

### 3. Set Environment Variables

#### Convex Dashboard Variables

Set these in your Convex dashboard (Settings > Environment Variables):

```bash
# Generate a secret for Better Auth
npx convex env set BETTER_AUTH_SECRET=$(openssl rand -base64 32)

# Set your site URL
npx convex env set SITE_URL http://localhost:5173
```

#### Local Environment Variables

The `npx convex dev` command will create a `.env.local` file with:

```
CONVEX_DEPLOYMENT=dev:your-deployment-name
VITE_CONVEX_URL=https://your-deployment.convex.cloud
```

Copy these to your `.env` file:

```bash
cp .env.local .env
```

### 4. Deploy Schema

The schema is automatically deployed when you run `npx convex dev`. The schema includes:

- `guests` - Guest information with RSVP status
- `groups` - Invitation groups
- `addresses` - Physical addresses
- `couples` - Wedding couple information
- `venues` - Wedding venues

Better Auth will automatically create its own tables for user management.

### 5. Start the Development Server

```bash
npm run dev
```

## Project Structure

```
convex/
├── schema.ts          # Database schema
├── auth.ts            # Better Auth configuration
├── auth.config.ts     # Auth provider config
├── convex.config.ts   # Convex app config
├── http.ts            # HTTP routes for auth
├── guests.ts          # Guest queries/mutations
├── groups.ts          # Group queries/mutations
├── addresses.ts       # Address queries/mutations
├── couples.ts         # Couple queries/mutations
├── venues.ts          # Venue queries/mutations
└── dashboard.ts       # Dashboard stats

src/
├── lib/
│   ├── auth/
│   │   ├── AuthContext.tsx   # React auth context
│   │   ├── client.ts         # Better Auth client
│   │   └── index.ts          # Auth exports
│   ├── theme/
│   │   └── ThemeContext.tsx  # Theme management
│   ├── convex/
│   │   └── types.ts          # Convex document types
│   ├── utils/
│   │   ├── excel.ts          # Excel import/export
│   │   └── qrcode.ts         # QR code generation
│   └── ConvexProvider.tsx    # Convex React provider
└── ui/
    ├── components/    # React components using Convex hooks
    └── pages/         # Page components
```

## Authentication Flow

1. Users sign up/sign in via the login form
2. Better Auth handles authentication with email/password
3. Auth state is managed by `AuthContext`
4. Convex queries/mutations use `authComponent.getAuthUserId()` for authorization

## Key Features

- **Real-time updates**: Convex automatically syncs data across clients
- **Type safety**: Full TypeScript support with generated types
- **Server-side authorization**: All queries check user authentication
- **Optimistic updates**: UI updates immediately, syncs in background

## Troubleshooting

### "Missing Convex environment variable"

Make sure you've run `npx convex dev` and have `VITE_CONVEX_URL` in your `.env` file.

### Auth not working

Check that `BETTER_AUTH_SECRET` and `SITE_URL` are set in your Convex dashboard.

### Build errors

Run `npx convex codegen` to regenerate the Convex client code.

## Next Steps

- Add social providers (Google, etc.) in `convex/auth.ts`
- Set up production deployment with `npx convex deploy`
- Configure custom domains in Convex dashboard
