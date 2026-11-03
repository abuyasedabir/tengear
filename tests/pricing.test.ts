import assert from "node:assert/strict";
import { test } from "node:test";
import { priceCustom, priceProduct, shippingFor, sumLines } from "../src/lib/pricing.ts";
import { normalizePhone } from "../src/lib/bd.ts";

const fees = { customBase: 590, sidePrint: 120, extraLayer: 30, uploadFee: 40 };

test("blank custom shirt costs the base price", () => {
  assert.equal(sumLines(priceCustom({ fees, layers: [] })), 590);
});

test("each printed side, extra element and upload adds its fee", () => {
  const lines = priceCustom({
    fees,
    layers: [
      { side: "front", type: "text" },
      { side: "front", type: "image", source: "upload" },
      { side: "back", type: "image", source: "graphic" },
    ],
  });
  assert.equal(sumLines(lines), 590 + 120 + 30 + 120 + 40);
});

test("style, fabric, fit and size extras are included", () => {
  const lines = priceCustom({
    fees,
    style: { label: "Oversized", priceDelta: 150 },
    fabric: { label: "Heavy", priceDelta: 120 },
    fit: { label: "Relaxed", priceDelta: 40 },
    size: { label: "XXL", priceDelta: 50 },
    layers: [],
  });
  assert.equal(sumLines(lines), 590 + 150 + 120 + 40 + 50);
});

test("product price includes the size extra", () => {
  assert.equal(sumLines(priceProduct({ base: 790, size: { label: "3XL", priceDelta: 100 } })), 890);
  assert.equal(sumLines(priceProduct({ base: 790, size: { label: "M", priceDelta: 0 } })), 790);
});

test("delivery depends on district, with an optional free threshold", () => {
  const rates = { kushtia: 60, dhaka: 90, outside: 130, freeAbove: 0 };
  assert.equal(shippingFor("Kushtia", 500, rates), 60);
  assert.equal(shippingFor("Dhaka", 500, rates), 90);
  assert.equal(shippingFor("Sylhet", 500, rates), 130);
  assert.equal(shippingFor("Sylhet", 3000, { ...rates, freeAbove: 2000 }), 0);
});

test("Bangladeshi mobile numbers are normalised and invalid ones rejected", () => {
  assert.equal(normalizePhone("+880 1712-345678"), "01712345678");
  assert.equal(normalizePhone("01712345678"), "01712345678");
  assert.equal(normalizePhone("8801912345678"), "01912345678");
  assert.equal(normalizePhone("01212345678"), null);
  assert.equal(normalizePhone("12345"), null);
});
