import { prisma } from '../prisma';
import type { GameItem, Store } from '../types';
import { catalogId } from './validation';

const key = 'panel_steam_brl_v2';
const ttl = 2 * 60 * 60 * 1000;
type Snapshot = { data: string; expiresAt: Date };
let local: Snapshot | undefined;
let pending: Promise<GameItem[]> | undefined;

export function reference(game: GameItem): GameItem {
  return { ...game, priceSource: 'reference', opportunityScore: undefined, priceHistory: [], stores: [...game.stores].sort((a, b) => a.price - b.price) };
}

export function quoted(game: GameItem, offers: Store[], previous?: GameItem): GameItem {
  const stores = [...offers].sort((a, b) => a.price - b.price);
  const price = stores[0].price;
  const date = new Date().toISOString();
  const prior = previous?.priceCheckedAt ? previous : undefined;
  const low = prior && prior.allTimeLow.price <= price ? prior.allTimeLow : { price, date };
  const score = price === low.price ? 100 : Math.min(99, Math.round(100 * low.price / price));
  const history = prior?.priceHistory ?? [];
  return {
    ...game, stores, isFree: price === 0, priceCheckedAt: date, priceSource: 'live',
    priceHistory: [...history, { date, price, score }].slice(-30),
    allTimeLow: low, opportunityScore: history.length ? score : undefined,
  };
}

async function snapshot() {
  try {
    const record = await prisma.searchCache.findUnique({ where: { key } });
    return local && (!record || local.expiresAt > record.expiresAt) ? local : record;
  } catch {
    return local;
  }
}

export async function lastPanel(): Promise<{games: GameItem[]; fresh: boolean}> {
  try {
    const saved = await snapshot();
    if (saved) {
      const games = JSON.parse(saved.data);
      if (Array.isArray(games)) return { games, fresh: saved.expiresAt > new Date() };
    }
  } catch {
    // Uma leitura inválida não impede a nova coleta.
  }
  return { games: [], fresh: false };
}

async function collect(games: GameItem[]) {
  const previous = await lastPanel();
  if (previous.fresh && previous.games.length) return previous.games;

  const ids = [...new Set(games.map(game => catalogId(game.steamAppId)).filter(Boolean))];
  const prices = new Map<string, Store>();
  let duration = ttl;
  if (ids.length) {
    try {
      const response = await fetch(
        'https://store.steampowered.com/api/appdetails?appids=' + ids.join(',') + '&cc=br&filters=price_overview',
        { cache: 'no-store', signal: AbortSignal.timeout(3500) },
      );
      if (response.status === 429) {
        const retry = response.headers.get('retry-after');
        if (retry) {
          const wait = /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now();
          if (Number.isFinite(wait)) duration = Math.max(ttl, wait);
        }
      }
      if (response.ok) {
        const data = await response.json();
        for (const id of ids) {
          if (!id) continue;
          const result = data?.[id];
          const money = result?.data?.price_overview;
          if (result?.success === true && money?.currency === 'BRL' &&
              Number.isSafeInteger(money.final) && money.final >= 0) {
            prices.set(id, {
              id: 'steam', name: 'Steam', price: money.final / 100, isOfficial: true,
              url: 'https://store.steampowered.com/app/' + id,
              regularPrice: Number.isSafeInteger(money.initial) && money.initial > money.final
                ? money.initial / 100 : undefined,
            });
          }
        }
      }
    } catch {
      // Sem nova chamada por jogo se a loja estiver indisponível.
    }
  }

  const updated = games.map((game): GameItem => {
    const old = previous.games.find(item => item.id === game.id && item.steamAppId === game.steamAppId);
    const offer = prices.get(game.steamAppId ?? '');
    if (offer) return quoted(game, [offer], old ?? game);
    if (old?.priceCheckedAt && (!game.priceCheckedAt || old.priceCheckedAt > game.priceCheckedAt)) {
      return { ...old, priceSource: 'saved' };
    }
    return game;
  });
  const value = { data: JSON.stringify(updated), expiresAt: new Date(Date.now() + duration) };
  try {
    await prisma.searchCache.upsert({ where: { key }, update: value, create: { key, ...value } });
    local = undefined;
  } catch {
    local = value;
  }
  return updated;
}

// Inclui requisições simultâneas da busca popular e do painel na mesma coleta.
export function panelPrices(games: GameItem[]) {
  pending ??= collect(games).finally(() => { pending = undefined; });
  return pending;
}
