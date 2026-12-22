import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateRevenue, money } from "../src/lib/calculator.mjs";

test("reference inputs produce the exact displayed annual and monthly revenue", () => {
  assert.deepEqual(calculateRevenue({ worth: 2500, leads: 30, close: 15 }), {
    customers: 4.5,
    monthly: 11250,
    yearly: 135000,
  });
  assert.equal(money(135000), "R135,000");
});

test("minimum and maximum supported inputs produce finite results", () => {
  assert.deepEqual(calculateRevenue({ worth: 250, leads: 5, close: 1 }), {
    customers: 0.05,
    monthly: 12.5,
    yearly: 150,
  });
  assert.deepEqual(calculateRevenue({ worth: 20000, leads: 100, close: 50 }), {
    customers: 50,
    monthly: 1000000,
    yearly: 12000000,
  });
});

test("invalid and untrusted input is rejected", () => {
  for (const value of [
    null,
    [],
    {},
    { worth: "2500", leads: 30, close: 15 },
    { worth: Infinity, leads: 30, close: 15 },
    { worth: 2500, leads: 101, close: 15 },
    { worth: 2500, leads: 30, close: 0 },
  ])
    assert.throws(() => calculateRevenue(value), RangeError);
});
