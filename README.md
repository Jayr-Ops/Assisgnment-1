# Playwright QA framework

A Playwright and TypeScript (strict) framework that tests three public apps from one codebase: Sauce Demo (web shop, several user roles), Restful-Booker (REST API) and TodoMVC (a second web app). Which app runs is decided by configuration, not by copying code.

## Status

The framework has 16 Sauce Demo tests (9 core, 5 problem user defects, 2 from the triage), 12 API tests and 4 TodoMVC tests, 32 in total. Part 5, the GitHub Actions workflow, is also written.

## Setup in under 5 minutes

You need Node 18 or newer.

```bash
npm install
npx playwright install chromium
cp .env.example .env          # Windows: copy .env.example .env
npx playwright test --grep @smoke
```

The .env file is ignored by Git. It holds the address and login of each app. The values in .env.example are the public demo logins, so the defaults work as they are. In CI the same names come from the repository settings.

## Running tests

```bash
npx playwright test                                       # everything
APP=todomvc npx playwright test                           # one app: saucedemo, booker or todomvc
APP=saucedemo,booker npx playwright test                  # several apps
npx playwright test --project=todomvc-ui                  # one project: saucedemo-ui, booker-api or todomvc-ui
npx playwright test --project="*-ui"                      # all browser tests (use "*-api" for all API tests)
npx playwright test --grep @smoke                         # by tag (use @regression for the rest)
APP=booker npx playwright test --grep @smoke              # app and tag together
npx playwright test tests/saucedemo/problemuser.spec.ts   # by role, see below
npx playwright test tests/saucedemo/checkout.spec.ts      # one file
npx playwright test --project=saucedemo-ui --headed --workers=1   # watch a browser run, add SLOW_MO=500 to .env to slow it down
npx playwright test --repeat-each=5 --workers=4           # reliability check
npx playwright test --list                                # show what would run, without running it
npx playwright show-report                                # open the HTML report
npx tsc --noEmit && npx eslint . && npx prettier --check .   # code checks: types, lint, format
```

To set APP on Windows, use $env:APP="todomvc"; npx playwright test in PowerShell, set APP=todomvc&& npx playwright test in cmd, or put APP=todomvc in .env.

Project names are the app name plus its kind: saucedemo-ui, todomvc-ui and booker-api.

Roles work like this. A Sauce Demo test starts as standard_user and is already logged in. A spec changes that with test.use({ role: 'problem_user' }) or test.use({ role: 'anonymous' }) for no session. Each role has its own spec file, and the roles of every app are listed in config/apps.ts.

## CI

The workflow is .github/workflows/ci.yml. A quality job runs the type check, lint and format check, and then the test job runs Playwright.

Pull requests to main run the @smoke tests of every app. A nightly run at 20:30 UTC (02:00 in India) runs everything. You can also start it by hand from the Actions tab and choose the suite and the app. Ticking Reliability run there runs everything five times with four workers and no retries, which is what docs/RELIABILITY.md asks for.

On CI the config uses 2 retries and 2 workers. npm packages are cached by setup-node, and the Playwright browser is cached with actions/cache, both keyed by package-lock.json. Every run uploads the HTML report as an artifact for 14 days, with the traces and screenshots of failed tests inside it. A failed run also uploads the raw test-results and screenshot folders. Unzip the report and open it with npx playwright show-report followed by the folder.

Before the first run, add three repository secrets under Settings, Secrets and variables, Actions: SAUCEDEMO_PASSWORD, BOOKER_USERNAME and BOOKER_PASSWORD. The values are in .env.example. The addresses are optional repository variables (SAUCEDEMO_BASE_URL, BOOKER_BASE_URL, TODOMVC_BASE_URL) and default to the public demo sites. Pull requests from forks do not get secrets, so run those from a branch in the same repository.

Evidence of a green run:
[run #1](https://github.com/Jayr-Ops/Assisgnment-1/actions/runs/46268158882/job/141362823282)

![Green CI run](docs/ci-green-run.png)

## Layout

```
.github/       workflows/ci.yml, dependabot.yml
config/        env.ts (reads .env), apps.ts (typed description of each app)
constants/     fixed values: paths, messages, status codes, timeouts
Page/          page objects: locators, actions and their checks
api/           Restful-Booker client and Zod response schemas
fixtures/      typed fixtures: page objects, one login per role per worker, API client, test data
hooks/         console logging and a screenshot on failure
utils/         small helpers (JsonReader, CommanMethod, BookingData, ScreenshotHelper)
testdata/      JSON test data
tests/
  saucedemo/   Sauce Demo specs
  triage/      the corrected spec from the flaky test review, part of saucedemo-ui
  booker/      API specs (*.api.spec.ts)
  todomvc/     TodoMVC specs
docs/          TRIAGE.md, RELIABILITY.md, AI_USAGE.md, ci-green-run.png
```

## Design decisions

Apps are data, not code. config/apps.ts describes each app: its kind, base URL, roles, tags and spec folder. playwright.config.ts builds one Playwright project per selected app from that list, and nothing else in the framework names an app, so adding one does not touch the others.

Only the selected app needs settings. Each app reads its own .env values only when it is asked, so APP=todomvc runs without any Sauce Demo or Restful-Booker variables.

No secrets in the repository. Addresses and logins come from .env or the environment through one function that stops with a clear message when a value is missing.

One login per role per worker. A worker level fixture logs in through the real form once and saves the session. Every test then gets a fresh browser seeded from it, so tests stay isolated and parallel but only the first pays for a login.

No fixed waits. There is no waitForTimeout anywhere. Assertions wait for what they check, and the slow performance_glitch_user gets a longer wait on one check only, never a higher global timeout.

Known defects stay visible. The problem_user tests assert the correct behaviour and are marked as expected failures with a note, so the suite stays green and each bug is still listed in the report.

API tests check shape as well as status. Every response is validated against a Zod schema, and the client returns raw responses so tests can assert status codes in the negative cases too.

API data cleans itself. The client remembers every booking it creates and the fixture deletes them after each test, even a failed one. Each booking has a unique last name, so tests never depend on data already on the shared service.

Evidence on failure. A trace and a screenshot are kept for failed tests, and retries are on in CI only.

## Adding a third app

Take an app called shop as the example.

1. Add SHOP_BASE_URL and any login values to .env.example, to your own .env, and to the env block of .github/workflows/ci.yml with a matching repository variable or secret.
2. In config/env.ts add a shopConfig object that reads them with requireEnv, using a getter for the address like the other apps.
3. In config/apps.ts add shop to AppName and an entry to APPS with its kind (ui or api), baseUrl, roles (empty when there is no login), tags and specs: ['shop/**/*.spec.ts']. The project, the APP=shop switch and the shop-ui project name now exist.
4. Create tests/shop/. Browser specs end in .spec.ts and API specs in .api.spec.ts. Tag each test @smoke or @regression and call registerHooks() (or registerApiHooks() for API) at the top.
5. Add page objects in Page/ (or a client and schemas in api/), fixed values in constants/, and JSON data in testdata/ with a method in utils/JsonReader.ts.
6. Add fixtures/shopFixtures.ts that extends Playwright's test with the page objects. If the app has a login, copy the session fixture from fixtures/baseFixtures.ts.
7. Run the code checks, then APP=shop npx playwright test --list, then run the tests.
8. Run it by project with npx playwright test --project=shop-ui, and add shop to the app choices of the manual run in the workflow. Pull request and nightly runs pick the new app up on their own.

## First run

These are the things to confirm on the first live run. For Sauce Demo, the selectors, the exact error messages and the five problem_user defects, which are my best guess about that account. For Restful-Booker, that a successful delete answers 201, that PUT or DELETE on an unknown id answers 405, that a wrong login answers 200 with a reason, and that a booking with missing fields is refused. For TodoMVC, the test ids todo-item, todo-title and todo-count, the Toggle Todo and Edit names, and the .destroy delete button.

If a test fails on the first run, compare the page or the response with these expectations before suspecting the framework.

## With more time

I would shard the nightly run across several jobs and merge the reports once the suite outgrows one machine, and publish the nightly report on GitHub Pages instead of as a download. I would send a message to a team channel when the nightly run fails and track the pass rate over time. I would fill docs/RELIABILITY.md with the live numbers and add the AI usage note. I would pull the product list from the page instead of keeping prices in AppConstant, with a check that fails when the app changes them. And I would add visual checks of the checkout pages and an accessibility scan with axe on each page.
