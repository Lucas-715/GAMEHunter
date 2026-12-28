'use client';
import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useAlerts } from '@/components/useAlerts';
import { Navbar } from '@/components/Navbar';
import { DashboardView } from '@/components/DashboardView';
import { SearchResultsView } from '@/components/SearchResultsView';
import { GameDetailView } from '@/components/GameDetailView';
import { WishlistAlertsView } from '@/components/WishlistAlertsView';
import { Footer } from '@/components/Footer';
import { PiggyBank } from 'lucide-react';

// Modals
import { useHunter } from '@/components/HunterProvider';
import { useShopping } from '@/components/CartProvider';
import { useSearchParams } from 'next/navigation';
import { NewAlertModal } from '@/components/NewAlertModal';
import { SavingsModal } from '@/components/SavingsModal';
import { SteamImportModal } from '@/components/SteamImportModal';

// Mock Data
import { mockFreeGames } from '@/lib/gamesData';
import { GameItem } from '@/lib/types';

export default function Home() {
  return <Suspense fallback={<main className="p-8">Carregando ofertas…</main>}><Shop /></Suspense>;
}

function Shop() {
  const initial = useSearchParams().get('q') || '';
  const { earn } = useHunter();
  const { add: handleAddToCart } = useShopping();
  const [currentView, setCurrentView] = useState(initial ? 'search' : 'dashboard');
  const [searchQuery, setSearchQuery] = useState(initial);
  const [selectedGame, setSelectedGame] = useState<GameItem | null>(null);

  // API State
  const [dashboardGames, setDashboardGames] = useState<GameItem[]>([]);
  const [searchResults, setSearchResults] = useState<GameItem[]>([]);
  const { alerts: userAlerts, refresh: fetchAlerts, rememberAlert, error: alertsError } = useAlerts();
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [isNewAlertOpen, setIsNewAlertOpen] = useState(false);
  const [isSavingsOpen, setIsSavingsOpen] = useState(false);
  const [isSteamImportOpen, setIsSteamImportOpen] = useState(false);

  const [receivedQuery, setReceivedQuery] = useState('');
  const [searchError, setSearchError] = useState(false);

  // Fetch Dashboard Data
  useEffect(() => {
    const controller = new AbortController();
    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/games/dashboard', { signal: controller.signal });
        const data = await res.json();
        
        if (data.error) {
          setErrorMsg(data.error);
        }

        let combined: any[] = [];
        if (data.featured) combined = [...combined, ...data.featured];
        if (data.opportunities) combined = [...combined, ...data.opportunities];
        if (data.games) combined = [...combined, ...data.games];
        
        const uniqueGames = Array.from(new Map(combined.map(item => [item.id, item])).values()) as GameItem[];
        setDashboardGames(uniqueGames);
      } catch (err) {
        if (!controller.signal.aborted) console.error("Failed to load dashboard", err);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };
    void fetchDashboard();
    const timer = window.setInterval(fetchDashboard, 2 * 60 * 60 * 1000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query || currentView !== 'search') return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch('/api/games/search?q=' + encodeURIComponent(query), { signal: controller.signal });
        if (!res.ok) throw new Error();
        const { games = [] }: { games?: GameItem[] } = await res.json();
        if (controller.signal.aborted) return;
        setSearchResults(games);
        setSearchError(false);
        const found = games.find(game => game.name.toLowerCase().includes(query.toLowerCase()));
        if (found && query.length >= 3) earn('search', found.id, 'Jogo encontrado');
      } catch {
        if (!controller.signal.aborted) {
          setSearchResults([]);
          setSearchError(true);
        }
      } finally {
        if (!controller.signal.aborted) setReceivedQuery(query);
      }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [searchQuery, currentView, earn]);

  // Handlers
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setReceivedQuery('');
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (query.trim().length > 0) {
      setCurrentView('search');
    } else {
      setCurrentView('dashboard');
    }
  };

  const selectedRequest = useRef<AbortController | null>(null);
  const handleSelectGame = (gameId: string) => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    selectedRequest.current?.abort();
    const request = new AbortController();
    selectedRequest.current = request;
    const localMatch = (currentView === 'search' ? searchResults : dashboardGames).find(g => g.id === gameId);
    
    // Abre imediatamente com os dados locais se já tivermos para resposta instantânea, e atualiza em seguida
    if (localMatch) {
      setSelectedGame(localMatch);
      setCurrentView('game-detail');
    }

    fetch(`/api/games/${encodeURIComponent(gameId)}`, { signal: request.signal })
      .then(res => res.json())
      .then(data => {
        if (data.game && !request.signal.aborted) {
          const game: GameItem = data.game;
          if (game.priceSource === 'live') {
            const refresh = (games: GameItem[]) => games.map(g => g.id === gameId ? game : g);
            setDashboardGames(refresh);
            setSearchResults(refresh);
          }
          if (game.priceSource === 'live' || !localMatch?.priceCheckedAt) setSelectedGame(game);
        }
      })
      .catch(err => {
        if (!request.signal.aborted) console.warn("Using local game details fallback", err);
      });
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-transparent text-foreground flex flex-col font-sans selection:bg-primary/30">
      
      <Navbar 
        currentView={currentView}
        onNavigate={(view) => {
          window.scrollTo({ top: 0, behavior: 'instant' });
          setCurrentView(view);
          if (view !== 'search') setSearchQuery('');
        }}
        onSearch={handleSearch}
        query={searchQuery}
      />

      <main className={`flex-1 w-full mx-auto px-4 max-w-7xl ${currentView === 'dashboard' ? '' : 'py-8'}`}>
        {currentView === 'dashboard' && (
          <DashboardView 
            games={dashboardGames}
            freeGames={mockFreeGames}
            onSelectGame={handleSelectGame}
            onClaimFreeGame={(id) => {
              const game = mockFreeGames.find(g => g.id === id);
              if (game) earn('free', game.id, 'Seleção gratuita');
              if (game && game.claimUrl && game.claimUrl !== '#') {
                window.open(game.claimUrl, '_blank', 'noopener,noreferrer');
              } else {
                window.open('https://store.epicgames.com/pt-BR/free-games', '_blank');
              }
            }}
            onQuickBuy={(game) => handleAddToCart(game)}
            isLoading={isLoading}
            errorMsg={errorMsg}
          />
        )}

        {currentView === 'search' && (
          <SearchResultsView 
            query={searchQuery.trim()}
            loading={receivedQuery !== searchQuery.trim()}
            error={searchError}
            games={searchResults}
            onSelectGame={handleSelectGame}
            onAddToCart={(game) => handleAddToCart(game)}
          />
        )}

        {currentView === 'game-detail' && selectedGame && (
          <GameDetailView 
            game={selectedGame}
            onAlertCreated={rememberAlert}
            onBack={() => setCurrentView(searchQuery ? 'search' : 'dashboard')}
            onAddToCart={handleAddToCart}
          />
        )}

        {currentView === 'wishlist' && (
          <WishlistAlertsView 
            alerts={userAlerts}
            loadError={alertsError}
            onNewAlert={() => setIsNewAlertOpen(true)}
            onImportSteam={() => setIsSteamImportOpen(true)}
            onRefreshAlerts={fetchAlerts}
          />
        )}
      </main>

      {/* Economia fica no fluxo da página, sem cobrir controles. */}
      <button 
        onClick={() => setIsSavingsOpen(true)}
        className="mx-auto mb-6 flex min-h-11 items-center gap-2 text-foreground hover:text-primary"
        title="Ver economia potencial"
      >
        <div className="p-1.5 bg-primary/20 text-primary rounded-full group-hover:scale-110 transition-transform">
          <PiggyBank size={16} />
        </div>
        <span className="text-xs font-bold font-mono">Economia</span>
      </button>

      <Footer />

      {/* Modais */}
      <NewAlertModal 
        isOpen={isNewAlertOpen} 
        onClose={() => setIsNewAlertOpen(false)} 
        onAlertCreated={rememberAlert}
      />
      <SavingsModal 
        isOpen={isSavingsOpen} 
        onClose={() => setIsSavingsOpen(false)} 
        alerts={userAlerts}
      />
      <SteamImportModal 
        isOpen={isSteamImportOpen} 
        onClose={() => setIsSteamImportOpen(false)} 
        onImportSuccess={() => fetchAlerts()}
      />

    </div>
  );
}
