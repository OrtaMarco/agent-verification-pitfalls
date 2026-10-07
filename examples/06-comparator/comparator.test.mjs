import test from 'node:test';
import assert from 'node:assert/strict';
import { naiveSimilarity, similarity } from './compare.mjs';

const reference = 'the quick brown fox jumps over the lazy dog while the farmer watches from the barn door';
// same text with ONE extra word at the front
const withInsertion = `well ${reference}`;

test('naive: a single inserted word makes near-identical texts look unrelated', () => {
  assert.ok(naiveSimilarity(reference, withInsertion) < 0.25);
});

test('robust: the same pair scores as the near-copy it is', () => {
  assert.ok(similarity(reference, withInsertion) > 0.9);
});

test('control: validate a comparator on texts you KNOW are identical-but-one-insertion', () => {
  // this is the test that would have caught the naive version before it produced a number
  assert.equal(similarity(reference, reference), 1);
  assert.ok(similarity(reference, withInsertion) >= 14 / 15 - 1e-9);
});

test('mutation: genuinely different texts must still score low (not "always high")', () => {
  const other = 'completely unrelated sentence about compilers linkers and loaders in embedded systems';
  assert.ok(similarity(reference, other) < 0.2);
  assert.equal(similarity('', ''), 1);
  assert.equal(similarity(reference, ''), 0);
});

test('mutation: a deleted middle chunk lowers the score proportionally', () => {
  const cut = reference.replace('jumps over the lazy dog while ', '');
  const s = similarity(reference, cut);
  assert.ok(s > 0.6 && s < 0.8, `got ${s}`);
});
