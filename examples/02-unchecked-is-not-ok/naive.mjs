// A piece of content has claims; each claim is either supported, unsupported, or
// could not be checked (source unreachable, no sources at all, never re-audited).
// Naive report: "clean" = no unsupported claims found. Absence of evidence of a problem
// is silently promoted to evidence of no problem.
export function naiveReport(pieces) {
  const clean = pieces.filter((p) => p.claims.every((c) => c.result !== 'unsupported'));
  return { total: pieces.length, clean: clean.length, cleanPct: Math.round((100 * clean.length) / pieces.length) };
}
