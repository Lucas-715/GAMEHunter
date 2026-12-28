'use client';
import { useState } from 'react';
import { Trophy, Copy, Check, LockKeyhole, Medal, Search, Clock, Store, ShoppingCart, Bell, Gift, ScanSearch } from 'lucide-react';
import { achievements, levelOf, missions, rankOf, type Mission } from '@/lib/hunter';
import { useHunter } from './HunterProvider';
import { HunterDialog } from './HunterDialog';
import styles from './Hunter.module.css';

const tabs = ['Missões', 'Conquistas', 'Recompensas'] as const;
const icons = { search: Search, store: Store, cart: ShoppingCart, checkin: Clock, alert: Bell, free: Gift, inspect: ScanSearch };
const coupons = [
  { code: 'HUNTER10', level: 5, discount: 10 },
  { code: 'HUNTER20', level: 12, discount: 20 },
  { code: 'HUNTER25', level: 15, discount: 25 },
];

export function GamificationWidget({onClose}: { onClose: () => void }) {
  const { state, earn } = useHunter();
  const [tab, setTab] = useState<typeof tabs[number]>('Missões');
  const [copied, setCopied] = useState('');
  const level = levelOf(state.xp);
  const progress = state.xp % 200;
  const completed = achievements.filter(a => (state.counts[a.action] ?? 0) >= a.goal).length;

  return <HunterDialog title="Rank de Caçador" onClose={onClose}>
    <div className={styles.rank}>
      <div className={styles.crest} aria-hidden><Trophy size={31} strokeWidth={1.7}/></div>
      <div>
        <div className={styles.level}><strong>Nível {level}</strong><span data-cy="total-xp">{state.xp} XP</span></div>
        <h3>{rankOf(level)}</h3>
        <progress aria-label="Progresso para o próximo nível" value={progress} max="200" />
        <p>Faltam {200 - progress} XP para o nível {level + 1}</p>
      </div>
    </div>
    <div className={styles.tabs} role="group" aria-label="Seções do rank">
      {tabs.map(t => <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
    </div>
    <div className={styles.content}>
      {tab === 'Missões' && <>
        <p>Ganhe XP por jogo. Nas ofertas, cada loja também conta. As missões reiniciam à meia-noite.</p>
        <ul>{(Object.keys(missions) as Mission[]).map(kind => {
          const m = missions[kind];
          const count = state.today.filter(key => key.startsWith(kind + ':')).length;
          const Icon = icons[kind];
          return <li key={kind}>
            <Icon size={20} />
            <div><strong>{m.title}</strong><small>{count} de {m.max} hoje</small></div>
            {kind === 'checkin' && !count ?
              <button className={styles.primary} onClick={() => earn('checkin', 'day', 'Check-in diário')}>+{m.xp} XP</button> :
              count === m.max ? <span><Check size={18} />Feito</span> : <span>+{m.xp} XP</span>}
          </li>;
        })}</ul>
      </>}
      {tab === 'Conquistas' && <>
        <p>{completed} de {achievements.length} conquistas. Seu progresso continua amanhã.</p>
        <ul>{achievements.map(a => {
          const count = Math.min(a.goal, state.counts[a.action] ?? 0);
          return <li key={a.id}>
            <Medal size={21} /><div><strong>{a.title}</strong><small>{a.text} ({count}/{a.goal})</small></div>
            {state.claimed.includes(a.id) ? <span><Check size={16} />Recebido</span> :
              <button disabled={count < a.goal} aria-label={'Receber ' + a.xp + ' XP por ' + a.title}
                onClick={() => earn('bonus', a.id, a.title)}>{count < a.goal && <LockKeyhole size={14}/>}+{a.xp} XP</button>}
          </li>;
        })}</ul>
      </>}
      {tab === 'Recompensas' && <>
        <p>Seu nível revela cupons para usar no carrinho simulado do GameHunter.</p>
        <ul>{coupons.map(c => <li key={c.code}>
          <Gift size={21} /><div><strong>{c.discount}% de desconto</strong><small>A partir do nível {c.level}</small></div>
          {level < c.level ? <span><LockKeyhole size={17}/>Nv. {c.level}</span> :
            <button onClick={async () => {
              try { await navigator.clipboard.writeText(c.code); setCopied(c.code); }
              catch { setCopied('error'); }
            }}>{copied === c.code ? <Check size={16}/> : <Copy size={16}/>}{c.code}</button>}
        </li>)}</ul>
        {copied === 'error' && <p role="alert">Selecione e copie o código manualmente.</p>}
      </>}
      <small>Progresso salvo neste navegador.</small>
    </div>
  </HunterDialog>;
}
