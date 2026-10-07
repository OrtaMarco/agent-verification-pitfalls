import { spawnSync } from 'node:child_process';

// Naive: the `npm run check 2>&1 | grep -E 'errors|warnings'` habit, as a function.
// The pattern needs the plural, so "1 error" can never match: failure becomes silence,
// and silence reads as success.
export function naiveDecide({ output }) {
  const hits = output.split('\n').filter((l) => /errors|warnings/.test(l));
  const bad = hits.some((l) => /\b[1-9]\d*\s+(errors|warnings)/.test(l));
  return { ok: !bad };
}

// Robust: the exit code decides. If only text is available, the pattern must cover the
// shape of the failure (singular/plural, case), and a decider is only trusted after it
// has been seen to fail on a known-bad sample.
export function robustDecide({ output, status }) {
  if (typeof status === 'number') return { ok: status === 0, basis: 'exit code' };
  const bad = /\b[1-9]\d*\s+(error|warning|fail(ure|ed)?)s?\b/i.test(output);
  return { ok: !bad, basis: 'text (weaker)' };
}

export const KNOWN_BAD = { output: 'Result (3 files):\n- 1 error\n- 0 warnings\n', status: undefined };
export const KNOWN_GOOD = { output: 'Result (3 files):\n- 0 errors\n- 0 warnings\n', status: undefined };

// A decider that has never been seen to fail is unverified. Run it on a case that MUST fail.
export function selfTest(decide) {
  return decide(KNOWN_BAD).ok === false && decide(KNOWN_GOOD).ok === true;
}

// Run a real command and hand both signals to a decider.
export function runAndDecide(decide, args) {
  const r = spawnSync(process.execPath, args, { encoding: 'utf8' });
  return decide({ output: `${r.stdout}${r.stderr}`, status: r.status });
}
