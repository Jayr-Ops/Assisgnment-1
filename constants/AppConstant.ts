export interface Product {
  readonly name: string;
  readonly price: number;
}

/** Variables with fixed values, shared by the pages and the tests. */
export class AppConstant {
  // Paths, relative to the base URL from .env
  static readonly LOGIN = '/';
  static readonly INVENTORY = '/inventory.html';
  static readonly CART = '/cart.html';
  static readonly CHECKOUT_STEP_ONE = '/checkout-step-one.html';

  // Text the application is expected to show (matched with "contains")
  static readonly PRODUCTS_TITLE = 'Products';
  static readonly INVALID_CREDENTIALS_MESSAGE = 'Username and password do not match';
  static readonly LOCKED_OUT_MESSAGE = 'this user has been locked out';
  static readonly ACCESS_DENIED_MESSAGE =
    "You can only access '/inventory.html' when you are logged in";
  static readonly FIRST_NAME_REQUIRED = 'First Name is required';
  static readonly LAST_NAME_REQUIRED = 'Last Name is required';
  static readonly POSTAL_CODE_REQUIRED = 'Postal Code is required';
  static readonly ORDER_COMPLETE_MESSAGE = 'Thank you for your order!';

  // The product catalogue is fixed by the application itself
  static readonly PRODUCT = {
    backpack: { name: 'Sauce Labs Backpack', price: 29.99 },
    bikeLight: { name: 'Sauce Labs Bike Light', price: 9.99 },
    boltTShirt: { name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
    fleeceJacket: { name: 'Sauce Labs Fleece Jacket', price: 49.99 },
    onesie: { name: 'Sauce Labs Onesie', price: 7.99 },
    redTShirt: { name: 'Test.allTheThings() T-Shirt (Red)', price: 15.99 },
  } as const satisfies Record<string, Product>;
  static readonly PRODUCT_LIST: readonly Product[] = Object.values(AppConstant.PRODUCT);

  // Timeout budgets for the two places that must wait longer (performance_glitch_user is slow)
  static readonly SLOW_LOGIN_TIMEOUT = 15_000;
  static readonly SESSION_LOGIN_TIMEOUT = 30_000;
}
