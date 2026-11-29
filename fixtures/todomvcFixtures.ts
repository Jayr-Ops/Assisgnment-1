import { expect, test as base } from '@playwright/test';

import { TodoPage } from '../Page/todopage';

interface TodoFixtures {
  todoPage: TodoPage;
}

/** TodoMVC has no login, so its only fixture is the page object. */
export const test = base.extend<TodoFixtures>({
  todoPage: async ({ page }, use) => {
    await use(new TodoPage(page));
  },
});

export { expect };
