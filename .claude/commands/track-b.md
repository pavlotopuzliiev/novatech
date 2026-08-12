---
description: Track B full-ceremony delivery for a high-risk phase (3, 5, 11, 12, 14)
argument-hint: <phase N>
---

Run the Track B ceremony from `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` for: $ARGUMENTS

Track B is mandatory for phases 3 (design system), 5 (i18n/routing), 11 (cart), 12 (auth/session), and 14 (checkout). Lifecycle statuses collapse in the log to: in progress → changes requested → approved (plus Blocked — escalated).

1. **BA requirements (a main-session step, not an agent).** Write `docs/requirements/phase-<N>-<name>.md`: user stories, acceptance criteria (before any implementation), business rules, edge cases, explicit out-of-scope items, QA scenarios. Source from `docs/claude/PROJECT_SPEC.md`, `docs/claude/RELEASE_ROADMAP.md`, `docs/claude/design/INTERACTION_SPEC.md`, and the phase block in `docs/claude/IMPLEMENTATION_PLAN.md`.
2. **Definition of Ready.** Complete the checklist in `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §4 and present it to the user for sign-off before writing code. For contested scope/architecture questions, spawn the `devils-advocate` subagent in decision-challenge mode first.
3. **Implement** within the phase's task manifests in `docs/claude/TASK_BREAKDOWN.md`, following all CLAUDE.md hard rules.
4. **Dedicated test pass.** Unit + component + E2E + a11y (axe zero serious/critical on touched routes; keyboard-only E2E for the phase's overlays and forms) per the coverage matrix in `docs/claude/AGENTS_PLAN.md` §9.
5. **Gates.** `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm run test`, `npm run test:e2e`.
6. **Inward review.** Spawn the `phase-reviewer` subagent on the phase diff (code quality + i18n). It is repo-local, so the ceremony works on any machine.
7. **Outward review.** Spawn the `devils-advocate` subagent with the diff range, phase number, and the requirements doc path. Its scope/architecture pass is deliberately independent of step 6 — on Track B the outward check gets its own fresh context rather than riding along in the combined report.
8. **Fix loop.** Same rules as `/deliver` step 5: re-reviews scoped to filed blockers; 3-attempt cap → Escalation Report per workflow §10.
9. **QA gate.** Run `/qa-gate <N>`. Approval only lands there.

Every step appends its output (or a one-line pointer to it) to the phase's section in `docs/reviews/REVIEW_LOG.md` before the next step begins — a transition without a log note has not happened.
