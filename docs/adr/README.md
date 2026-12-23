# Architecture Decision Records (ADRs)

This directory stores settled architectural and design decisions for `fapi-tools` so both humans and AI agents understand **why** a choice was made and avoid re-litigating it.

## When to Write an ADR vs. Update `AGENTS.md`

- **Write an ADR (`docs/adr/NNNN-kebab-case-title.md`):** For settled architectural, state, tooling, or design trade-offs where the rationale and rejected alternatives matter (including explicit overrides of default patterns).
- **Update `AGENTS.md`:** For short operational conventions, CLI commands, or directory pointers that do not need historical trade-off context.
- **Skip both:** For routine implementation details or minor one-off preferences.

## Conventions

- **Naming:** Zero-padded 4-digit sequence + kebab-case slug (e.g., `0001-zustand-over-context.md`).
- **Immutability:** Do not delete obsolete ADRs. Create a new ADR that supersedes the old one and update the old ADR's status to `Superseded by ADR-NNNN`.

## Index

| ID                                                   | Title                                                                      | Status   | Date       |
| :--------------------------------------------------- | :------------------------------------------------------------------------- | :------- | :--------- |
| [ADR-0001](./0001-multi-tool-spa-architecture.md)    | Multi-Tool SPA Architecture, Stack, and Static Hosting                     | Accepted | 2026-12-23 |
| [ADR-0002](./0002-global-save-pipeline-and-sync.md)  | Global Save Pipeline, Browser-Native Decompression, and Handle Persistence | Accepted | 2026-12-23 |
| [ADR-0003](./0003-custom-bignum-and-il-game-data.md) | Custom Arbitrary-Exponent `BigNum` and IL-Extracted Game Data              | Accepted | 2026-12-23 |
| [ADR-0004](./0004-testing-and-harness-guardrails.md) | Testing Layout, Architectural Guardrails, and Agentic Harness              | Accepted | 2026-12-23 |

## Template (MADR)

```markdown
---
id: ADR-NNNN
status: Accepted
date: YYYY-MM-DD
---

# ADR-NNNN: <Short Decision Title>

## Context

What problem, constraint, or trade-off prompted this decision?

## Decision

What did we decide to do?

## Alternatives Considered / Rejected

- **<Option A>:** Why it was rejected.
- **<Option B>:** Why it was rejected.

## Consequences

- **Positive:** What becomes easier or clearer?
- **Trade-offs / Negative:** What constraints or costs are we accepting?
```
