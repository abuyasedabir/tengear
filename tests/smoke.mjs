/**
 * End-to-end checks against a running site: `node tests/smoke.mjs [http://localhost:3000]`.
 * Places real test orders, so use it only against a local or test database.
 */
import assert from "node:assert/strict";

const BASE = process.argv[2] ?? "http://localhost:3000";
let passed = 0;
async function check(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`ok    ${name}`);
  } catch (error) {
    console.log(`FAIL  ${name}\n      ${error.message}`);
    process.exitCode = 1;
  }
}
const post = (path, body) => fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M/wHwAEBgIApD5fRAAAAABJRU5ErkJggg==", "base64");
const upload = (bytes, name, type) => {
  const form = new FormData();
  form.append("file", new Blob([bytes], { type }), name);
  return fetch(`${BASE}/api/uploads`, { method: "POST", body: form });
};

const [artProduct] = await (await fetch(`${BASE}/api/products?ids=3`)).json();
const graphicId = artProduct.art.front.graphicId;

const customer = { name: "Test Customer", phone: "01712345678", email: "", district: "Sylhet", area: "", address: "12 Test Road, Sylhet", notes: "", paymentSender: "", paymentTrx: "" };
const customItem = (extra = {}) => ({
  key: "c1", kind: "custom", qty: 2, style: "oversized", color: "ink", size: "XXL", fit: "regular", fabric: "heavy",
  layers: [
    { id: "a", type: "text", side: "front", text: "RAFIQ", font: "anton", color: "#FFFFFF", size: 40, spacing: 0, italic: false, x: 300, y: 300, rotation: 0 },
    { id: "b", type: "image", side: "back", source: "graphic", graphicId, src: `/api/graphics/${graphicId}?color=FFFFFF`, name: "Mark", aspect: 1, w: 100, x: 300, y: 300, rotation: 0, color: "#FFFFFF" },
  ],
  ...extra,
});

for (const path of ["/", "/shop", "/shop?flag=new", "/shop?color=ink&size=XL&sort=price-asc", "/shop?q=river", "/product/game-over-oversized-tee", "/product/rickshaw-club-tee", "/studio", "/cart", "/wishlist", "/checkout", "/track", "/about", "/contact", "/size-guide", "/policies", "/sitemap.xml", "/robots.txt", "/admin/login"]) {
  await check(`page ${path}`, async () => assert.equal((await fetch(BASE + path)).status, 200));
}
await check("missing product returns 404", async () => assert.equal((await fetch(`${BASE}/product/nope`)).status, 404));

await check("admin pages redirect when signed out", async () => {
  for (const path of ["/admin", "/admin/orders", "/admin/settings"]) {
    const res = await fetch(BASE + path, { redirect: "manual" });
    assert.ok([302, 307].includes(res.status), `${path} gave ${res.status}`);
    assert.match(res.headers.get("location"), /\/admin\/login/);
  }
});

await check("graphics recolour and ignore unsafe colour values", async () => {
  const svg = await (await fetch(`${BASE}/api/graphics/${graphicId}?color=FF0000`)).text();
  assert.ok(svg.includes("#FF0000") && !svg.includes("currentColor"));
  const bad = await (await fetch(`${BASE}/api/graphics/${graphicId}?color=${encodeURIComponent('"><script>')}`)).text();
  assert.ok(!bad.includes("<script>"));
});

await check("uploads accept real images, store and return them", async () => {
  const res = await upload(PNG, "a.png", "image/png");
  assert.equal(res.status, 200);
  const { url } = await res.json();
  const got = await fetch(BASE + url);
  assert.equal(got.headers.get("content-type"), "image/png");
  assert.equal(Buffer.from(await got.arrayBuffer()).length, PNG.length);
});

await check("uploads reject SVG and fake images", async () => {
  assert.equal((await upload(Buffer.from("<svg onload=alert(1)></svg>"), "x.svg", "image/svg+xml")).status, 415);
  assert.equal((await upload(Buffer.from("<script>alert(1)</script>"), "x.png", "image/png")).status, 415);
});

await check("quote calculates custom price from the database", async () => {
  const q = await (await post("/api/quote", { items: [customItem()], district: "Sylhet" })).json();
  // 590 base + 150 oversized + 120 heavy + 50 XXL + 120 front + 120 back = 1150
  assert.equal(q.lines[0].unitPrice, 1150);
  assert.equal(q.subtotal, 2300);
  assert.equal(q.shipping, 130);
  assert.equal(q.total, 2430);
});

let orderNumber;
let orderToken;
await check("COD order succeeds and ignores any price sent by the browser", async () => {
  const res = await post("/api/orders", { ...customer, paymentMethod: "cod", items: [customItem({ unitPrice: 1, price: 1, total: 1 })], total: 1, subtotal: 1 });
  const data = await res.json();
  assert.equal(res.status, 200, data.error);
  assert.match(data.number, /^TG-/);
  orderNumber = data.number;
  orderToken = data.token;
});

await check("order page needs the secret link", async () => {
  assert.equal((await fetch(`${BASE}/order/${orderNumber}`)).status, 404);
  assert.equal((await fetch(`${BASE}/order/${orderNumber}?t=wrong`)).status, 404);
  const page = await fetch(`${BASE}/order/${orderNumber}?t=${orderToken}`);
  assert.equal(page.status, 200);
  assert.ok((await page.text()).includes("2,430"), "order total should be the server's");
});

await check("tracking needs the matching phone number", async () => {
  assert.equal((await post("/api/track", { number: orderNumber, phone: "01812345678" })).status, 404);
  const ok = await post("/api/track", { number: orderNumber.toLowerCase(), phone: "+880 1712-345678" });
  assert.equal(ok.status, 200);
  assert.ok((await ok.json()).href.includes(orderToken));
});

await check("orders with bad details are refused with a helpful message", async () => {
  for (const [patch, expected] of [
    [{ phone: "123" }, /mobile number/i],
    [{ district: "Atlantis" }, /district/i],
    [{ address: "" }, /address/i],
    [{ items: [] }, null],
  ]) {
    const res = await post("/api/orders", { ...customer, paymentMethod: "cod", items: [customItem()], ...patch });
    assert.equal(res.status, 422);
    if (expected) assert.match((await res.json()).error, expected);
  }
});

await check("designs pointing at outside images are refused", async () => {
  const bad = customItem({ layers: [{ id: "x", type: "image", side: "front", source: "upload", src: "https://evil.example/x.png", name: "x", aspect: 1, w: 100, x: 300, y: 300, rotation: 0 }] });
  assert.equal((await post("/api/orders", { ...customer, paymentMethod: "cod", items: [bad] })).status, 422);
});

await check("mobile payment is refused until the owner sets a number, or without a transaction ID", async () => {
  const res = await post("/api/orders", { ...customer, paymentMethod: "bkash", items: [customItem()] });
  assert.equal(res.status, 422);
});

await check("ready-made product order prices from the catalog", async () => {
  const products = await (await fetch(`${BASE}/api/products?ids=1`)).json();
  const p = products[0];
  const res = await post("/api/orders", { ...customer, phone: "01912345678", district: "Kushtia", paymentMethod: "cod", items: [{ key: "p1", kind: "product", qty: 1, productId: p.id, style: p.style, color: p.colors[0], size: "3XL" }] });
  const data = await res.json();
  assert.equal(res.status, 200, data.error);
  const html = await (await fetch(`${BASE}/order/${data.number}?t=${data.token}`)).text();
  const expected = (p.price + 100 + 60).toLocaleString("en-IN");
  assert.ok(html.includes(expected), `expected total ${expected}`);
});

await check("ready-made order refuses a colour the product doesn't come in", async () => {
  const [p] = await (await fetch(`${BASE}/api/products?ids=1`)).json();
  const res = await post("/api/orders", { ...customer, paymentMethod: "cod", items: [{ key: "p1", kind: "product", qty: 1, productId: p.id, style: p.style, color: "sky", size: "M" }] });
  assert.equal(res.status, 422);
});

console.log(`\n${passed} checks passed${process.exitCode ? ", with failures" : ""}.`);
