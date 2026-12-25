import { updateCouponValidationSchema } from '../coupon.validator';

describe('updateCouponValidationSchema', () => {
  it('should not reset the amounts that are not sent', () => {
    const { body } = updateCouponValidationSchema.parse({
      body: { is_active: false },
    });

    expect(JSON.stringify(body)).toBe('{"is_active":false}');
  });
});
