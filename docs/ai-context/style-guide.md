# Style Guide

> Code style conventions. Consistency matters.

## General Principles

- [ ] Explicit is better than implicit
- [ ] Prefer composition over inheritance (React)
- [ ] Keep components small and focused
- [ ] Use Rails conventions for backend

## Formatting

| Parameter | Value |
|-----------|-------|
| Indentation | spaces |
| Indent size | 2 |
| Max line length | 120 |
| Trailing commas | yes (TypeScript) |
| Quotes | double (TypeScript), double (Ruby) |

## Ruby/Rails

- Use Rubocop Rails Omakase style guide
- Prefer `&&` over `and`, `||` over `or`
- Use frozen_string_literal pragma

## TypeScript/React

- Use functional components with hooks
- Prefer named exports
- Use TypeScript strict mode
- Props interfaces named `{Component}Props`

## Comments

- Language: **English**
- When to comment: only non-obvious logic
- TODO format: `// TODO(author): description`
- Ruby: `# TODO(author): description`

---
> **Last updated:** 2025-12-27
