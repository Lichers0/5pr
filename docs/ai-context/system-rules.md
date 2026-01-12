# System Rules

> Project rules. Violation = error.

## Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| Backend | Ruby on Rails | 8.1.1 |
| Frontend | React | 19.2 |
| Frontend Framework | Inertia.js | 2.3.4 |
| Build Tool | Vite | 7.3.0 |
| CSS | Tailwind CSS | 4.1.18 |
| Database | SQLite3 | 2.1+ |
| Language (Backend) | Ruby | — |
| Language (Frontend) | TypeScript | 5.9.3 |
| Job Queue | Solid Queue | — |
| Cache | Solid Cache | — |
| WebSocket | Solid Cable | — |
| Deploy | Kamal | — |

## MUST (Required)

- [ ] Use Inertia.js for all page rendering (no traditional ERB views for pages)
- [ ] Frontend code in `app/frontend/` directory
- [ ] Use TypeScript for all frontend code
- [ ] Use Tailwind CSS for styling
- [ ] Follow Rails conventions for backend code
- [ ] Use Vite for asset bundling

## MUST NOT (Forbidden)

- [ ] No direct DOM manipulation (use React state)
- [ ] No inline styles (use Tailwind classes)
- [ ] No CommonJS modules (use ES modules)
- [ ] No jQuery or similar libraries

## Naming Conventions

| Entity | Format | Example |
|--------|--------|---------|
| DB Tables | snake_case, plural | `user_sessions` |
| Models | PascalCase, singular | `UserSession` |
| Controllers | PascalCase, plural | `UsersController` |
| React Components | PascalCase | `UserProfile` |
| React Files | kebab-case or PascalCase | `user-profile.tsx` or `UserProfile.tsx` |
| TypeScript Types | PascalCase | `UserData` |
| CSS Classes | Tailwind utilities | `bg-blue-500` |
| Routes | snake_case | `user_settings` |

## Project Structure

```
app/
├── controllers/    # Rails controllers
├── models/         # ActiveRecord models
├── frontend/
│   ├── entrypoints/  # Vite entry points
│   ├── pages/        # Inertia page components
│   ├── components/   # Shared React components
│   └── types/        # TypeScript type definitions
config/             # Rails configuration
db/                 # Database migrations and schema
```

## Makefile Commands

| Command | Description |
|---------|-------------|
| `make install` | Install Ruby and npm dependencies |
| `make dev` | Start development server (Rails + Vite) |
| `make test` | Run Rails tests |
| `make lint` | Run Rubocop linter |
| `make typecheck` | Run TypeScript type checking |
| `make build` | Precompile assets for production |

---
> **Last updated:** 2026-01-04
