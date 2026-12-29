"use client";
import { ArrowRight, Bell, CheckCheck, Trash2, Trophy, X } from "lucide-react";
import { useAlerts } from "./useAlerts";
import { useHunter } from "./HunterProvider";
import { HunterDialog } from "./HunterDialog";
import styles from "./Hunter.module.css";

const stamp = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export function NotificationModal({onClose, onRegister, onRank}: {
  onClose: () => void; onRegister: () => void; onRank: () => void;
}) {
  const {state: { notices }, editInbox} = useHunter();
  const { error } = useAlerts();
  const unread = notices.filter(n => !n.read).length;
  return <HunterDialog title="Notificações" onClose={onClose}>
    {error && <p role="alert">Não foi possível atualizar os alertas. Exibindo avisos salvos.</p>}
    {!notices.length ? <div className={styles.empty}><Bell /><p>Nenhuma notificação no momento.</p></div> : <>
      <div className={styles.tools}>
        <span>{unread ? unread + (unread === 1 ? " nova" : " novas") : "Tudo em dia"}</span>
        <button title="Marcar todas como lidas" disabled={!unread} onClick={() => editInbox("read")}>
          <CheckCheck size={17} />Marcar como lidas
        </button>
      </div>
      <ul className={styles.inbox}>
        {notices.map(n => <li key={n.id} data-unread={!n.read}>
          {n.id === "welcome" ? <img src="/logo.png" alt="" width={36} height={36} /> :
            n.id.startsWith("level-") ? <Trophy color="var(--gold)" /> : <Bell />}
          <div>
            <time dateTime={new Date(n.at).toISOString()}>{stamp.format(n.at)}</time>
            <h3>{n.title}</h3><p>{n.text}</p>
            {n.id === "welcome" && <button className={styles.primary} onClick={onRegister}>Criar conta grátis <ArrowRight size={16} /></button>}
            {n.id.startsWith("level-") && <button onClick={onRank}>Ver rank <ArrowRight size={16} /></button>}
          </div>
          <button aria-label={'Dispensar ' + n.title} onClick={() => editInbox("remove", n.id)}><X size={17} /></button>
        </li>)}
      </ul>
      <button className={styles.clear} onClick={() => editInbox("clear")}><Trash2 size={15} />Limpar todas as notificações</button>
    </>}
  </HunterDialog>;
}
