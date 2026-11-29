import type { APIResponse } from '@playwright/test';
import { z } from 'zod';

/** What a booking looks like on the wire. Zod checks every response against these shapes. */
const DateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected a YYYY-MM-DD date');

export const BookingSchema = z.object({
  firstname: z.string(),
  lastname: z.string(),
  totalprice: z.number(),
  depositpaid: z.boolean(),
  bookingdates: z.object({ checkin: DateString, checkout: DateString }),
  additionalneeds: z.string().optional(),
});
export type Booking = z.infer<typeof BookingSchema>;

/** POST /booking answers with the new id plus the booking as the service stored it. */
export const CreatedBookingSchema = z.object({
  bookingid: z.number().int().positive(),
  booking: BookingSchema,
});
export type CreatedBooking = z.infer<typeof CreatedBookingSchema>;

/** GET /booking answers with a list of ids only. */
export const BookingIdsSchema = z.array(z.object({ bookingid: z.number().int().positive() }));

/** POST /auth answers with a token on success... */
export const TokenSchema = z.object({ token: z.string().min(1) });
/** ...and with a reason (not an error status) on wrong credentials. */
export const BadCredentialsSchema = z.object({ reason: z.string() });

/**
 * Reads the JSON body and checks it against a schema. On a mismatch the error shows the URL, the
 * status, what is wrong and the raw body, so a failing test explains itself.
 */
export async function parseBody<T>(response: APIResponse, schema: z.ZodType<T>): Promise<T> {
  const body: unknown = await response.json();
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new Error(
      `Response from ${response.url()} (status ${response.status()}) does not match the schema:\n` +
        `${result.error.message}\nBody: ${JSON.stringify(body)}`,
    );
  }
  return result.data;
}
