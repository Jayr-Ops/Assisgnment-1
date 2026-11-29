import { expect, type Locator } from '@playwright/test';

import { AppConstant } from '../constants/AppConstant';
import { CommanMethod } from '../utils/CommanMethod';
import { BasePage } from './basepage';

/** Values of the sort dropdown's options. */
export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

/** The product list shown after login. */
export class InventoryPage extends BasePage {
  readonly title = this.byTestId('title');
  readonly items = this.byTestId('inventory-item');
  readonly item_names = this.byTestId('inventory-item-name');
  readonly item_prices = this.byTestId('inventory-item-price');
  readonly item_images = this.items.getByRole('img');
  readonly sort_select = this.byTestId('product-sort-container');

  async goto(): Promise<void> {
    await this.page.goto(AppConstant.INVENTORY);
  }

  /** The product card whose name matches exactly. */
  private item(name: string): Locator {
    return this.items.filter({ has: this.item_names.getByText(name, { exact: true }) });
  }

  async addToCart(name: string): Promise<void> {
    await CommanMethod.click_element(this.item(name).getByRole('button', { name: 'Add to cart' }));
  }

  async removeFromCart(name: string): Promise<void> {
    await CommanMethod.click_element(this.item(name).getByRole('button', { name: 'Remove' }));
  }

  async sortBy(option: SortOption): Promise<void> {
    await CommanMethod.select_option(this.sort_select, option);
  }

  /** `timeout` is only passed for the slow user, whose login takes several seconds. */
  async verifyLoaded(timeout?: number): Promise<void> {
    await expect(this.title).toHaveText(AppConstant.PRODUCTS_TITLE, { timeout });
    await expect(this.items).toHaveCount(AppConstant.PRODUCT_LIST.length, { timeout });
  }

  async verifyNamesOrder(names: string[]): Promise<void> {
    await expect(this.item_names).toHaveText(names);
  }

  async verifyPricesOrder(prices: string[]): Promise<void> {
    await expect(this.item_prices).toHaveText(prices);
  }

  async verifyShowsRemoveButton(name: string): Promise<void> {
    await expect(this.item(name).getByRole('button', { name: 'Remove' })).toBeVisible();
  }

  async verifyShowsAddButton(name: string): Promise<void> {
    await expect(this.item(name).getByRole('button', { name: 'Add to cart' })).toBeVisible();
  }

  async verifyEachProductHasOwnImage(): Promise<void> {
    const sources = await this.item_images.evaluateAll((images) =>
      images.map((image) => image.getAttribute('src')),
    );
    expect(new Set(sources).size).toBe(AppConstant.PRODUCT_LIST.length);
  }
}
