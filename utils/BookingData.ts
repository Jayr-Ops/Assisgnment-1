import type { Booking } from '../api/bookingschemas';
import { CommanMethod } from './CommanMethod';
import { JsonReader } from './JsonReader';

/**
 * Test data for bookings, read from `testdata/booking_details.json`.
 * The service is shared and resets itself, so every booking gets a unique last name and no test
 * depends on data that already exists.
 */
export class BookingData {
  static valid(): Booking {
    return BookingData.withUniqueLastname(JsonReader.booking_details().Valid);
  }

  /** A complete, different booking, used for PUT. */
  static replacement(): Booking {
    return BookingData.withUniqueLastname(JsonReader.booking_details().Replacement);
  }

  /** Only some fields, used for PATCH. */
  static partial(): Partial<Booking> {
    return JsonReader.booking_details().Partial;
  }

  /** Not a booking: required fields are missing. */
  static missing_required_fields(): object {
    return JsonReader.booking_details().MissingRequiredFields;
  }

  private static withUniqueLastname(base: Booking): Booking {
    return {
      ...base,
      bookingdates: { ...base.bookingdates },
      lastname: CommanMethod.unique(base.lastname),
    };
  }
}
