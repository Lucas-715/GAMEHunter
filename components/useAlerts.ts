'use client';

import { useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import type { WishlistAlert } from '@/lib/types';

type AccountAlert = {
  id: string;
  gameId: string;
  conditionValue: number;
  status: string;
  game: {
    name: string;
    coverImageUrl: string | null;
    priceHistory: { price: number; store: { name: string } }[];
  };
};

async function readAlerts(signedIn: boolean): Promise<WishlistAlert[]> {
  if (!signedIn) return JSON.parse(localStorage.getItem('gamehunter_local_alerts') || '[]');
  const res = await fetch('/api/alerts');
  if (!res.ok) throw new Error('Falha ao carregar os alertas');
  const { alerts }: { alerts: AccountAlert[] } = await res.json();
  return alerts.map(({ id, gameId, game, conditionValue, status }) => ({
    id, gameId,
    gameName: game.name,
    targetPrice: conditionValue,
    currentPrice: game.priceHistory[0]?.price ?? 0,
    store: game.priceHistory[0]?.store?.name ?? 'Várias Lojas',
    image: game.coverImageUrl ?? '',
    active: status === 'ACTIVE',
  }));
}

export function useAlerts() {
  const { data, status } = useSession();
  const email = data?.user?.email;
  const [snapshot, setSnapshot] = useState<{ owner?: string | null; alerts: WishlistAlert[] }>({ alerts: [] });
  const alerts = snapshot.owner === email && status !== 'loading' ? snapshot.alerts : [];
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState(false);
  const version = useRef(0);

  useEffect(() => {
    if (status === 'loading') return;
    let active = true;
    const request = version.current;
    readAlerts(!!email).then(rows => {
      if (!active || request !== version.current) return;
      setSnapshot({ owner: email, alerts: rows });
      setError(false);
    }).catch(() => {
      if (active && request === version.current) setError(true);
    });
    return () => { active = false; };
  }, [email, status, revision]);

  function rememberAlert(alert: WishlistAlert) {
    version.current++;
    if (error || snapshot.owner !== email) setRevision(n => n + 1);
    setSnapshot(prev => ({
      owner: email,
      alerts: [alert, ...(prev.owner === email ? prev.alerts.filter(item => item.id !== alert.id) : [])],
    }));
  }

  return { alerts, rememberAlert, error, refresh: () => setRevision(n => n + 1) };
}
