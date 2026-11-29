import { expect, type Locator, type Page } from '@playwright/test';

import { TodoConstant, type TodoFilter } from '../constants/TodoConstant';
import { CommanMethod } from '../utils/CommanMethod';

/** The TodoMVC list: locators, actions and the checks that belong to them. */
export class TodoPage {
  readonly new_todo: Locator;
  readonly items: Locator;
  readonly titles: Locator;
  readonly items_left: Locator;
  readonly clear_completed_button: Locator;

  constructor(private readonly page: Page) {
    this.new_todo = page.getByPlaceholder(TodoConstant.NEW_TODO_PLACEHOLDER);
    this.items = page.getByTestId('todo-item');
    this.titles = page.getByTestId('todo-title');
    this.items_left = page.getByTestId('todo-count');
    this.clear_completed_button = page.getByRole('button', { name: 'Clear completed' });
  }

  async goto(): Promise<void> {
    await this.page.goto(TodoConstant.HOME);
  }

  // ---- actions ----

  async addTodo(title: string): Promise<void> {
    await CommanMethod.textbox_fill(this.new_todo, title);
    await this.new_todo.press('Enter');
  }

  async addTodos(titles: readonly string[]): Promise<void> {
    for (const title of titles) {
      await this.addTodo(title);
    }
  }

  async completeTodo(title: string): Promise<void> {
    await this.item(title).getByRole('checkbox', { name: 'Toggle Todo' }).check();
  }

  async editTodo(title: string, newTitle: string): Promise<void> {
    const item = this.item(title);
    await item.getByTestId('todo-title').dblclick();
    const editBox = item.getByRole('textbox', { name: 'Edit' });
    await editBox.fill(newTitle);
    await editBox.press('Enter');
  }

  async deleteTodo(title: string): Promise<void> {
    const item = this.item(title);
    // The delete button only appears while the pointer is over the row.
    await item.hover();
    await item.locator('.destroy').click();
  }

  async showFilter(filter: TodoFilter): Promise<void> {
    await this.page.getByRole('link', { name: filter }).click();
  }

  async clearCompleted(): Promise<void> {
    await CommanMethod.click_element(this.clear_completed_button);
  }

  // ---- checks ----

  async verifyTodos(titles: readonly string[]): Promise<void> {
    await expect(this.titles).toHaveText([...titles]);
  }

  async verifyNoTodos(): Promise<void> {
    await expect(this.items).toHaveCount(0);
  }

  async verifyCompleted(title: string): Promise<void> {
    await expect(this.item(title)).toHaveClass(/completed/);
  }

  async verifyItemsLeft(count: number): Promise<void> {
    await expect(this.items_left).toHaveText(`${count} ${count === 1 ? 'item' : 'items'} left`);
  }

  async verifyInputCleared(): Promise<void> {
    await expect(this.new_todo).toHaveValue('');
  }

  private item(title: string): Locator {
    return this.items.filter({ hasText: title });
  }
}
