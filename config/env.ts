import dotenv from 'dotenv';
import path from 'node:path';

// Load .env from the project root. Real environment variables (e.g. in CI) always win.
dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true });

export function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. ` +
        'Copy .env.example to .env, or export it in your shell / CI settings.',
    );
  }
  return value;
}

/** Sauce Demo logins: the username is the role name, and every role shares one password. */
export const SAUCEDEMO_ROLES = [
  'standard_user',
  'locked_out_user',
  'problem_user',
  'performance_glitch_user',
] as const;
export type Role = (typeof SAUCEDEMO_ROLES)[number];

export interface Credentials {
  readonly username: string;
  readonly password: string;
}

// Each app reads only its own variables, and only when asked (a getter, not a value read at
// import). So `APP=todomvc` runs without any Sauce Demo or Restful-Booker settings.
// Nothing secret lives in the code.

export const appConfig = {
  get baseUrl(): string {
    return requireEnv('SAUCEDEMO_BASE_URL');
  },
  user: (role: Role): Credentials => ({
    username: role,
    password: requireEnv('SAUCEDEMO_PASSWORD'),
  }),
};

/** Restful-Booker: one admin account whose login returns the token used to change bookings. */
export const bookerConfig = {
  get baseUrl(): string {
    return requireEnv('BOOKER_BASE_URL');
  },
  admin: (): Credentials => ({
    username: requireEnv('BOOKER_USERNAME'),
    password: requireEnv('BOOKER_PASSWORD'),
  }),
};

/** TodoMVC has no login and no credentials: only an address. */
export const todomvcConfig = {
  get baseUrl(): string {
    return requireEnv('TODOMVC_BASE_URL');
  },
};
