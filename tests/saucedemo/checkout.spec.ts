import { AppConstant } from '../../constants/AppConstant';
import { test } from '../../fixtures/baseFixtures';
import { registerHooks } from '../../hooks/hooks';
import { JsonReader } from '../../utils/JsonReader';

const { Customer } = JsonReader.checkout_details();
const { backpack } = AppConstant.PRODUCT;

registerHooks();

test.describe('cart and checkout', () => {
  // Each test builds its own cart through the UI; storageState gives every test a clean context.
  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(backpack.name);
    await inventoryPage.open_cart();
    await cartPage.verifyItems([backpack.name]);
  });

  test(
    'Verify user completes a purchase end to end',
    { tag: '@smoke' },
    async ({ cartPage, checkoutPage }) => {
      await cartPage.startCheckout();
      await checkoutPage.fillInformation(Customer);
      await checkoutPage.click_continue();
      await checkoutPage.verifyOverview(backpack.name, backpack.price);

      await checkoutPage.click_finish();
      await checkoutPage.verifyOrderComplete();
      await checkoutPage.verifyCartCount(0);
    },
  );

  test(
    'Verify checkout form rejects missing details one field at a time',
    { tag: '@regression' },
    async ({ cartPage, checkoutPage }) => {
      await cartPage.startCheckout();

      await test.step('nothing entered', async () => {
        await checkoutPage.click_continue();
        await checkoutPage.verifyErrorMessage(AppConstant.FIRST_NAME_REQUIRED);
      });

      await test.step('first name only', async () => {
        await checkoutPage.enterFirstName(Customer.FirstName);
        await checkoutPage.click_continue();
        await checkoutPage.verifyErrorMessage(AppConstant.LAST_NAME_REQUIRED);
      });

      await test.step('first and last name only', async () => {
        await checkoutPage.enterLastName(Customer.LastName);
        await checkoutPage.click_continue();
        await checkoutPage.verifyErrorMessage(AppConstant.POSTAL_CODE_REQUIRED);
      });

      // None of the failed attempts may have advanced the flow.
      await checkoutPage.verifyInformationPageDisplayed();
    },
  );
});
