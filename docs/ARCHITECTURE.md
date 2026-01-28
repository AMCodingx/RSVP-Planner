# Architecture Documentation

## Enterprise Feature-Based Modular Architecture

This project follows enterprise-grade architecture patterns for scalability and maintainability.

### Directory Structure Philosophy

```
src/
├── app/           # Application shell (router, layout, providers)
├── features/      # Feature modules (isolated business domains)
└── shared/        # Shared code (cross-cutting concerns)
```

### Feature Module Structure

Each feature follows a consistent structure:

```
features/guests/
├── components/     # UI components specific to guests
├── hooks/          # Data fetching and business logic
├── pages/          # Route-level page components
├── types/          # TypeScript interfaces
├── utils/          # Feature-specific utilities
└── index.ts        # Public API (barrel export)
```

### Dependency Rules

```
features/ → can import → shared/
features/ → can import → other features/ (via public API only)
shared/   → cannot import → features/ or app/
app/      → can import → features/ and shared/
```

### Public API Pattern

Features expose only their public interface through `index.ts`:

```typescript
// features/guests/index.ts
export { useGuests, useGuest, useGuestFilters } from './hooks';
export { GuestOverviewTable, GuestStatusBadge } from './components';
export type { Guest, RsvpStatus, AgeCategory } from './types';
```

Consumers import from the feature root:

```typescript
import { useGuests, GuestOverviewTable } from '@/features/guests';
```

### Data Access Layer

Convex queries/mutations are wrapped in custom hooks:

```typescript
// features/guests/hooks/useGuests.ts
export function useGuests() {
  const guests = useQuery(api.guests.getAll);
  const createGuest = useMutation(api.guests.create);
  
  return {
    guests,
    isLoading: guests === undefined,
    createGuest: async (input: CreateGuestInput) => {
      return createGuest({ ...input });
    },
  };
}
```

Benefits:
- Type-safe API boundary
- Easy to mock for testing
- Business logic isolated from UI
- Can add caching/transformation

### Component Categories

1. **Page Components** (`pages/`): Route-level, compose feature components
2. **Feature Components** (`components/`): Reusable within feature
3. **UI Components** (`shared/components/`): Primitive, app-wide components

### State Management

- **Server State**: Convex (via custom hooks)
- **UI State**: React useState/useReducer (local to components)
- **Cross-Cutting State**: React Context (auth, theme)

### Clean Code Checklist

- [ ] Single Responsibility: One reason to change per module
- [ ] Open/Closed: Extend features without modifying existing code
- [ ] DRY: No duplicated logic
- [ ] Small Functions: Under 20 lines
- [ ] Descriptive Names: Self-documenting code
- [ ] No Comments Needed: Code explains itself
