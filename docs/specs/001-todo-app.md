# Spec: Simple single-user TODO app — add, complete, delete, filter, and persist tasks

> Owned by: Chandu Kommineni  ·  Started: 2026-06-28  ·  Last revised: 2026-06-28  ·  Spec UUID: a0b84981-091c-45ba-b403-07eb1abb75b8
> Anthara spec — slice-decomposed, categorically-framed. Feeds /anthara:create-ticket and /anthara:develop.

---

## 1. Overview & business context

A single-user web app for quickly capturing and managing personal tasks. The owner adds a task, marks it done, deletes it, and filters the list by status — with no friction and no account. There is no lightweight place to do this today (per ANTHARA-97 [1]). The app is client-only: no backend, no database, no authentication; tasks persist in the browser's local storage on the owner's own device. The intended feel is **playful & consumer**, **balanced** density, **light** color mode, and **subtle** motion [5]. Scope is deliberately small — the value is in being instantly usable, not feature-rich.

## 2. Sources

| ID | Type | Contributor | Date | Description |
|---|---|---|---|---|
| 1 | Jira Story ANTHARA-97 (`anthara.atlassian.net/browse/ANTHARA-97`) | Chandu Kommineni | 2026-06-28 | Requirements ticket: problem statement, user story, 8-step behavior, 8 acceptance criteria, out-of-scope. Functions as the discovery brief for this spec. |
| 2 | Codebase (this repo, `github.com/chandukommineni/todo`) | n/a | 2026-06-28 | Greenfield — empty repo (only `.git`), no source, no prior specs, no stack chosen. |
| 3 | Org standards (`mcp__plugin_anthara_anthara-fabric__get_standards("chandukommineni/todo")`) | Fabric | 2026-06-28 | Org-wide packs resolved: HIPAA Security & Privacy (ePHI) and WCAG accessibility. Applicability assessed in §6. |
| 4 | Org Memory (`mcp__plugin_anthara_anthara-fabric__search_memories`) | Fabric | 2026-06-28 | No repo-specific prior decisions; only org-demo data surfaced (not load-bearing here). |
| 5 | Live spec-writing session with Chandu | Chandu Kommineni | 2026-06-28 | In-session decisions: React + Vite + TS, localStorage, Vitest + jsdom, classic single-column layout, layered + unidirectional architecture, accessibility advisory-only. |

## 3. Type ontology

Drawn from the ticket's language [1] and session decisions [5]. Categorical, non-overlapping, load-bearing.

### 3.1 Kinds of users
- **Owner** — the single person using the app on their own device. No accounts, no roles, no multi-user. The only actor [1].

### 3.2 Kinds of data
- **Todo** — a task the owner authored. Shape: `{ id: string /* uuid */, title: string /* trimmed, non-empty */, completed: boolean, createdAt: number /* epoch ms */ }`. **Non-regulated** — user-authored task text only; the app collects no PHI/PII [1].
- **PersistedState** — the serialized blob written to localStorage: `{ version: number, todos: Todo[] }`. Versioned so future shape changes can be detected and discarded safely [5].
- **Filter** — a view selector, one of `"all" | "active" | "completed"`. **Ephemeral UI state**, not persisted (resets to `"all"` on reload, which the ticket permits) [1, 5].

### 3.3 Kinds of events
- **TodoAdded** — owner submits non-empty input via Enter or the "Add" button [1].
- **TodoToggled** — owner clicks a todo's checkbox [1].
- **TodoDeleted** — owner activates a todo's delete control [1].
- **FilterChanged** — owner selects All / Active / Completed [1].
- **StateRehydrated** — the app loads persisted todos from localStorage on mount [1, 5].

### 3.4 Kinds of states
- **Active** — `completed === false`; counts toward "items left" [1].
- **Completed** — `completed === true`; rendered struck-through [1].
- **Empty — no todos** — the collection is empty; the no-todos empty-state message is shown [1].
- **Empty — no matches** — the collection is non-empty but no todo matches the active filter; a filter-aware empty-state message is shown [1].

## 4. Invariants

Named, non-trivial, must-always-be-true.

**4.1 Newest-first ordering** — todos render in descending `createdAt`; a newly added todo always appears at the top of the list. Sources: [1, 5].

**4.2 Active-count integrity** — the "N items left" indicator always equals the number of todos with `completed === false`, independent of which filter is selected. Sources: [1].

**4.3 Non-empty title** — every persisted Todo has a non-whitespace `title`; a blank or whitespace-only add never creates a Todo and never mutates state. Sources: [1].

**4.4 Single-target mutation** — a toggle or delete affects exactly the Todo whose `id` matches, and no other. Sources: [1].

**4.5 Persistence fidelity** — every Todo present before a full page reload is present and identical (`id`, `title`, `completed`, and relative order) afterward. Sources: [1, 5].

**4.6 Storage resilience** — absent, unparseable, or unknown-version persisted data degrades to an empty list; the app never crashes on load. Sources: [5].

## 5. Slices

Outside-in, independently testable, sequenced for build. Order is the topo-sort of the surface-DAG and is the build order `/anthara:develop` follows.

### 5.1 Capture and list a todo

The owner opens the app and sees a single centered card: a heading, a text input that is focused and ready, and — since there are no todos yet — a friendly empty-state message where the list will appear. They type a task and press Enter (or click "Add"); the task appears immediately at the top of the list as an active item, and the input clears and re-focuses so they can keep typing. Submitting blank or whitespace-only text does nothing.

- **Touches types:** Todo; event TodoAdded.
- **Preserves invariants:** 4.1 (newest-first), 4.3 (non-empty title).
- **Affected modules:** `components/` (TodoApp shell, AddTodo, TodoList, TodoItem, EmptyState); `state/` (todoReducer `add` action, TodoProvider, types).
- **Active packs:** None binding (WCAG advisory — see §6.2).
- **Reachability:** `root → TodoApp shell (add-input + list)`.

```
┌──────────────────────────────────────┐
│               my todos                │
│  ┌────────────────────────┐  ┌─────┐ │
│  │ What needs doing?      │  │ Add │ │
│  └────────────────────────┘  └─────┘ │
│                                       │
│          Nothing here yet —           │
│         add your first task.          │
└──────────────────────────────────────┘
```

**Acceptance criteria**

- [x] **5.1.1** On load, the app renders a single-column card containing a heading, an auto-focused text input, an "Add" button, and a list region.
- [x] **5.1.2** Entering non-empty text and pressing Enter creates a new todo with `completed === false`; clicking "Add" with non-empty text does the same.
- [x] **5.1.3** A newly added todo renders at the top of the list, above all existing todos.
- [x] **5.1.4** Submitting empty or whitespace-only text creates no todo and leaves the rendered list unchanged.
- [x] **5.1.5** After a successful add, the input value is cleared and the input regains focus.
- [x] **5.1.6** When the todo collection is empty, a friendly empty-state message is shown in place of the list.

**Accessibility (advisory, non-blocking — §6.2):** the input has an accessible label; the "Add" button has an accessible name; the add flow is fully operable by keyboard (Enter) with visible focus.

**Verification (slice complete when these pass):**

1. **Tests.** Run the full test suite (Vitest + jsdom + React Testing Library) — all green. Tests broken by this slice get fixed inside this slice.
3. **User-facing flow.** Through the `chrome-devtools-mcp` session: load the app, add a task and see it at the top, confirm the input clears and re-focuses, confirm a blank/whitespace add does nothing, and confirm the empty state shows when there are no todos.
4. **Accessibility (advisory).** In the same session: tab to the input and Add button, confirm visible focus and accessible names.

### 5.2 Toggle complete + active counter

Each todo row now shows a checkbox. Clicking it marks the item complete — rendered with a strikethrough and a visually distinct completed style — or back to active. A footer beneath the list shows "N items left", reflecting how many todos are still active; it updates the instant an item is toggled and whenever items are added.

- **Touches types:** Todo (Active / Completed states); event TodoToggled.
- **Preserves invariants:** 4.2 (active-count), 4.4 (single-target).
- **Affected modules:** `components/` (TodoItem checkbox + completed style, Footer counter); `state/` (todoReducer `toggle` action).
- **Active packs:** None binding (WCAG advisory — see §6.2).
- **Reachability:** `TodoApp shell (add-input + list) → todo-row checkbox + footer counter`.

```
┌──────────────────────────────────────┐
│  ☐  buy milk                          │
│  ☑  s̶e̶n̶d̶ ̶i̶n̶v̶o̶i̶c̶e̶                       │
│  ☐  call dentist                      │
│ ──────────────────────────────────── │
│  2 items left                         │
└──────────────────────────────────────┘
```

**Acceptance criteria**

- [ ] **5.2.1** Each todo row renders a checkbox reflecting its `completed` state.
- [ ] **5.2.2** Clicking a row's checkbox toggles that todo between active and completed.
- [ ] **5.2.3** A completed todo is rendered with a strikethrough and a visually distinct completed style.
- [ ] **5.2.4** Toggling one todo changes only that todo's state; all others are unchanged.
- [ ] **5.2.5** A footer shows "N items left", where N is the count of active todos, updating on toggle and on add.
- [ ] **5.2.6** The counter uses correct grammar at the boundary: exactly one active todo reads "1 item left".

**Accessibility (advisory, non-blocking — §6.2):** the checkbox is keyboard-operable and named by its todo's title; completed state is not conveyed by color alone (strikethrough + checked control); the counter sits in an `aria-live="polite"` region so changes are announced.

**Verification (slice complete when these pass):**

1. **Tests.** Full suite green.
3. **User-facing flow.** Through `chrome-devtools-mcp`: toggle a todo on and off, confirm strikethrough appears/disappears, confirm the counter updates, and confirm only the targeted todo changes.
4. **Accessibility (advisory).** Keyboard-toggle the checkbox, confirm visible focus and that the counter change is announced.

### 5.3 Delete a todo

Each todo row gains a delete control. Activating it removes that single item from the list immediately; the counter updates and the other items stay put. Deleting the last remaining todo brings back the empty-state message.

- **Touches types:** Todo; event TodoDeleted.
- **Preserves invariants:** 4.2 (active-count), 4.4 (single-target).
- **Affected modules:** `components/` (TodoItem delete control, EmptyState reappears); `state/` (todoReducer `delete` action).
- **Active packs:** None binding (WCAG advisory — see §6.2).
- **Reachability:** `TodoApp shell (add-input + list) → todo-row delete control`.

```
┌──────────────────────────────────────┐
│  ☐  buy milk                      ✕   │
│  ☐  call dentist                  ✕   │
│ ──────────────────────────────────── │
│  2 items left                         │
└──────────────────────────────────────┘
```

**Acceptance criteria**

- [ ] **5.3.1** Each todo row renders a delete control.
- [ ] **5.3.2** Activating a row's delete control removes exactly that todo; all other todos remain.
- [ ] **5.3.3** After a delete, the "N items left" counter reflects the new active count.
- [ ] **5.3.4** Deleting the last remaining todo restores the no-todos empty-state message.

**Accessibility (advisory, non-blocking — §6.2):** the delete control is a real button with an accessible name (e.g. "Delete <title>") and is keyboard-activatable.

**Verification (slice complete when these pass):**

1. **Tests.** Full suite green.
3. **User-facing flow.** Through `chrome-devtools-mcp`: delete one of several todos, confirm only it is removed and the counter updates, then delete the last todo and confirm the empty state returns.
4. **Accessibility (advisory).** Tab to the delete control, confirm visible focus and accessible name, activate by keyboard.

### 5.4 Filter All / Active / Completed

The footer gains three controls — All, Active, Completed — with All selected by default. Choosing Active shows only incomplete todos; Completed shows only finished ones; All shows everything. The "items left" counter ignores the filter and always reflects the total active count. If the chosen filter matches no todos, a filter-aware empty-state message appears (distinct from the no-todos-at-all message).

- **Touches types:** Filter, Todo (Empty — no matches state); event FilterChanged.
- **Preserves invariants:** 4.2 (counter unaffected by filter).
- **Affected modules:** `components/` (Footer filter tabs, TodoList applies filter, App holds ephemeral filter state, EmptyState filter-aware copy).
- **Active packs:** None binding (WCAG advisory — see §6.2).
- **Reachability:** `todo-row checkbox + footer counter (5.2) → footer filter tabs (All/Active/Completed)`.

```
┌──────────────────────────────────────────────┐
│  ☐  buy milk                              ✕   │
│  ☑  s̶e̶n̶d̶ ̶i̶n̶v̶o̶i̶c̶e̶                            ✕   │
│ ──────────────────────────────────────────── │
│  1 item left        [All]  Active  Completed  │
└──────────────────────────────────────────────┘
```

**Acceptance criteria**

- [ ] **5.4.1** The footer shows All / Active / Completed controls; All is selected by default on first load.
- [ ] **5.4.2** Selecting "Active" shows only todos with `completed === false`.
- [ ] **5.4.3** Selecting "Completed" shows only todos with `completed === true`.
- [ ] **5.4.4** Selecting "All" shows every todo.
- [ ] **5.4.5** The "N items left" counter reflects the total active count regardless of which filter is selected.
- [ ] **5.4.6** The currently selected filter is visually indicated.
- [ ] **5.4.7** When no todos match the selected filter, a filter-aware empty-state message is shown, distinct from the no-todos-at-all message.

**Accessibility (advisory, non-blocking — §6.2):** filter controls are keyboard-operable; the selected filter is conveyed via `aria-current`/`aria-pressed`, not color alone.

**Verification (slice complete when these pass):**

1. **Tests.** Full suite green.
3. **User-facing flow.** Through `chrome-devtools-mcp`: confirm All is default, switch between filters and confirm the correct subset shows each time, confirm the counter is unaffected by the filter, and confirm the filter-aware empty state shows when a filter matches nothing.
4. **Accessibility (advisory).** Tab through the filter controls, confirm visible focus and that the active filter is exposed to assistive tech.

### 5.5 Persistence across reload

Everything the owner has done survives a full page reload. Behind the scenes, the todo collection is written to the browser's local storage whenever it changes, and read back when the app starts — preserving each item's text, completed state, and order. If the stored data is missing, unreadable, or from an older version, the app simply starts empty rather than breaking; if storage itself is unavailable (private mode / quota), the app keeps working in-memory for the session. This slice is built last so it persists the full feature set (adds, toggles, and deletes alike).

- **Touches types:** PersistedState, Todo; event StateRehydrated.
- **Preserves invariants:** 4.5 (persistence fidelity), 4.6 (storage resilience), 4.1 (order preserved on rehydrate).
- **Affected modules:** `state/persistence` (localStorage adapter behind a small interface); `state/` (TodoProvider rehydrates on mount, persists on change). Reducer unchanged — the adapter wraps it at the edge.
- **Active packs:** None binding.
- **Reachability:** `TodoApp shell (add-input + list) → localStorage-backed state (load on mount, save on change)`.

```mermaid
sequenceDiagram
  participant U as Owner
  participant App as TodoProvider
  participant LS as localStorage
  App->>LS: read "todos" on mount
  LS-->>App: { version, todos } | null | corrupt
  App->>App: valid & known version → rehydrate; else → empty list
  U->>App: add / toggle / delete (dispatch)
  App->>LS: write { version, todos }
```

**Acceptance criteria**

- [ ] **5.5.1** Whenever the todo collection changes (add, toggle, delete), the new collection is written to localStorage as a versioned blob `{ version, todos }`.
- [ ] **5.5.2** On app start, todos are read from localStorage and rendered, preserving newest-first order.
- [ ] **5.5.3** A full page reload preserves every todo's `id`, `title`, `completed` state, and relative order.
- [ ] **5.5.4** If stored data is absent, unparseable, or has an unrecognized `version`, the app starts with an empty list and does not throw.
- [ ] **5.5.5** If localStorage is unavailable or a write fails (private mode / quota), the app continues to function in-memory for the session without crashing.

**Accessibility (advisory, non-blocking — §6.2):** no new interactive surface; confirm no regression to prior slices' keyboard/focus behavior.

**Verification (slice complete when these pass):**

1. **Tests.** Full suite green, including: re-initializing the store from a seeded localStorage blob and asserting rehydration (jsdom); a corrupt-data case; a missing-data case; and a write-failure/unavailable-storage case.
3. **User-facing flow.** Through `chrome-devtools-mcp`: add several todos, toggle and delete some, perform a real full-page reload, and confirm the exact set, order, and completed states persist. Then corrupt the stored value and confirm the app loads empty without error.
4. **Accessibility (advisory).** N/A (no new surface); confirm prior slices' focus/keyboard behavior is unaffected.

## 6. NFRs & regulatory compliance

Pack-derived. Two org-wide packs resolved for this repo [3]; their applicability to a client-only, no-PHI app is assessed below.

### 6.1 HIPAA Security & Privacy — Not applicable

This application creates, receives, maintains, and transmits **no electronic Protected Health Information (ePHI)**. It is single-user and client-only: the only data is user-authored task text held in the browser's localStorage on the owner's own device. There is no backend, no network transmission, no authentication, no patient or clinical data, and no third-party data processor. The pack's ePHI controls — encryption at rest/in transit, structured audit logging, MFA, RBAC/minimum-necessary, retention/disposal, BAA registry, anomaly detection — have **no surface to apply to** and are therefore out of scope.

**Re-assessment trigger:** if a future change introduces a backend, user accounts, network sync, or any health-related data, this determination must be revisited and the relevant HIPAA controls activated.

### 6.2 Accessibility (WCAG) — Advisory, non-blocking (spec-owner decision)

The org keeps a WCAG accessibility pack active org-wide [3]. The spec owner (Chandu) **explicitly elected not to adopt a formal WCAG conformance target** for this personal app [5]. Accordingly, accessibility is captured as non-blocking recommendations rather than gated acceptance criteria. **`/anthara:develop` should treat accessibility findings as LOW / informational, not slice-blocking, for this spec.** This is a deliberate deviation from the org default; the spec owner owns the call.

Recommended (advisory) — cheap to honor even within a playful, light-mode design:

- **6.2.1** All interactive controls (input, Add, checkbox, delete, filter tabs) operable by keyboard with visible focus.
- **6.2.2** Each control has an accessible name (input label; "Add"; "Delete <title>"; filter names).
- **6.2.3** Completed state and selected-filter state are not conveyed by color alone.
- **6.2.4** The "items left" counter sits in an `aria-live="polite"` region so screen readers announce changes.
- **6.2.5** Light-theme text and control contrast are comfortably readable.

### 6.3 Clean Code (always-on)

Small, focused components; a pure reducer; descriptive names; no dead code; one source of truth for derived values. Enforced by the `/anthara:develop` reviewer fleet regardless of compliance packs.

### 6.4 Control coverage matrix

| Control | Pack | Slices | Evidence committed |
|---|---|---|---|
| ePHI controls (encryption, audit, MFA, RBAC, retention…) | HIPAA Security & Privacy | — | **Not applicable** — no ePHI in scope (§6.1) |
| Keyboard operability, accessible names, non-color state, live counter, contrast | Accessibility (WCAG) | 5.1, 5.2, 5.3, 5.4 | **Advisory only** — non-blocking notes per slice; no gate (§6.2) |
| Clean code (SRP, naming, pure reducer, no dead code) | Clean Code | 5.1–5.5 | Reviewer fleet at develop time |

## 7. Architecture

### 7.1 Tech stack

| Layer | Choice | Rationale |
|---|---|---|
| UI / language | React 18 + TypeScript | The list / row / footer decomposition maps cleanly to components; TS makes the `Todo` / `Filter` / action types load-bearing and catches shape mismatches at compile time [5]. |
| Build / dev | Vite | Fast dev server and build with first-class Vitest integration and minimal config [5]. |
| State | React `useReducer` + Context | Single source of truth for the todo collection; the reducer is a pure function (trivially unit-testable); no external state library needed for one aggregate (YAGNI) [5]. |
| Persistence | Browser `localStorage` | Synchronous, zero-dependency, ample for one small list; matches the ticket's "browser storage is acceptable". No backend or DB [1, 5]. |
| Testing | Vitest + jsdom + React Testing Library | Component/DOM tests cover all functional ACs; the reducer is tested as a pure function; persistence is verified by re-initializing against seeded storage [5]. |
| Hosting | Static bundle (any static host / local dev) | Client-only output; no server runtime. Deploy target is out of scope (see §9). |
| Auth | None | Single-user, no accounts (out of scope per ticket) [1]. |

### 7.2 Architectural style

**Style:** *layered client SPA with unidirectional (Flux-style) data flow*.

**Why this style here:** A single-user client app with one aggregate (the todo collection) and a handful of actions is best served by centralizing state in one reducer and flowing data one way — View dispatches an action → the reducer computes the next state → the View re-renders → a persistence effect mirrors state to localStorage. This keeps every invariant (4.1–4.4) enforced in exactly one place, makes that logic a pure function (trivial to test, which the chosen TDD loop rewards), and confines the only side effect (storage I/O) to a single adapter at the edge. Heavier styles (an external store, event sourcing, hexagonal ports across processes) buy nothing at this size; conversely, scattering `useState` across components would duplicate the invariants and the derived counts.

**Dependency direction:** View → State (dispatch / select) → Persistence adapter. The reducer is pure and imports nothing from View or Persistence. The persistence adapter is imported only by the state provider — never by components — and never imports components.

**Anti-patterns the style forbids:** no business logic in components (all mutations go through the reducer); no `localStorage` access scattered in components (only the adapter touches storage); no duplicated derived state (active count and filtered views are computed from the single source, never stored separately); no in-place mutation of reducer state.

### 7.3 Module decomposition

```mermaid
graph TD
  subgraph View
    App[TodoApp shell]
    Add[AddTodo]
    List[TodoList]
    Item[TodoItem]
    Footer["Footer: counter + filters"]
    Empty[EmptyState]
  end
  subgraph State
    Ctx[TodoProvider + Context]
    Reducer[todoReducer - pure]
    Types["types: Todo, Filter, Action"]
  end
  subgraph Persistence
    Store[localStorage adapter]
  end
  App --> Add
  App --> List
  App --> Footer
  App --> Empty
  List --> Item
  Add -->|dispatch| Ctx
  Item -->|dispatch| Ctx
  Footer -->|dispatch / filter UI| Ctx
  Ctx --> Reducer
  Ctx -->|load / save| Store
  Reducer --> Types
  Store --> Types
```

| Module | Responsibility | Depends on |
|---|---|---|
| `src/components/` (TodoApp, AddTodo, TodoList, TodoItem, Footer, EmptyState) | Render UI; dispatch actions; hold ephemeral filter UI state | State (context, types) |
| `src/state/` (todoReducer, TodoProvider, types) | Own the todo collection; enforce invariants; expose dispatch and selectors | types only (reducer is pure) |
| `src/state/persistence` (localStorage adapter) | Serialize / parse the versioned blob; load on mount; save on change; degrade gracefully | types only |

### 7.4 Data flow

The runtime loop is the standard unidirectional cycle: a user event in a component dispatches a typed action → `todoReducer` returns the next immutable state → React re-renders the affected components → a `useEffect` in `TodoProvider` writes the new collection through the localStorage adapter. Rehydration on mount is shown in the §5.5 sequence diagram.

### 7.5 Threat model seed

Client-only, no auth, no network, no sensitive data — so the attack surface and breach impact are minimal. Noted (all LOW):

- **Plaintext local storage** — localStorage is readable by any script on the origin. Acceptable: the data is the owner's own non-sensitive task text on their own device.
- **XSS** — injected script could read or modify todos. Mitigated by React's default output escaping; **never** use `dangerouslySetInnerHTML` for todo titles.
- **Stored-data tampering / corruption** — handled by the versioned-blob graceful-degradation (invariant 4.6, AC 5.5.4).

No PII/PHI is present, so there is no regulated-breach exposure.

## 8. Codebase impact map

Greenfield — every module is new. Shape of the work per area:

| Module | Slices that touch it | Likely change shape |
|---|---|---|
| `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx` | 5.1 | New project scaffold (React + Vite + TS + Vitest) |
| `src/components/*` | 5.1–5.4 | New components (shell, add, list, item, footer, empty-state) |
| `src/state/*` (reducer, provider, types) | 5.1–5.5 | New unidirectional state layer |
| `src/state/persistence` | 5.5 | New localStorage adapter (versioned blob, graceful degradation) |
| `src/**/*.test.ts(x)` | 5.1–5.5 | New Vitest + RTL tests, one set per slice |

## 9. Open questions

**9.1 Deploy / hosting target is undecided.** A client-only static bundle can be hosted anywhere later; not required to build or verify the feature. Non-blocking — awaiting: spec-owner preference when/if the app is published.

The spec is otherwise self-contained: no external stakeholders, data, or compliance review block it.

---

## Changelog

- 2026-06-28 — Chandu Kommineni — Initial spec from Jira Story ANTHARA-97 [1]; stack, architecture, and slicing decided in session [5].
