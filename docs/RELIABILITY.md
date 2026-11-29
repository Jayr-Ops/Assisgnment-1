# Reliability

The challenge was to run the whole suite with npx playwright test --repeat-each=5 --workers=4, which runs five copies of every test, four at a time. The suite has 32 tests, so that makes 160 runs.

## Result

I ran it and all 160 passed. There were no failed tests and no flaky ones. Retries were off, because outside CI the config has none and the CI reliability option sets them to zero, so a flaky test would have shown up as a failure instead of being quietly retried.

One detail worth knowing. The five problem_user tests are marked as expected failures, and Playwright counts an expected failure as a pass. If one of them had passed on its own, the run would have reported it as an unexpected pass. So the clean result also confirms that those five defects really do show up on the site.

## Why I expected it to pass

I designed against the usual causes of flaky tests, and this is what I did about each.

Shared data on a public service. Every booking gets a unique last name and is deleted in the fixture's teardown, even when the test fails, so parallel copies never meet each other's data.

Login races. Each worker logs in once through the real form, and every test starts from that saved session in a fresh browser, so no test depends on order or on another test's cart.

Timing. There are no fixed waits. Assertions retry until the page is ready, and only the slow performance_glitch_user check gets a longer limit, on that one wait.

A sleeping free host. Restful-Booker can be slow on its first call, so only the login and the token fixture have long timeouts. A slow start does not turn into a failed test.

Equal prices. Two products cost $15.99, so the price sort test checks the prices and not the order of the names.

The flaky pattern from the review. The spec in the pull request is rewritten without shared state, hard waits or forced clicks, and lives in tests/triage/. The reasons are in TRIAGE.md.

## What this does not show

It is one run on one day. The demo sites are public and shared, so their speed changes, and Restful-Booker can be slow after it has been idle. The nightly run in GitHub Actions will show whether the result holds over time. If a test ever fails there only on the first call of a worker, I would raise the login timeout instead of adding a retry.
