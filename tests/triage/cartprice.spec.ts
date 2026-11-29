import { AppConstant } from '../../constants/AppConstant';
import { test } from '../../fixtures/baseFixtures';
import { registerHooks } from '../../hooks/hooks';

const { backpack } = AppConstant.PRODUCT;

registerHooks();

/**
 * Corrected version of the spec from the flaky-test pull request.
 *
 * What changed, in one line each:
 * - The two tests are independent: no serial mode, no shared variable. Each one starts from the saved
 *   standard_user session and builds the cart it needs, so either can run alone, in any order, in parallel.
 * - Login comes from the session fixture, not from typing credentials in each test.
 * - No hard wait and no `force`: Playwright waits for the element, and the assertions wait for the page.
 * - Assertions read the page (`toHaveText`), never a copied value, and every action has a check after it.
 * - The product is chosen by name, not by its position in the list or an XPath.
 */
test.describe('triage: cart and checkout price', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.verifyLoaded();
  });

  test(
    'Verify adding a product puts exactly one item in the cart',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      await inventoryPage.addToCart(backpack.name);

      await inventoryPage.verifyCartCount(1);
      await inventoryPage.verifyShowsRemoveButton(backpack.name);
    },
  );

  test(
    'Verify the cart shows the product price and checkout can be started',
    { tag: '@regression' },
    async ({ inventoryPage, cartPage, checkoutPage }) => {
      await inventoryPage.addToCart(backpack.name);
      await inventoryPage.open_cart();

      await cartPage.verifyItems([backpack.name]);
      await cartPage.verifyPrices([backpack.price]);

      await cartPage.startCheckout();
      await checkoutPage.verifyInformationPageDisplayed();
    },
  );
});
