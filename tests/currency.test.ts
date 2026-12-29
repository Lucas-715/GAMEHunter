import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { convertUSDToBRL, getUSDtoBRL } from "../lib/currency";

const sixHours = 6 * 60 * 60 * 1000;
let now = Date.UTC(2026, 0, 1);

function mockRate(t: TestContext, response: () => Response) {
  // Avança um dia por cenário para expirar o cache do módulo sem esperar em tempo real.
  now += 24 * 60 * 60 * 1000;
  t.mock.method(Date, "now", () => now);
  return t.mock.method(globalThis, "fetch", async () => response());
}

function quote(ask: unknown) {
  return Response.json({ USDBRL: { ask } });
}

for (const [name, ask] of [
  ["zero", "0"],
  ["negativa", -1],
  ["infinita", "Infinity"],
  ["com texto após o número", "5.20 USD"],
  ["com vírgula inesperada", "5,20"],
  ["em formato de lista", ["5.20"]],
] as const) {
  test(`cotação ${name} usa a contingência sem contaminar o cache`, async (t) => {
    const request = mockRate(t, () => quote("5.12"));
    request.mock.mockImplementationOnce(async () => quote(ask));
    assert.equal(await getUSDtoBRL(), 5.5);
    assert.equal(await getUSDtoBRL(), 5.12);
    assert.equal(request.mock.callCount(), 2);
  });
}

test("uma cotação válida dura seis horas e expira no limite", async (t) => {
  const request = mockRate(t, () => quote(5.25));
  request.mock.mockImplementationOnce(async () => quote("5.10"));
  assert.equal(await getUSDtoBRL(), 5.1);
  now += sixHours - 1;
  assert.equal(await getUSDtoBRL(), 5.1);
  assert.equal(request.mock.callCount(), 1);
  now += 1;
  assert.equal(await getUSDtoBRL(), 5.25);
  assert.equal(request.mock.callCount(), 2);
});

test("HTTP 503 usa a cotação de contingência e permite nova consulta", async (t) => {
  const request = mockRate(t, () => quote("5.30"));
  request.mock.mockImplementationOnce(async () => new Response(null, { status: 503 }));
  assert.equal(await convertUSDToBRL(10), 55);
  assert.equal(await convertUSDToBRL(10), 53);
});

test("conversão para reais arredonda ao centavo e preserva ofertas grátis", async (t) => {
  mockRate(t, () => quote("5.124"));
  assert.equal(await convertUSDToBRL(9.99), 51.19);
  assert.equal(await convertUSDToBRL(0), 0);
});
