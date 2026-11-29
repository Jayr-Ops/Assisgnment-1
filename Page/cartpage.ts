import { expect } from '@playwright/test';

import { CommanMethod } from '../utils/CommanMethod';
import { BasePage } from './basepage';

export class CartPage extends BasePage {
  readonly item_names = this.byTestId('inventory-item-name');
  readonly item_prices = this.byTestId('inventory-item-price');
  readonly checkout_button = this.byTestId('checkout');

  async startCheckout(): Promise<void> {
    await CommanMethod.click_element(this.checkout_button);
  }

  async verifyItems(names: string[]): Promise<void> {
    await expect(this.item_names).toHaveText(names);
  }

  async verifyPrices(prices: number[]): Promise<void> {
    await expect(this.item_prices).toHaveText(
      prices.map((price) => CommanMethod.format_price(price)),
    );
  }
}
