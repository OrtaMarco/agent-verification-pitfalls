<!-- Paste everything below into your CLAUDE.md / AGENTS.md. CC BY 4.0, Marco Orta. Spanish: CHECKLIST.es.md -->

## Verifying work (yours or delegated)

Report what you **checked**, not what you **did**. For every claim, show the command and a trimmed output.

1. **Re-read state, don't sum reports.** After any batch write, query the source of truth again and count from that. A script's "N done, 0 failures" is not evidence.
2. **Three states, never two.** `verified OK` / `failed` / `not checked or not checkable`. "Not checked" is never "OK". Every summary names its denominator; `0/0` is an error, not a pass.
3. **Two instruments, or none,** before an expensive action or a figure you will quote. A value that matches what you expected is a reason to doubt, not to relax.
4. **See your verifier fail first.** Run each check once on a case that MUST fail. Add a control that should fail *differently* (right result for the wrong reason is still wrong). Also check what must keep working.
5. **Decide pass/fail from the exit code or the full output,** never from a `grep` you invented. A filter must include the shape of failure (singular/plural, case).
6. **Search the element, not the string.** If the artifact contains both the definition and the use of a name (CSS, `--help`, config samples), searching the name finds the definition. Compare text normalized.
7. **A partial view is not the whole.** If `len(data) == per_page`, you saw page one. Reconcile with the declared total, dedupe by id, and say what you did not see. Absence claims need a complete read of a current source.
8. **Check what actually ran.** `type X` before quoting a time for a generic command; read the service's config, not the shell's. More work must cost more time; if not, you measured something else. Suspiciously small or uniform output means it didn't run.
9. **Freeze the bar before measuring.** If you tune the checker or the rules after seeing results, re-measure everything on a fresh sample. Repeating is not sampling: vary the seed; n≥3; median.
10. **Compare like with like.** Same definition, denominator, formula, period, instrument. A rate belongs to the page × source pair. Did the metric's definition change inside the window?
11. **Right moment, right version.** Take properties from what was published, not the live working copy. After a deploy, confirm it finished and repeat the read until several agree. A re-read right after an update may be cached.
12. **Silence is not success.** An empty error log can mean "never ran". Require a heartbeat the checked process doesn't control, or the supervisor's exit status.
13. **Audit your inputs before blaming the tool.** Test data comes from the source, never from memory; check the page/file exists before saying it can't be read.
14. **Facts about accounts and sources are data, not inferences.** Open the screen that shows the state; if you can't, write "not checked", not a task.

End every verification with: `VERDICT` · `CHECKED` (claim → command → evidence) · `NOT CHECKED` (and why) · `FAILED` · `VERIFIER SELF-TEST` (the case that had to fail, and failed).
