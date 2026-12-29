'use client';
import React, { useState } from 'react';
import { GameItem, FreeGame } from '../lib/types';
import { ArrowUpDown, ExternalLink } from 'lucide-react';
import GameShelf from './GameShelf';
import styles from './Shop.module.css';
import { GameList, discount } from './GameList';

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
  const [sort, setSort] = useState('default');
  const [filter, setFilter] = useState('Todos');
  const hasScores = games.some(g => g.opportunityScore != null && g.priceSource !== 'reference');
  const featured = games.filter(g => (g.bannerImage || g.coverImageUrl) && g.stores?.length);
  const available = games.filter(g => g.priceSource !== 'reference' && g.stores?.length);
  const tabs = ['Todos', 'Em promoção', 'Até R$ 50', 'Grátis'];
  const price = (game: GameItem) => game.stores?.[0]?.price ?? Infinity;
  const list = (filter === tabs[1] ? available.filter(g => discount(g) > 0) :
    filter === tabs[2] ? available.filter(g => price(g) <= 50) : [...games]).sort((a, b) => {
      const unavailable = (g: GameItem) => Number(!g.stores?.length || g.priceSource === 'reference');
      if (unavailable(a) !== unavailable(b)) return unavailable(a) - unavailable(b);
      if (sort === 'discount') return discount(b) - discount(a);
      if (sort === 'name') return a.name.localeCompare(b.name, 'pt-BR');
      if (sort === 'default' && hasScores) return (b.opportunityScore ?? 0) - (a.opportunityScore ?? 0);
      return price(a) - price(b);
    });

  if (isLoading) return <p role="status" className={styles.empty}>Consultando preços nas lojas…</p>;
  if (errorMsg || !games.length) return <div className={styles.empty}>
    <p>{errorMsg ? 'Não conseguimos consultar as ofertas.' : 'Nenhuma oferta disponível. Busque um jogo pelo nome.'}</p>
    <button onClick={() => window.location.reload()}>Tentar novamente</button>
  </div>;

  return <div className={styles.dashboard}>
    <GameShelf games={featured.length ? featured : games} onSelectGame={onSelectGame} onQuickBuy={onQuickBuy} />
    <section aria-labelledby="deals" className={styles.deals}>
      <h2 id="deals">Melhores Oportunidades</h2>
      <div role="group" aria-label="Filtrar ofertas" className={styles.filters}>
        {tabs.map(label => <button key={label} aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}
      </div>
      {filter !== 'Grátis' && <label className={styles.sort}>
        <ArrowUpDown size={16} />
        <select aria-label="Ordenar ofertas" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="default">{hasScores ? 'Maior score' : 'Menor preço'}</option>
          {hasScores && <option value="price">Menor preço</option>}
          <option value="discount">Maior desconto</option>
          <option value="name">Nome</option>
        </select>
      </label>}
      <div className={styles.results}>
        {filter === 'Grátis' ? <>
          <p className={styles.note}>Seleções gratuitas das lojas. Consulte a disponibilidade e os requisitos em cada site.</p>
          {freeGames.map(g => <button key={g.id} onClick={() => onClaimFreeGame(g.id)} className={styles.provider}>
            {g.provider}<ExternalLink size={18} />
          </button>)}
        </> : list.length ? <GameList games={list} onSelectGame={onSelectGame} onAddToCart={onQuickBuy} /> :
          <div className={styles.empty}><p>Nenhum jogo corresponde a este filtro.</p>
            <button onClick={() => setFilter('Todos')}>Ver todos os jogos</button></div>}
      </div>
    </section>
  </div>;
};
export default DashboardView;
