/**
 * Whether the API classes delegate to the fixture adapter instead of the network
 * (CLAUDE.md rule 9, `docs/claude/TECHNICAL_ARCHITECTURE.md` §15).
 *
 * Reads `process.env` literally rather than `isMockMode` from `@/lib/env`, because Next inlines a
 * statically analysable `process.env.NEXT_PUBLIC_*` access as a string literal at build time,
 * whereas a value routed through the Zod-parsed `env` object is only known at runtime. `env.ts`
 * remains the validator — it is what rejects a malformed value at boot; this module restates the
 * same variable in a form the bundler can see through.
 *
 * **It does not, however, get the adapter out of the client bundle**, and the Phase 6 risk note
 * asking for that is not satisfied. Measured, not assumed: with `NEXT_PUBLIC_USE_MOCK_API=false`,
 * `grep -rl 'Aeris Pulse 7 Pro' .next/static/chunks` still matches. Two approaches were tried and
 * both measured identical — the folded module-level constant above, and an inline
 * `process.env.… === 'true'` check wrapping a dynamic `import('@/mocks/adapter')`. The fixtures
 * survive because `src/mocks/adapter/fixtures.ts` builds lookup `Map`s at module scope, which
 * webpack treats as a side effect and will not elide.
 *
 * This costs nothing in V1, where mock mode is always on and the adapter is supposed to ship.
 * Carried as **W-MOCK-SHAKE**, due when mock mode is first switched off (V3). The likely fix is a
 * `sideEffects` declaration scoped to `src/mocks/`, which was not attempted here because getting
 * it wrong silently drops styled-components' global styles.
 */
export const USE_MOCK_API = process.env.NEXT_PUBLIC_USE_MOCK_API === 'true';
