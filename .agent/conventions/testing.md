# Testing Conventions

## Environment

Tests run via Vitest (`vitest.config.ts`) using `pool: "threads"` and global setup in `tests/setup.ts`.
- Default environment is `jsdom` for component, hook, and integration tests.
- Pure unit tests that do not touch DOM APIs should opt into Node at line 1 with `// @vitest-environment node`.

## Test File Layout

- Unit/component tests: `src/**/__tests__/*.test.ts(x)` (co-located with source)
- Integration tests: `tests/integration/*.test.tsx`
- Shared render/provider helpers: `tests/helpers/renderWithProviders.tsx`
- E2E smoke tests: `tests/e2e/*.spec.ts`

## Global Test Setup (`tests/setup.ts`)

The setup file handles several critical mocks automatically - do not duplicate these in individual test files:

- Imports `@testing-library/jest-dom/vitest` for DOM matchers
- Sets logger to `"silent"` (suppresses all output)
- Mocks `varlock/env` with empty Supabase strings
- Stubs `fetch` globally to reject in `beforeEach` (prevents any real network calls)
- Mocks `src/lib/supabase/client` (`getSupabaseClient` as a `vi.fn()` reset in `beforeEach`)
- Provides and clears an in-memory `localStorage` mock in `beforeEach`
- Stubs `scrollIntoView`, default `ResizeObserver`, and `document.createRange` in jsdom

## Store State Reset

Always reset store state in `beforeEach` to prevent test pollution. Use `setLevel`, not a non-existent `reset()` method:

```typescript
beforeEach(() => {
  useGameStore.getState().setLevel(LEVELS[0].id);
});
```

For resetting specific fields directly:

```typescript
afterEach(() => {
  useGameStore.setState({ isPoweredOff: false });
});
```

## Rendering with Providers

Integration and component tests that use `useLevelId` (URL state via `nuqs`) or React Query should use `tests/helpers/renderWithProviders.tsx`:

```typescript
import {
  createTestQueryClient,
  renderWithProviders,
  renderWithRouter,
} from "../helpers/renderWithProviders";

renderWithRouter(<VimEditor />);
renderWithProviders(<LevelSelector />);
```

Always create a fresh `QueryClient` per test via `createTestQueryClient()` or `renderWithProviders()` instead of sharing a module-level instance.

## API Tests

`tests/setup.ts` mocks `src/lib/supabase/client` with `getSupabaseClient` as a `vi.fn()` and resets it before every test. Import API functions statically and override `vi.mocked(getSupabaseClient).mockReturnValue(...)` per test:

```typescript
import { getSupabaseClient } from "../../lib/supabase/client";
import { getPlayerDashboard } from "../index";

vi.mocked(getSupabaseClient).mockReturnValue(mockClient);
```

## React State Updates

Do not suppress React `act(...)` warnings. Note that `userEvent` actions are already wrapped in `act()` internally by Testing Library, while manual store updates or direct imperative calls (`Vim.handleKey`, `Vim.handleEx`) need `act()`:

```typescript
import { act } from "@testing-library/react";

act(() => {
  useGameStore.getState().setLevel("some-level");
});
```

## User Interactions

Use `userEvent.setup()` for realistic user interaction simulation:

```typescript
const user = userEvent.setup();
await user.click(button);
await user.type(input, "hello");
```

## Store vs DOM Assertions

Prefer testing through store state over DOM assertions when possible. Store state is the source of truth:

```typescript
// Preferred
expect(useGameStore.getState().isCompleted).toBe(true);

// Less preferred (but sometimes necessary)
expect(screen.getByText("Level complete")).toBeInTheDocument();
```

## CodeMirror Testing

CodeMirror is complex. Prefer integration tests over unit tests for editor-related code. Test real component behavior, not mocks.
