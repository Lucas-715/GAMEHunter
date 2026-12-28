export interface PriceHistory {
  date: string;
  price: number;
  score: number;
}

export interface Store {
  id: string;
  name: string;
  price: number;
  regularPrice?: number;
  url: string;
  isOfficial: boolean;
}

export interface GameItem {
  id: string;
  steamAppId?: string;
  name: string;
  coverImageUrl: string;
  bannerImage?: string;
  isFree?: boolean;
  priceSource?: 'live' | 'saved' | 'reference';
  priceCheckedAt?: string;
  priceHistory: PriceHistory[];
  allTimeLow: {
    price: number;
    date: string;
  };
  stores: Store[];
  tags: string[];
  opportunityScore?: number;
}

export interface FreeGame {
  id: string;
  title: string;
  provider: string;
  image: string;
  claimUrl: string;
  expiresAt: string;
}

export interface WishlistAlert {
  id: string;
  gameId: string;
  gameName: string;
  targetPrice: number;
  currentPrice: number;
  store: string;
  image: string;
  active: boolean;
}
