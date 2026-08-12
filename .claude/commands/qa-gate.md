---
description: Phase-boundary QA go/no-go against the implementation plan's acceptance criteria
argument-hint: <phase N>
---

Run the QA / Review gate (`docs/claude/AGENTS_PLAN.md` §7) for: $ARGUMENTS

1. **Preconditions — refuse the gate if any fail:**
   - The phase has a section in `docs/reviews/REVIEW_LOG.md` containing its review report(s). Missing section → stop: the review has not happened.
   - No open blockers from any review (combined, code review, devil's advocate, testing, i18n).
   - Zero `"__TODO__"` values anywhere in `src/i18n/messages/*.json` (verify by grep, not by memory).
2. **Acceptance criteria.** Check every criterion in the phase's block in `docs/claude/IMPLEMENTATION_PLAN.md` one by one — each is binary. Verify by running the app/tests, not by reading code alone.
3. **Validation commands.** `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm run test` (+ `npm run test:e2e` if the phase touched UI flows). All green.
4. **Accessibility — hard gate, WCAG 2.2 AA** (`docs/claude/PROJECT_SPEC.md` §11). For every surface the phase touched: keyboard-only pass (navigate, operate, Escape + focus-return on overlays, no traps), axe zero serious/critical on touched routes, visible focus everywhere, accessible names on icon-only controls.
5. **Verdict.** Append the `### QA approval` entry to the phase's section in `docs/reviews/REVIEW_LOG.md`: acceptance criteria checked, final status approved | blocked, carried-forward warnings (each with owner + due-phase). A phase with any user-visible defect is blocked — such defects can never be downgraded or carried forward (`docs/claude/AGENTS_PLAN.md` → Blocker Rules).

If blocked: list exactly what fails, each with one testable resolution criterion, and hand back to the delivery loop (`/deliver` or `/track-b`).
