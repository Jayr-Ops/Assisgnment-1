import {
  BookingIdsSchema,
  BookingSchema,
  CreatedBookingSchema,
  parseBody,
} from '../../api/bookingschemas';
import { ApiConstant } from '../../constants/ApiConstant';
import { expect, test } from '../../fixtures/apiFixtures';
import { registerApiHooks } from '../../hooks/hooks';
import { BookingData } from '../../utils/BookingData';

registerApiHooks();

// Every test creates (or is given) its own booking with a unique last name, so tests can run in
// parallel and never rely on data that already exists on the shared service.
test.describe('booking lifecycle', () => {
  test(
    'Verify a booking can be created and the response matches the schema',
    { tag: '@smoke' },
    async ({ bookingClient }) => {
      const payload = BookingData.valid();

      const response = await bookingClient.createBooking(payload);

      expect(response.status()).toBe(ApiConstant.OK);
      const created = await parseBody(response, CreatedBookingSchema);
      expect(created.booking).toEqual(payload);
    },
  );

  test(
    'Verify a booking can be read back by its id',
    { tag: '@smoke' },
    async ({ bookingClient, booking }) => {
      const response = await bookingClient.getBooking(booking.bookingid);

      expect(response.status()).toBe(ApiConstant.OK);
      expect(await parseBody(response, BookingSchema)).toEqual(booking.booking);
    },
  );

  test(
    'Verify a booking is found in the list when filtered by its last name',
    { tag: '@regression' },
    async ({ bookingClient, booking }) => {
      const response = await bookingClient.getBookingIds({ lastname: booking.booking.lastname });

      expect(response.status()).toBe(ApiConstant.OK);
      const ids = (await parseBody(response, BookingIdsSchema)).map((entry) => entry.bookingid);
      expect(ids).toContain(booking.bookingid);
    },
  );

  test(
    'Verify PUT replaces the whole booking',
    { tag: '@regression' },
    async ({ bookingClient, booking }) => {
      const replacement = BookingData.replacement();

      const response = await bookingClient.updateBooking(booking.bookingid, replacement);

      expect(response.status()).toBe(ApiConstant.OK);
      expect(await parseBody(response, BookingSchema)).toEqual(replacement);
      // The change is stored, not just echoed back.
      const reread = await bookingClient.getBooking(booking.bookingid);
      expect(await parseBody(reread, BookingSchema)).toEqual(replacement);
    },
  );

  test(
    'Verify PATCH changes only the fields that are sent',
    { tag: '@regression' },
    async ({ bookingClient, booking }) => {
      const changes = BookingData.partial();

      const response = await bookingClient.patchBooking(booking.bookingid, changes);

      expect(response.status()).toBe(ApiConstant.OK);
      expect(await parseBody(response, BookingSchema)).toEqual({ ...booking.booking, ...changes });
    },
  );

  test(
    'Verify a booking can be deleted and is gone afterwards',
    { tag: '@smoke' },
    async ({ bookingClient, booking }) => {
      const response = await bookingClient.deleteBooking(booking.bookingid);

      expect(response.status()).toBe(ApiConstant.DELETED);
      const reread = await bookingClient.getBooking(booking.bookingid);
      expect(reread.status()).toBe(ApiConstant.NOT_FOUND);
    },
  );
});
