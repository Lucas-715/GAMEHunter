export function catalogId(value: unknown): string | null {
  if (typeof value === 'number') return Number.isSafeInteger(value) && value > 0 ? String(value) : null;
  return typeof value === 'string' && /^[1-9]\d*$/.test(value.trim()) ? value.trim() : null;
}

/** As lojas enviam valores decimais em texto ou número. Não aceite só o prefixo numérico. */
export function decimalPrice(value: unknown): number | null {
  const price = typeof value === 'string' && /^\d+(\.\d+)?$/.test(value.trim())
    ? Number(value)
    : value;
  return typeof price === 'number' && Number.isFinite(price) && price >= 0 ? price : null;
}

export function isBrazilianPrice(currency: unknown): boolean {
  return currency == null || (typeof currency === 'string' && currency.toUpperCase() === 'BRL');
}
