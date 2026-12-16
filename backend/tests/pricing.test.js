const { priceOrder, promoProblem } = require("../utils/pricing");

const fresh10 = { code: "FRESH10", kind: "percent", value: 10, min_subtotal: 499, first_order_only: 1, is_active: 1 };
const save50 = { code: "SAVE50", kind: "flat", value: 50, min_subtotal: 999, first_order_only: 0, is_active: 1 };

describe("priceOrder", () => {
  test("charges delivery below ₹499", () => {
    expect(priceOrder([{ price: 100, quantity: 2 }], null)).toMatchObject({ subtotal: 200, delivery_fee: 40, total: 240 });
  });
  test("delivers free from exactly ₹499", () => {
    expect(priceOrder([{ price: 499, quantity: 1 }], null)).toMatchObject({ delivery_fee: 0, total: 499 });
  });
  test("a promo doesn't bring the delivery fee back", () => {
    expect(priceOrder([{ price: 500, quantity: 1 }], fresh10)).toMatchObject({ discount: 50, delivery_fee: 0, total: 450 });
  });
  test("takes a flat amount off", () => {
    expect(priceOrder([{ price: 1000, quantity: 1 }], save50).total).toBe(950);
  });
  test("rounds to paise", () => {
    expect(priceOrder([{ price: 0.1, quantity: 3 }], null).subtotal).toBe(0.3);
  });
  test("an empty cart costs nothing", () => {
    expect(priceOrder([], null).total).toBe(0);
  });
});

describe("promoProblem", () => {
  test("accepts a first order over the minimum", () => expect(promoProblem(fresh10, 600, 0)).toBeNull());
  test("rejects a later order", () => expect(promoProblem(fresh10, 600, 1)).toMatch(/first order/));
  test("rejects a small order", () => expect(promoProblem(save50, 998, 0)).toMatch(/₹999/));
  test("rejects an unknown or disabled code", () => {
    expect(promoProblem(undefined, 600, 0)).toMatch(/isn't valid/);
    expect(promoProblem({ ...save50, is_active: 0 }, 2000, 0)).toMatch(/isn't valid/);
  });
});
