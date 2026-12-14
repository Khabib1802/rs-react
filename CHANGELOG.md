# Decision log — Weather Dashboard (Task 1)

## 2026-12-11 — State management for saved locations

- **Did:** Decided to manage the saved-locations collection and per-item fetch lifecycle (`idle → loading → success/error`) with `useReducer`.
- **Options considered:** `useState` vs `useReducer` — weighed update consistency across add/remove/refetch, per-item lifecycle expression, and testability of pure update logic. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** `useReducer` — "For convenient management of complex compound state, especially when individual items in this state affect others."
- **Concepts explained:** `useState` vs `useReducer` for predictable, testable state updates.
- **TODO:** Implement the reducer + actions; Feature 8 will test it in isolation.

## 2026-12-11 — Persistence via custom `useLocalStorage` hook

- **Did:** Chose a reusable `useLocalStorage` custom hook for persisting saved locations across reloads.
- **Options considered:** Custom hook vs inline `localStorage` logic inside the component/reducer. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** Custom hook — "It will be easier to test and the structure won't get noticeably more complicated."
- **Concepts explained:** Custom hooks for separation of concerns and isolated testability.
- **TODO:** Implement `useLocalStorage` and wire it into the saved-locations state.
