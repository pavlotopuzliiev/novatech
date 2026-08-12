# docs/requirements/

BA requirements documents live here — one file per Track B phase (`phase-<N>-<name>.md`: phases 3, 5, 11, 12, 14) and one per scope change that deviates from the plan. Track A phases do not get a document: their acceptance criteria are the phase blocks in `docs/claude/IMPLEMENTATION_PLAN.md`.

Each document contains: user stories, acceptance criteria (written **before** implementation), business rules, edge cases, explicit out-of-scope items, and QA scenarios. It is complete only when the Definition of Ready checklist in `docs/claude/process/FEATURE_DELIVERY_WORKFLOW.md` §4 passes. Scope is bounded by `docs/claude/RELEASE_ROADMAP.md` — nothing V2/V3/backlog enters V1 without explicit approval.
