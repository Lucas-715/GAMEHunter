import { convertUSDToBRL } from '../../currency';
import { matchGameTitle } from '../matcher';
import { StoreAdapter, StorePriceResult } from '../types';
import { catalogId, decimalPrice } from '../validation';

const endpoint = 'https://www.cheapshark.com/api/1.0/games?';
const options: RequestInit = {
  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
  cache: 'no-store',
};

function redirectUrl(code: string): string {
  // A API pode entregar o código com escapes percentuais. Preserve um único nível.
  return 'https://www.cheapshark.com/redirect?dealID=' +
    encodeURIComponent(code).replace(/%25([a-f\d]{2})/gi, '%$1');
}

interface Deal {
  storeID?: unknown;
  dealID?: unknown;
  price?: unknown;
}

function bestDeal(deals: Deal[], store: string) {
  let best: { code: string; usd: number } | null = null;
  for (const deal of deals) {
    if (String(deal?.storeID) !== store || typeof deal.dealID !== 'string') continue;
    const code = deal.dealID.trim();
    const usd = decimalPrice(deal.price);
    if (code && usd !== null && (!best || usd < best.usd)) best = { code, usd };
  }
  return best;
}

export abstract class CheapSharkAdapter implements StoreAdapter {
  abstract storeId: string;
  abstract storeName: string;
  protected abstract providerId: string;
  isOfficial = true;

  // Estes adaptadores só expõem cotações, sem busca de catálogo própria.
  searchByTitle: StoreAdapter['searchByTitle'] = async () => [];

  async getPriceByIdentifier(identifier: string): Promise<StorePriceResult | null> {
    const query = identifier.trim();
    if (!query) return null;
    try {
      const search = await fetch(endpoint + 'title=' + encodeURIComponent(query) + '&limit=3', options);
      if (!search.ok) return null;
      const hits = await search.json();
      if (!Array.isArray(hits)) return null;

      const games = hits.filter(hit => catalogId(hit?.gameID) && typeof hit.external === 'string');
      const match = matchGameTitle(query, games.map(hit => hit.external));
      if (!match) return null;
      const gameId = catalogId(games.find(hit => hit.external === match.bestMatch)?.gameID);
      if (!gameId) return null;

      const details = await fetch(endpoint + 'id=' + gameId, options);
      if (!details.ok) return null;
      const data = await details.json();
      if (!Array.isArray(data?.deals)) return null;
      const offer = bestDeal(data.deals, this.providerId);
      if (!offer) return null;
      const price = await convertUSDToBRL(offer.usd);
      if (!Number.isFinite(price)) return null;

      return {
        storeId: this.storeId, storeName: this.storeName, isOfficial: this.isOfficial,
        price, url: redirectUrl(offer.code),
      };
    } catch (error) {
      console.warn(this.storeName + ': cotação indisponível', error);
      return null;
    }
  }
}
