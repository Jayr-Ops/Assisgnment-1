import { expect } from '@playwright/test';

import { AppConstant } from '../constants/AppConstant';
import { CommanMethod } from '../utils/CommanMethod';
import { BasePage } from './basepage';

export interface CheckoutInfo {
  readonly FirstName: string;
  readonly LastName: string;
  readonly PostalCode: string;
}

/** Covers the three checkout screens: your information, overview, and completion. */
export class CheckoutPage extends BasePage {
  // Step one: your information
  readonly first_name_input = this.page.getByPlaceholder('First Name');
  readonly last_name_input = this.page.getByPlaceholder('Last Name');
  readonly postal_code_input = this.page.getByPlaceholder('Zip/Postal Code');
  readonly continue_button = this.page.getByRole('button', { name: 'Continue' });
  readonly error_message = this.byTestId('error');

  // Step two: overview
  readonly item_names = this.byTestId('inventory-item-name');
  readonly subtotal = this.byTestId('subtotal-label');
  readonly total = this.byTestId('total-label');
  readonly finish_button = this.page.getByRole('button', { name: 'Finish' });

  // Step three: complete
  readonly complete_header = this.byTestId('complete-header');

  async goto(): Promise<void> {
    await this.page.goto(AppConstant.CHECKOUT_STEP_ONE);
  }

  async enterFirstName(value: string): Promise<void> {
    await CommanMethod.textbox_fill(this.first_name_input, value);
  }

  async enterLastName(value: string): Promise<void> {
    await CommanMethod.textbox_fill(this.last_name_input, value);
  }

  async enterPostalCode(value: string): Promise<void> {
    await CommanMethod.textbox_fill(this.postal_code_input, value);
  }

  async fillInformation(info: CheckoutInfo): Promise<void> {
    await this.enterFirstName(info.FirstName);
    await this.enterLastName(info.LastName);
    await this.enterPostalCode(info.PostalCode);
  }

  async click_continue(): Promise<void> {
    await CommanMethod.click_element(this.continue_button);
  }

  async click_finish(): Promise<void> {
    await CommanMethod.click_element(this.finish_button);
  }

  async verifyErrorMessage(message: string): Promise<void> {
    await expect(this.error_message).toContainText(message);
  }

  async verifyInformationPageDisplayed(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout-step-one\.html$/);
  }

  async verifyFieldValues(info: CheckoutInfo): Promise<void> {
    await expect(this.first_name_input).toHaveValue(info.FirstName);
    await expect(this.last_name_input).toHaveValue(info.LastName);
    await expect(this.postal_code_input).toHaveValue(info.PostalCode);
  }

  async verifyOverviewPageDisplayed(): Promise<void> {
    await expect(this.page).toHaveURL(/checkout-step-two\.html$/);
  }

  async verifyOverview(itemName: string, itemPrice: number): Promise<void> {
    await expect(this.item_names).toHaveText([itemName]);
    await expect(this.subtotal).toHaveText(`Item total: ${CommanMethod.format_price(itemPrice)}`);
    await expect(this.total).toContainText('Total: $');
  }

  async verifyOrderComplete(): Promise<void> {
    await expect(this.complete_header).toHaveText(AppConstant.ORDER_COMPLETE_MESSAGE);
  }
}
