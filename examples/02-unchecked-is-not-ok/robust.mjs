// Three-state tally. A piece is `clean` only if it has at least one claim AND every claim
// was positively checked as supported. Everything else is named, never folded into "ok".
export function robustReport(pieces) {
  if (!Array.isArray(pieces) || pieces.length === 0) {
    throw new Error('refusing to report on zero pieces: 0/0 is not a pass');
  }
  const tally = { clean: 0, failed: 0, unverifiable: 0, unchecked: 0 };
  for (const p of pieces) {
    if (p.claims.length === 0) tally.unverifiable += 1; // nothing to check against
    else if (p.claims.some((c) => c.result === 'unsupported')) tally.failed += 1;
    else if (p.claims.some((c) => c.result === 'unreachable')) tally.unverifiable += 1;
    else if (p.claims.some((c) => c.result === 'unchecked')) tally.unchecked += 1;
    else tally.clean += 1;
  }
  const total = pieces.length;
  return {
    total,
    ...tally,
    cleanPct: Math.round((100 * tally.clean) / total),
    // the denominator is part of the message, always
    summary: `${tally.clean}/${total} verified clean; ${tally.failed} failed; ` +
      `${tally.unverifiable} not verifiable; ${tally.unchecked} not re-checked`,
  };
}
