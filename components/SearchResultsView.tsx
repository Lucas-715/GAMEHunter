'use client';
import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { GameItem } from '@/lib/types';
import { GameList } from './GameList';
import styles from './GameList.module.css';

interface SearchResultsViewProps {
  query: string;
  games: GameItem[];
  loading: boolean;
  error: boolean;
  onSelectGame: (gameId: string) => void;
  onAddToCart?: (game: GameItem) => void;
}

export function SearchResultsView({ query, games, loading, error, onSelectGame, onAddToCart }: SearchResultsViewProps) {
  const [sort, setSort] = useState('relevance');
  const [limit, setLimit] = useState(400);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [type, setType] = useState('all');
  const [filters, setFilters] = useState(false);
  const platforms = [...new Set(games.flatMap(g => g.stores.map(s => s.name)))];
  const filtered = games.filter(g => g.name.toLowerCase().includes(query.toLowerCase())).flatMap(g => {
    const stores = g.stores.filter(store => !excluded.includes(store.name) &&
      (limit === 400 || store.price <= limit) &&
      (type === 'all' || (type === 'official' ? store.isOfficial : !store.isOfficial))
    ).sort((a, b) => a.price - b.price);
    return stores.length || (!g.stores.length && limit === 400 && !excluded.length && type === 'all') ? [{...g, stores}] : [];
  }).sort((a,b) => {
    if (sort === 'score') return (b.opportunityScore ?? 0) - (a.opportunityScore ?? 0);
    if (sort === 'relevance') return 0;
    if (!a.stores.length || !b.stores.length) return Number(!a.stores.length) - Number(!b.stores.length);
    return (sort === 'price_asc' ? 1 : -1) * (a.stores[0].price - b.stores[0].price);
  });
  const active = limit < 400 || excluded.length || type !== 'all';
  function clear() { setExcluded([]); setType('all'); setLimit(400); }
  return <section className={styles.results} aria-busy={loading}>
    <h1>Resultados para “{query}”</h1>
    {loading ? <p role="status">Consultando as lojas…</p> : error ? <p role="alert">Busca indisponível. Tente novamente em instantes.</p> : <>
      <div className={styles.toolbar}>
        <span>{filtered.length} {filtered.length === 1 ? 'jogo' : 'jogos'}</span>
        <button aria-expanded={filters} onClick={() => setFilters(!filters)}>
          <SlidersHorizontal size={16}/>Filtros{active ? ' ativos' : ''}
        </button>
        <select aria-label="Ordenar resultados" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="relevance">Relevância</option>
          <option value="price_asc">Menor preço</option><option value="price_desc">Maior preço</option>
          <option value="score">Maior score</option>
        </select>
      </div>
      {filters && <div className={styles.controls}>
        <label>{limit === 400 ? 'Sem limite de preço' : 'Até R$ ' + limit}
          <input aria-label="Preço máximo" type="range" min="0" max="400" step="10" value={limit} onChange={e => setLimit(Number(e.target.value))}/>
        </label>
        <fieldset><legend>Lojas</legend>
          {platforms.map(p => <label key={p}><input type="checkbox" checked={!excluded.includes(p)}
            onChange={() => setExcluded(old => old.includes(p) ? old.filter(x => x !== p) : [...old, p])} />{p}</label>)}
        </fieldset>
        <select aria-label="Tipo de loja" value={type} onChange={e => setType(e.target.value)}>
          <option value="all">Todas as lojas</option><option value="official">Oficiais</option><option value="keys">Revendedores</option>
        </select>
        <button onClick={clear}>Limpar filtros</button>
      </div>}
      {filtered.length ? <GameList games={filtered} onSelectGame={onSelectGame} onAddToCart={onAddToCart}/> :
        <p role="status">{active ? 'Nenhum resultado com estes filtros.' : 'Nenhum jogo encontrado. Tente uma parte do título.'}
          {active && <button onClick={clear}>Limpar filtros</button>}</p>}
    </>}
  </section>;
}
