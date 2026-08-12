---
description: Track A delivery loop for one task or phase (implement → gates → combined review → log)
argument-hint: <T-0NN | phase N>
---

Run the Track A delivery loop from `docs/claude/AGENTS_PLAN.md` → "Two review tracks" for: $ARGUMENTS

1. **Scope.** Read the task(s) in `docs/claude/TASK_BREAKDOWN.md` (Goal / Files / Expected result / Validation / Dependencies) and the owning phase block in `docs/claude/IMPLEMENTATION_PLAN.md`. Confirm nothing exceeds V1 scope per `docs/claude/RELEASE_ROADMAP.md` and that dependency tasks are done. If the phase is Track B (3, 5, 11, 12, 14) stop and use `/track-b` instead.
2. **Implement + tests in one pass.** Stay within the task's Files manifest; write co-located unit/component tests for changed behavior (E2E where the task says so). Follow every CLAUDE.md hard rule.
3. **Gates.** Run the task's Validation commands plus all applicable gates: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `npm run test` (+ `npm run test:e2e` if a UI flow changed). A script may be skipped only when the task itself is what introduces it; everything else must be green.
4. **Combined review — once per phase or meaningful feature slice, never per small task.** Batch config-only tasks and review at the phase boundary. Spawn the `phase-reviewer` subagent with the diff range, phase number, and task IDs.
5. **Fix loop.** Resolve blockers, then re-spawn `phase-reviewer` as a re-review scoped to the filed blockers only. Maximum 3 genuine, distinct attempts per blocker; then stop and file an Escalation Report per `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §10 under the phase's `### Escalations` section in the review log (status: Blocked — escalated) and surface the decision to the user.
6. **Log — always the final step.** Append to `docs/reviews/REVIEW_LOG.md` under the phase's section: a one-line completion note per task (what changed + validation results), the combined review report, and any warnings with owner + due-phase.
