import { test } from '@playwright/test';

import { ScreenshotHelper } from '../utils/ScreenshotHelper';

/** The same idea for API specs (`*.api.spec.ts`): logging only, because there is no browser. */
export function registerApiHooks(): void {
  // API tests have no browser, so no screenshot: the failure message carries the response body.
  // Playwright wants a destructuring pattern as the first argument, even an empty one.
  // eslint-disable-next-line no-empty-pattern
  test.beforeEach(({}, testInfo) => {
    console.log('executing =>', testInfo.title, '[api]');
  });

  // eslint-disable-next-line no-empty-pattern
  test.afterEach(({}, testInfo) => {
    console.log(testInfo.title, `test execution completed (${testInfo.status ?? 'unknown'})`);
  });
}

/**
 * Shared lifecycle hooks. Call `registerHooks()` once at the top of every spec file.
 *
 * (It is a function rather than a bare import because Node loads a module only once per worker,
 * so a plain `import '../hooks/hooks'` would register the hooks for the first spec file only.)
 */
export function registerHooks(): void {
  test.beforeAll(({ browserName }, testInfo) => {
    console.log('======================');
    console.log(`Test Execution started: ${testInfo.file} (${browserName})`);
    console.log('======================');
  });

  test.beforeEach(({ browserName }, testInfo) => {
    console.log('executing =>', testInfo.title, `[${browserName}]`);
  });

  test.afterEach(async ({ page }, testInfo) => {
    // Known-defect tests are expected to fail, so only unexpected outcomes are captured.
    if (testInfo.status !== testInfo.expectedStatus) {
      try {
        await ScreenshotHelper.capture(page, testInfo.title);
      } catch (error) {
        // A screenshot problem must never hide the real test failure.
        console.warn('Could not capture failure screenshot:', error);
      }
    }
    console.log(testInfo.title, 'test execution completed');
  });

  test.afterAll(({ browserName }, testInfo) => {
    console.log('========================');
    console.log(`Test Execution Completed: ${testInfo.file} (${browserName})`);
    console.log('========================');
  });
}
