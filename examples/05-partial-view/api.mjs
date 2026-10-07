// A fake paginated API: `items` readings per entity, returned newest-first.
// Page 1 therefore holds exactly ONE (the latest) reading per entity -- a perfect trap.
export function makeApi({ entities = 100, readingsEach = 5, perPage = 100 } = {}) {
  const rows = [];
  for (let day = readingsEach; day >= 1; day -= 1) {
    for (let e = 1; e <= entities; e += 1) rows.push({ id: rows.length + 1, entity: e, day });
  }
  return {
    perPage,
    get(page = 1) {
      const data = rows.slice((page - 1) * perPage, page * perPage);
      return {
        data,
        meta: { total: rows.length, last_page: Math.ceil(rows.length / perPage), per_page: perPage },
      };
    },
  };
}
