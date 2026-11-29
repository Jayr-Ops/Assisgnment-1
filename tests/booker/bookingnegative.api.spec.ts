import { BookingSchema, parseBody } from '../../api/bookingschemas';
import { ApiConstant } from '../../constants/ApiConstant';
import { expect, test } from '../../fixtures/apiFixtures';
import { registerApiHooks } from '../../hooks/hooks';
import { BookingData } from '../../utils/BookingData';

registerApiHooks();

test.describe('booking negative cases', () => {
  test(
    'Verify update with an invalid token is rejected and changes nothing',
    { tag: '@regression' },
    async ({ bookingClient, booking }) => {
      const intruder = bookingClient.withToken(ApiConstant.INVALID_TOKEN);

      const response = await intruder.updateBooking(booking.bookingid, BookingData.replacement());

      expect(response.status()).toBe(ApiConstant.FORBIDDEN);
      const reread = await bookingClient.getBooking(booking.bookingid);
      expect(await parseBody(reread, BookingSchema)).toEqual(booking.booking);
    },
  );

  test(
    'Verify delete without a token is rejected and the booking survives',
    { tag: '@regression' },
    async ({ bookingClient, booking }) => {
      const anonymous = bookingClient.withToken(undefined);

      const response = await anonymous.deleteBooking(booking.bookingid);

      expect(response.status()).toBe(ApiConstant.FORBIDDEN);
      const reread = await bookingClient.getBooking(booking.bookingid);
      expect(reread.status()).toBe(ApiConstant.OK);
    },
  );

  test(
    'Verify a booking with missing required fields is rejected',
    { tag: '@regression' },
    async ({ bookingClient }) => {
      const response = await bookingClient.createBooking(BookingData.missing_required_fields());

      // The live service answers 500 here, where 400 would be the better answer. The test only
      // insists that the booking is refused, so it keeps passing if the service is improved.
      expect(response.ok()).toBe(false);
      expect(response.status()).toBeGreaterThanOrEqual(400);
    },
  );

  test(
    'Verify a booking id that does not exist is reported as missing',
    { tag: '@regression' },
    async ({ bookingClient }) => {
      const id = ApiConstant.UNKNOWN_BOOKING_ID;
      const missing = [ApiConstant.NOT_FOUND, ApiConstant.METHOD_NOT_ALLOWED];

      await test.step('read', async () => {
        const response = await bookingClient.getBooking(id);
        expect(response.status()).toBe(ApiConstant.NOT_FOUND);
      });

      // The live service answers 405 (not 404) for PUT and DELETE on an unknown id.
      await test.step('update', async () => {
        const response = await bookingClient.updateBooking(id, BookingData.replacement());
        expect(missing).toContain(response.status());
      });

      await test.step('delete', async () => {
        const response = await bookingClient.deleteBooking(id);
        expect(missing).toContain(response.status());
      });
    },
  );
});
