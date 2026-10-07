import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApi } from './api.mjs';
import { naiveFetchAll, fetchAll, readingsPerEntity, looksTruncated } from './fetch.mjs';

test('naive: the first page yields a confident, false "no time series" conclusion', () => {
  const api = makeApi();
  const { rows } = naiveFetchAll(api);
  assert.deepEqual(readingsPerEntity(rows), { min: 1, max: 1 }); // "only the latest value is stored"
  assert.equal(looksTruncated(rows, api.perPage), true); // the tell was right there
});

test('robust: the complete read shows the series that was always there', () => {
  const { rows, pagesRead, total } = fetchAll(makeApi());
  assert.equal(rows.length, total);
  assert.equal(pagesRead, 5);
  assert.deepEqual(readingsPerEntity(rows), { min: 5, max: 5 });
});

test('mutation: a server that silently drops a page is reported, not averaged over', () => {
  const api = makeApi();
  const realGet = api.get.bind(api);
  api.get = (page) => (page === 3 ? { ...realGet(page), data: [] } : realGet(page));
  assert.throws(() => fetchAll(api), /incomplete read: got 400 unique rows, endpoint declares 500/);
});

test('mutation: duplicated rows across pages do not inflate the count', () => {
  const api = makeApi();
  const realGet = api.get.bind(api);
  // page 2 repeats page 1 (unstable ordering) -> 100 duplicates, 100 rows missing
  api.get = (page) => (page === 2 ? realGet(1) : realGet(page));
  assert.throws(() => fetchAll(api), /incomplete read/);
});
