# agent-verification-pitfalls

**The ways an AI agent (or whoever supervises it) fools itself when verifying work, and how to stop.**
Spanish: [README.es.md](README.es.md)

"Tests pass" that never ran. "200 closed, 0 failures" summed from what the executor *said* instead
of re-reading the state. Invented test data. "Not checked" counted as "checked and fine". A verifier
that greps for a literal string. A study dated by its title instead of its data.

This repo is a small, honest catalog of those failures, rewritten as generic scenarios, plus
**runnable examples** where a naive verifier says OK and a robust one catches it.

## What's inside

| | |
|---|---|
| [`PATTERNS.md`](PATTERNS.md) | 11 patterns: symptom, why it happens, scenarios, countermeasure |
| [`examples/`](examples/) | 6 runnable demos (Node, zero dependencies) with mutation tests |
| [`CHECKLIST.md`](CHECKLIST.md) | One page to paste into your `CLAUDE.md` / `AGENTS.md` |
| [`prompts/verifier-subagent.md`](prompts/verifier-subagent.md) | A reusable "verifier subagent" prompt |

## The 11 patterns

1. **Report ≠ state**: re-read the source of truth after a batch write.
2. **Unchecked counted as checked**: three states, a named denominator; `0/0` is not a pass.
3. **The literal-match verifier**: search the element, not the string.
4. **A verifier never seen failing**: run it on a case that must fail; add a control.
5. **Partial view read as the whole**: pagination, stale copies, truncated series, tiny n.
6. **The instrument doesn't measure what you think**: shadowed commands, positional comparators, wrong clocks.
7. **Moving or contaminated yardstick**: freeze the bar; fresh holdout.
8. **Same name, different quantity**: denominators, formulas, redefined metrics.
9. **Silence is not success**: errors-only logs can't tell "fine" from "never ran".
10. **Wrong moment, wrong version**: today's state read as what was published; cached reads; premature deploy checks.
11. **Blame the tool before auditing your inputs**: your prompt, data and config first.

## Try it in 3 commands

```bash
git clone https://github.com/OrtaMarco/agent-verification-pitfalls
cd agent-verification-pitfalls
npm test          # Node >= 22, no dependencies to install
```

Each example folder has a `naive` verifier that gives a confident wrong answer, a `robust` one,
and tests that prove both, including mutations (break the input, the robust verifier must notice;
make the input fine, it must not be red by default). For instance, example 01:

```
naive: reports "0 failures" while rows are still open
robust: the same run is judged incomplete from a re-read of the state
mutation: with a stable listing the robust check passes (it is not just always red)
mutation: a silently skipped close is caught even though nothing threw
```

Run one on its own: `node --test "examples/04-filter-cannot-fail/*.test.mjs"`.

## How it was made

The patterns come from a long log of real verification mistakes (made by agents and by their
human supervisor) kept by the author. Every case was generalized and anonymized: no client or brand
names, no business figures, no internal services. The numbers left in scenarios illustrate the
*shape* of the error; they are not benchmarks.

## Related work

Plenty of posts and skills say "don't trust the agent's 'tests pass'". This repo is broader than
the tests (instruments, denominators, series, deploys) and ships executable, mutation-tested demos
plus a paste-ready checklist and verifier prompt.

## License

- **Code** (`examples/`, config, CI): [MIT](LICENSE).
- **Text** (READMEs, patterns, checklist, prompts, design): [CC BY 4.0](LICENSE-TEXT.md). Reuse
  freely with attribution to *Marco Orta*.

© 2026 Marco Orta · [ortamarco.me](https://ortamarco.me)
