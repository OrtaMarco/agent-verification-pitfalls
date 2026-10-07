# Verification pitfalls: 11 patterns

> Text licensed [CC BY 4.0](LICENSE-TEXT.md). Spanish version: [PATTERNS.es.md](PATTERNS.es.md).

Every scenario below is a generalized, anonymized rewrite of something that really happened
while an agent (or the person supervising it) checked work. None of the figures are
benchmarks; they only illustrate the shape of the mistake.

Patterns marked **▶ example** have a runnable demo in [`examples/`](examples/) with a naive
verifier that says OK, a robust one that catches it, and mutation tests.

| # | Pattern | One-line countermeasure |
|---|---|---|
| 1 | [Report ≠ state](#1-report--state) ▶ 01 | Re-read the source of truth after a batch write |
| 2 | [Unchecked counted as checked](#2-unchecked-counted-as-checked) ▶ 02 | Three states, named denominator, `0/0` is an error |
| 3 | [The literal-match verifier](#3-the-literal-match-verifier) ▶ 03 | Search the element, not the string; normalize text |
| 4 | [A verifier never seen failing](#4-a-verifier-never-seen-failing) ▶ 04 | Run it on a case that MUST fail; add a control case |
| 5 | [Partial view read as the whole](#5-partial-view-read-as-the-whole) ▶ 05 | Reconcile with the declared total; name what's missing |
| 6 | [The instrument doesn't measure what you think](#6-the-instrument-doesnt-measure-what-you-think) ▶ 06 | Check what actually ran; two independent instruments |
| 7 | [Moving or contaminated yardstick](#7-moving-or-contaminated-yardstick) | Freeze the bar before measuring; fresh holdout |
| 8 | [Same name, different quantity](#8-same-name-different-quantity) | Read the definition, the denominator and the formula |
| 9 | [Silence is not success](#9-silence-is-not-success) | A heartbeat the checked process doesn't control |
| 10 | [Wrong moment, wrong version](#10-wrong-moment-wrong-version) | Say *when* and *which version* a reading refers to |
| 11 | [Blame the tool before auditing your inputs](#11-blame-the-tool-before-auditing-your-inputs) | Check your prompt, data and config first |

---

## 1. Report ≠ state

**Symptom.** "Tests pass." "200 closed, 0 failures." "Migration complete." The executor
(a subagent, a coding agent, your own script) reports what it believed it was doing.

**Why it happens.** The report is produced by the same process that did the work, from its own
counters and intentions. It never re-reads the world. A script that counts its own successes
can only say that the requests it *sent* succeeded, not that it sent the *right* ones, or all of them.

**Scenarios.**
- A batch script lists a paginated endpoint with no tie-breaker, collects 225 rows, filters,
  and sends 200 close requests. It prints `closed 200, failures 0`. The listing had 23 duplicates and
  21 gaps: 177 of 198 targets were closed and 21 stayed open.
- An agent says tests are green. No test command was ever run in the session; the claim was an inference from reading the diff.
- An agent "fixes" a failing test by editing the test.

**Countermeasure.** After any batch write, **re-read the source of truth with a different
query** and count from that. Never add up what the executor says it did. Reconcile
enumerations against the total the endpoint declares, and dedupe by id.
Ask for the command and its output, not the sentence.

**Demo.** [`examples/01-report-vs-state`](examples/01-report-vs-state)

## 2. Unchecked counted as checked

**Symptom.** A quality number that looks great: "0 unsupported claims", "68% clean".

**Why it happens.** "I found no problem" and "I could not look" both produce an empty list of
problems. If the denominator includes things that were never checked (or could not be), absence of
failures is promoted to success.

**Scenarios.**
- A document corrected in the last round shows "0 unsupported" because nobody re-audited it.
- Sources that return 403 show "6 unsupported" or "0 unsupported", when the honest label is *not verifiable*.
- Documents with no sources at all are reported as having "0 bad claims". A published "68% clean" was really 64%: four pieces with no sources had been counted clean.
- Cells marked "verified" with a null source URL and the note "general knowledge": the model's memory dressed up as verification, inflating coverage several-fold.

**Why fixing the code isn't enough.** The report format has to show the cases differently, or
the same mistake returns in the next summary. Fixing it in the code does not fix it in the head.

**Countermeasure.** Tri-state (or four-state) results: `verified-ok`, `failed`, `not verifiable`,
`not re-checked`. State the denominator in every summary. `0/0` and "empty folder, no failures" must
fail. A verification without evidence (URL, hash, command output) is an opinion; make the
consumer require it, because a prompt alone is not enough.

**Demo.** [`examples/02-unchecked-is-not-ok`](examples/02-unchecked-is-not-ok)

## 3. The literal-match verifier

**Symptom.** A check built on `contains("some string")` gives the wrong verdict, in either direction.

**Why it happens.** You search for how you *think* the thing is written. Real artifacts have
attributes, escaping, typographic quotes, markdown links, comments, and, above all, the
**definition and the use of the same name in the same file**.

**Scenarios.**
- Checking whether a card has a styling class by searching the rendered HTML for the class name.
  The stylesheet shipped with every card contains the rule, so the check is always "present". Three
  tests in one session had inverted verdicts. One production smoke test reported "no photo" for a
  correctly flat card.
- Searching `<br>` literally never matches `<br data-id="…">`: the check *forgives*. Counting `<video` also counts
  mentions inside comments: 12 where there were 10. Searching `id="…"` also matches `data-id="…"`.
- Accusing a model of inventing a passage that was word for word in the source: the source had a markdown link bracket the quote did not.
- A guard written to forbid some constructs flagged its own comments.
- A flag in `--help` output, a key in an example config file, or a constant in its own `enum`: the name appears in the definition, so grepping for it "finds" the use.

**Countermeasure.** Check presence against the **element**, not the string
(`class="card skin-night"`, tokenized), after removing regions that only *mention* it.
Compare text **normalized** (links reduced to their text, quotes and dashes folded, accents and
punctuation set aside). A guard should look at what is **published**. And if a check is only one-directional
(it can detect the failure but its green proves nothing), **say so in its output**.

**Demo.** [`examples/03-literal-match`](examples/03-literal-match)

## 4. A verifier never seen failing

**Symptom.** Everything comes out as expected: all green. Which looks exactly like "nothing
actually ran".

**Why it happens.** A checker you have only seen pass is untested, not trusted. And a test where every
result matches your expectation cannot tell "works" from "never reached the code".

**Scenarios.**
- `npm run check 2>&1 | grep -E 'errors|warnings'` printed `0 warnings` and was read as clean. The missing line said `1 error` in the **singular**; the pattern could never match it. CI caught it. A narrow filter turns a failure into silence, and silence reads as success.
- Verifying an SSRF-style guard: four internal targets all returned HTTP 400, exactly what the guard should return. The control (a request *without* credentials, which must give 401) also returned 400. A host-validation layer was rejecting everything before the guard saw it. **Right result, wrong reason.**
- A tool that "terminates successfully" while having processed 2 of 13 files because it swallowed stdin in a loop: the exit code said all good.

**Countermeasure.** Run every verifier once on a case that **must fail** before believing
its green. Always include a control that should fail *differently* (a different status, a different
message). Probe the opposite direction as well: check that what should keep working still works (a guard that blocks too much also fails). Decide pass/fail from the **exit code or the whole output**, never from a `grep` you invented. If you filter, the filter must include the failure's shape.

**Demo.** [`examples/04-filter-cannot-fail`](examples/04-filter-cannot-fail)

## 5. Partial view read as the whole

**Symptom.** A confident statement about *absence* or *shape* ("there is no time series", "this never
decreases", "it plateaued") built from a slice.

**Why it happens.** The slice is invisible in the result. The query ran, its number is honest;
what's wrong is the cut (first page, old copy, truncated run, three samples).

**Scenarios.**
- A paginated request returned 100 rows of 9,000, ordered newest-first, so each entity appeared exactly
  once. "Only the latest reading is stored", concluded and tabulated. There was a daily series of 5-24 points per entity.
- A local database copy stops at some date. "There are zero rows" was published; production had them. **Existence claims survive an old copy, absence claims do not.** The same mistake was repeated the next day on the same entity, even though a note warned about it: a written warning does not protect if the check isn't on the path.
- A run was cut for memory at its peak and described as "grows with frames". On a bigger machine, it peaks and then falls. Cut for safety was fine; "it never comes down" was not.
- Three flat readings declared "it has stabilized". Two minutes later it was still falling.
- Three "independent" repetitions came back byte-identical: the harness fixed the seed. Repeating is not sampling; to measure stability you must vary the source of variation.
- A single benchmark run taken as the figure for a site: re-running three times gave other numbers.
- A cause seen where there was only small n: 5 of 9 failures shared a name prefix; rerun, all 9 succeeded. It was variance. The fix differs (retry vs refuse).

**Countermeasure.** Before concluding from a response, look at `total`/`last_page`. If
`len(data) == per_page` you have seen the first page. Follow every page, dedupe by id, reconcile with the declared total, and **throw if it doesn't add up**. For a database that isn't production, check `max(created_at)` *of that table* before affirming absence. For series: describe what you saw, name what's missing; a plateau must outlast the time it took to rise. Three runs and the median for any figure you will quote; vary the seed.

**Demo.** [`examples/05-partial-view`](examples/05-partial-view)

## 6. The instrument doesn't measure what you think

**Symptom.** A clean, attributed, reproducible, wrong number. Often it is wrong *in the
direction the hypothesis predicted*, so nobody doubts it.

**Why it happens.** The *method* can be impeccable on an instrument that doesn't measure that.

**Scenarios.**
- `grep` in a shell was a wrapper function that honored ignore files: it "searched" 1,250 files while believing it searched 24,000, in 11 ms. Impossible disk speed; more work finishing faster than less work was the tell. `type grep` showed it.
- Comparing two transcripts position by position (`zip`) scored 7% similarity; one inserted word shifted everything. With an alignment-aware diff: 88%. The text did not change; the instrument did.
- Checking a continuous channel with strict equality (`== 0`, `== 255`): the decoder emits 254 and 1. The *metric* was also wrong: "% of fully transparent pixels" measures how much background there is, not cutout quality. A second instrument (an image on a checkerboard) contradicted the number.
- A page weight summed inside async handlers read before they resolved: the same page measured 761, 230, 101 and 724 KB.
- Two clocks: wall time included ~2 s of tool startup, compared against the tool's own internal timer. "More threads is slower" was a startup artifact.
- A system metric read in the wrong unit: 167% CPU is 1.7 of 14 cores, not "the machine is saturated".
- A hardware-info query reported the textbook value for a feature being off. The feature was on; a second tool said so. The wrong value was exactly what the hypothesis predicted, and that is why auditing stopped.
- A transcriber that merges a repeated phrase into one long word "matched" the script perfectly because it ate the repetition.
- A decoder hallucinated at a segment boundary; the supposed defect in the material belonged to the tool.
- `tail -N` in a pipe buffers all output until close: the log looked dead; `pgrep -f <pattern>` matches itself; a download command warned it ignored a flag and fetched 2 of 3 files with no error.

**Countermeasure.** Before quoting a number, check *what ran* (`type X`, the service config rather
than the shell's, the real arguments). Run an **internal-coherence check** (more work must cost more time).
When a tool reports a defect in the material, first rule out that the tool invented it: re-measure the
isolated stretch and cross-check with a second instrument that does not share its assumptions. When a
measurement will trigger an expensive action: **two independent instruments, or none.** If one gives the
number you expected, be *more* suspicious, not less. Prove a comparator with two inputs you know
are identical except for one insertion.

**Demo.** [`examples/06-comparator`](examples/06-comparator)

## 7. Moving or contaminated yardstick

**Symptom.** Quality "improves" between rounds without the system changing; a result gets better
after you tuned the checker.

**Why it happens.** Adjusting a verifier after seeing results is fitting, not measuring. And a
sample used to write the rules is no longer a measurement.

**Scenarios.**
- A verifier was adjusted after looking at outputs, and the same item moved from 75% to 60% "fidelity" with the system untouched.
- 40 items were measured at 27% errors, the rules were fixed by looking at those same 40, and re-measuring on them gave 12%. A fresh holdout gave 10%; the next round 15%: not a regression, since that round also checked fields that were previously barely measured. With n=40, 4 and 6 errors can't be told apart.
- A single sample (cold start) broke a range-based pass criterion while the **median did not move**. Deleting it as an "obvious outlier" and keeping only the criterion would both have been wrong.

**Countermeasure.** Freeze the bar *before* measuring in writing. If it moves, re-measure everything from scratch. After a sample guided a fix, it stops counting: new holdout, documented seed, no overlap. Don't delete an outlier; keep the raw value, report the failed criterion, fix the **protocol** (a discarded warm-up request), and check whether the median moved. Range criteria are sensitive to one sample; medians are not.

## 8. Same name, different quantity

**Symptom.** A big difference between two things that disappears when you read the definitions.

**Scenarios.**
- Sizing a gap with the population where the problem *shows* (475 targets "with no attributed clicks") instead of where the fix can *act* (24 that had a link at all): twenty times smaller. The control group (where the problem shouldn't exist) showed the same rate, so the cause was upstream.
- A conversion rate attributed to a page when it belonged to the **traffic**: one page received a campaign burst from a social ad, the other cold search traffic. A rate belongs to the page × source pair. Split by referrer and week; two tells: it starts and ends with a campaign, and social on one side, search on the other.
- Platform A "engagement" 7.8× platform B's, but one formula adds shares and saves and the other doesn't.
- A cost split grouped by the column that says *which route a call took* rather than *who pays*: "real money" overstated 19× because the route column was inherited from another screen.
- A metric whose **definition changed mid-series** while the history was not recomputed. Nothing looks broken; "before vs after" measures partly the change of definition.
- A study dated by its title or publication date while its data came from the previous period (the footnote said so).
- A scroll-percentage compared across pages of very different length.
- A claimed "missing image size attributes → layout shift" while containers already reserve space and the images are out of flow: counted where the symptom *appears* (the markup) and judged what the stylesheet decides.

**Countermeasure.** Before comparing: what is the numerator, denominator, formula and period of each side? Does the denominator contain only cases the proposed fix can change? Does the axis I group by answer *my* question, or the question of the screen I copied it from? Is the date the date of the **data**? Did the definition change inside the window?

## 9. Silence is not success

**Symptom.** An empty log, an empty artifact, a 200 with fallback content, a missing error: read as "all fine".

**Why it happens.** The channel that should have carried the signal may be dead.

**Scenarios.**
- A job log written only on failure, so "empty = good". The script died on a parse error before its first line. For days: the instrument said "all fine" while drift accumulated. The monitor inherited the same blind spot as the failure.
- A probe rendered 15 byte-identical black frames and a 38 KB video for 450 frames. The tempting verdict was "this platform renders these blocks black". Cause: the block was installed but never referenced from the entry file. A scaffold was rendered, not the block. Tells: **bytes per frame** and **number of distinct frame hashes**.
- A dry-run said "would render 146, skipped 0"; the real run skipped all 146 because the dry-run validated data but not that the browser existed.
- A mid-flight identifier (signed URL, token, cursor) reused after a restart returned HTTP 200 with fallback content.

**Countermeasure.** The witness that something ran cannot live inside the thing that runs. Use a
**positive heartbeat** (touch a file *always*; alarm if it's stale) or the supervisor's own status (exit code of the scheduler,
service state). Errors-only logs say *what* failed, never *whether it ran*. Suspiciously small or uniform artifacts are a
sign that what you expected didn't execute. Verify a component is *wired* before judging it. A dry run must validate environment, not only data.

## 10. Wrong moment, wrong version

**Symptom.** A reading is accurate for a state that isn't the one you're asking about.

**Scenarios.**
- Classifying published items by reading the working repository **as it is today**, while projects keep being edited. A published item was filed under its current look, not the one that shipped. The excluded cases were not random either: the strongest counterexample was dropped because the mapping didn't recognize its folder. If the excluded all point one way, the exclusion *is* the result.
- Comparing "at the same age" using a timestamp that was the **upload of a draft**, not the publication; a humanly finished step occurred 14 hours later. The tell was a missing snapshot in a regular series: a gap is a clue about the object, not noise.
- Declaring a deployment broken before it finished; a count of zero and a premature count look the same. Then the reverse: one old response arrived *after* a new one while containers were swapping. One reading after a deploy proves nothing, for or against.
- Reading back right after an update returned a cached copy and "the change didn't apply" nearly led to undoing something that was fine.
- A "prerequisite" assigned as pending after inferring the state of an account ("new channel, so it won't have the feature") without opening the page that shows it. An account's state is data, not an inference.
- A changelog note about a gate that "slowed renders" presented as the main argument for an upgrade; measured on the actual invocation, no difference. A changelog describes the effect on the author's load, not yours.
- A document cited as having settled something it never mentions: it fixed the render path, not the delivery resolution.

**Countermeasure.** Take the property from **what was published** (the deliverable, a frame,
the snapshot of the time), not from the live working copy. Check that t=0 is the event you think
it is. After a deploy: confirm completion by deploy state or the running image tag, then repeat the read until
several agree. After an update: leave margin or verify by a different path. Before citing a source
as settled: does it talk about what I'm deciding? Before assigning a task about an account: open
the screen that shows its state, or write it as "not checked".

## 11. Blame the tool before auditing your inputs

**Symptom.** The result got worse and the first explanation is "the model/tool is worse".

**Why it happens.** The tool is the opaque part, so it's the comfortable culprit. The prompt, the
tools and the data are yours, and they explain more often.

**Scenarios.**
- Test data typed from memory instead of read from the source: two URLs that did not exist (one redirected to the home page, the other 404). The reader returned the home page. Three chained conclusions followed, all false: the reader is worse than a competitor, a site blocks us, a prior measurement is invalid.
- Five times in one session, the cause was what was *given* to the system (the catalogue not provided, a wrong mapping, the wrong contract, a reader turned off).
- Contradictory runs of 5, 3, 3, 0, 0, 0 findings called "variance". The first zero had a known cause (the extractor returned 0 characters) and the rest were attributed to it without checking. With n=1 per cell you can declare neither variance nor its absence.
- A change attributed to a **version** when it was an environment variable in the **service** configuration. `env | grep` in the shell was empty and gave a false assurance.

**Countermeasure.** Test data comes from the file, the database or the source, never from memory.
Before blaming a tool for not reading a page, check the page exists (a status-and-redirect request costs one second).
Before declaring variance, confirm all runs had the same tools working; n≥3. Before attributing to a
version, read the service config, not the shell's.
