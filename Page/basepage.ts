import { expect, type Locator, type Page } from '@playwright/test';

import { CommanMethod } from '../utils/CommanMethod';

/** Parts every Sauce Demo page shares: the page itself and the cart icon in the header. */
export abstract class BasePage {
  readonly cartLink: Locator;
  /** Absent from the DOM (not just hidden) while the cart is empty. */
  readonly cartBadge: Locator;

  constructor(protected readonly page: Page) {
    this.cartLink = this.byTestId('shopping-cart-link');
    this.cartBadge = this.byTestId('shopping-cart-badge');
  }

  /** Sauce Demo marks elements with `data-test`, which getByTestId does not read by default. */
  protected byTestId(id: string): Locator {
    return this.page.locator(`[data-test="${id}"]`);
  }

  async open_cart(): Promise<void> {
    await CommanMethod.click_element(this.cartLink);
  }

  async verifyCartCount(count: number): Promise<void> {
    if (count === 0) {
      await expect(this.cartBadge).toHaveCount(0);
    } else {
      await expect(this.cartBadge).toHaveText(String(count));
    }
  }
}
