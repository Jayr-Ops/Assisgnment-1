import { test } from '../../fixtures/todomvcFixtures';
import { registerHooks } from '../../hooks/hooks';
import { JsonReader } from '../../utils/JsonReader';

const { Todos, Edited } = JsonReader.todo_details();

registerHooks();

// Every test gets a fresh browser context, so the list always starts empty and tests can run in
// parallel without touching each other's todos.
test.describe('todo list', () => {
  test.beforeEach(async ({ todoPage }) => {
    await todoPage.goto();
  });

  test('Verify a todo can be added to the list', { tag: '@smoke' }, async ({ todoPage }) => {
    await todoPage.addTodo(Todos.First);

    await todoPage.verifyTodos([Todos.First]);
    await todoPage.verifyItemsLeft(1);
    await todoPage.verifyInputCleared();
  });

  test(
    'Verify a completed todo is cleared and the others stay',
    { tag: '@smoke' },
    async ({ todoPage }) => {
      await todoPage.addTodos([Todos.First, Todos.Second]);

      await todoPage.completeTodo(Todos.First);
      await todoPage.verifyCompleted(Todos.First);
      await todoPage.verifyItemsLeft(1);

      await todoPage.clearCompleted();
      await todoPage.verifyTodos([Todos.Second]);
    },
  );

  test(
    'Verify the filters show only the matching todos',
    { tag: '@regression' },
    async ({ todoPage }) => {
      await todoPage.addTodos([Todos.First, Todos.Second, Todos.Third]);
      await todoPage.completeTodo(Todos.Second);

      await test.step('active', async () => {
        await todoPage.showFilter('Active');
        await todoPage.verifyTodos([Todos.First, Todos.Third]);
      });

      await test.step('completed', async () => {
        await todoPage.showFilter('Completed');
        await todoPage.verifyTodos([Todos.Second]);
      });

      await test.step('all', async () => {
        await todoPage.showFilter('All');
        await todoPage.verifyTodos([Todos.First, Todos.Second, Todos.Third]);
      });
    },
  );

  test(
    'Verify a todo can be edited and then deleted',
    { tag: '@regression' },
    async ({ todoPage }) => {
      await todoPage.addTodo(Todos.First);

      await todoPage.editTodo(Todos.First, Edited);
      await todoPage.verifyTodos([Edited]);

      await todoPage.deleteTodo(Edited);
      await todoPage.verifyNoTodos();
    },
  );
});
