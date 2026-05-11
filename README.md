# FluencyOS

**Advanced Language Learning Tracker, Knowledge Management System & Analytics Platform**

> Track every dimension of your language learning journey with enterprise-grade architecture, spaced repetition algorithms, deep analytics, and gamification.

---

## What is FluencyOS?

FluencyOS is **not** a teaching platform. It is a sophisticated **personal operating system for language learning** — designed for serious learners who want to manage, analyze, and optimize their entire learning process across any number of languages.

Think of it as a combination of:
- **Notion** (knowledge organization)
- **GitHub** (progress tracking & streaks)
- **Obsidian** (knowledge graph)
- **Anki** (spaced repetition)
- **Linear** (goal management)
- with the analytics depth of a **data engineering platform**

---

## Core Features

| Module | Description |
|---|---|
| **Vocabulary System** | SM-2 spaced repetition, IPA, audio, CEFR levels, retention analytics |
| **Phrase Library** | Idioms, formal/informal register, context tagging |
| **Study Sessions** | Per-skill tracking (listening/speaking/writing/reading/grammar) |
| **Analytics Engine** | Heatmaps, retention curves, velocity metrics, skill distribution |
| **Goal System** | Daily/weekly/monthly/yearly goals with progress tracking |
| **Learning Journal** | Reflective entries, mood tracking, key learnings |
| **Knowledge Graph** | Obsidian-style word relationship visualization |
| **Gamification** | XP, levels, achievements, streaks, milestones |
| **CEFR Tracking** | Per-skill level estimation with progress percentage |
| **Spaced Repetition** | SM-2 algorithm with Leitner system fallback |

---

## Architecture

FluencyOS is built with **enterprise-grade architecture principles**:

```
┌─────────────────────────────────────────────────────────────────┐
│                         PRESENTATION LAYER                       │
│              Next.js 14 · React 18 · TailwindCSS                │
│           Zustand · TanStack Query · Framer Motion              │
└─────────────────────────────┬───────────────────────────────────┘
                              │ REST API (versioned)
┌─────────────────────────────▼───────────────────────────────────┐
│                       APPLICATION LAYER                          │
│          NestJS 10 · Use Cases · Commands · Queries             │
│              CQRS · Event-Driven · Mediator Pattern             │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│                         DOMAIN LAYER                             │
│    Entities · Value Objects · Domain Events · Repositories      │
│         Aggregates · Domain Services · Business Rules           │
└─────────────────────────────┬───────────────────────────────────┘
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│                     INFRASTRUCTURE LAYER                         │
│        PostgreSQL · Prisma ORM · Redis · JWT Auth               │
│              Event Emitter · Logging · Caching                  │
└─────────────────────────────────────────────────────────────────┘
```

### Design Principles

- **Clean Architecture** — strict layer separation, domain-first
- **Domain-Driven Design** — rich domain model, ubiquitous language
- **Hexagonal Architecture** — ports & adapters for all external dependencies
- **SOLID** — single responsibility, open/closed, dependency inversion
- **Feature-Based Modules** — each domain is self-contained
- **Generic by Design** — no language-specific models (`Language`, not `FrenchLesson`)

---

## Tech Stack

### Backend (`apps/api`)
| Technology | Purpose |
|---|---|
| NestJS 10 | Application framework |
| TypeScript 5 (strict) | Type safety |
| PostgreSQL 16 | Primary database |
| Prisma 5 | ORM + migrations |
| Redis 7 | Caching + rate limiting |
| JWT + Refresh Tokens | Authentication |
| Passport.js | Auth strategies (Local, Google) |
| Swagger/OpenAPI | API documentation |
| Jest | Unit + integration testing |
| Winston | Structured logging |

### Frontend (`apps/web`)
| Technology | Purpose |
|---|---|
| Next.js 14 | React framework (App Router) |
| React 18 | UI library |
| TypeScript 5 (strict) | Type safety |
| TailwindCSS 3 | Styling |
| shadcn/ui + Radix UI | Component system |
| Zustand | Global state |
| TanStack Query | Server state + caching |
| React Hook Form + Zod | Form validation |
| Framer Motion | Animations |
| Recharts + D3 | Charts & visualizations |
| react-force-graph-2d | Knowledge graph |
| Playwright | E2E testing |

### Infrastructure
| Technology | Purpose |
|---|---|
| Docker + Docker Compose | Containerization |
| Nginx | Reverse proxy |
| GitHub Actions | CI/CD |
| Turborepo | Monorepo orchestration |

---

## Project Structure

```
fluencyos/
├── apps/
│   ├── api/                          # NestJS Backend
│   │   ├── src/
│   │   │   ├── domain/               # Pure domain layer
│   │   │   │   ├── entities/         # BaseEntity, domain entities
│   │   │   │   ├── value-objects/    # CefrLevel, StudyDuration, etc.
│   │   │   │   ├── events/           # Domain events
│   │   │   │   ├── repositories/     # Repository interfaces (ports)
│   │   │   │   └── exceptions/       # Domain exceptions
│   │   │   ├── application/          # Use cases & application services
│   │   │   ├── infrastructure/       # Adapters (DB, auth, cache)
│   │   │   ├── modules/              # Feature modules
│   │   │   │   ├── auth/
│   │   │   │   ├── user/
│   │   │   │   ├── language/
│   │   │   │   ├── vocabulary/
│   │   │   │   │   ├── domain/       # Entity, events, repo interface
│   │   │   │   │   ├── application/  # Use cases
│   │   │   │   │   ├── infrastructure/ # Prisma repo, mappers
│   │   │   │   │   └── presentation/ # Controllers, DTOs
│   │   │   │   ├── phrase/
│   │   │   │   ├── study-session/
│   │   │   │   ├── spaced-repetition/
│   │   │   │   ├── analytics/
│   │   │   │   ├── goals/
│   │   │   │   ├── journal/
│   │   │   │   ├── gamification/
│   │   │   │   └── knowledge-graph/
│   │   │   └── shared/               # Decorators, guards, utils
│   │   └── prisma/                   # Schema + migrations + seeds
│   └── web/                          # Next.js Frontend
│       └── src/
│           ├── app/                  # App Router pages
│           │   ├── auth/             # Login, register
│           │   └── dashboard/        # Protected app
│           ├── components/
│           │   ├── ui/               # shadcn/ui components
│           │   ├── layout/           # Sidebar, header, providers
│           │   └── features/         # Domain-specific components
│           ├── lib/
│           │   ├── api/              # API client + query functions
│           │   ├── stores/           # Zustand stores
│           │   ├── hooks/            # Custom React hooks
│           │   └── utils/            # Shared utilities
│           └── types/                # TypeScript type definitions
├── packages/
│   ├── shared/                       # Shared types/constants
│   ├── ui/                           # Shared UI components
│   └── config/                       # Shared configs (ESLint, TS)
├── infrastructure/
│   ├── docker/                       # Docker Compose
│   └── nginx/                        # Nginx config
└── docs/
    ├── architecture/                 # Architecture decisions
    ├── api/                          # API documentation
    └── diagrams/                     # System diagrams
```

---

## Domain Model

### Core Entities

```
User ─────────────────────────────────────────────────────────────
  │ has many Languages
  │ has many VocabularyItems
  │ has many Phrases
  │ has many StudySessions
  │ has many Goals
  │ has many JournalEntries
  │ has many Achievements
  └── has one UserStats (denormalized)

Language ────────────────────────────────────────────────────────
  │ belongs to User
  │ has currentCefrLevel + targetCefrLevel (per skill)
  │ has many VocabularyItems
  │ has many Phrases
  └── has many StudySessions

VocabularyItem ──────────────────────────────────────────────────
  │ belongs to User + Language
  │ SM-2: easeFactor, interval, repetitions
  │ status: new → learning → mastered | forgotten
  └── has many Reviews

StudySession ────────────────────────────────────────────────────
  │ belongs to User + Language
  │ skill: listening|speaking|writing|reading|grammar|vocabulary
  └── status: active → paused → completed | abandoned
```

### SM-2 Algorithm (Spaced Repetition)

FluencyOS implements the **SM-2 algorithm** (SuperMemo 2) for scheduling reviews:

```
Quality 0-2: Reset (forgotten) → next review in 1 day
Quality 3-5: Schedule based on:
  - new_interval = old_interval × ease_factor
  - ease_factor += 0.1 - (5-quality) × (0.08 + (5-quality) × 0.02)
  - min ease_factor: 1.3
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- pnpm 9+
- Docker + Docker Compose

### Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-org/fluencyos
cd fluencyos

# 2. Install dependencies
pnpm install

# 3. Set up environment variables
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# 4. Start infrastructure (PostgreSQL + Redis)
pnpm docker:up

# 5. Run database migrations
pnpm db:migrate

# 6. Seed initial data
pnpm db:seed

# 7. Start development servers (both API + Web)
pnpm dev
```

### Environment Variables

**API** (`apps/api/.env`):
```env
DATABASE_URL=postgresql://fluencyos:fluencyos_secret@localhost:5432/fluencyos
REDIS_URL=redis://:redis_secret@localhost:6379
JWT_SECRET=your_jwt_secret_min_32_chars
JWT_REFRESH_SECRET=your_refresh_secret_min_32_chars
FRONTEND_URL=http://localhost:3000
PORT=4000
NODE_ENV=development
```

**Web** (`apps/web/.env.local`):
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

---

## API Documentation

When running in development, Swagger UI is available at:
```
http://localhost:4000/docs
```

### Key Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| GET | `/api/v1/languages` | Get user's languages |
| POST | `/api/v1/languages` | Add a language |
| GET | `/api/v1/vocabulary?languageId=...` | Get vocabulary items |
| POST | `/api/v1/vocabulary?languageId=...` | Add vocabulary item |
| POST | `/api/v1/vocabulary/:id/review` | Submit SM-2 review |
| GET | `/api/v1/vocabulary/due` | Get items due for review |
| POST | `/api/v1/study-sessions` | Start study session |
| PATCH | `/api/v1/study-sessions/:id/complete` | Complete session |
| GET | `/api/v1/analytics` | Get learning analytics |
| GET | `/api/v1/goals` | Get goals |
| POST | `/api/v1/goals` | Create goal |

---

## Testing

```bash
# Unit tests
pnpm test

# Unit tests with coverage
pnpm test -- --coverage

# Watch mode
pnpm test -- --watch

# E2E tests (requires running servers)
pnpm test:e2e
```

---

## Roadmap

### Phase 1 — Foundation (Current)
- [x] Clean Architecture setup
- [x] Domain model
- [x] Vocabulary system with SM-2
- [x] Study session tracking
- [x] Basic analytics
- [x] Authentication (JWT + refresh tokens)
- [x] Dashboard UI

### Phase 2 — Core Features
- [ ] Complete vocabulary CRUD UI
- [ ] Phrase management system
- [ ] Goal tracking with notifications
- [ ] Learning journal
- [ ] Full analytics dashboard
- [ ] CEFR level estimator
- [ ] Streak system

### Phase 3 — Advanced Features
- [ ] Knowledge graph visualization
- [ ] Achievement system
- [ ] Audio recording & playback
- [ ] Import from Anki/CSV
- [ ] Export data
- [ ] Notifications (review reminders)

### Phase 4 — Intelligence
- [ ] AI-powered weak-point detection
- [ ] Intelligent exercise generation
- [ ] Progress predictions
- [ ] Personalized recommendations
- [ ] NLP-based level assessment

### Phase 5 — Platform
- [ ] Mobile app (React Native)
- [ ] Offline-first sync
- [ ] Multi-tenant / team features
- [ ] Public API
- [ ] Plugin system

---

## Security

- JWT access tokens (15min TTL) + HTTP-only refresh tokens (30d TTL)
- bcrypt password hashing (rounds: 12)
- Rate limiting on all endpoints
- Helmet.js security headers
- Input validation with class-validator + Zod
- SQL injection protection via Prisma parameterized queries
- XSS protection via Content Security Policy
- CORS with allowlist
- Soft delete (data never permanently deleted without explicit request)
- Audit log for all sensitive operations

---

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/scope/description`)
3. Commit using conventional commits (`feat(vocabulary): add bulk import`)
4. Push and open a Pull Request

### Commit Convention
```
type(scope): description

Types: feat, fix, docs, style, refactor, perf, test, chore, ci
Scopes: api, web, auth, vocabulary, phrases, sessions, analytics, goals, journal, gamification, infra
```

---

## License

MIT © FluencyOS
