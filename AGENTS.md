# AGENTS.md

## Project Overview
Wedding RSVP Planning Application - A comprehensive guest management system with automated RSVP tracking through QR codes.

## Tech Stack
- **Frontend**: React 19 with TypeScript
- **Backend/Database**: Convex (real-time database)
- **Authentication**: Better Auth with Convex integration
- **Build Tool**: Vite
- **Styling**: Tailwind CSS

## Architecture

### Enterprise Feature-Based Architecture
```
src/
├── app/                    # App-level setup
│   ├── components/         # App shell components (Sidebar, Layout)
│   ├── providers/          # App providers composition
│   └── router/             # Route definitions
├── features/               # FEATURE-BASED MODULES (Clean Architecture)
│   ├── auth/               # Authentication feature
│   │   ├── hooks/          # useAuth, useSession
│   │   ├── pages/          # LoginPage
│   │   ├── providers/      # AuthProvider
│   │   ├── types/          # Auth types
│   │   └── index.ts        # Public API
│   ├── guests/             # Guest management feature
│   │   ├── components/     # GuestTable, GuestStatusBadge
│   │   ├── hooks/          # useGuests, useGuestFilters
│   │   ├── pages/          # GuestsPage, GuestRSVPPage
│   │   ├── types/          # Guest, RsvpStatus
│   │   └── index.ts        # Public API
│   ├── groups/             # Group management feature
│   ├── addresses/          # Address management feature
│   ├── couples/            # Couple management feature
│   ├── venues/             # Venue management feature
│   └── dashboard/          # Dashboard feature
├── shared/                 # Shared resources
│   ├── components/         # UI primitives (if any)
│   ├── hooks/              # Shared hooks (useDebounce)
│   ├── lib/                # Utilities (cn, formatters)
│   └── types/              # Shared types
└── main.tsx
```

### Key Principles

1. **Feature-Based Organization**: Each feature is self-contained with its own components, hooks, types, and pages.

2. **Public API Pattern**: Each feature exports only what should be public through `index.ts`:
   ```typescript
   // features/guests/index.ts
   export { useGuests, useGuestFilters } from './hooks';
   export type { Guest, RsvpStatus } from './types';
   ```

3. **Custom Hooks for Data Fetching**: Convex queries/mutations are wrapped in feature-specific hooks:
   ```typescript
   // features/guests/hooks/useGuests.ts
   export function useGuests() {
     const guests = useQuery(api.guests.getAll);
     const createGuest = useMutation(api.guests.create);
     // ... returns clean interface
   }
   ```

4. **No Direct Convex Imports in UI**: Components use feature hooks, not Convex directly.

5. **Barrel Exports**: Clean import paths:
   ```typescript
   import { useGuests } from '@/features/guests';
   import { useAuth } from '@/features/auth';
   ```

## Data Flow

```
Convex DB → Feature Hooks → Components → UI
                ↑
          Custom business logic,
          filtering, transformations
```

## Naming Conventions

- **Components**: PascalCase (e.g., `GuestOverviewTable.tsx`)
- **Hooks**: camelCase with `use` prefix (e.g., `useGuestFilters.ts`)
- **Types**: PascalCase (e.g., `Guest`, `RsvpStatus`)
- **Utils**: camelCase (e.g., `cn.ts`, `formatDate.ts`)

## Clean Code Guidelines

### Functions
- Max 20 lines per function
- Single responsibility
- Max 3 parameters (use object for more)
- No boolean flags (split into multiple functions)

### Components
- Small, focused components
- Props interface defined
- No business logic in UI components (use hooks)
- Self-documenting names

### Imports (Ordered)
1. External libraries (React, lucide-react)
2. Feature imports (`@/features/*`)
3. Shared imports (`@/shared/*`)
4. Relative imports (only within same feature)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment:
   ```bash
   npx convex dev
   npx convex env set BETTER_AUTH_SECRET=$(openssl rand -base64 32)
   npx convex env set SITE_URL http://localhost:5173
   cp .env.local .env
   ```

3. Start development:
   ```bash
   npm run dev
   ```

## Available Scripts

- `npm run dev` - Start dev server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript check

## Deployment

```bash
npx convex deploy
npm run build
```

Deploy frontend to Netlify/Vercel with `dist` folder.
