import type { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import type { GameItem, Store } from '../types';
import { mockGames } from '../gamesData';
import { convertUSDToBRL } from '../currency';
import { priceAggregator } from '../prices/price-aggregator';
import { SteamAdapter } from '../prices/adapters/steam';
import { catalogId, decimalPrice } from '../prices/validation';
import { lastPanel, panelPrices, quoted, reference } from '../prices/panel';

const steam = new SteamAdapter();
const history = {
  where: { currency: 'BRL' }, orderBy: { collectionDate: 'desc' }, include: { store: true },
} as const;
type LocalGame = Prisma.GameGetPayload<{ include: { priceHistory: typeof history } }>;

function metadata(id: string, name: string, steamAppId?: string): GameItem {
  const root = steamAppId && 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/' + steamAppId;
  return {
    id, name, steamAppId, coverImageUrl: root ? root + '/header.jpg' : '/fantasy.jpg',
    bannerImage: root ? root + '/library_hero.jpg' : undefined,
    tags: [], stores: [], priceHistory: [], allTimeLow: { price: 0, date: '' },
  };
}

function fromLocal(row: LocalGame, curated?: GameItem): GameItem {
  const appId = row.steamAppId || row.coverImageUrl?.match(/\/apps\/(\d+)\//)?.[1] || curated?.steamAppId;
  const base = curated ?? metadata(row.id, row.name, appId);
  const stores = new Map<string, Store>();
  const records = row.priceHistory.filter(p => p.store.name.toLowerCase() !== 'epic games' && Number.isFinite(p.price) && p.price >= 0);
  for (const record of records) {
    const { id, name, type } = record.store;
    if (stores.has(id)) continue;
    stores.set(id, {
      id, name, price: record.price, isOfficial: type === 'OFFICIAL' || name === 'Nuuvem',
      url: record.link?.startsWith('https://') ? record.link : priceAggregator.buildStoreUrl(name, row.name, appId),
    });
  }
  if (!stores.size) return reference(base);
  const lowest = records.reduce((low, current) => current.price < low.price ? current : low);
  return {
    ...base, steamAppId: appId, coverImageUrl: row.coverImageUrl || base.coverImageUrl,
    tags: curated?.tags ?? [row.category, row.publisher].filter((v): v is string => !!v),
    isFree: row.isFree, stores: [...stores.values()].sort((a,b) => a.price - b.price),
    priceSource: 'saved', priceCheckedAt: records[0].collectionDate.toISOString(),
    priceHistory: records.slice(0, 30).reverse().map(p => ({ price: p.price, date: p.collectionDate.toISOString(), score: 0 })),
    allTimeLow: { price: lowest.price, date: lowest.collectionDate.toISOString() },
  };
}

async function discover(query: string) {
  try {
    const response = await fetch('https://www.cheapshark.com/api/1.0/games?title=' + encodeURIComponent(query) + '&limit=8', {
      signal: AbortSignal.timeout(3500), cache: 'no-store', headers: { 'User-Agent': 'GameHunter/1.0' },
    });
    if (!response.ok) return [];
    const hits = await response.json();
    return Array.isArray(hits) ? hits : [];
  } catch {
    return [];
  }
}

export const searchEngine = {
  async searchGames(query: string): Promise<{ games: GameItem[] }> {
    const term = query.trim();
    const key = term.toLowerCase();
    const generic = ['popular', 'ofertas', 'all', 'destaques'].includes(key);
    const games = new Map<string, GameItem>();
    for (const game of mockGames) {
      if (generic || game.name.toLowerCase().includes(key) || game.tags.some(tag => tag.toLowerCase().includes(key))) {
        games.set(game.name.toLowerCase(), reference(game));
      }
    }

    const rows = await prisma.game.findMany({
      where: generic ? {} : { name: { contains: term } }, include: { priceHistory: history }, take: 12,
    }).catch(() => []);
    for (const row of rows) {
      const existing = [...games.entries()].find(([, game]) =>
        (row.steamAppId && game.steamAppId === row.steamAppId) || game.name.toLowerCase() === row.name.toLowerCase());
      const game = fromLocal(row, existing?.[1]);
      if (game.stores.length || game.steamAppId) games.set(existing?.[0] ?? row.name.toLowerCase(), game);
    }

    if (generic) {
      const panel = await panelPrices([...games.values()].slice(0, 14));
      return { games: panel.filter(game => game.stores.length > 0) };
    }

    if (term.length >= 2) {
      const [items, deals, cached] = await Promise.all([steam.searchByTitle(term), discover(term), lastPanel()]);
      for (const [name, game] of games) {
        const saved = cached.games.find(g => g.steamAppId && g.steamAppId === game.steamAppId);
        if (saved?.priceCheckedAt && (!game.priceCheckedAt || saved.priceCheckedAt > game.priceCheckedAt)) {
          games.set(name, { ...saved, priceSource: 'saved' });
        }
      }

      for (const item of items) {
        const id = item.storeInternalId;
        if (!id || item.price <= 0) continue;
        const existing = [...games.entries()].find(([, g]) => g.steamAppId === id);
        const game = existing?.[1] ?? metadata(id, item.title, id);
        const store = { id: 'steam', name: 'Steam', price: item.price, isOfficial: true, url: item.url };
        games.set(existing?.[0] ?? item.title.toLowerCase(), quoted(game, [store], game));
      }

      for (const deal of deals) {
        const id = catalogId(deal?.steamAppID);
        const usd = decimalPrice(deal?.cheapest);
        const title = typeof deal?.external === 'string' && deal.external.trim();
        if (!id || !title || usd === null || !deal.cheapestDealID) continue;
        if ([...games.values()].some(g => g.steamAppId === id) || games.has(title.toLowerCase())) continue;
        const price = await convertUSDToBRL(usd);
        if (!Number.isFinite(price)) continue;
        games.set(title.toLowerCase(), quoted(metadata(id, title, id), [{
          id: 'cheapshark', name: 'CheapShark (USD convertido)', isOfficial: false, price,
          url: 'https://www.cheapshark.com/redirect?dealID=' + encodeURIComponent(deal.cheapestDealID).replace(/%25([a-f\d]{2})/gi, '%$1'),
        }]));
      }
    }
    return { games: [...games.values()].filter(game => game.stores.length).slice(0, 14) };
  },

  async getGameDetails(id: string): Promise<GameItem | null> {
    const [row, cached] = await Promise.all([
      prisma.game.findFirst({
        where: { OR: [{ id }, { steamAppId: id }, { slug: id }] }, include: { priceHistory: history },
      }).catch(() => null),
      lastPanel(),
    ]);
    const curated = mockGames.find(g => g.id === id || g.steamAppId === id || g.name.toLowerCase() === id.toLowerCase());
    let base = row ? fromLocal(row, curated) : curated && reference(curated);
    if (!base && catalogId(id)) {
      const app = await steam.getFullAppDetails(id);
      if (!app?.name) return null;
      base = {
        ...metadata(id, app.name, id), isFree: app.is_free,
        tags: app.genres?.map((genre: {description: string}) => genre.description) || [],
      };
    }
    if (!base) return null;
    const { id: gameId, steamAppId } = base;
    const prior = cached.games.find(g => g.id === gameId || (g.steamAppId && g.steamAppId === steamAppId));
    if (prior?.priceCheckedAt && (!base.priceCheckedAt || prior.priceCheckedAt > base.priceCheckedAt)) {
      base = { ...prior, priceSource: 'saved' };
    }
    const offers = await priceAggregator.getGamePrices(base);
    if (offers.length) return quoted(base, offers, base);
    return base.stores.length ? base : null;
  },
};
