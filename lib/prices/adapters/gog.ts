import { StoreAdapter, StorePriceResult, StoreSearchResult } from '../types';
import { matchGameTitle } from '../matcher';
import { catalogId, decimalPrice, isBrazilianPrice } from '../validation';

interface Product {
  id?: unknown;
  title?: string;
  storeLink?: string;
  price?: { finalMoney?: { amount?: unknown; currency?: unknown } };
}

function readProduct(item: Product | null): StoreSearchResult | null {
  const id = catalogId(item?.id);
  const money = item?.price?.finalMoney;
  const price = decimalPrice(money?.amount);
  if (!id || !price || !isBrazilianPrice(money?.currency)) return null;
  if (typeof item?.title !== 'string' || !item.title.trim()) return null;
  const title = item.title.trim();
  return {
    title, price, storeInternalId: id,
    url: item.storeLink || 'https://www.gog.com/en/games?query=' + encodeURIComponent(title),
  };
}

export class GogAdapter implements StoreAdapter {
  storeId = 'gog';
  storeName = 'GOG';
  isOfficial = true;

  private async products(parameters: string, byTitle: boolean): Promise<StoreSearchResult[]> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch('https://catalog.gog.com/v1/catalog?' + parameters + '&countryCode=BR&currencyCode=BRL&locale=en-US', {
        signal: controller.signal,
        headers: byTitle ? { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' } : undefined,
      });
      if (!res.ok) return [];
      const data = await res.json();
      if (!Array.isArray(data?.products)) return [];
      return data.products.map(readProduct).filter(Boolean);
    } catch (error) {
      console.warn('GogAdapter: catálogo indisponível', error);
      return [];
    } finally {
      clearTimeout(timer);
    }
  }

  async searchByTitle(title: string): Promise<StoreSearchResult[]> {
    const query = title.trim();
    return query ? this.products('query=like%3A' + encodeURIComponent(query) + '&limit=5', true) : [];
  }

  async getPriceByIdentifier(identifier: string): Promise<StorePriceResult | null> {
    const query = identifier.trim();
    const id = catalogId(query);
    const products = id ? await this.products('id=' + id, false) : await this.searchByTitle(query);
    const match = id ? null : matchGameTitle(query, products.map(item => item.title));
    const chosen = products.find(item => id ? item.storeInternalId === id : item.title === match?.bestMatch);
    if (!chosen) return null;
    return {
      storeId: this.storeId, storeName: this.storeName, isOfficial: this.isOfficial,
      price: chosen.price, url: chosen.url,
    };
  }
}
