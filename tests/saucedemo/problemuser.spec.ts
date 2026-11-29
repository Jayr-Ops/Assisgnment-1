import { AppConstant } from '../../constants/AppConstant';
import { test } from '../../fixtures/baseFixtures';
import { registerHooks } from '../../hooks/hooks';
import { CommanMethod } from '../../utils/CommanMethod';
import { JsonReader } from '../../utils/JsonReader';

const { Customer } = JsonReader.checkout_details();

registerHooks();

/**
 * problem_user ships with deliberate UI defects. Each test below asserts the CORRECT behaviour and
 * is marked with `known_defect`, so the suite stays green while the bug stays visible in the
 * report (annotation) and in this file. If a bug gets fixed, the test starts passing and
 * Playwright flags "expected to fail but passed" -- remove the `known_defect` line then.
 */
test.describe('problem user known defects', { tag: '@regression' }, () => {
  test.use({ role: 'problem_user' });

  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.verifyLoaded();
  });

  test('Verify every product shows its own image', async ({ inventoryPage }) => {
    CommanMethod.known_defect('PU-01', 'all products display the same image');
    await inventoryPage.verifyEachProductHasOwnImage();
  });

  test('Verify sorting reorders the product list', async ({ inventoryPage }) => {
    CommanMethod.known_defect('PU-02', 'choosing a sort option does not change the order');
    await inventoryPage.sortBy('za');
    await inventoryPage.verifyNamesOrder(
      AppConstant.PRODUCT_LIST.map((p) => p.name)
        .sort()
        .reverse(),
    );
  });

  test('Verify every product can be added to the cart', async ({ inventoryPage }) => {
    CommanMethod.known_defect('PU-03', 'the Add to cart button does not work for some products');
    for (const [index, product] of AppConstant.PRODUCT_LIST.entries()) {
      await inventoryPage.addToCart(product.name);
      await inventoryPage.verifyCartCount(index + 1);
    }
  });

  test('Verify a product can be removed from the cart again', async ({ inventoryPage }) => {
    CommanMethod.known_defect('PU-04', 'the Remove button does not work for some products');
    // Setup uses only the product assumed to work; the defect is in the removal under test.
    await inventoryPage.addToCart(AppConstant.PRODUCT.backpack.name);
    await inventoryPage.verifyCartCount(1);
    await inventoryPage.removeFromCart(AppConstant.PRODUCT.backpack.name);
    await inventoryPage.verifyCartCount(0);
  });

  test('Verify checkout form keeps what the user types in each field', async ({ checkoutPage }) => {
    CommanMethod.known_defect('PU-05', 'typing a last name overwrites or loses the entered values');
    await checkoutPage.goto();
    await checkoutPage.fillInformation(Customer);
    await checkoutPage.verifyFieldValues(Customer);
    await checkoutPage.click_continue();
    await checkoutPage.verifyOverviewPageDisplayed();
  });
});
