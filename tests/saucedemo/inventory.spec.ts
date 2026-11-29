import { AppConstant } from '../../constants/AppConstant';
import { test } from '../../fixtures/baseFixtures';
import { registerHooks } from '../../hooks/hooks';
import { CommanMethod } from '../../utils/CommanMethod';

registerHooks();

test.describe('inventory', () => {
  // The default role is standard_user: the session comes from storageState, no UI login here.
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.verifyLoaded();
  });

  test(
    'Verify products can be sorted by name and by price',
    { tag: '@smoke' },
    async ({ inventoryPage }) => {
      const namesAscending = AppConstant.PRODUCT_LIST.map((p) => p.name).sort();
      // Prices (not names) are checked for the price sorts: two products share $15.99, and the
      // order of ties is an implementation detail the test should not depend on.
      const pricesAscending = AppConstant.PRODUCT_LIST.map((p) => p.price)
        .sort((a, b) => a - b)
        .map((price) => CommanMethod.format_price(price));

      await test.step('name A to Z', async () => {
        await inventoryPage.sortBy('az');
        await inventoryPage.verifyNamesOrder(namesAscending);
      });

      await test.step('name Z to A', async () => {
        await inventoryPage.sortBy('za');
        await inventoryPage.verifyNamesOrder([...namesAscending].reverse());
      });

      await test.step('price low to high', async () => {
        await inventoryPage.sortBy('lohi');
        await inventoryPage.verifyPricesOrder(pricesAscending);
      });

      await test.step('price high to low', async () => {
        await inventoryPage.sortBy('hilo');
        await inventoryPage.verifyPricesOrder([...pricesAscending].reverse());
      });
    },
  );

  test(
    'Verify items can be added to and removed from the cart',
    { tag: '@regression' },
    async ({ inventoryPage }) => {
      const { backpack, bikeLight } = AppConstant.PRODUCT;

      await inventoryPage.addToCart(backpack.name);
      await inventoryPage.verifyCartCount(1);
      await inventoryPage.addToCart(bikeLight.name);
      await inventoryPage.verifyCartCount(2);
      // The button on each card flips from "Add to cart" to "Remove".
      await inventoryPage.verifyShowsRemoveButton(backpack.name);
      await inventoryPage.verifyShowsRemoveButton(bikeLight.name);

      await inventoryPage.removeFromCart(backpack.name);
      await inventoryPage.verifyCartCount(1);
      await inventoryPage.verifyShowsAddButton(backpack.name);

      await inventoryPage.removeFromCart(bikeLight.name);
      await inventoryPage.verifyCartCount(0);
    },
  );
});
