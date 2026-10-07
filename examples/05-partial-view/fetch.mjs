// Naive: one request, and whatever came back is "the data".
export function naiveFetchAll(api) {
  return { rows: api.get(1).data };
}

// Robust: follow the declared page count, dedupe by id, and reconcile with the declared total.
// If the numbers do not add up, say so instead of returning a plausible-looking subset.
export function fetchAll(api) {
  const first = api.get(1);
  const { total, last_page: lastPage } = first.meta;
  const byId = new Map(first.data.map((r) => [r.id, r]));
  for (let page = 2; page <= lastPage; page += 1) {
    for (const r of api.get(page).data) byId.set(r.id, r);
  }
  const rows = [...byId.values()];
  if (rows.length !== total) {
    throw new Error(`incomplete read: got ${rows.length} unique rows, endpoint declares ${total}`);
  }
  return { rows, pagesRead: lastPage, total };
}

// A claim about absence ("only one reading per entity") is only valid on a complete read.
export function readingsPerEntity(rows) {
  const counts = new Map();
  for (const r of rows) counts.set(r.entity, (counts.get(r.entity) ?? 0) + 1);
  return { min: Math.min(...counts.values()), max: Math.max(...counts.values()) };
}

// Cheap tell: a full page means you have seen the first page, not the set.
export const looksTruncated = (rows, perPage) => rows.length === perPage;
