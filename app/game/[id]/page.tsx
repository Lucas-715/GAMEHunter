'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useShopping } from '@/components/CartProvider';
import { Navbar } from '@/components/Navbar';
import { GameDetailView } from '@/components/GameDetailView';
import { Footer } from '@/components/Footer';
import { Loader2 } from 'lucide-react';

export default function GameDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { add } = useShopping();
  const [game, setGame] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchGame() {
      try {
        setLoading(true);
        const res = await fetch(`/api/games/${params.id}`);
        const data = await res.json();
        if (data.game) {
          setGame(data.game);
        } else {
          setError(true);
        }
      } catch (e) {
        console.error("Failed to load game", e);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    if (params.id) void fetchGame();
  }, [params.id]);

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-primary/30">
      <Navbar currentView="game-detail" />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        {loading && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
            <Loader2 size={36} className="text-primary animate-spin" />
            <p className="text-sm text-muted-foreground">Buscando cotações atualizadas...</p>
          </div>
        )}

        {!loading && error && (
          <div className="p-12 text-center">
            <h2 className="text-2xl font-bold mb-2">Jogo não encontrado</h2>
            <p className="text-sm text-muted-foreground mb-6">Não conseguimos localizar este título na nossa base.</p>
            <button onClick={() => router.push('/')} className="btn-primary py-2.5 px-6 rounded-xl font-bold text-xs">
              Voltar ao Início
            </button>
          </div>
        )}

        {!loading && game && (
          <GameDetailView game={game} onAddToCart={add} onBack={() => router.push('/')} />
        )}
      </main>

      <Footer />

    </div>
  );
}
