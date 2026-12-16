import { PaymentMethod } from '../types';

export interface CheckoutForm {
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  payment_method: PaymentMethod;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutForm, string>>;

/** Same rules as backend/routes/orders.js, so mistakes show up before sending. */
export function checkForm(form: CheckoutForm): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (!form.name.trim()) errors.name = 'Enter the name for this delivery';
  if (!/^(\+91|0)?[6-9]\d{9}$/.test(form.phone.replace(/[\s-]/g, '')))
    errors.phone = 'Enter a valid 10-digit mobile number';
  if (!form.address.trim()) errors.address = 'Enter your house number and street';
  if (!form.city.trim()) errors.city = 'Enter your city';
  if (!/^[1-9]\d{5}$/.test(form.pincode.trim())) errors.pincode = 'Enter a valid 6-digit PIN code';
  return errors;
}
