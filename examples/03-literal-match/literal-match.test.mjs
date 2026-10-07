import test from 'node:test';
import assert from 'node:assert/strict';
import { naiveHasClass, hasClass, naiveQuoted, isQuoted } from './literal.mjs';

// Every card ships the same stylesheet, whether or not it uses the treatment.
const style = '<style>.is-knockout .headline{color:#fff}/* is-knockout */</style>';
const withTreatment = `${style}<div class="card is-knockout"><h1 class="headline">Hi</h1></div>`;
const withoutTreatment = `${style}<div class="card"><h1 class="headline">Hi</h1></div>`;

test('naive: says the treatment is present on a card that does not use it', () => {
  assert.equal(naiveHasClass(withoutTreatment, 'is-knockout'), true); // wrong
});

test('robust: looks at the element, not the string', () => {
  assert.equal(hasClass(withTreatment, 'is-knockout'), true);
  assert.equal(hasClass(withoutTreatment, 'is-knockout'), false);
});

test('mutation: look-alike tokens and comments do not count as the element', () => {
  assert.equal(hasClass('<div class="card is-knockout-2">x</div>', 'is-knockout'), false);
  assert.equal(hasClass('<div data-class="is-knockout">x</div>', 'is-knockout'), false);
  assert.equal(hasClass('<!-- <div class="is-knockout"> --><div class="card"></div>', 'is-knockout'), false);
  assert.equal(hasClass("<div class='x  is-knockout'>x</div>", 'is-knockout'), true);
});

const source = 'It is a [subset of non-photorealistic rendering](https://example.test/npr), per the “standard” — almost.';
const passage = 'It is a subset of non-photorealistic rendering, per the "standard" - almost.';

test('naive: accuses a quote of being invented when it is word-for-word in the source', () => {
  assert.equal(naiveQuoted(source, passage), false); // wrong
});

test('robust: normalized comparison finds it', () => {
  assert.equal(isQuoted(source, passage), true);
});

test('mutation: a genuinely altered passage must still fail (normalizing is not "always true")', () => {
  assert.equal(isQuoted(source, 'It is a superset of non-photorealistic rendering'), false);
  assert.equal(isQuoted(source, ''), false);
});
