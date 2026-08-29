# Decisions

Rulings that outlive the conversation that produced them. The registration
backend keeps its own log in `nasa-backend/docs/DECISIONS.md`; entries here are
specific to this repository, and cross-reference it where a rule is shared.

---

## F1 — A truncated tail is not a result

**Corollary to D15 in `nasa-backend/docs/DECISIONS.md`**, which established that
a test whose data cannot distinguish pass from fail is not a test, and that the
way to prove otherwise is to mutate the code and watch it go red.

D15 is about whether a test *can* fail. This is about whether anyone *saw* that
it did.

**The rule: "all green" is a claim about a full run. If the full output was not
read, the run has no result yet — not a provisional one, and not a good one.**

In practice:

- Do not report a status from `| tail -n`, a `grep` for `passed`, or the last
  screen of a long run. Playwright's list reporter prints per-test progress and
  then a summary; a tail wide enough to show the summary can still be too narrow
  to show the failure list directly above it.
- Redirect long runs to a file and read the summary line **and** the failure
  block. `npm run test:e2e > /tmp/e2e.txt 2>&1; echo "exit=$?"` then read the
  file.
- **Trust the exit code over any text you skimmed.** It cannot be truncated.
- "Skipped" is not "passed". The integration suite in the backend repo prints
  this itself when Docker is absent, and it is right to: unverified is a third
  state and it must be reported as one.

### What happened

Phase 4 of this rebuild reported "all green" twice from `tail` output. The real
result at the time was **8 failed, 130 passed**. Both failures were mine and
both were real — a `.sr-only` class that was never defined in this project, so
eight step titles rendered as visible text and pushed `/register` 203px past a
390px viewport; and focus being stolen from the field a 400 had just jumped to.
Neither was caught by the reports; both were caught later by capturing the whole
run to a file.

Disclosing the error afterwards was necessary but is not the fix. The fix is
that the check is only as good as the reading of it, and a fast partial read of
a slow suite is a false report waiting to happen. The cost asymmetry is the
argument: reading full output costs seconds, and a wrong "green" costs whatever
ships behind it.

### Why this is written down rather than remembered

The failure mode is not ignorance — the rule is obvious once stated. It is that
a long run is tedious to read and the summary line is right there. It recurs
under exactly the conditions that make it most expensive: a big suite, late in a
task, when everything is expected to pass.
