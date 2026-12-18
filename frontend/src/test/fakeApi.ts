import { vi } from 'vitest';

export interface Call {
  method: string;
  path: string;
  body: any;
}
type Answer = [status: number, body: unknown];

/**
 * Stands in for the backend. `routes` maps "GET /cart" (without the query
 * string) to an answer, or to a function of the call. Returns the calls made.
 */
export function fakeApi(routes: Record<string, Answer | ((call: Call) => Answer)>) {
  const calls: Call[] = [];
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = new URL(String(input));
    const call: Call = {
      method: init?.method || 'GET',
      path: url.pathname + url.search,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    };
    calls.push(call);
    const route = routes[`${call.method} ${url.pathname}`];
    const [status, body] = !route ? [404, { error: 'Not found' }] : typeof route === 'function' ? route(call) : route;
    return new Response(JSON.stringify(body), { status });
  });
  return calls;
}

export const user = { id: 7, name: 'Asha Verma', email: 'asha@example.com', role: 'user', phone: '9800000001' };

export const cartRow = {
  id: 1, product_id: 3, quantity: 2, name: 'Toor Dal', unit: '1 kg', price: 169, mrp: 190,
  stock: 5, image: '/products/toor-dal.jpg', category_name: 'Grocery',
};

export const cartAnswer = (changes: object = {}) => ({
  items: [cartRow],
  totals: { subtotal: 338, discount: 0, delivery_fee: 40, total: 378, free_delivery_over: 499 },
  promo: null,
  promo_error: null,
  ...changes,
});
