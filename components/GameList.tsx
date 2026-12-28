import { ShoppingCart, ChevronRight } from 'lucide-react';
import type { GameItem } from '@/lib/types';
import styles from './GameList.module.css';

export function discount(game: GameItem) {
  const store = game.stores?.[0];
  if (!store?.regularPrice || store.regularPrice <= store.price || game.priceSource === 'reference') return 0;
  return Math.round(100 * (1 - store.price / store.regularPrice));
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const money = (n: number) => brl.format(n).replace(/\s/g, ' ');

export function GameList({ games, onSelectGame, onAddToCart }: {
  games: GameItem[];
  onSelectGame: (id: string) => void;
  onAddToCart?: (game: GameItem) => void;
}) {
  const scored = games.some(g => g.opportunityScore != null && g.priceSource !== 'reference');
  return <table className={styles.list} data-score={scored}>
    <caption className="sr-only">Jogos e preços por loja</caption>
    <thead><tr><th>Jogo</th><th>Score</th><th>Desconto</th><th>Preço</th><th>Ações</th></tr></thead>
    <tbody>
      {games.map(game => {
        const store = game.stores?.[0];
        const score = game.priceSource !== 'reference' ? game.opportunityScore : null;
        const saving = discount(game);
        const min = game.allTimeLow?.price;
        const free = game.isFree || store?.price === 0;
        const label = game.priceSource === 'reference' ? 'Referência' : game.priceSource === 'saved' ? 'Última cotação' : store?.name;
        return <tr key={game.id} onClick={() => onSelectGame(game.id)}>
          <td>
            <div className={styles.game}>
              <img loading="lazy" src={game.coverImageUrl || game.bannerImage || '/logo.png'} alt=""
                onError={e => { e.currentTarget.src = '/logo.png'; }} />
              <div>
                <h3><button onClick={e => { e.stopPropagation(); onSelectGame(game.id); }}>{game.name}</button></h3>
                <small>{label}{game.tags?.[0] && <span>{game.tags[0]}</span>}</small>
              </div>
            </div>
          </td>
          <td className={styles.score}>{score ?? ''}</td>
          <td className={styles.discount}>{saving > 0 && <span>−{saving}%</span>}</td>
          <td className={styles.price}>
            <strong>{free ? 'Grátis' : store ? money(store.price) : 'Sem oferta'}</strong>
            {saving > 0 && store.regularPrice ? <del>{money(store.regularPrice)}</del> :
              store && game.priceSource !== 'reference' && min != null && store.price > min && <small>Mín. {money(min)}</small>}
          </td>
          <td className={styles.actions}>
            <button aria-label={'Comparar lojas de ' + game.name} onClick={e => {
              e.stopPropagation(); onSelectGame(game.id);
            }}>Ver lojas <ChevronRight size={16} /></button>
            {onAddToCart && <button disabled={!store || game.priceSource === 'reference' || free}
              title="Adicionar Key ao Carrinho" aria-label={'Adicionar ' + game.name + ' ao carrinho'}
              onClick={e => { e.stopPropagation(); onAddToCart(game); }}><ShoppingCart size={18} /></button>}
          </td>
        </tr>;
      })}
    </tbody>
  </table>;
}
