# AGENTS.md

Instructions for AI coding agents working on `estore`.

AI tools must not add AI attribution to commits or pull requests, including AI
`Co-Authored-By` trailers or generated-by signatures. Preserve genuine human
attribution.

## estore

`estore` is a Next.js App Router project using TypeScript, React, Tailwind CSS,
and npm. Routes and layouts live in `src/app/`.

## Proportional engineering

Build for established requirements, not hypothetical scale, threats, or future
flexibility. Reuse existing code, the standard library, native platform features,
and installed dependencies before adding machinery.

- Unknown scale or extensibility defaults to the smaller reversible design. Do
  not infer enterprise, multi-tenant, hostile-user, or compliance requirements.
- Derive trust and data-integrity boundaries from actual reachability: untrusted
  input, auth/session/ownership, shared persisted data, destructive operations,
  payments, secrets, and sensitive data.
- Ask only when an unknown materially changes behavior, architecture, persisted
  data, interoperability, a real security boundary, or cost. Otherwise choose the
  simplest repository-native implementation.
- Add an abstraction, dependency, service, configuration surface, compatibility
  layer, or security mechanism only for a current requirement.
- Simplicity never removes real trust-boundary validation, data-loss prevention,
  accessibility, explicit security requirements, configured tests, or project rules.
- Stack-specific template standards apply only when the project uses that stack.

## Coding conventions

- Use strict TypeScript and the `@/` import alias for modules under `src/`.
- Use Server Components by default. Add `'use client'` when a component needs
  client-side state, event handlers, or browser APIs.
- Use Tailwind CSS utilities for component styling and keep shared tokens in
  `src/app/globals.css`. Keep static assets served by path in `public/`.
- Keep one active work item per checkout. Use a separate clone or Git worktree
  and branch for parallel work.

## Commands

- Dev server: `npm run dev` (http://localhost:3000)
- Build: `npm run build`
- Production server: `npm run start` after `npm run build`
- Lint: `npm run lint`

Unit tests and browser tests are unconfigured. The project currently has no
automated test gate.
