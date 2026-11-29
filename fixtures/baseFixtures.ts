import { expect, test as base } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

import { appConfig, type Role } from '../config/env';
import { AppConstant } from '../constants/AppConstant';
import { CartPage } from '../Page/cartpage';
import { CheckoutPage } from '../Page/checkoutpage';
import { InventoryPage } from '../Page/inventorypage';
import { LoginPage } from '../Page/loginpage';

/**
 * Which session a test starts with. `locked_out_user` can never log in, so it is not here;
 * `anonymous` means "no session", for login and access-control tests.
 */
type AuthenticatedRole = Exclude<Role, 'locked_out_user'>;
type SessionRole = AuthenticatedRole | 'anonymous';

/** Returns the saved-session file for a role, logging in through the UI only the first time. */
type GetSession = (role: AuthenticatedRole) => Promise<string>;

const AUTH_DIR = path.resolve(__dirname, '../.auth');

interface TestFixtures {
  /** Override per file or describe with `test.use({ role: 'problem_user' })`. */
  role: SessionRole;
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
}

interface WorkerFixtures {
  getSession: GetSession;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  role: ['standard_user', { option: true }],

  // Once per role per worker: log in through the real login form and save the browser's
  // storageState to a file. Tests then start already logged in instead of repeating the login.
  getSession: [
    async ({ browser }, use, workerInfo) => {
      const sessions = new Map<AuthenticatedRole, Promise<string>>();

      const login = async (role: AuthenticatedRole): Promise<string> => {
        await fs.mkdir(AUTH_DIR, { recursive: true });
        const file = path.join(AUTH_DIR, `${role}-worker${workerInfo.parallelIndex}.json`);

        const context = await browser.newContext({ baseURL: appConfig.baseUrl });
        try {
          const page = await context.newPage();
          const loginPage = new LoginPage(page);
          await loginPage.goto();
          await loginPage.login(appConfig.user(role));
          // Longer wait for this one step only: performance_glitch_user logs in slowly.
          await expect(page).toHaveURL(/\/inventory\.html$/, {
            timeout: AppConstant.SESSION_LOGIN_TIMEOUT,
          });
          await context.storageState({ path: file });
        } finally {
          await context.close();
        }
        return file;
      };

      await use((role) => {
        let session = sessions.get(role);
        if (!session) {
          session = login(role);
          sessions.set(role, session);
          // Do not remember a failed login: let the next test in this worker try again.
          session.catch(() => sessions.delete(role));
        }
        return session;
      });
    },
    { scope: 'worker' },
  ],

  // Each test gets a fresh browser context seeded from its role's saved session, so tests stay
  // isolated (own cart, own storage) while sharing one login per role per worker.
  storageState: async ({ role, getSession }, use) => {
    await use(role === 'anonymous' ? undefined : await getSession(role));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
});

export { expect };
