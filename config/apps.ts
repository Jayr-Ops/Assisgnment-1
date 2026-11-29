import { appConfig, bookerConfig, SAUCEDEMO_ROLES, todomvcConfig } from './env';

/**
 * The applications under test, described in one typed place.
 *
 * `playwright.config.ts` turns every entry into a Playwright project, so adding an app means
 * adding an entry here (plus its folder under `tests/`) and nothing else in the framework.
 * Run one app with `APP=todomvc npx playwright test`, several with `APP=saucedemo,booker`,
 * and all of them when APP is not set.
 */
export type AppName = 'saucedemo' | 'booker' | 'todomvc';
export type SuiteTag = '@smoke' | '@regression';

export interface AppDefinition {
  readonly name: AppName;
  /** `ui` apps run in a browser, `api` apps use Playwright's request client. */
  readonly kind: 'ui' | 'api';
  readonly description: string;
  /** Read when the app is selected, so an unselected app needs no settings. */
  readonly baseUrl: () => string;
  /** Who can log in. Empty means the app has no login. */
  readonly roles: readonly string[];
  /** The suite tags this app's tests use. CI runs @smoke on pull requests and everything nightly. */
  readonly tags: readonly SuiteTag[];
  /** Spec files of the app, as globs under `tests/`. */
  readonly specs: readonly string[];
}

export const APPS: Record<AppName, AppDefinition> = {
  saucedemo: {
    name: 'saucedemo',
    kind: 'ui',
    description: 'Sauce Demo web shop: login, inventory, cart and checkout',
    baseUrl: () => appConfig.baseUrl,
    roles: SAUCEDEMO_ROLES,
    tags: ['@smoke', '@regression'],
    specs: ['saucedemo/**/*.spec.ts', 'triage/**/*.spec.ts'],
  },
  booker: {
    name: 'booker',
    kind: 'api',
    description: 'Restful-Booker booking API',
    baseUrl: () => bookerConfig.baseUrl,
    roles: ['admin'],
    tags: ['@smoke', '@regression'],
    specs: ['booker/**/*.api.spec.ts'],
  },
  todomvc: {
    name: 'todomvc',
    kind: 'ui',
    description: 'TodoMVC demo: a to-do list in the browser',
    baseUrl: () => todomvcConfig.baseUrl,
    roles: [],
    tags: ['@smoke', '@regression'],
    specs: ['todomvc/**/*.spec.ts'],
  },
};

/** The apps to run: those named in `APP` (comma separated), or every app when it is not set. */
export function selectedApps(selection: string | undefined = process.env.APP): AppDefinition[] {
  const names = [
    ...new Set(
      (selection ?? '')
        .split(',')
        .map((name) => name.trim())
        .filter(Boolean),
    ),
  ];
  if (names.length === 0) {
    return Object.values(APPS);
  }
  return names.map((name) => {
    if (!Object.hasOwn(APPS, name)) {
      throw new Error(`Unknown APP "${name}". Valid apps: ${Object.keys(APPS).join(', ')}.`);
    }
    return APPS[name as AppName];
  });
}
