import { test, type Locator } from '@playwright/test';
import { randomUUID } from 'node:crypto';

/** Small shared actions used by the page objects. Playwright's auto-waiting still applies. */
export class CommanMethod {
  static async textbox_fill(element: Locator, value: string): Promise<void> {
    await element.fill(value);
  }

  static async click_element(element: Locator): Promise<void> {
    await element.click();
  }

  static async select_option(element: Locator, value: string): Promise<void> {
    await element.selectOption(value);
  }

  static format_price(price: number): string {
    return `$${price.toFixed(2)}`;
  }

  /** `Lovelace` becomes `Lovelace-3f9a1c2e`: unique test data, so parallel tests never collide. */
  static unique(prefix: string): string {
    return `${prefix}-${randomUUID().slice(0, 8)}`;
  }

  /**
   * Mark the current test as documenting a known application defect.
   *
   * The test body asserts the CORRECT behaviour, so it fails today and `test.fail()` keeps the
   * suite green. When the bug is fixed the test starts passing, Playwright reports
   * "expected to fail but passed", and the marker can be removed.
   */
  static known_defect(id: string, description: string): void {
    test.fail(true, `${id}: ${description}`);
  }
}
