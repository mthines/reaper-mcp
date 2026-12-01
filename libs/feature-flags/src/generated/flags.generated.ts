// GENERATED — do not edit.
// Source: libs/feature-flags/src/registry.ts
// Regenerate: node scripts/gen-feature-flags.mjs
//
// Edit the registry, not this file. `--check` fails CI when the two disagree.

/** Every declared flag key. */
export type FlagKey =
  | 'vocal-pitch-correction';

/** Flag key -> its evaluated value type. */
export interface FlagValueMap {
  'vocal-pitch-correction': boolean;
}

/** The value type `evaluateFlag(key, …)` resolves to for a given key. */
export type FlagValue<K extends FlagKey> = FlagValueMap[K];

/** Every declared flag key, in registry order, for runtime iteration. */
export const FLAG_KEYS: readonly FlagKey[] = [
  'vocal-pitch-correction',
];
