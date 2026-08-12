# FEATURE_DELIVERY_WORKFLOW.md — End-to-End Feature Delivery Process

This document formalizes how a single feature travels from an idea to a shipped, approved increment. It mirrors a normal product-team process: a business analyst writes requirements, a developer implements, tests are written, QA validates, code is reviewed, a Devil's Advocate challenges scope and architecture, and any problems loop back to the responsible agent before final approval.

It is a **process document**. It does not change technical architecture, does not add scope, and does not authorize implementation of any feature. It relies on the agent definitions, handoff format, and blocker rules in `docs/claude/AGENTS_PLAN.md`.

**Canonical sources**

- Agent definitions, allowed/forbidden files, handoff format, blocker rules → `docs/claude/AGENTS_PLAN.md`
- Scope (what is V1 / V2 / V3 / backlog) → `docs/claude/RELEASE_ROADMAP.md`
- Acceptance-level product rules → `docs/claude/PROJECT_SPEC.md`
- Module boundaries and state strategy → `docs/claude/TECHNICAL_ARCHITECTURE.md`
- Design references → `docs/claude/design/DESIGN_IMPLEMENTATION_BRIEF.md`, `docs/claude/design/INTERACTION_SPEC.md`
- The running record of handoffs, reviews, and approvals → `docs/reviews/REVIEW_LOG.md`

If anything here conflicts with `docs/claude/AGENTS_PLAN.md`, `docs/claude/AGENTS_PLAN.md` wins and this document should be corrected.

---

## 1. Overview

> **Two tracks (2026-07-06 simplification).** This document describes the **full ceremony — Track B** — which is mandatory only for high-risk phases: **design system foundation, i18n/routing, auth/session, cart, checkout**. Normal feature phases run **Track A** (defined in `docs/claude/AGENTS_PLAN.md` → Orchestration): implement + co-located tests in one development pass → one combined review (Code Review + Devil's Advocate + i18n checklists in a single report) → QA at the phase boundary. Quality bars — blocker rules, the 3-attempt escalation cap, i18n hard blockers, all-UI-states, theme-token discipline, validation commands — are identical on both tracks; only the number of separate passes and handoffs differs. Any reviewer may escalate a Track A phase to Track B; downgrading Track B requires Architect + QA sign-off.

Every Track B feature moves through the same ordered flow. A step cannot begin until the previous one has produced its output and appended a note to `docs/reviews/REVIEW_LOG.md`.

```
                       ┌──────────────────────────────────────────────┐
                       │                 FIX LOOP                       │
                       │  (any reviewer can send the feature back here) │
                       └───────────────▲──────────────────────┬────────┘
                                        │                      │
1. BA Requirements  ──►  2. Architecture / Scope check  ──►  3. Development
   (Product / BA)            (Frontend Architect +              (Feature Module
                              Devil's Advocate scope read)        Agent)
        │                                                          │
        ▼                                                          ▼
   Requirements ready ──► Architecture reviewed ──► Ready for dev ──► In development
                                                                     │
                                                                     ▼
4. Automated tests ──► 5. QA testing ──► 6. Code review ──► 7. Devil's Advocate review ──► 8. Final approval
   (Testing Agent)       (QA / Review)     (Code Review)      (Devil's Advocate)            (QA / Review)
        │                    │                  │                   │                            │
        └────────────────────┴──────────────────┴───────────────────┴──── on any failure ───────┘
                                        back into the FIX LOOP
```

Plain-language sequence:

1. **BA Requirements** — the Product / BA Requirements Agent writes requirements, user stories, acceptance criteria, business rules, edge cases, out-of-scope items, and a Definition of Ready checklist for the feature.
2. **Architecture / Scope check** — the Frontend Architect confirms the feature fits the architecture and module boundaries; the Devil's Advocate confirms the scope matches `docs/claude/RELEASE_ROADMAP.md` (no V2/V3/backlog features pulled into V1 without approval).
3. **Development** — the Feature Module Agent implements the feature against the requirements and design references.
4. **Automated tests** — the Testing Agent writes/updates unit, component/integration, and E2E tests for the changed behavior; the i18n Agent verifies no static user-facing text.
5. **QA testing** — the QA / Review Agent validates the feature against acceptance criteria and the manual QA scenarios.
6. **Code review** — the Code Review Agent reviews code quality: readability, type safety, module boundaries, state ownership, hooks, API-layer usage, i18n, theme tokens, duplication.
7. **Devil's Advocate review** — the Devil's Advocate challenges scope, architecture, and risk.
8. **Fix loop** — any blocker sends the feature back to the responsible agent; fix → retest → re-review repeats until clear. If a blocker survives the fix-attempt cap (3 tries), the responsible agent stops and files an **Escalation Report** (§10) instead of retrying — the feature moves to **Blocked — escalated** for a decision.
9. **Final approval** — QA / Review gives the go/no-go once every reviewer has approved and the Definition of Done is satisfied.

---

## 2. Roles and responsibilities

Full definitions (scope, inputs, outputs, allowed/forbidden files, review checklists) live in `docs/claude/AGENTS_PLAN.md`. This table is the quick reference for this workflow.

| Agent | Owns in this flow | Can it change production code? |
| --- | --- | --- |
| **Product / BA Requirements Agent** | Requirements, user stories, acceptance criteria, business rules, edge cases, out-of-scope, UX behavior notes, dependencies/assumptions, Definition of Ready. Produces the requirement doc that starts the flow. | No — docs only (`docs/requirements/**`, `docs/process/**`, `REVIEW_LOG.md`; `docs/claude/PROJECT_SPEC.md` only with explicit approval). |
| **Frontend Architect Agent** | Architecture & scope gate. Confirms module boundaries, config, dependencies, and structure. Gatekeeper for new deps, scripts, and tooling. | Config/scaffold only — not feature content. |
| **Feature Module Agent** | Implements the feature: components, feature views, hooks, helpers, module-local slice, thin page wrappers, translation keys. | Yes — within its module's surface only. |
| **Testing Agent / QA Automation Agent** | Writes unit / component / integration / E2E tests and test infrastructure. Files blockers for real bugs rather than fixing them. | No — tests and test infra only. |
| **i18n Agent** | Verifies all user-facing text is translation-driven and every locale has the same key set. Replaces `__TODO__` placeholders. | Only i18n wiring and message files. |
| **QA / Review Agent** | Validates against acceptance criteria and QA scenarios. Owns final go/no-go. Cannot approve while any blocker is open. | No — delegates fixes; may edit `REVIEW_LOG.md`. |
| **Code Review Agent** | Reviews code quality after implementation and tests, before final QA approval. Produces a code review report with blockers/warnings/suggested refactors and an approval status. | No — review notes only (`REVIEW_LOG.md`). |
| **Devil's Advocate Agent** | Challenges scope, architecture, state ownership, and risk. Files blockers/warnings/questions against a single responsible agent each. | No — review notes only. |
| **Refactor Agent** | Reduces duplication / improves code health without behavior change, when a reviewer requests it and tests exist. | Yes — within the duplication's scope, provided tests exist. |

**How Code Review and Devil's Advocate differ.** The Code Review Agent looks *inward* at the code as written — readability, types, hook usage, duplication, correct layer usage. The Devil's Advocate looks *outward* at the decision — is this the right scope for the release, does it respect the architecture, is state owned in the right place, are we overengineering. A feature must pass both; neither can approve the other's domain.

---

## 3. Feature lifecycle statuses

A feature carries exactly one status at a time. The status is recorded in `docs/reviews/REVIEW_LOG.md` and updated on every transition.

| Status | Meaning | Set by | Typical next status |
| --- | --- | --- | --- |
| **Draft requirements** | BA is still writing requirements. | Product / BA | Requirements ready |
| **Requirements ready** | Requirements + acceptance criteria + edge cases + out-of-scope complete; Definition of Ready is being checked. | Product / BA | Architecture reviewed |
| **Architecture reviewed** | Architect confirmed fit; Devil's Advocate confirmed scope matches the roadmap. | Frontend Architect / Devil's Advocate | Ready for development |
| **Ready for development** | Definition of Ready fully met; feature can enter development. | Product / BA + Architect | In development |
| **In development** | Feature Module Agent is implementing. | Feature Module | Developer handoff |
| **Developer handoff** | Implementation complete; handed off for tests. | Feature Module | Tests in progress |
| **Tests in progress** | Testing Agent is writing/updating tests; i18n check runs. | Testing Agent | QA in progress |
| **QA in progress** | QA / Review is validating acceptance criteria and QA scenarios. | QA / Review | Code review in progress |
| **Code review in progress** | Code Review Agent is reviewing code quality. | Code Review | Devil review in progress |
| **Devil review in progress** | Devil's Advocate is challenging scope/architecture/risk. | Devil's Advocate | Approved *or* Changes requested |
| **Changes requested** | A reviewer filed one or more blockers. Feature is back with the responsible agent. | Any reviewer | Retest required |
| **Retest required** | Fixes landed; tests and the affected reviews must be re-run. | Feature Module / Refactor | QA in progress / Code review in progress / Devil review in progress |
| **Blocked — escalated** | The responsible agent hit the fix-attempt cap without resolving a blocker and filed an Escalation Report (see §10). Work on this item is paused pending a decision. | Responsible agent | Ready for development / In development / Changes requested (after a decision) |
| **Approved** | All reviewers approved; Definition of Done being confirmed by QA. | QA / Review | Done |
| **Done** | Definition of Done fully met and recorded. | QA / Review | — |

Notes:

- **Changes requested** and **Retest required** are the two states of the fix loop (§6). A feature may cycle through them multiple times.
- **Blocked — escalated** is the fix loop's *safety valve*: it stops endless retrying once the attempt cap is hit (see §6 and §10) and forces a human/architect decision.
- A status only advances when the current step's output is in `REVIEW_LOG.md`.
- **Done** is terminal for the feature within the current release scope.

---

## 4. Definition of Ready

A feature may transition to **Ready for development** only if every item below is true. The Product / BA Requirements Agent owns this checklist; the Frontend Architect co-signs the architecture/scope items.

- [ ] Requirements exist (feature requirements document or feature section under `docs/requirements/**`).
- [ ] Acceptance criteria exist and are written *before* implementation.
- [ ] Edge cases are listed.
- [ ] Out-of-scope items are explicit.
- [ ] Design reference exists (link to `docs/design/**`) **or** it is explicitly stated that no design is needed.
- [ ] Release scope is confirmed against `docs/claude/RELEASE_ROADMAP.md` (the feature is in the target version; no V2/V3/backlog items smuggled in).
- [ ] Dependencies are known (other features, API endpoints, slices, primitives, new npm deps flagged for Architect approval).
- [ ] Test scenarios are listed (the QA scenarios the Testing Agent and QA / Review will exercise).

If any item is unmet, the feature stays at **Requirements ready** (or **Draft requirements**) and does not enter development.

---

## 5. Definition of Done

A feature may be marked **Done** only if every item below is true. The QA / Review Agent owns final confirmation and records it in `docs/reviews/REVIEW_LOG.md`.

- [ ] All acceptance criteria pass.
- [ ] All required tests pass (`npm run test`, and `npm run test:e2e` where a UI flow changed).
- [ ] No unresolved blockers from any reviewer.
- [ ] No `__TODO__` placeholders remain in any translation file.
- [ ] No hardcoded user-facing strings (all text via i18n).
- [ ] No hardcoded visual values (all colors/spacing/typography/shadows/radii/breakpoints via theme tokens).
- [ ] Loading, empty, and error states exist wherever data is fetched.
- [ ] Responsive checks pass (mobile / tablet / desktop / wide).
- [ ] Accessibility checks pass — WCAG 2.2 AA per `docs/claude/PROJECT_SPEC.md` §11 (labels, focus order, ARIA, contrast, keyboard navigation, overlay focus management, axe zero serious/critical). Serious a11y issues are blockers and may never be carried forward.
- [ ] Code Review Agent approved.
- [ ] Devil's Advocate review approved.
- [ ] QA / Review approved.
- [ ] `docs/reviews/REVIEW_LOG.md` updated with the full handoff chain and all approvals.

Per the blocker rules in `docs/claude/AGENTS_PLAN.md`, user-visible issues (missing states, broken a11y, hardcoded strings/values, broken responsive layout, broken flows) are blockers and may **never** be carried forward past Done.

---

## 6. Fix loop

Any reviewer can send a feature back. Each path below starts by moving the feature to **Changes requested**, then to **Retest required** once the fix lands, and finally back to the review stage that raised the blocker. Every blocker names exactly one responsible agent and has a single testable acceptance criterion (per `docs/claude/AGENTS_PLAN.md` → Blocker Rules).

**If QA finds a bug**

```
QA / Review Agent files blocker
  → Feature Module Agent fixes the code
  → Testing Agent updates tests if the behavior changed
  → QA / Review Agent retests
  → Code Review / Devil's Advocate re-check only if the touched area requires it
```

**If Code Review finds a code issue**

```
Code Review Agent files blocker
  → Feature Module Agent or Refactor Agent fixes
     (Refactor Agent only if tests already cover the behavior; otherwise Testing Agent adds them first)
  → Testing Agent verifies
  → Code Review Agent re-checks
```

**If Devil's Advocate finds a scope/architecture issue**

```
Devil's Advocate files blocker
  → responsible agent fixes (Feature Module / Store / API / Architect, as named)
  → Testing Agent verifies
  → Devil's Advocate re-checks
  → QA / Review can continue once the Devil's Advocate blocker clears
```

**If Testing Agent finds missing coverage**

```
Testing Agent files blocker
  → Testing Agent adds tests, or requests a testability seam from the Feature Module Agent
  → Feature Module Agent (Developer) fixes if a real production bug is found
  → tests rerun until green
```

**If i18n Agent finds static text**

```
i18n Agent files blocker
  → Feature Module Agent replaces the static text with a translation key
     (adds the key to every locale; default locale gets the real value, others may use __TODO__ temporarily)
  → i18n Agent rechecks and replaces any remaining __TODO__ before QA approval
```

**Attempt cap — escalate instead of looping forever.** A single blocker may not be retried indefinitely. If the responsible agent cannot resolve a blocker after **3 genuine fix attempts** (a 4th is not started), it must **stop** and file an **Escalation Report** (see §10) instead of trying again. The feature moves to **Blocked — escalated** and waits for a decision. This prevents silent thrashing, repeated identical failures, and hidden dead-ends. "Genuine attempt" means a distinct approach that was implemented and re-tested — not three reruns of the same failing change.

**Loop exit.** The loop ends when either:
- no blockers remain open across QA, Code Review, Devil's Advocate, Testing, and i18n (the feature proceeds); **or**
- a blocker hits the attempt cap and is escalated (the feature is paused at **Blocked — escalated** until a decision is made — see §10).

Warnings may carry forward only with explicit QA / Review approval and a logged follow-up owner (see `docs/claude/AGENTS_PLAN.md` → Blocker Rules); user-visible blockers may not.

---

## 7. Required handoff format

Every status transition and every handoff between agents uses the **Agent Handoff Format** defined at the end of `docs/claude/AGENTS_PLAN.md`. Do not invent a second format here.

Rules for this workflow:

- On **every status transition**, append a short note to `docs/reviews/REVIEW_LOG.md` under the feature's section, in the phase structure already used by the log (`## Phase N — <Name>` with `### Handoff chain`, `### Testing notes`, `### Devil's Advocate review`, `### QA approval`). Add a `### Code review` sub-section for the Code Review Agent's report, and a `### Requirements` sub-section for the Product / BA output.
- Each handoff must be self-contained: the receiving agent reads it first and should not need to reconstruct context.
- A transition without a corresponding `REVIEW_LOG.md` note is not considered to have happened — the next agent should push it back.

Minimum note per transition: *from-agent → to-agent, new status, one-line what-changed, link to the fuller handoff entry.* The full handoff (What changed / Files changed / What was intentionally not changed / Known risks / Validation commands run / Open questions / Which agent runs next) follows the template in `docs/claude/AGENTS_PLAN.md`.

---

## 8. Required commands

These are the same gates defined in `docs/claude/AGENTS_PLAN.md` (Universal Rules) — restated here so the workflow is self-contained.

**For any code change** — all must be green before the change is declared done:

- `npm run lint`
- `npm run typecheck`
- `npm run format:check`
- `npm run build`
- `npm run test`

**For UI flow changes** — additionally:

- `npm run test:e2e`

The result of each command (pass/fail) is recorded in the handoff's **Validation commands run** section. QA / Review does not approve a feature whose required commands are not green.

---

## 9. Example flow — Cart feature

A concrete walk-through of one feature through the entire process. Cart scope references `docs/claude/RELEASE_ROADMAP.md` §1 (cart drawer, cart page, quantity/remove, shipping logic, `localStorage` persistence, hydration-safe render).

**Status: Draft requirements → Requirements ready**
The **Product / BA Requirements Agent** writes the Cart requirements under `docs/requirements/`:

- *User stories* — "As a shopper, I can add a product to my cart and see it in a slide-over drawer without leaving the page"; "As a shopper, I can change quantity or remove a line and see totals update"; "As a returning shopper, my cart survives a page reload."
- *Acceptance criteria* — add-to-cart updates the badge count; quantity stepper clamps at 1 and at available stock; removing the last line shows the empty state; shipping is €9 under €500 and free at/over €500; cart persists to `localStorage` and rehydrates on the client without a hydration mismatch.
- *Business rules* — EUR formatting via `Intl.NumberFormat`; shipping threshold from the roadmap.
- *Edge cases* — empty cart, single item, quantity at stock ceiling, removing while the drawer is open, reload mid-session, server render with no `localStorage`.
- *Out-of-scope* — saved carts across devices, promo codes, gift wrapping (all V2+; must not appear in V1).
- *QA scenarios* — add / edit quantity / remove / empty / persistence across reload / mobile drawer behavior.
- *Definition of Ready* checklist completed.

**Status: Architecture reviewed → Ready for development**
The **Frontend Architect** confirms the cart slice lives in the store surface and the drawer respects module boundaries. The **Devil's Advocate** confirms cart state ownership (Redux slice mirrored to `localStorage`, not URL) matches `docs/claude/TECHNICAL_ARCHITECTURE.md` and that no V2 cart features leaked in. Definition of Ready is fully met.

**Status: In development → Developer handoff**
The **Feature Module Agent (Cart)** implements the cart drawer and cart page, the cart slice/selectors, quantity/remove interactions, order-summary math, all loading/empty/error states, and translation keys (default locale real values, others `__TODO__` if needed).

**Status: Tests in progress**
The **Testing Agent** writes: unit tests for the slice, selectors, and totals/shipping math; component tests for the drawer, line item, quantity stepper, and empty state; E2E tests for add → edit quantity → remove → empty, and for persistence across reload and mobile drawer behavior. The **i18n Agent** verifies no static cart strings and identical key sets across locales.

**Status: QA in progress**
The **QA / Review Agent** exercises the QA scenarios: quantity change, remove, empty state, persistence across reload, and mobile drawer (focus trap, scroll lock, Escape).

**Status: Code review in progress**
The **Code Review Agent** reviews the cart slice and selectors (no local-only state in Redux beyond what's justified; memoized selectors), the components (drawer/line/summary reasonably split, no direct API calls in visual components, no hardcoded strings or visual values, correct hook usage), and confirms tests cover the changed behavior.

**Status: Devil review in progress**
The **Devil's Advocate** challenges: state ownership (why Redux vs local), the `localStorage` persistence and SSR/hydration strategy (render empty on server, rehydrate on client), i18n completeness, and theme-token usage in the drawer chrome.

**Fix loop (if needed):** Suppose the Devil's Advocate finds a hydration mismatch risk and the Code Review Agent finds duplicated totals math in two components.
- Devil's Advocate blocker → **Feature Module Agent** fixes hydration (empty-on-server render) → **Testing Agent** adds a hydration test → **Devil's Advocate** re-checks.
- Code Review blocker → **Refactor Agent** extracts a shared `computeCartTotals` helper (tests already exist) → **Testing Agent** verifies → **Code Review Agent** re-checks.
- Feature returns through **Retest required** → QA re-runs the affected scenarios.

**Status: Approved → Done**
With no open blockers, Code Review approved, Devil's Advocate approved, and every Definition of Done item satisfied, **QA / Review** marks the Cart feature **Done** and records the full chain and approvals in `docs/reviews/REVIEW_LOG.md`.

---

## 10. Escalation — when work is stuck (the "can't-fix" flag)

Not every blocker can be fixed by trying harder. A requirement may be contradictory, a design may be technically infeasible as drawn, a dependency may be missing, an approach may fight the architecture, or a bug may have no fix within the current scope. When that happens, the responsible agent must **raise the flag rather than keep retrying**.

### 10.1 When to escalate

Escalate — move the item to **Blocked — escalated** and file an Escalation Report — when any of these is true:

- The **attempt cap is reached**: 3 genuine, distinct fix attempts (implemented and re-tested) have failed. Do not start a 4th blind attempt.
- The fix would require **going outside the responsible agent's allowed files** (e.g. the Feature Module Agent would need to change the API contract, the store architecture, a theme token, or the design).
- The fix would require **pulling in a new dependency**, changing a package script, or changing tooling (needs Frontend Architect approval).
- The blocker reveals a **requirements conflict, missing decision, or infeasible acceptance criterion** (needs the Product / BA Agent).
- The fix would **break an agreed constraint** (module boundary, scope in `docs/claude/RELEASE_ROADMAP.md`, performance budget, accessibility rule) and there is no in-scope alternative.

Escalating early on a clear dead-end is encouraged — the cap is a ceiling, not a quota to burn through.

### 10.2 Escalation Report format

The responsible agent appends an Escalation Report to the feature's section in `docs/reviews/REVIEW_LOG.md` (under a `### Escalations` sub-section) and sets the status to **Blocked — escalated**.

```
### Escalation: <responsible-agent> — <feature / blocker id> (status: Blocked — escalated)

**What we were trying to do**
- The blocker being resolved and its single acceptance criterion.

**Attempts made** (one line each, up to the cap)
1. Approach A — what was tried, what happened, why it failed (link to the failing test / error / diff).
2. Approach B — ...
3. Approach C — ...

**Why it can't be fixed as-is**
- The root cause: requirement conflict / infeasible design / missing dependency / architecture constraint / out-of-scope / unclear decision / real bug with no in-scope fix.

**Impact if left unresolved**
- What breaks or cannot ship; whether a workaround exists; blast radius (this feature only vs shared surface).

**Options — what we could do instead** (at least two, with trade-offs)
- Option 1 — e.g. change the requirement / acceptance criterion. Cost, risk, who must approve.
- Option 2 — e.g. adjust the design or scope (defer to V2 per `docs/claude/RELEASE_ROADMAP.md`). Cost, risk, who must approve.
- Option 3 — e.g. add a dependency / change architecture (needs Frontend Architect). Cost, risk.
- Recommended option + why.

**Decision needed from**
- Named decision-maker(s): Product / BA (requirements/scope), Frontend Architect (architecture/deps/tooling), or human maintainer.

**Which agent runs next once decided**
- The agent that will act on the chosen option.
```

### 10.3 Who decides, and what happens next

An escalation is resolved by a **decision**, not by more retries. The decision-maker depends on the root cause:

| Root cause | Decision-maker | Typical resolution |
| --- | --- | --- |
| Requirement conflict / infeasible or unclear acceptance criterion / scope question | **Product / BA Requirements Agent** (with maintainer if scope changes) | Amend the requirement / acceptance criterion, or defer the feature per the roadmap. |
| Needs new dependency, script, tooling, or an architecture change | **Frontend Architect Agent** | Approve/reject the dependency or architecture change; if approved, the change is scoped and handed to the right agent. |
| Design infeasible as drawn | **Product / BA + Architect** (design reference owner) | Adjust the design reference or accept a documented deviation. |
| Real bug with no in-scope fix | **QA / Review + Architect** | Accept a scoped workaround with a logged follow-up, or descope with sign-off. |

After a decision, the feature leaves **Blocked — escalated**: it returns to **Changes requested / In development** (if there is now a viable fix), to **Ready for development** (if requirements/scope changed), or is explicitly **deferred** per `docs/claude/RELEASE_ROADMAP.md` with sign-off. The decision and the chosen option are recorded in `REVIEW_LOG.md`. A user-visible blocker may **not** be silently dropped — it is either fixed or formally descoped with sign-off (see `docs/claude/AGENTS_PLAN.md` → Blocker Rules).

---

*This document defines process only. It does not authorize starting any implementation phase, does not modify the release roadmap, and does not change the technical architecture.*
