// A tiny in-memory "tracker" with a paginated listing that has NO tie-breaker:
// rows with the same `createdAt` come back in a different order on every call.
// That is a very common property of real APIs (ORDER BY created_at, no id).

export function makeTracker({ total = 60, perPage = 10, stable = false } = {}) {
  const rows = Array.from({ length: total }, (_, i) => ({
    id: i + 1,
    // big tie groups, so a tie group straddles several pages
    createdAt: Math.floor(i / 25),
    status: 'open',
  }));
  let calls = 0;

  return {
    perPage,
    total: () => rows.length,
    list(page) {
      calls += 1;
      const salt = calls * 7;
      const sorted = [...rows].sort((a, b) => {
        if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt;
        return stable ? a.id - b.id : ((a.id + salt) % 13) - ((b.id + salt) % 13) || a.id - b.id;
      });
      return sorted.slice((page - 1) * perPage, page * perPage).map((r) => ({ ...r }));
    },
    close(id) {
      const row = rows.find((r) => r.id === id);
      if (!row) throw new Error(`no such row ${id}`);
      row.status = 'closed';
    },
    // ground truth, only available to the *test* and to a verifier that re-reads state
    openIds: () => rows.filter((r) => r.status === 'open' && r.createdAt < 2).map((r) => r.id),
  };
}

export function enumerate(tracker) {
  const out = [];
  for (let page = 1; ; page += 1) {
    const chunk = tracker.list(page);
    out.push(...chunk);
    if (chunk.length < tracker.perPage) break;
  }
  return out;
}
