import { updatePackageValidationSchema } from '../package.validator';

const ID1 = '507f1f77bcf86cd799439011';
const ID2 = '507f1f77bcf86cd799439012';
const price = { interval: ID1, price: 10, credits: 100 };

const isValid = (prices: unknown[]) =>
  updatePackageValidationSchema.safeParse({
    params: { id: ID1 },
    body: { prices },
  }).success;

describe('Package prices validation', () => {
  it('should accept one price per interval', () => {
    expect(isValid([price, { ...price, interval: ID2 }])).toBe(true);
  });

  it('should reject an empty list and a repeated interval', () => {
    expect(isValid([])).toBe(false);
    expect(isValid([price, price])).toBe(false);
  });
});
