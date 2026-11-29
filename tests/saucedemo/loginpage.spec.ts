import { appConfig } from '../../config/env';
import { AppConstant } from '../../constants/AppConstant';
import { test } from '../../fixtures/baseFixtures';
import { registerHooks } from '../../hooks/hooks';
import { JsonReader } from '../../utils/JsonReader';

const login_data = JsonReader.login_details();

registerHooks();

test.describe('loginPage', () => {
  // These tests exercise the login form itself, so they start without a session.
  test.use({ role: 'anonymous' });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'Verify standard user logs in and lands on the product list',
    { tag: '@smoke' },
    async ({ loginPage, inventoryPage }) => {
      await loginPage.login(appConfig.user('standard_user'));
      await inventoryPage.verifyLoaded();
    },
  );

  test(
    'Verify invalid credentials show an error and stay on the login page',
    { tag: '@regression' },
    async ({ loginPage }) => {
      await loginPage.login({
        username: login_data.Invalid_Credentials.Username,
        password: login_data.Invalid_Credentials.Password,
      });
      await loginPage.verifyErrorMessage(AppConstant.INVALID_CREDENTIALS_MESSAGE);
      await loginPage.verifyLoginPageDisplayed();
    },
  );

  test(
    'Verify locked out user is refused with an explanatory error',
    { tag: '@regression' },
    async ({ loginPage }) => {
      await loginPage.login(appConfig.user('locked_out_user'));
      await loginPage.verifyErrorMessage(AppConstant.LOCKED_OUT_MESSAGE);
      await loginPage.verifyLoginPageDisplayed();
    },
  );
});
