import { AppConstant } from '../../constants/AppConstant';
import { test } from '../../fixtures/baseFixtures';
import { registerHooks } from '../../hooks/hooks';

registerHooks();

test.describe('access control', () => {
  test.use({ role: 'anonymous' });

  test(
    'Verify logged out visitor is redirected from a protected page to the login form',
    { tag: '@smoke' },
    async ({ inventoryPage, loginPage }) => {
      await inventoryPage.goto();
      await loginPage.verifyLoginPageDisplayed();
      await loginPage.verifyErrorMessage(AppConstant.ACCESS_DENIED_MESSAGE);
    },
  );
});
