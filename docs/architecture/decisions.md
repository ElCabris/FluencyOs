# Architecture Decision Records (ADR)

## ADR-001: Modular Monolith First, Microservices Later

**Status:** Accepted

**Context:** We need to balance speed of initial development with future scalability.

**Decision:** Start as a modular monolith with strict module boundaries. Each feature module (vocabulary, phrases, sessions, analytics) is completely self-contained with its own domain, application, infrastructure, and presentation layers.

**Consequences:**
- Faster initial development
- No distributed systems complexity early on
- Module boundaries enforce clean separation that makes microservices extraction trivial later
- Single deployment unit simplifies operations at MVP stage

---

## ADR-002: Generic Domain Model (No Language-Specific Entities)

**Status:** Accepted

**Context:** The app supports unlimited languages.

**Decision:** All domain entities are language-agnostic. We use `Language`, `VocabularyItem`, `Phrase`, `StudySession` — never `FrenchVocabulary`, `JapanesePhrase`, etc.

**Consequences:**
- Adding new languages requires zero code changes
- Schema is simpler and more flexible
- Language-specific metadata (writing system, RTL, script) stored in Language entity

---

## ADR-003: SM-2 Algorithm in Domain Layer

**Status:** Accepted

**Context:** Spaced repetition is a core business rule, not infrastructure.

**Decision:** SM-2 algorithm implemented directly in `VocabularyItem` domain entity. The entity owns its scheduling state (easeFactor, interval, repetitions) and the `recordReview()` method applies the algorithm.

**Consequences:**
- Business rule is tested at unit level without infrastructure
- Algorithm can be replaced (e.g., FSRS) by modifying the entity only
- Domain events emitted when items are mastered or forgotten

---

## ADR-004: Soft Delete Strategy

**Status:** Accepted

**Context:** Users should be able to "delete" items without losing analytics history.

**Decision:** All user-facing entities use soft delete (`deletedAt` timestamp). Hard delete only via admin action or explicit GDPR request.

**Consequences:**
- Analytics remain accurate after "deletion"
- Users can accidentally recover items
- Queries must filter `deletedAt: null` — enforced at repository level

---

## ADR-005: Denormalized Stats Tables

**Status:** Accepted

**Context:** Dashboard and analytics queries need to be fast for real-time display.

**Decision:** `UserStats` and `LanguageStats` tables are maintained as denormalized aggregates, updated via domain events (StudySessionCompleted, VocabularyItemMastered, etc.).

**Consequences:**
- Dashboard loads in <100ms
- Stats tables can become stale (acceptable: eventual consistency)
- Need periodic reconciliation jobs to fix drift

---

## ADR-006: Feature-Based Module Structure

**Status:** Accepted

**Context:** Need a predictable, scalable code organization.

**Decision:** Each module follows the same 4-layer structure:
```
modules/{feature}/
  domain/       → entities, value objects, events, repository interfaces
  application/  → use cases, commands, queries, DTOs
  infrastructure/ → repository implementations, mappers
  presentation/   → controllers, HTTP DTOs
```

**Consequences:**
- Developers always know where to find/add code
- Clear ownership of each layer
- Enforces dependency direction: presentation → application → domain ← infrastructure

---

## ADR-007: Event-Driven Stats Updates

**Status:** Accepted

**Context:** Multiple aggregates need to update stats when domain events occur.

**Decision:** Domain events bubble up through use cases via NestJS EventEmitter2. Event handlers in the `gamification` and `analytics` modules listen for these events.

**Examples:**
- `VocabularyItemMastered` → increment UserStats.totalWordsMastered, award XP
- `StudySessionCompleted` → update LanguageStats, check streaks, evaluate goals
- `GoalCompleted` → award achievement, emit notification

**Consequences:**
- Stats updates are decoupled from core domain logic
- Easy to add new reactions to existing events
- Currently synchronous (acceptable); can move to async queue later

---

## ADR-008: Zustand + TanStack Query for Frontend State

**Status:** Accepted

**Context:** Need to manage both server state (API data) and client state (UI, auth).

**Decision:**
- **TanStack Query**: All server state (vocabulary, sessions, analytics). Handles caching, background refresh, optimistic updates.
- **Zustand**: Thin client-only state (auth user, active language, UI preferences). Persisted to localStorage selectively.

**Consequences:**
- No Redux boilerplate
- Server state automatically deduplicated and cached
- Client state minimal and predictable
- Clean separation of concerns

---

## ADR-009: Repository Pattern with Explicit Interfaces

**Status:** Accepted

**Context:** Infrastructure implementations must be swappable.

**Decision:** Every repository has an interface defined in the domain layer (`IVocabularyItemRepository`), injected via Symbol tokens (`VOCABULARY_ITEM_REPOSITORY`). Prisma implementations live in infrastructure.

**Consequences:**
- Domain layer has zero dependency on Prisma
- Testing: swap Prisma implementations with in-memory fakes
- Future: swap PostgreSQL for other storage without touching domain

---

## ADR-010: Strict TypeScript Throughout

**Status:** Accepted

**Context:** Type safety is non-negotiable at this scale.

**Decision:**
- `strict: true` in all tsconfig files
- No `any` without explicit justification comment
- Branded types for IDs (`UserId`, `LanguageId`) to prevent ID confusion
- Zod for runtime validation at API boundaries
- `class-validator` for NestJS DTOs

**Consequences:**
- Compile-time safety catches entire classes of bugs
- Slower initial development; much lower maintenance cost
- Requires discipline from all contributors
