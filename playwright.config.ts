import { defineConfig, devices, type PlaywrightTestProject } from '@playwright/test';

import { type AppDefinition, selectedApps } from './config/apps';

/**
 * One Playwright project per selected app, built from `config/apps.ts`.
 * Project names are `<app>-<kind>` (saucedemo-ui, todomvc-ui, booker-api), so UI and API stay
 * separate projects and `--project=*-ui` or `--project=*-api` picks a whole kind.
 */
function toProject(app: AppDefinition): PlaywrightTestProject {
  // Trailing slash so an app served below a path (like /todomvc/) resolves './' correctly.
  const baseURL = app.baseUrl().replace(/\/?$/, '/');
  return {
    name: `${app.name}-${app.kind}`,
    testMatch: [...app.specs],
    metadata: { app: app.name, roles: app.roles, tags: app.tags },
    use:
      app.kind === 'ui'
        ? { ...devices['Desktop Chrome'], baseURL }
        : { baseURL, extraHTTPHeaders: { Accept: 'application/json' } },
  };
}

export default defineConfig({
  testDir: './tests',

  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if a test.only was left in the source code */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,

  /* Default budgets: a test gets 30 s, an assertion 5 s. Slow cases get a longer wait locally. */
  timeout: 30 * 1000,
  expect: {
    timeout: 5 * 1000,
  },

  /* On CI: failures become annotations on the pull request, `list` keeps the job log readable,
     and the HTML report is uploaded as an artifact. */
  reporter: process.env.CI
    ? [['github'], ['list'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    actionTimeout: 10 * 1000,
    navigationTimeout: 20 * 1000,
    /* Keep evidence of every failure */
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    /* Local debugging aid: SLOW_MO=500 in .env pauses 500 ms between browser actions so a human
       can follow along. Unset (the default, and always in CI) means full speed. */
    launchOptions: { slowMo: Number(process.env.SLOW_MO) || 0 },
  },

  /* All apps, or only those named in APP (for example APP=todomvc) */
  projects: selectedApps().map(toProject),
});
