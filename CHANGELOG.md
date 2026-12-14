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

## 2026-12-14 — Feature 3: data-fetch trigger and effect cleanup

- **Did:** Decided how the search fetch is triggered and how stale requests are cancelled, before implementing Feature 3.
- **Options considered:** Trigger — (A) submit updates a search-request state and `useEffect` performs the fetch, vs (B) the submit handler fetches directly. Cleanup — (A) `AbortController`, (B) ignore-flag, (C) no cleanup. Criteria/questions posed: rapid second submit overwriting, setState after unmount, compliance with Feature 6 (`useEffect` drives weather requests), distinguishing network error / HTTP error / abort while keeping the console clean, and testability without a real network. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** Trigger **A** — "useEffect is responsible for side effects; the handler should not make network requests directly because they may be needed elsewhere and duplicating code is worse." Cleanup **A** (`AbortController`) — "AbortController allows cancelling the network request immediately when the user submits a new search, and it provides a dedicated AbortError."
- **Concepts explained:** Cleanup runs when a new effect request starts, so an aborted stale request cannot overwrite the newer result; `fetch` resolves (not rejects) on HTTP 4xx/5xx, so `response.ok` must be checked explicitly; a network/HTTP failure becomes a human-readable UI error state (console stays clean), while `AbortError` from a cancelled request is a distinct case that must not surface as a user-facing error; tests mock the global `fetch` with a controllable fake instead of using the real network.
- **Skills used:** /options, /explain
- **TODO:** Implement Feature 3 in small steps: search-request state in `App`, effect-driven fetch with loading/error UI. Test strategy for the fetch is still to be decided in detail (Feature 8).

## 2026-12-14 — Current-search state representation

- **Did:** Chose how the current (not yet saved) search result is modelled: loading / success / error phases.
- **Options considered:** (A) separate `useState`s for status, data and error vs (B) a single discriminated-union state. Criteria posed: invalid combinations (loading + stale error), number of setter calls per transition, render branching, and testability of UI states. Reading: `docs/hooks.md` → Basic Hooks (`useState`); `weather`/`status` shape in `src/types.ts`.
- **Decision & justification:** **B, discriminated union** — "A discriminated union is simpler because fewer states need to be covered in tests"; invalid combinations such as loading together with a stale error should not be representable.
- **Concepts explained:** A discriminated union makes impossible states unrepresentable; multiple setters in one event/effect are batched into a single render in React 18+.
- **TODO:** Add the union type and state to `App` with placeholder rendering; wire it up in the fetch effect next.

## 2026-12-14 — Encapsulate search logic into a custom hook

- **Did:** Decided to extract the entire search lifecycle (request state, search state, effect with fetch, abort handling) into a custom hook `useWeatherSearch` to keep `App` under the line limit and make the logic reusable and testable in isolation.
- **Options considered:** (1) Custom hook `useWeatherSearch` returning `{ searchState, handleSearch }`, (2) separate presentational component `WeatherDisplay`, (3) compress code inline. Criteria: reusability, isolated testability of the fetch logic, separation of concerns, and compliance with the linter's max-lines-per-function rule. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** **Custom hook** — "The hook owns the single responsibility of managing a weather search, keeping the component thin and the logic testable without rendering."
- **Concepts explained:** Custom hooks share stateful logic across components; they can be unit-tested by rendering a test harness component that calls the hook.
- **Skills used:** /options
- **TODO:** Implement `useWeatherSearch` hook, move API calls and effect there, simplify `App` to use the hook.

## 2026-12-14 — Feature 4: wiring useReducer into App via useSavedLocations hook

- **Did:** Wired `savedLocationsReducer` into `App` via a custom `useSavedLocations` hook that encapsulates `useReducer` + `useLocalStorage` persistence. Created `SavedLocations` UI list with Save/Remove/Refetch buttons. Added `useLocationRefetch` hook for per-item fetch via `useEffect`. Extended `useWeatherSearch` to return `lastSearchData` for saving full `SavedLocation`.
- **Options considered:** (1) Inline `useReducer` + `useLocalStorage` directly in `App` vs (2) extracted `useSavedLocations` hook. Per-item refetch: (A) status-driven `useEffect` watching `status === 'loading'` vs (B) separate `isRefetching` flag. `lastSearchData`: (A) returned from `useWeatherSearch` vs (B) passed via callback from `SearchBar`.
- **Decision & justification:** `useSavedLocations` hook — "allows not overloading App with collection management logic, keeps reducer in a separate file for independent testing, and the hook itself can be tested separately via RTL." Status-driven refetch — "`status` already describes the request lifecycle, so a separate `isRefetching` flag would duplicate state and risk inconsistency; cleanup cancels stale requests." `lastSearchData` returned from `useWeatherSearch` — "the search result is needed not only for display but for saving; passing via callback from SearchBar would mix form responsibility with data logic, keeping SearchBar independent of API."
- **Concepts explained:** Custom hooks for separation of concerns and isolated testability; pure reducer functions; discriminated union status; status-driven effects vs separate flags; AbortController cleanup in effects.
- **TODO:** Add unit tests for reducer, hooks, and components (Feature 8). Implement Error Boundary (Feature 7).

## 2026-12-14 — Feature 5: useLocalStorage hook implementation

- **Did:** Implemented `useLocalStorage<T>` custom hook with lazy initialization, error handling, and functional updates.
- **Options considered:** (1) Custom hook with lazy init + try/catch + functional updates vs (2) inline `useState` + `useEffect` in component.
- **Decision & justification:** Custom hook — "lazy initialization + try/catch + functional updates; `typeof window !== 'undefined'` guards against SSR (not strictly needed in Vite SPA but safe); `try/catch` needed because storage read and `JSON.parse` can fail; functional update (`setValue(prev => ...)`) is convenient because the new value is calculated from the actual previous state."
- **Concepts explained:** Lazy state initialization in `useState`; SSR safety checks; JSON.parse error handling; functional state updates.
- **TODO:** Add unit tests for `useLocalStorage` hook (Feature 8).

- **Did:** Implemented `savedLocationsReducer` in `src/reducers/savedLocations.ts` with all five actions per the transition table: `ADD_LOCATION`, `REMOVE_LOCATION`, `REFETCH_START`, `REFETCH_SUCCESS`, `REFETCH_ERROR`.
- **Options considered:** Each case implemented as a pure helper function (to satisfy max-lines-per-function rule), returning the same state reference on duplicate/unknown id, no mutations, explicit discriminated status transitions. Reading: `docs/hooks.md` → Advanced Hooks (`useReducer`).
- **Decision & justification:** Student implemented all cases following the agreed transition table; duplicate on ADD compared by latitude+longitude+units returns same state; unknown id in REMOVE/REFETCH returns previous state reference; weather in REFETCH_SUCCESS uses `SavedLocation['weather']` shape (`{tempC, code, fetchedAt}`).
- **Concepts explained:** Pure reducer functions for testability; exhaustive switch with `never` for type safety; helper extraction for linter compliance.
- **Skills used:** /explain
- **TODO:** Wire reducer into `useReducer` hook in App; build SavedLocations UI list; integrate Save button (needs search hook to provide full SavedLocation); per-item refetch effects; `useLocalStorage` persistence.
