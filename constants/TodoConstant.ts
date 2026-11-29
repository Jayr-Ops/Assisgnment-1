/** Fixed values for the TodoMVC tests. */
export class TodoConstant {
  // Relative to TODOMVC_BASE_URL. The app lives below a path, so this must not start with "/".
  static readonly HOME = './';

  static readonly NEW_TODO_PLACEHOLDER = 'What needs to be done?';
}

export type TodoFilter = 'All' | 'Active' | 'Completed';
