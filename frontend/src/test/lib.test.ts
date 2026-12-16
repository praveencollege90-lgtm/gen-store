import { describe, expect, test } from 'vitest';
import { checkForm, CheckoutForm } from '../lib/checkoutForm';
import { discountPercent, formatPrice, orderNumber } from '../lib/format';

const good: CheckoutForm = {
  name: 'Asha', phone: '98000 00001', address: '22 Nehru Nagar', city: 'Jaipur', pincode: '302016', payment_method: 'cod',
};

describe('checkForm', () => {
  test('accepts a complete form', () => expect(checkForm(good)).toEqual({}));
  test.each(['+91 98000 00001', '09800000001', '98000-00001'])('accepts the phone number %s', (phone) =>
    expect(checkForm({ ...good, phone })).toEqual({})
  );
  test.each(['', '12345', '1800000001', '98000000012'])('rejects the phone number "%s"', (phone) =>
    expect(checkForm({ ...good, phone }).phone).toBeTruthy()
  );
  test.each(['', '30201', '012345', '3020166', 'abcdef'])('rejects the PIN code "%s"', (pincode) =>
    expect(checkForm({ ...good, pincode }).pincode).toBeTruthy()
  );
  test('rejects blank text', () => {
    expect(Object.keys(checkForm({ ...good, name: ' ', address: ' ', city: '' }))).toEqual(['name', 'address', 'city']);
  });
});

test('formats prices, discounts and order numbers', () => {
  expect(formatPrice(123456.5)).toBe('₹1,23,456.50');
  expect(formatPrice(NaN)).toBe('₹0.00');
  expect(discountPercent(80, 100)).toBe(20);
  expect(discountPercent(100, undefined)).toBe(0);
  expect(discountPercent(100, 90)).toBe(0);
  expect(orderNumber(42)).toBe('RG-00042');
});
