import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import App from '../App';
import { cartAnswer, cartRow, fakeApi, user } from './fakeApi';

const categories = { categories: [{ id: 1, name: 'Grocery', product_count: 9 }] };
const loggedIn = {
  'GET /categories': [200, categories],
  'GET /auth/verify-token': [200, { user }],
  'GET /orders/mine': [200, { orders: [] }],
  'GET /cart': [200, cartAnswer()],
} as const;

const open = (path: string, token = true) => {
  if (token) localStorage.setItem('token', 'a-token');
  window.history.replaceState(null, '', path);
  render(<App />);
  return userEvent.setup();
};

test('the cart shows the totals the server worked out', async () => {
  fakeApi({ ...loggedIn } as any);
  open('/cart');
  const summary = await screen.findByRole('complementary', { name: 'Order summary' });
  expect(within(summary).getByText('₹338.00')).toBeInTheDocument();
  expect(within(summary).getByText('₹40.00')).toBeInTheDocument();
  expect(within(summary).getByText('₹378.00')).toBeInTheDocument();
  expect(summary).toHaveTextContent('Add ₹161.00 more for free delivery');
});

test('a promo code is applied, or its problem explained', async () => {
  fakeApi({
    ...loggedIn,
    'GET /cart': ({ path }: any) =>
      path.includes('promo=SAVE')
        ? [200, cartAnswer({ promo: { code: 'SAVE', description: '₹38 off' }, totals: { subtotal: 338, discount: 38, delivery_fee: 40, total: 340, free_delivery_over: 499 } })]
        : [200, cartAnswer({ promo_error: path.includes('promo=') ? "That promo code isn't valid" : null })],
  } as any);
  const person = open('/cart');
  const box = await screen.findByLabelText('Have a promo code?');
  await person.type(box, 'nope{Enter}');
  expect(await screen.findByRole('alert')).toHaveTextContent("isn't valid");
  await person.clear(box);
  await person.type(box, 'save{Enter}');
  expect(await screen.findByText('₹340.00')).toBeInTheDocument();
});

test("checkout is blocked while the cart has more than what's in stock", async () => {
  fakeApi({ ...loggedIn, 'GET /cart': [200, cartAnswer({ items: [{ ...cartRow, stock: 1 }] })] } as any);
  open('/cart');
  expect(await screen.findByText(/Only 1 left/)).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /Proceed to checkout/ })).not.toBeInTheDocument();
});

test('checkout checks the form, then sends the order and shows the receipt', async () => {
  const calls = fakeApi({
    ...loggedIn,
    'POST /orders/create': [201, { orderId: 12 }],
    'GET /orders/receipt/12': [200, {
      receipt: {
        order_id: 12, date: '2026-12-16T10:00:00Z', status: 'Pending', payment_method: 'upi', payment_status: 'paid',
        customer: { name: 'Asha Verma', email: user.email, phone: '9800000001' }, address: '22 Nehru Nagar, Jaipur, 302016',
        items: [{ product_id: 3, name: 'Toor Dal', unit: '1 kg', image: null, quantity: 2, price: 169, subtotal: 338 }],
        subtotal: 338, discount: 0, promo_code: null, delivery_fee: 40, total_amount: 378,
      },
    }],
  } as any);
  const person = open('/checkout');
  await person.click(await screen.findByRole('button', { name: /Place order/ }));
  expect(screen.getByText('Enter your city')).toBeInTheDocument();
  expect(calls.some((c) => c.path === '/orders/create')).toBe(false);

  await person.type(screen.getByLabelText(/House number/), '22 Nehru Nagar');
  await person.type(screen.getByLabelText(/City/), 'Jaipur');
  await person.type(screen.getByLabelText(/PIN code/), '302016');
  await person.click(screen.getByLabelText(/UPI/));
  await person.click(screen.getByRole('button', { name: /Place order/ }));

  expect(await screen.findByText('Order placed!')).toBeInTheDocument();
  expect(calls.find((c) => c.path === '/orders/create')!.body).toMatchObject({
    name: 'Asha Verma', phone: '9800000001', pincode: '302016', payment_method: 'upi', expected_total: 378,
  });
});

test('a guest who opens checkout logs in and comes back to it', async () => {
  fakeApi({ ...loggedIn, 'POST /auth/login': [200, { token: 'new', user }] } as any);
  const person = open('/checkout', false);
  await person.type(await screen.findByLabelText('Email address'), user.email);
  await person.type(screen.getByLabelText('Password'), 'secret1');
  await person.click(screen.getByRole('button', { name: 'Login' }));
  expect(await screen.findByRole('heading', { name: 'Checkout' })).toBeInTheDocument();
  expect(localStorage.getItem('token')).toBe('new');
});

test('an expired login is cleared', async () => {
  fakeApi({ ...loggedIn, 'GET /auth/verify-token': [401, { error: 'Invalid or expired token' }] } as any);
  open('/orders');
  expect(await screen.findByRole('heading', { name: 'Login to your account' })).toBeInTheDocument();
  expect(localStorage.getItem('token')).toBeNull();
});

test('customers are kept out of the admin pages', async () => {
  fakeApi({ ...loggedIn, 'GET /products': [200, { products: [], total: 0, page: 1, pages: 1 }] } as any);
  open('/admin');
  await waitFor(() => expect(window.location.pathname).toBe('/'));
});

test('an admin moves between pages and changes an order', async () => {
  const order = {
    id: 5, date: '2026-12-16T10:00:00Z', status: 'Pending', total_amount: 378, payment_method: 'cod',
    payment_status: 'pending', customer_name: 'Asha Verma', email: user.email, phone: null,
    address: null, city: null, pincode: null, item_count: 2,
  };
  const calls = fakeApi({
    ...loggedIn,
    'GET /auth/verify-token': [200, { user: { ...user, role: 'admin' } }],
    'GET /products': [200, { products: [], total: 0, page: 1, pages: 1 }],
    'GET /orders/admin/all': [200, { orders: [order] }],
    'PUT /orders/status/5': [200, { id: 5 }],
  } as any);
  const person = open('/admin/products');
  expect(await screen.findByRole('heading', { name: 'Products' }, { timeout: 5000 })).toBeInTheDocument();
  await person.click(screen.getByRole('link', { name: 'Orders' }));
  await person.selectOptions(await screen.findByLabelText('Status of RG-00005'), 'Processing');
  expect(calls.find((c) => c.method === 'PUT')!.body).toEqual({ status: 'Processing' });
  await person.click(screen.getByRole('link', { name: 'Categories' }));
  expect(await screen.findByRole('heading', { name: 'Categories' })).toBeInTheDocument();
});

test('signing up checks the passwords match', async () => {
  const calls = fakeApi({ ...loggedIn } as any);
  const person = open('/signup', false);
  await person.type(await screen.findByLabelText('Full name'), 'Asha');
  await person.type(screen.getByLabelText('Email address'), 'a@example.com');
  await person.type(screen.getByLabelText('Phone number'), '9800000001');
  await person.type(screen.getByLabelText('Password'), 'secret1');
  await person.type(screen.getByLabelText('Confirm password'), 'secret2');
  await person.click(screen.getByRole('button', { name: 'Create account' }));
  expect(calls.some((c) => c.path === '/auth/register')).toBe(false);
});
