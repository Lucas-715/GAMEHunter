export function calculateCartTotals(
  items: ReadonlyArray<{ price: number }>,
  couponPercent: number,
  applyPix: boolean,
) {
  // Cada linha exibida no resumo é descontada em centavos inteiros.
  const subtotal = items.reduce((sum, item) => sum + Math.round(item.price * 100), 0);
  const coupon = Math.round(subtotal * couponPercent / 100);
  const balance = subtotal - coupon;
  const pix = applyPix ? Math.round(balance * 5 / 100) : 0;

  return {
    subtotal: subtotal / 100,
    couponDiscount: coupon / 100,
    pixDiscount: pix / 100,
    finalTotal: Math.max(0, balance - pix) / 100,
  };
}
