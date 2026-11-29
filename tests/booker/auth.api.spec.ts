import { BookingClient } from '../../api/bookingclient';
import { BadCredentialsSchema, parseBody, TokenSchema } from '../../api/bookingschemas';
import { bookerConfig } from '../../config/env';
import { ApiConstant } from '../../constants/ApiConstant';
import { expect, test } from '../../fixtures/apiFixtures';
import { registerApiHooks } from '../../hooks/hooks';

registerApiHooks();

test.describe('auth', () => {
  test('Verify valid admin credentials return a token', { tag: '@smoke' }, async ({ request }) => {
    const response = await new BookingClient(request).login(bookerConfig.admin());

    expect(response.status()).toBe(ApiConstant.OK);
    // The schema check is the assertion on the body: a token string that is not empty.
    await parseBody(response, TokenSchema);
  });

  test(
    'Verify wrong credentials return a reason and no token',
    { tag: '@regression' },
    async ({ request }) => {
      const wrong = { username: bookerConfig.admin().username, password: 'definitely-wrong' };
      const response = await new BookingClient(request).login(wrong);

      // The service answers 200 with a reason, not 401. Only the body is relied on here.
      const { reason } = await parseBody(response, BadCredentialsSchema);
      expect(reason).toContain(ApiConstant.BAD_CREDENTIALS_REASON);
      expect(await response.json()).not.toHaveProperty('token');
    },
  );
});
