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

## 2026-12-14 — savedLocationsReducer implementation

- **Did:** Implemented `savedLocationsReducer` in `src/reducers/savedLocations.ts` with all five actions per the transition table: `ADD_LOCATION`, `REMOVE_LOCATION`, `REFETCH_START`, `REFETCH_SUCCESS`, `REFETCH_ERROR`.
- **Options considered:** Each case implemented as a pure helper function (to satisfy max-lines-per-function rule), returning the same state reference on duplicate/unknown id, no mutations, explicit discriminated status transitions. Reading: `docs/hooks.md` → Advanced Hooks (`useReducer`).
- **Decision & justification:** Student implemented all cases following the agreed transition table; duplicate on ADD compared by latitude+longitude+units returns same state; unknown id in REMOVE/REFETCH returns previous state reference; weather in REFETCH_SUCCESS uses `SavedLocation['weather']` shape (`{tempC, code, fetchedAt}`).
- **Concepts explained:** Pure reducer functions for testability; exhaustive switch with `never` for type safety; helper extraction for linter compliance.
- **Skills used:** /explain
- **TODO:** Wire reducer into `useReducer` hook in App; build SavedLocations UI list; integrate Save button (needs search hook to provide full SavedLocation); per-item refetch effects; `useLocalStorage` persistence.

## 2026-12-15 — Audit vs TASK.md and remediation order

- **Did:** Full check against TASK.md: `pnpm build` and `pnpm verify:harness` pass, `pnpm lint` passes with one max-lines warning, `pnpm format` fails on 7 files, `pnpm coverage` fails all thresholds (statements 38.32%, lines 40.9%, branches 11.11%, functions 26%). Error Boundary (Feature 7) is absent; only a smoke test exists (Feature 8). Working branch `functional-components_Khabib1802` is pushed and clean. Also spotted: refetch cleanup returned inside `forEach` in `useLocationRefetch` (never registered), Save does not carry weather into the saved item, and saved-location temperature is always labelled `°C`.
- **Options considered:** Remediation order — (A) ErrorBoundary first (+15 pts, ~30 min, penalty remains), (B) tests first (removes coverage penalty up to −50 and earns Feature 8, but 1.5–2 h to result), (C) small fixes first (cleanup/Save weather). Criteria posed: points per minute, risk of running out of time with the penalty still active, and whether unfinished tests below thresholds salvage anything. Reading: `docs/TASK.md` Features 7–8 and Penalties; `docs/README.md` → Vitest/RTL links.
- **Decision & justification:** Declined by student — chose tests first but gave no reason. Justification still owed.
- **Concepts explained:** Coverage thresholds are enforced by `vite.config.ts` and failure maps to the penalty scale in TASK.md; `pnpm format` is a mechanical pre-commit gate (`format:fix` carries no design choice); an effect cleanup must be returned from the effect itself, not from a `forEach` callback.
- **TODO:** Run `pnpm format:fix`; decide testing strategy (first test group, mocking approach); Error Boundary design decision still open (Feature 7); refetch-cleanup and Save-weather fixes still open.

## 2026-12-15 — Testing strategy: least-change tests first

- **Did:** Decided which test group to write first, before writing any tests.
- **Options considered:** (A) pure reducer tests (no DOM, no mocks), (B) `api.ts`/hook tests with mocked network, (C) RTL component tests with `userEvent`. Criteria posed: covered statements per minute against the coverage penalty, mock-setup effort that could block the start, risk that later P5 fixes (Save carrying weather, refetch cleanup) invalidate assertions, and defensibility at review. Reading: `docs/README.md` → Testing strategy (Vitest, React Testing Library).
- **Decision & justification:** Least-change groups first — in the student's words: start with the tests least likely to change, and first solve the penalty problem. Concretely: reducer transitions (`REMOVE`, `REFETCH_*`, ADD-duplicate) and `api.ts` HTTP mapping first; the ADD weather-stripping assertion is deferred because a possible Save-with-weather fix would change it.
- **Concepts explained:** Pure-function tests need no mocks or DOM; testing `api.ts` itself means mocking global `fetch`, while later hook/component tests can mock the `src/api.ts` module; the coverage penalty is aggregate, so no single file removes it — the biggest uncovered files move the total fastest.
- **TODO:** Student writes the first reducer test slice and runs it; then `api.ts` tests with mocked `fetch`; component/hook tests after P5 behavior is settled.

## 2026-12-15 — Reducer tests, slice 1 (ADD_LOCATION)

- **Did:** Student wrote `src/reducers/savedLocations.test.ts` slice 1 with 2 tests: `ADD_LOCATION` appends a new location to the end without mutating previous state (checked via a `structuredClone` snapshot), and ADD with duplicate coordinates+units returns the same state reference. Both tests pass under `pnpm vitest run`; lint/format clean; aggregate coverage rose to 42.51% statements.
- **Options considered:** None new — following the logged least-change-first testing strategy (reducer first because pure, no mocks, moves coverage fastest); ADD weather-stripping assertion intentionally deferred (possible Save-with-weather fix).
- **Decision & justification:** Slice 1 as planned under the 2026-12-15 testing-strategy entry; `toBe` used for the duplicate case to assert reference equality, not just deep equality. Justification from prior entry: start with tests least likely to change, solve coverage penalty first.
- **Concepts explained:** Vitest `describe`/`it`/`expect`, pure reducer testing; `toBe` (reference equality) vs `toEqual` (structural): the duplicate case must prove the reducer returned the identical state object (early return, React can bail out of re-render), which `toEqual` would not catch if a copy were returned instead; non-mutation assertion via `structuredClone`.
- **TODO:** Slice 2 — REMOVE and REFETCH_START/SUCCESS/ERROR transitions, including unknown-id cases; then `api.ts` tests with mocked `fetch`.

## 2026-12-15 — Reducer tests, slice 2 (REMOVE / REFETCH_*)

- **Did:** Student completed reducer tests (8 tests in `src/reducers/savedLocations.test.ts`) using a `makeLocation(overrides: Partial<SavedLocation>)` factory: REMOVE existing/unknown, REFETCH_START success-path and unknown-id, REFETCH_SUCCESS, REFETCH_ERROR with previous weather preserved. All pass; reducer coverage 90% statements / 76% branches / 100% functions; aggregate rose to 55.68% statements, 56% functions.
- **Options considered:** Whether the new tests need refactoring — judged by reviewer visibility (test names, empty name), lint cleanliness (max-lines-per-function warning on the single large `describe`), and assertion strength (REMOVE fixture with a single item cannot catch over-deletion).
- **Decision & justification:** No logic refactoring of the tests needed; mandatory cheap fixes only — give the empty-named test (`it("", ...)`) a real name, unify test names as short behavior statements, run `format:fix` on the file. Splitting into per-action `describe` blocks is optional if time remains; strengthening the REMOVE fixture to two items is recommended.
- **Concepts explained:** Test names are documentation a reviewer reads in the report; single-item fixtures can pass even if the reducer deletes everything; unknown-id guards for REFETCH_SUCCESS/ERROR and the exhaustive-switch default remain the uncovered reducer lines.
- **TODO:** Student applies the name/format micro-fixes; then `api.ts` tests with mocked global `fetch`.

## 2026-12-15 — Reconciliation: open decision points from §4

- **Did:** Reconciled the §4 decision points against the log after the audit entry.
- **Options considered:** Error Boundary design & error handling (where the boundary sits, fallback + recovery, logged vs surfaced, test-trigger button); Testing strategy (what deserves a test vs implementation detail, RTL + `userEvent`, mocking the network). Reading: `docs/README.md` → Error Boundary / Vitest / RTL links.
- **Decision & justification:** Unresolved (not student's call) — neither decision point has been asked yet this session; Error Boundary design and testing strategy remain open (see prior TODO). No implementation of Feature 7 or the test suite until they are asked and logged.
- **Concepts explained:** Reconciliation of open decision points so nothing silently disappears.
- **TODO:** Ask and log Error Boundary design and Testing strategy decisions before implementing Features 7–8.

> **2026-12-15 — Note:** student asked the coach to refactor `savedLocations.test.ts` (split into per-action `describe` blocks) "just to commit" — declined to do it for them, continued coaching.

## 2026-12-15 — Reducer tests: split into per-action describe blocks

- **Did:** Decided the structure for refactoring `src/reducers/savedLocations.test.ts` into per-action `describe` blocks before any edit.
- **Options considered:** (A) three sibling blocks `ADD` / `REMOVE` / `REFETCH`, (B) four sibling blocks `ADD` / `REMOVE` / `REFETCH_START` / `REFETCH_SUCCESS+ERROR`, (C) nested per-action blocks inside the top-level `savedLocationsReducer` describe. Criteria posed: max-lines-per-function warning on the single large `describe`, readability of the Vitest report for a reviewer, and each block staying under 50 lines. Reading: `docs/README.md` → Vitest/RTL links; slice-2 entry above on reviewer visibility.
- **Decision & justification:** Declined by student — chose **B** but gave no reason. Justification still owed.
- **Concepts explained:** A single `REFETCH` block (currently ~lines 82–157) would itself exceed 50 lines, so grouping by action alone is not enough — the refetch lifecycle needs splitting by phase; sibling vs nested describes change how test names appear in the report.
- **TODO:** Student applies the split themselves without changing test bodies or assertions; then run the reducer tests, `pnpm lint`, and format check for review.

## 2026-12-15 — Reducer tests: per-action describe split applied

- **Did:** Student split the single `savedLocationsReducer` describe in `src/reducers/savedLocations.test.ts` into four sibling blocks per variant B: `ADD_LOCATION` (lines 21–55), `REMOVE_LOCATION` (57–83), `REFETCH_START` (85–114), and `REFETCH_SUCCESS and REFETCH_ERROR` (116–164). Test bodies, names, assertions, and the `makeLocation` factory unchanged. Verified: 8/8 tests pass (`pnpm vitest run src/reducers/savedLocations.test.ts`), `pnpm lint` clean.
- **Options considered:** Variant B as logged in the previous entry; no new options introduced in this implementation step.
- **Decision & justification:** Declined by student — chose **B** but gave no reason. Justification still owed.
- **Concepts explained:** Sibling describes group tests by action in the Vitest report without nesting; the `REFETCH_SUCCESS and REFETCH_ERROR` block is 49 lines — under the 50-line limit but with no margin, so lint passing now is not a guarantee after future edits to that block.
- **TODO:** Student supplies the one-line justification for B in their own words; next slice is `api.ts` tests with mocked global `fetch` (see earlier testing-strategy entry).

## 2026-12-15 — CHANGELOG: merge duplicate reducer-test entries

- **Did:** Decided how to handle the duplicated slice-1 reducer-test entries in this log, before any edit to the log.
- **Options considered:** (A) leave all entries unchanged, (B) merge only the duplicate slice-1 entries, preserving unique facts, decisions, and dates in a single entry, (C) compress the whole test-related block into one summary entry replacing the detailed entries. Criteria posed: compatibility with the append-only requirement in `docs/TASK.md` → Working with AI, preservation of every decision and justification (including `Declined`/`Unresolved`) for the reviewer, readability versus an untampered history, and recording the merge itself as a new entry so the removal of a duplicate stays traceable. Reading: `docs/TASK.md` → Working with AI (mandatory append-only `CHANGELOG.md`).
- **Decision & justification:** Declined by student — chose **B** (merge duplicates only) but gave no reason. Justification still owed.
- **Concepts explained:** The two slice-1 entries cover the same step under two titles and each carries unique facts, while the slice-2, describe-split, and reconciliation entries are distinct steps, not duplicates.
- **TODO:** Merge the two slice-1 entries into one, preserving unique facts from both; record the completion in a separate entry; do not alter any other decision entries.

## 2026-12-15 — CHANGELOG: duplicate slice-1 entries merged

- **Did:** Merged the two slice-1 reducer-test entries ("Reducer tests, slice 1 (ADD_LOCATION)" and the duplicate "Slice 1: reducer tests") into the single entry at the first occurrence, preserving the unique facts from both: `pnpm vitest run` pass, lint/format clean, 42.51% aggregate coverage, `structuredClone` non-mutation check, and the `toBe` reference-equality justification. No other entries were removed or altered; the slice-2, describe-split, and reconciliation entries are untouched.
- **Options considered:** Variant B from the previous entry (merge duplicates only); variants A and C not taken.
- **Decision & justification:** Declined by student — chose **B** but gave no reason. Justification still owed.
- **Concepts explained:** The merge and the removed duplicate are recorded here and in the previous entry, so the consolidated log entry stays traceable instead of silently rewritten; entries describing distinct steps (slice 2, describe split) are not duplicates and remain separate.
- **TODO:** Student supplies a one-line justification for B in their own words; next test slice remains `api.ts` tests with mocked global `fetch`.
