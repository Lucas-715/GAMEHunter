'use client';

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import { CartModal, type CartItem } from './CartModal';
import type { GameItem } from '@/lib/types';
import { useHunter } from './HunterProvider';

const cartKey = 'gamehunter_cart';
const cartEvent = 'gamehunter:cart';

function subscribeToCart(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener(cartEvent, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(cartEvent, update);
  };
}

function saveCart(items: CartItem[]) {
  localStorage.setItem(cartKey, JSON.stringify(items));
  window.dispatchEvent(new Event(cartEvent));
}

function useCart(): CartItem[] {
  const saved = useSyncExternalStore(subscribeToCart, () => localStorage.getItem(cartKey), () => null);
  return useMemo(() => {
    try {
      const items = JSON.parse(saved ?? '[]');
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  }, [saved]);
}

type Cart = {
  count: number;
  open: (tab: 'cart' | 'library') => void;
  add: (game: GameItem, storeName?: string, customPrice?: number) => void;
};

const Context = createContext<Cart | null>(null);
export function useShopping() {
  const value = useContext(Context);
  if (!value) throw new Error('CartProvider ausente');
  return value;
}

export function CartProvider({ children }: {children: React.ReactNode}) {
  const cart = useCart();
  const { earn } = useHunter();
  const [tab, setTab] = useState<'cart' | 'library' | null>(null);
  const handleAddToCart = (game: GameItem, storeName?: string, customPrice?: number) => {
    const bestStore = game.stores?.[0];
    const finalPrice = customPrice ?? bestStore?.price;
    if (finalPrice == null || game.priceSource === 'reference') return;
    const finalStore = storeName ?? bestStore?.name ?? 'Steam';

    const newItem: CartItem = {
      gameId: game.id,
      name: game.name,
      price: finalPrice,
      storeName: finalStore,
      coverImageUrl: game.coverImageUrl,
      platform: finalStore.toLowerCase().includes('gog') ? 'GOG DRM-Free Key' : 'Chave Steam Oficial',
    };

    const exists = cart.some(i => i.gameId === game.id);
    if (exists) {
      saveCart(cart.map(item => item.gameId === game.id ? newItem : item));
    } else {
      saveCart([...cart, newItem]);
      earn('cart', game.id, 'Jogo no carrinho');
    }
    setTab('cart');
  };

  return <Context.Provider value={{ count: cart.length, open: setTab, add: handleAddToCart }}>
    {children}
    <CartModal isOpen={tab !== null} initialTab={tab || 'cart'} onClose={() => setTab(null)}
      cart={cart} onRemoveFromCart={id => saveCart(cart.filter(item => item.gameId !== id))}
      onClearCart={() => saveCart([])} />
  </Context.Provider>;
}
