'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Bell, X, Store, Heart, ShoppingCart, KeyRound, User, Trophy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { DevelopmentNotice } from './DevelopmentNotice';
import { Logo } from './Logo';
import { ProfileModal } from './ProfileModal';
import { NotificationModal } from './NotificationModal';
import { GamificationWidget } from './GamificationWidget';
import { useShopping } from './CartProvider';
import { useHunter } from './HunterProvider';
import { levelOf } from '@/lib/hunter';
import styles from './Shop.module.css';

interface NavbarProps {
  currentView: string;
  onNavigate?: (view: string) => void;
  onSearch?: (query: string) => void;
  query?: string;
}

export function Navbar({ currentView, onNavigate, onSearch, query }: NavbarProps) {
  const [expanded, setExpanded] = useState(false);
  const [term, setTerm] = useState('');
  const [panel, setPanel] = useState<'rank' | 'inbox' | 'profile' | 'register' | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { data: session } = useSession();
  const { state, feedback } = useHunter();
  const cart = useShopping();
  const unread = state.notices.filter(n => !n.read).length;
  const level = levelOf(state.xp);
  const name = session?.user?.name || session?.user?.email;

  function navigate(view: string) {
    setExpanded(false);
    setTerm('');
    if (onNavigate) onNavigate(view);
    else router.push(view === 'wishlist' ? '/wishlist' : '/');
  }

  function focusSearch() {
    setExpanded(true);
    requestAnimationFrame(() => input.current?.focus());
  }

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'Escape') { setPanel(null); setExpanded(false); }
      if (!panel && (e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        focusSearch();
      }
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [panel]);

  return <>
    <nav className={styles.nav} aria-label="Navegação principal">
      <div className={styles.navBar} data-expanded={expanded}>
        <button className={styles.brand} onClick={() => navigate('dashboard')} aria-label="GameHunter, início">
          <Logo size={33} /><span>Game<b>Hunter</b></span>
        </button>
        <button className={styles.mobile} aria-label="Buscar jogos" aria-expanded={expanded}
          aria-controls="global-search-input" onClick={() => expanded ? setExpanded(false) : focusSearch()}>
          {expanded ? <X /> : <Search />}
        </button>
        <form role="search" className={styles.search} onSubmit={e => {
          e.preventDefault();
          if (!onSearch && term.trim()) router.push('/?q=' + encodeURIComponent(term.trim()));
          input.current?.blur();
        }}>
          <Search size={18} />
          <input id="global-search-input" ref={input} type="search" aria-label="Buscar jogos"
            placeholder="Buscar jogos" value={query ?? term}
            onChange={e => onSearch ? onSearch(e.target.value) : setTerm(e.target.value)} />
          {!query && !term && <kbd>Ctrl K</kbd>}
        </form>
        <div className={styles.menu}>
          <button data-link="store" aria-current={currentView === 'dashboard' ? 'page' : undefined}
            onClick={() => navigate('dashboard')} title="Descobrir Melhores Ofertas">
            <Store /><span>Ofertas</span>
          </button>
          <button data-link="alerts" title="Meus Alertas de Preço" aria-current={currentView === 'wishlist' ? 'page' : undefined}
            onClick={() => navigate('wishlist')}><Heart /><span>Alertas</span></button>
          <button data-link="rank" onClick={() => setPanel('rank')} aria-haspopup="dialog"
            aria-label={'Rank de Caçador, nível ' + level} title="Clique para abrir Missões, Conquistas e Recompensas do Caçador">
            <Trophy />
            {feedback && <b aria-hidden="true" className={styles.gain}>{feedback.split(' · ')[0]}</b>}
            <span>Rank</span><strong>Nv. {level}</strong>
          </button>
          <button data-link="orders" title="Meus pedidos simulados" aria-label="Pedidos e Minhas Keys"
            onClick={() => cart.open('library')}><KeyRound /><span>Pedidos</span></button>
          <button data-link="profile" onClick={() => setPanel('profile')}
            title={name ? 'Logado como ' + name : 'Modo Visitante (Clique para Entrar ou Criar Conta)'}>
            <User /><span>{name || 'Entrar'}</span>
          </button>
        </div>
        <button className={styles.icon} data-link="notifications" onClick={() => setPanel('inbox')}
          aria-haspopup="dialog" aria-label={'Notificações, ' + unread + ' não lidas'}
          title={unread ? 'Avisos não lidos (' + unread + ')' : 'Notificações'}>
          <Bell />{unread > 0 && <i />}
        </button>
        <button className={styles.icon} title="Carrinho de Compras" aria-label={'Carrinho de Compras, ' + cart.count + ' itens'}
          onClick={() => cart.open('cart')}><ShoppingCart />{cart.count > 0 && <b>{cart.count}</b>}</button>
      </div>
      <DevelopmentNotice />
    </nav>
    {panel === 'rank' && <GamificationWidget onClose={() => setPanel(null)} />}
    {panel === 'inbox' && <NotificationModal onClose={() => setPanel(null)}
      onRegister={() => setPanel('register')} onRank={() => setPanel('rank')} />}
    {(panel === 'register' || panel === 'profile') && <ProfileModal register={panel === 'register'}
      isOpen onClose={() => setPanel(null)} />}
  </>;
}
