#!/usr/bin/env node
/**
 * Message-file parity check.
 *
 * `docs/claude/AGENTS_PLAN.md` §6 requires a "missing-key lint pass" that no task in
 * TASK_BREAKDOWN.md owned. This is it, wired into CI so the two rules it enforces stop being
 * manual promises:
 *
 *   1. Every locale has an identical key set (a divergent key set is a blocker).
 *   2. No `__TODO__` placeholder survives to QA.
 *
 * Deliberately dependency-free — it runs before the test stack exists (T-045).
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const MESSAGES_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'i18n', 'messages');
const PLACEHOLDER = '__TODO__';

/** Flattens nested messages to dot-paths so `a.b.c` is comparable across locales. */
function flatten(value, prefix = '') {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return { [prefix]: value };
  }
  return Object.entries(value).reduce((acc, [key, child]) => {
    return Object.assign(acc, flatten(child, prefix ? `${prefix}.${key}` : key));
  }, {});
}

const files = readdirSync(MESSAGES_DIR).filter((f) => f.endsWith('.json'));

if (files.length === 0) {
  console.error(`i18n: no message files found in ${MESSAGES_DIR}`);
  process.exit(1);
}

const locales = files.map((file) => ({
  locale: file.replace(/\.json$/, ''),
  keys: flatten(JSON.parse(readFileSync(join(MESSAGES_DIR, file), 'utf8'))),
}));

const problems = [];

// 1. Key-set parity, measured against the union so no locale is privileged as "the reference".
const union = new Set(locales.flatMap(({ keys }) => Object.keys(keys)));

for (const { locale, keys } of locales) {
  for (const key of union) {
    if (!(key in keys)) problems.push(`${locale}.json is missing key: ${key}`);
  }
}

// 2. No placeholders left behind.
for (const { locale, keys } of locales) {
  for (const [key, value] of Object.entries(keys)) {
    if (value === PLACEHOLDER) problems.push(`${locale}.json still has ${PLACEHOLDER} at: ${key}`);
    if (typeof value === 'string' && value.trim() === '') {
      problems.push(`${locale}.json has an empty string at: ${key}`);
    }
  }
}

if (problems.length > 0) {
  console.error('i18n check failed:\n' + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}

console.log(
  `i18n check passed: ${locales.length} locales (${locales.map((l) => l.locale).join(', ')}), ` +
    `${union.size} keys each, no ${PLACEHOLDER} placeholders.`,
);
