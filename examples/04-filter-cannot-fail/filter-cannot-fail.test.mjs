import test from 'node:test';
import assert from 'node:assert/strict';
import { naiveDecide, robustDecide, selfTest, runAndDecide, KNOWN_BAD } from './decide.mjs';

// A checker that prints a summary like many type-checkers/linters and exits non-zero.
const failingTool = ['-e', "console.log('Result (3 files):\\n- 1 error\\n- 0 warnings'); process.exit(1)"];
const passingTool = ['-e', "console.log('Result (3 files):\\n- 0 errors\\n- 0 warnings')"];

test('naive: a real failing run (exit 1, "- 1 error") is declared OK', () => {
  assert.equal(runAndDecide(naiveDecide, failingTool).ok, true); // wrong
});

test('robust: the exit code catches the same run', () => {
  assert.equal(runAndDecide(robustDecide, failingTool).ok, false);
  assert.equal(runAndDecide(robustDecide, passingTool).ok, true);
});

test('selfTest: the naive decider is exposed the first time it meets a known failure', () => {
  assert.equal(selfTest(naiveDecide), false);
  assert.equal(selfTest(robustDecide), true);
});

test('mutation: text-only fallback still sees singular and plural, any case', () => {
  for (const line of ['- 1 error', '- 2 errors', '- 1 Warning', '3 failed']) {
    assert.equal(robustDecide({ output: line }).ok, false, line);
  }
  assert.equal(robustDecide({ output: '- 0 errors\n- 0 warnings' }).ok, true);
  // and it says out loud that this path is weaker than the exit code
  assert.match(robustDecide(KNOWN_BAD).basis, /weaker/);
});
