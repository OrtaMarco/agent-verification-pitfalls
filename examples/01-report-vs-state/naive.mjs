import { enumerate } from './tracker.mjs';

// Close every row older than the cutoff, then report what the script itself did.
// "closed N, failures 0" is true -- and says nothing about whether the right rows were closed.
export function closeOldRows(tracker, cutoff = 2) {
  const targets = enumerate(tracker).filter((r) => r.createdAt < cutoff);
  let closed = 0;
  let failures = 0;
  for (const row of targets) {
    try {
      tracker.close(row.id);
      closed += 1;
    } catch {
      failures += 1;
    }
  }
  return { closed, failures };
}
