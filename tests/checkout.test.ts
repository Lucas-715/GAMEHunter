import assert from "node:assert/strict";
import { test } from "node:test";
import { calculateCartTotals } from "../lib/checkout";

test("o PIX incide sobre o saldo após o cupom, com cada desconto em centavos", () => {
  assert.deepEqual(calculateCartTotals([{ price: 79.99 }], 10, true), {
    subtotal: 79.99, couponDiscount: 8, pixDiscount: 3.6, finalTotal: 68.39,
  });
});

test("meio centavo de desconto arredonda para cima antes do PIX", () => {
  assert.deepEqual(calculateCartTotals([{ price: 79.95 }], 10, true), {
    subtotal: 79.95, couponDiscount: 8, pixDiscount: 3.6, finalTotal: 68.35,
  });
});

test("o cartão mantém só o cupom sobre o subtotal de vários jogos", () => {
  assert.deepEqual(calculateCartTotals([{ price: 19.99 }, { price: 60.01 }], 25, false), {
    subtotal: 80, couponDiscount: 20, pixDiscount: 0, finalTotal: 60,
  });
});

test("itens grátis e carrinho vazio mantêm o total zerado", () => {
  for (const items of [[], [{ price: 0 }]]) {
    assert.deepEqual(calculateCartTotals(items, 0, true), {
      subtotal: 0, couponDiscount: 0, pixDiscount: 0, finalTotal: 0,
    });
  }
});
