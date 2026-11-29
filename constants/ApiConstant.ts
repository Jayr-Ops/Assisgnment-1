/** Fixed values for the Restful-Booker API tests, shared by the client, fixtures and specs. */
export class ApiConstant {
  // Paths, relative to BOOKER_BASE_URL from .env
  static readonly AUTH = '/auth';
  static readonly BOOKING = '/booking';

  // Status codes the service answers with
  static readonly OK = 200;
  // Restful-Booker answers a successful DELETE with 201 "Created" (a quirk of the service)
  static readonly DELETED = 201;
  static readonly FORBIDDEN = 403;
  static readonly NOT_FOUND = 404;
  // Updating or deleting a booking that does not exist gives 405 on the live service
  static readonly METHOD_NOT_ALLOWED = 405;

  // Text the service is expected to return
  static readonly BAD_CREDENTIALS_REASON = 'Bad credentials';

  // Values used by the negative tests
  static readonly INVALID_TOKEN = 'not-a-real-token';
  static readonly UNKNOWN_BOOKING_ID = 999_999_999;

  // The free host sleeps when idle, so the first call of a run may be slow.
  // Only the first call (login) and its fixture get the long budget.
  static readonly REQUEST_TIMEOUT = 20_000;
  static readonly WAKE_UP_TIMEOUT = 45_000;
  static readonly FIXTURE_TIMEOUT = 60_000;
}
