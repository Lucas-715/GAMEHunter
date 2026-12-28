'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowRightLeft, GalleryHorizontal, Layers, LayoutGrid, Pause, Play, RotateCw, ShoppingCart } from 'lucide-react';
import type { GameItem } from '../lib/types';
import styles from './GameShelf.module.css';

const arrangements = [
  { id: 'fan', label: 'Leque', Icon: Layers },
  { id: 'row', label: 'Fileira', Icon: GalleryHorizontal },
  { id: 'grid', label: 'Grade', Icon: LayoutGrid },
] as const;
type Mode = typeof arrangements[number]['id'];
type Props = {
  games: GameItem[];
  onSelectGame: (id: string) => void;
  onQuickBuy: (game: GameItem) => void;
};

const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const price = (amount: number) => currency.format(amount).replace(/\s/g, ' ');
const number = (i: number) => String(i).padStart(2, '0');

function Cover({ game }: { game: GameItem }) {
  const [loaded, setLoaded] = useState(false);
  const [fallback, setFallback] = useState(0);
  const vertical = game.steamAppId && /^\d+$/.test(game.steamAppId)
    ? 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/' + game.steamAppId + '/library_600x900.jpg'
    : '';
  const sources = [...new Set([vertical, game.coverImageUrl, game.bannerImage].filter(Boolean))];
  const src = sources[fallback];
  return <span className={styles.front}>
    {(!loaded || !src || src !== vertical) && <strong>{game.name}</strong>}
    {src && <img src={src} draggable={false} alt="" onLoad={() => setLoaded(true)} onError={() => setFallback(n => n + 1)} />}
  </span>;
}

export default function GameShelf({ games, onQuickBuy, onSelectGame }: Props) {
  const [mode, setMode] = useState<Mode>('fan');
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const [selected, setSelected] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const index = selected < games.length ? selected : 0;
  const game = games[index];
  const count = games.length;
  const store = game.stores[0];
  const drag = useRef<{ id: number; x: number; y: number; dx: number } | null>(null);
  const ignoreClick = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const page = Math.floor(index / 10);
  const gridCount = Math.min(10, count - page * 10);

  const canPlay = count > 1 && mode !== 'grid' && !flipped;
  const playing = canPlay && visible && inView && !paused && !hovered && !dragging;
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(stage.current!);
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => { if (media.matches) setPaused(true); };
    const visibility = () => setVisible(!document.hidden);
    visibility();
    motion();
    document.addEventListener('visibilitychange', visibility);
    media.addEventListener('change', motion);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      media.removeEventListener('change', motion);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setSelected((index + 1) % count), 6500);
    return () => window.clearTimeout(timer);
  }, [playing, index, count, mode]);

  function pick(next: number) {
    setSelected((next + count) % count);
    setFlipped(false);
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) return;
    ignoreClick.current = false;
    if (mode === 'grid' || count < 2) return;
    setDragging(true);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dx: 0 };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    if (!ignoreClick.current) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(event.clientY - current.y) > Math.abs(dx)) {
        setDragging(false);
        drag.current = null;
        return;
      }
      ignoreClick.current = true;
      if (event.isTrusted) event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = 'true';
    }
    current.dx = dx;
    event.currentTarget.style.setProperty('--pull', Math.max(-1, Math.min(1, dx / 145)).toString());
  }

  function finish(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    delete event.currentTarget.dataset.dragging;
    event.currentTarget.style.removeProperty('--pull');
    if (!cancelled && Math.abs(current.dx) >= 28) pick(index - Math.sign(current.dx));
  }

  return (
    <section className={styles.shelf} aria-label="Vitrine de jogos" data-mode={mode}
      onFocus={event => {
        if (event.target.matches(':focus-visible') && !event.target.closest('[data-play]')) setPaused(true);
      }}
      onPointerOver={event => {
        if (event.pointerType === 'mouse') setHovered(!!(event.target as HTMLElement).closest('button:not([data-play]), [data-dragging]'));
      }}
      onPointerLeave={() => setHovered(false)}>
      <div className={styles.scene} aria-hidden="true">
        <img key={game.id} src={game.bannerImage || game.coverImageUrl} alt="" onError={e => { e.currentTarget.hidden = true; }} />
      </div>
      <div className={styles.details}>
        <div aria-live={playing ? "off" : "polite"} aria-atomic="true">
          <h1>{game.name}</h1>
          <div className={styles.meta}>
            {game.opportunityScore != null && game.priceSource !== 'reference' && <b>Score {game.opportunityScore}</b>}
            {game.tags?.slice(0, 2).map(tag => <span key={tag}>{tag}</span>)}
          </div>
          {store && <div className={styles.quote}>
            <strong>{price(store.price)}</strong>
            {store.regularPrice && store.regularPrice > store.price &&
              <del aria-label={'Preço cheio ' + price(store.regularPrice)}>{price(store.regularPrice)}</del>}
            <span>na {store.name}</span>
          </div>}
          <p className={styles.history}>
            {game.priceSource && <span className="sr-only">Oferta em Destaque</span>}
            {game.priceSource === 'reference' ? 'Referência do catálogo · preço não confirmado' :
              game.priceCheckedAt ? <>
                {game.priceSource === 'saved' ? 'Última cotação' : 'Consultado'} em {new Date(game.priceCheckedAt).toLocaleString('pt-BR', {
                  day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
                })}
              </> : 'Oferta em Destaque'}
            {game.priceSource !== 'reference' && game.allTimeLow?.price != null && game.allTimeLow.price < store?.price &&
              <> · Mínimo histórico {price(game.allTimeLow.price)}</>}
          </p>
        </div>
        <div className={styles.actions}>
          <button type="button" onClick={() => onSelectGame(game.id)}>
            <ArrowRightLeft size={17} />Comparar Lojas
          </button>
          <button type="button" disabled={!store || game.priceSource === 'reference'} onClick={() => onQuickBuy(game)}>
            <ShoppingCart size={18} />Comprar Key
          </button>
        </div>
      </div>

      <div className={styles.gallery}>
        <div ref={stage} role="group" tabIndex={0} aria-label="Capas. Use as setas para navegar e Enter para virar."
          className={styles.stage} data-mode={mode}
          onKeyDown={event => {
            if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
              event.preventDefault();
              pick(index + (event.key === 'ArrowRight' ? 1 : -1));
            } else if (event.key === 'Enter' && event.target === event.currentTarget && mode !== 'grid') {
              setFlipped(!flipped);
            } else if (event.key === 'Escape') setFlipped(false);
          }}
          onPointerDown={begin} onPointerMove={move} onPointerUp={event => finish(event)}
          onPointerCancel={event => finish(event, true)} onLostPointerCapture={event => finish(event, true)}
          onPointerLeave={event => { if (!event.currentTarget.hasPointerCapture(event.pointerId)) finish(event, true); }}
        >
          {games.map((item, i) => {
            let offset = (i - index + count) % count;
            if (offset > count / 2) offset -= count;
            const active = i === index;
            const grid = mode === 'grid';
            const slot = i - page * 10;
            if (grid ? slot < 0 || slot >= gridCount : Math.abs(offset) > 2) return null;
            const cols = Math.min(5, gridCount);
            const rowSize = slot < cols ? cols : gridCount - cols;
            const style = {
              '--pos': offset, '--depth': Math.abs(offset),
              '--col': slot % cols - (rowSize - 1) / 2,
              '--row': gridCount <= cols ? 0 : slot < cols ? -0.5 : 0.5,
              zIndex: 5 - Math.abs(offset),
            } as CSSProperties;
            return <button key={item.id} type="button" style={style}
              aria-label={active && !grid ? (flipped ? 'Ver capa de ' : 'Virar capa de ') + item.name : item.name}
              aria-current={active ? 'true' : undefined} tabIndex={grid ? 0 : -1}
              aria-describedby={active && flipped ? "cover-prices" : undefined}
              className={styles.case} data-active={active}
              onClick={event => {
                if (ignoreClick.current && event.detail > 0) return;
                if (grid) { pick(i); setMode('fan'); stage.current?.focus({ preventScroll: true }); }
                else if (active) setFlipped(!flipped);
                else pick(i);
              }}>
              <span className={styles.rotor} data-flipped={active && flipped && !grid}>
                <Cover game={item} />
                {active && <span className={styles.back} id="cover-prices" aria-hidden={!flipped}>
                  <strong>{item.name}</strong>
                  {!item.stores.length && <span>Sem ofertas disponíveis</span>}
                  {item.stores.slice(0, 4).map(shop => <span key={shop.id}>{shop.name} <b>{price(shop.price)}</b></span>)}
                  <RotateCw size={17} />
                </span>}
              </span>
            </button>;
          })}
        </div>
      </div>

      <div className={styles.paging}>
        <button type="button" aria-label="Jogo anterior" disabled={count < 2} onClick={() => pick(index - 1)}><ArrowLeft /></button>
        <span className={styles.counter}>{number(index + 1)} <small>/ {number(count)}</small></span>
        <button type="button" aria-label="Próximo jogo" disabled={count < 2} onClick={() => pick(index + 1)}><ArrowRight /></button>
        {canPlay && <button type="button" data-play aria-label={paused ? 'Reproduzir carrossel' : 'Pausar carrossel'}
          title={paused ? 'Reproduzir carrossel' : 'Pausar carrossel'} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>}
        {mode !== 'grid' && <button type="button" className={styles.flip} aria-label={flipped ? 'Ver capa' : 'Virar capa'} title={flipped ? 'Ver capa' : 'Virar capa'} onClick={() => setFlipped(!flipped)}>
          <RotateCw size={18} /><span>{flipped ? 'Ver capa' : 'Virar capa'}</span>
        </button>}
      </div>
      <div className={styles.modes} role="group" aria-label="Organizar capas">
        {arrangements.map(({ id, label, Icon }) =>
          <button type="button" key={id} aria-label={label} title={label} aria-pressed={mode === id} onClick={() => { setMode(id); setFlipped(false); }}>
            <Icon size={19} />
          </button>)}
      </div>
    </section>
  );
}
