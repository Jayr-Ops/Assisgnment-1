import type { Page } from '@playwright/test';

/** Saves a full-page screenshot into the `screenshot` folder. */
export class ScreenshotHelper {
  static async capture(page: Page, name: string): Promise<void> {
    const safeName = name.replace(/[^a-z0-9]+/gi, '_');
    await page.screenshot({ path: `screenshot/${safeName}.png`, fullPage: true });
  }
}
