import { enumerate } from './tracker.mjs';

// Same work, different verdict: after the batch, re-read the source of truth and count
// what is still open. The executor's own tally is reported but never used as evidence.
export function closeOldRowsVerified(tracker, cutoff = 2) {
  const seen = enumerate(tracker);
  const unique = new Map(seen.map((r) => [r.id, r]));
  const targets = [...unique.values()].filter((r) => r.createdAt < cutoff);

  let claimed = 0;
  for (const row of targets) {
    tracker.close(row.id);
    claimed += 1;
  }

  const enumeration = {
    rowsReturned: seen.length,
    uniqueRows: unique.size,
    declaredTotal: tracker.total(),
  };
  const remainingOpen = tracker.openIds(); // independent re-read, not the executor's count
  const complete = remainingOpen.length === 0 && enumeration.uniqueRows === enumeration.declaredTotal;

  return {
    verdict: complete ? 'complete' : 'incomplete',
    claimed,
    remainingOpen,
    enumeration,
  };
}
