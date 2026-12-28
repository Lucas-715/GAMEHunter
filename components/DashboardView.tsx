'use client';
import React, { useState } from 'react';
import { GameItem, FreeGame } from '../lib/types';
import { Gift, ShoppingCart } from 'lucide-react';
import GameShelf from './GameShelf';
import styles from './Shop.module.css';
import { GamificationWidget } from './GamificationWidget';

interface DashboardViewProps {
  games: GameItem[];
  freeGames: FreeGame[];
  onSelectGame: (gameId: string) => void;
  onClaimFreeGame: (gameId: string) => void;
  onQuickBuy: (game: GameItem, storeUrl?: string) => void;
  isLoading?: boolean;
  errorMsg?: string | null;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  games,
  freeGames,
  onSelectGame,
  onClaimFreeGame,
  onQuickBuy,
  isLoading,
  errorMsg,
}) => {
  const [sortCriteria, setSortCriteria] = useState<'score' | 'price'>('score');
  const hasScores = games.some(game => game.opportunityScore != null && game.priceSource !== 'reference');

  // Jogos em destaque com lojas válidas
  const featuredGames = games.filter((g) => (g.bannerImage || g.coverImageUrl) && (g.stores || []).length > 0);
  const getOpportunityScore = (game: GameItem) => {
    return game.priceSource === 'reference' ? 0 : game.opportunityScore || 0;
  };

  const sortedGames = [...games].sort((a, b) => {
    if (a.priceSource === 'reference' && b.priceSource !== 'reference') return 1;
    if (b.priceSource === 'reference' && a.priceSource !== 'reference') return -1;
    if (sortCriteria === 'score' && hasScores) {
      return getOpportunityScore(b) - getOpportunityScore(a);
    }
    if (sortCriteria === 'price' || !hasScores) {
      return (a.stores?.[0]?.price || 0) - (b.stores?.[0]?.price || 0);
    }
    return 0;
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-10 h-10 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-muted-foreground text-sm font-medium animate-pulse">
          Rastreando menores preços em lojas oficiais...
        </p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="p-8 text-center text-danger font-bold bg-danger/10 border border-danger/20 rounded-2xl">
        Erro ao comunicar com a base: {errorMsg}
      </div>
    );
  }

  if (!games.length) {
    return (
      <div className="p-12 text-center text-muted-foreground glass-panel rounded-2xl border border-border">
        Nenhum jogo cadastrado no momento. Tente pesquisar por um título acima.
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      <GameShelf games={featuredGames.length ? featuredGames : games} onSelectGame={onSelectGame} onQuickBuy={onQuickBuy} />

      {/* Grid Principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Coluna Esquerda: Gamificação & Jogos Grátis */}
        <div className="lg:col-span-1 space-y-6 order-last">
          <GamificationWidget />
          
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-primary/10 rounded-xl text-primary">
                <Gift size={20} />
              </div>
              <h2 className="text-lg font-bold tracking-tight text-foreground">Jogos Grátis da Semana</h2>
            </div>
            
            <div className="flex flex-col gap-3">
              {freeGames.map(game => (
                <div key={game.id} className="glass-panel rounded-2xl p-3 flex gap-3.5 hover-card group border border-border">
                  <img 
                    src={game.image} 
                    alt={game.title} 
                    className="w-20 h-20 object-cover rounded-xl group-hover:scale-105 transition-transform border border-border"
                  />
                  <div className="flex flex-col justify-between flex-1 py-0.5 min-w-0">
                    <div>
                      <h3 className="font-bold text-xs truncate group-hover:text-primary transition-colors text-foreground">{game.title}</h3>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{game.provider}</p>
                    </div>
                    <button 
                      onClick={() => onClaimFreeGame(game.id)}
                      className="min-h-11 text-xs font-bold text-primary hover:text-primary/80 self-start flex items-center gap-1"
                    >
                      Resgatar na loja →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coluna Direita: Melhores Oportunidades */}
        <div className={styles.ranking}>
          <div className={styles.rankHead}>
            <h2>Melhores Oportunidades</h2>
            {hasScores && <select aria-label="Ordenar ofertas" value={sortCriteria}
              onChange={(e) => setSortCriteria(e.target.value === 'price' ? 'price' : 'score')}
            >
              <option value="score">Maior Score</option>
              <option value="price">Preço atual</option>
            </select>}
          </div>

          <div className={styles.tableWrap}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-secondary/30">
                    <th className="px-5 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Jogo</th>
                    <th className="px-5 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider text-center">{hasScores && 'Score'}</th>
                    <th className="px-5 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider text-right">Preço</th>
                    <th className="px-5 py-3 text-[11px] font-bold text-muted-foreground uppercase tracking-wider text-right">Opções</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {sortedGames.map((game) => {
                    const score = getOpportunityScore(game);
                    const bestStore = game.stores?.[0];
                    const price = bestStore?.price || 0;
                    const historic = game.allTimeLow?.price ?? price;

                    return (
                      <tr 
                        key={game.id} 
                        className="hover:bg-secondary/30 transition-colors group cursor-pointer" 
                        onClick={() => onSelectGame(game.id)}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3.5">
                            <img 
                              src={game.coverImageUrl || '/placeholder.jpg'} 
                              alt="" loading="lazy"
                              className="w-11 h-11 rounded-lg object-cover border border-border" 
                            />
                            <button className="font-bold text-left text-foreground group-hover:text-primary max-w-[200px]">
                              {game.name}
                            </button>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg font-bold font-mono text-xs border border-primary/30 bg-primary/10 text-primary">
                            {score || null}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex flex-col items-end">
                            <strong>{bestStore ? 'R$ ' + price.toFixed(2).replace('.', ',') : 'Sem oferta'}</strong>
                            {game.priceSource === 'reference' ? <small>Referência</small> : game.priceSource === 'saved' ? <small>Última cotação</small> : price > historic && <small>Mín. R$ {historic.toFixed(2).replace('.', ',')}</small>}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={(e) => { e.stopPropagation(); onQuickBuy(game); }}
                              className="p-2 rounded-lg bg-primary/10 text-primary border border-primary/30 hover:bg-primary hover:text-black transition-all"
                              disabled={!bestStore || game.priceSource === 'reference'} title="Adicionar Key ao Carrinho"
                            >
                              <ShoppingCart size={15} />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); onSelectGame(game.id); }}
                              className="btn-sm py-1.5 px-3 rounded-lg text-xs font-bold btn-secondary hover:btn-primary"
                            >
                              Ver Lojas
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default DashboardView;
