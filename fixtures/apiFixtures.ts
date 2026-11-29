import { expect, test as base } from '@playwright/test';

import { BookingClient } from '../api/bookingclient';
import { type CreatedBooking } from '../api/bookingschemas';
import { bookerConfig } from '../config/env';
import { ApiConstant } from '../constants/ApiConstant';
import { BookingData } from '../utils/BookingData';

interface ApiFixtures {
  /** Logged-in client. Whatever it creates is deleted after the test, even if the test fails. */
  bookingClient: BookingClient;
  /** A fresh booking created before the test (and removed after it) for tests that need data. */
  booking: CreatedBooking;
}

interface ApiWorkerFixtures {
  authToken: string;
}

export const test = base.extend<ApiFixtures, ApiWorkerFixtures>({
  // One login per worker, the API twin of the UI's "log in once per role". The long timeout is
  // for the first call of a run, when the free host may still be waking up.
  authToken: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({
        baseURL: bookerConfig.baseUrl,
        extraHTTPHeaders: { Accept: 'application/json' },
      });
      try {
        await use(await new BookingClient(context).fetchToken(bookerConfig.admin()));
      } finally {
        await context.dispose();
      }
    },
    { scope: 'worker', timeout: ApiConstant.FIXTURE_TIMEOUT },
  ],

  bookingClient: async ({ request, authToken }, use) => {
    const client = new BookingClient(request, authToken);
    await use(client);
    // Runs after the test whether it passed or failed.
    await client.cleanup();
  },

  booking: async ({ bookingClient }, use) => {
    await use(await bookingClient.createBookingOrThrow(BookingData.valid()));
  },
});

export { expect };
