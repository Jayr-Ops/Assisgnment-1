import { appConfig } from '../../config/env';
import { AppConstant } from '../../constants/AppConstant';
import { test } from '../../fixtures/baseFixtures';
import { registerHooks } from '../../hooks/hooks';

registerHooks();

test.describe('performance glitch user', () => {
  test.use({ role: 'anonymous' });

  test(
    'Verify slow user can log in and shop despite the delayed login response',
    { tag: '@regression' },
    async ({ loginPage, inventoryPage }) => {
      await loginPage.goto();
      await loginPage.login(appConfig.user('performance_glitch_user'));

      // This user's login takes several seconds. Instead of raising the global timeouts or
      // sleeping, only this one check gets a longer budget, and it returns the moment the
      // page is ready.
      await inventoryPage.verifyLoaded(AppConstant.SLOW_LOGIN_TIMEOUT);

      await inventoryPage.addToCart(AppConstant.PRODUCT.backpack.name);
      await inventoryPage.verifyCartCount(1);
    },
  );
});
