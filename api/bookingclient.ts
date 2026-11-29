import type { APIRequestContext, APIResponse } from '@playwright/test';

import type { Credentials } from '../config/env';
import { ApiConstant } from '../constants/ApiConstant';
import {
  type Booking,
  CreatedBookingSchema,
  type CreatedBooking,
  parseBody,
  TokenSchema,
} from './bookingschemas';

/**
 * Reusable Restful-Booker client.
 *
 * - Methods return the raw `APIResponse`, so tests can assert on status codes (negative cases need
 *   this) and use `parseBody` for schema checks.
 * - The token is sent as the `token` cookie, which is how the service authorises PUT, PATCH and DELETE.
 * - Every booking created through the client is remembered, and `cleanup()` deletes whatever is
 *   left. The fixture calls it after each test, so data is removed even when the test fails.
 */
export class BookingClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token?: string,
    private readonly created: Set<number> = new Set<number>(),
  ) {}

  /** The same client with another token (or none), sharing the same cleanup list. */
  withToken(token: string | undefined): BookingClient {
    return new BookingClient(this.request, token, this.created);
  }

  // ---- authentication ----

  /** Raw login call. Wrong credentials still answer normally, with a reason instead of a token. */
  async login(credentials: Credentials): Promise<APIResponse> {
    return this.request.post(ApiConstant.AUTH, {
      data: { username: credentials.username, password: credentials.password },
      timeout: ApiConstant.WAKE_UP_TIMEOUT,
    });
  }

  /** Logs in and returns the token, or throws with the service's answer if there is none. */
  async fetchToken(credentials: Credentials): Promise<string> {
    const { token } = await parseBody(await this.login(credentials), TokenSchema);
    return token;
  }

  // ---- bookings ----

  async createBooking(payload: object): Promise<APIResponse> {
    const response = await this.request.post(ApiConstant.BOOKING, {
      data: payload,
      timeout: ApiConstant.REQUEST_TIMEOUT,
    });
    if (response.ok()) {
      const created = CreatedBookingSchema.safeParse(await response.json());
      if (created.success) {
        this.created.add(created.data.bookingid);
      }
    }
    return response;
  }

  /** Creates a valid booking or fails loudly. For test set-up, where a failure is not the test. */
  async createBookingOrThrow(payload: Booking): Promise<CreatedBooking> {
    const response = await this.createBooking(payload);
    if (!response.ok()) {
      throw new Error(`Could not create test data: ${response.status()} ${await response.text()}`);
    }
    return parseBody(response, CreatedBookingSchema);
  }

  async getBooking(id: number): Promise<APIResponse> {
    return this.request.get(`${ApiConstant.BOOKING}/${id}`, {
      timeout: ApiConstant.REQUEST_TIMEOUT,
    });
  }

  async getBookingIds(filter: Record<string, string> = {}): Promise<APIResponse> {
    return this.request.get(ApiConstant.BOOKING, {
      params: filter,
      timeout: ApiConstant.REQUEST_TIMEOUT,
    });
  }

  /** PUT: replaces the whole booking. */
  async updateBooking(id: number, payload: object): Promise<APIResponse> {
    return this.request.put(`${ApiConstant.BOOKING}/${id}`, {
      data: payload,
      headers: this.authHeaders(),
      timeout: ApiConstant.REQUEST_TIMEOUT,
    });
  }

  /** PATCH: changes only the fields that are sent. */
  async patchBooking(id: number, changes: object): Promise<APIResponse> {
    return this.request.patch(`${ApiConstant.BOOKING}/${id}`, {
      data: changes,
      headers: this.authHeaders(),
      timeout: ApiConstant.REQUEST_TIMEOUT,
    });
  }

  async deleteBooking(id: number): Promise<APIResponse> {
    const response = await this.request.delete(`${ApiConstant.BOOKING}/${id}`, {
      headers: this.authHeaders(),
      timeout: ApiConstant.REQUEST_TIMEOUT,
    });
    if (response.status() === ApiConstant.DELETED) {
      this.created.delete(id);
    }
    return response;
  }

  // ---- clean-up ----

  /** Deletes every booking this client created and that still exists. Never throws. */
  async cleanup(): Promise<void> {
    for (const id of [...this.created]) {
      try {
        await this.deleteBooking(id);
      } catch (error) {
        console.warn(`Clean-up could not delete booking ${id}:`, error);
      }
    }
    this.created.clear();
  }

  private authHeaders(): Record<string, string> {
    return this.token ? { Cookie: `token=${this.token}` } : {};
  }
}
