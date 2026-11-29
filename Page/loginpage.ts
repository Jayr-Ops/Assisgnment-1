import { expect } from '@playwright/test';

import type { Credentials } from '../config/env';
import { AppConstant } from '../constants/AppConstant';
import { CommanMethod } from '../utils/CommanMethod';
import { BasePage } from './basepage';

export class LoginPage extends BasePage {
  readonly username_input = this.page.getByPlaceholder('Username');
  readonly password_input = this.page.getByPlaceholder('Password');
  readonly login_button = this.page.getByRole('button', { name: 'Login' });
  readonly error_message = this.byTestId('error');

  async goto(): Promise<void> {
    await this.page.goto(AppConstant.LOGIN);
  }

  async login({ username, password }: Credentials): Promise<void> {
    await CommanMethod.textbox_fill(this.username_input, username);
    await CommanMethod.textbox_fill(this.password_input, password);
    await CommanMethod.click_element(this.login_button);
  }

  async verifyLoginPageDisplayed(): Promise<void> {
    await expect(this.username_input).toBeVisible();
    await expect(this.password_input).toBeVisible();
    await expect(this.login_button).toBeVisible();
    await expect(this.page).not.toHaveURL(/inventory/);
  }

  async verifyErrorMessage(message: string): Promise<void> {
    await expect(this.error_message).toContainText(message);
  }
}
