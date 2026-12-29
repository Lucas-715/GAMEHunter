"use client";

import { useSession } from "next-auth/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { award, createHunter, notify, startDay, type Hunter, type Mission, type Notice } from "@/lib/hunter";
import styles from "./Hunter.module.css";

const change = "hunter:sync";
const fallback = new Map<string, string>();
function subscribe(refresh: () => void) {
  window.addEventListener(change, refresh);
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(change, refresh);
    window.removeEventListener("storage", refresh);
  };
}

function read(key: string) {
  if (!key) return null;
  try { return fallback.get(key) ?? localStorage.getItem(key); }
  catch { return fallback.get(key) ?? null; }
}

function write(key: string, state: Hunter) {
  const raw = JSON.stringify(state);
  try { localStorage.setItem(key, raw); fallback.delete(key); }
  catch { fallback.set(key, raw); }
  window.dispatchEvent(new Event(change));
}

function parse(raw: string | null): Hunter | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (Number.isSafeInteger(data?.xp) && data.xp >= 0 && data.counts &&
        [data.today, data.seen, data.notices, data.claimed].every(Array.isArray)) return data;
  } catch { /* Um registro local inválido não deve bloquear a navegação. */ }
  return null;
}

const empty = createHunter(false, 0);
const guest = "gh:hunter:guest";
function load(key: string) {
  const current = parse(read(key));
  if (current) return current;
  const previous = key === guest ? Number(read("gh_hunter_xp")) : 0;
  return createHunter(key === guest, Date.now(), Number.isSafeInteger(previous) && previous > 0 ? previous : 0);
}

type Activity = {
  state: Hunter;
  feedback: string;
  earn: (kind: Mission | "bonus", id: string, reason: string) => void;
  inform: (info: Notice) => void;
  editInbox: (action: "read" | "clear" | "remove", id?: string) => void;
};
const Context = createContext<Activity | null>(null);
export function useHunter() {
  const value = useContext(Context);
  if (!value) throw new Error("HunterProvider ausente");
  return value;
}

export function HunterProvider({children}: {children: React.ReactNode}) {
  const { data, status } = useSession();
  const user = data?.user as { id?: string; email?: string } | undefined;
  const identity = user ? "gh:hunter:user:" + (user.id || user.email) : guest;
  const key = status === "loading" ? "" : identity;
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null);
  const state = useMemo(() => parse(raw) ?? empty, [raw]);
  const [gain, setGain] = useState<{ key: string; text: string }>();

  useEffect(() => {
    if (!key) return;
    const refresh = () => {
      const previous = load(key);
      const current = startDay(previous, Date.now());
      if (current !== previous || !parse(read(key))) write(key, current);
    };
    refresh();
    const timer = setInterval(refresh, 60000);
    window.addEventListener("focus", refresh);
    return () => { clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [key]);

  useEffect(() => {
    if (!gain) return;
    const timer = setTimeout(() => setGain(undefined), 2400);
    return () => clearTimeout(timer);
  }, [gain]);

  const earn = useCallback<Activity["earn"]>((kind, id, reason) => {
    if (!key) return;
    const previous = load(key);
    const next = award(previous, kind, id, Date.now());
    if (next.xp === previous.xp) return;
    write(key, next);
    setGain({ key, text: "+" + (next.xp - previous.xp) + " XP · " + reason });
  }, [key]);

  const inform = useCallback((info: Notice) => {
    if (!key) return;
    const current = load(key);
    const next = notify(current, info);
    if (current !== next) write(key, next);
  }, [key]);

  const editInbox = useCallback<Activity["editInbox"]>((action, id) => {
    if (!key) return;
    const h = load(key);
    let notices = h.notices;
    if (action === "clear") notices = [];
    if (action === "remove") notices = notices.filter(n => n.id !== id);
    if (action === "read") notices = notices.map(n => ({ ...n, read: true }));
    write(key, { ...h, notices });
  }, [key]);

  const feedback = gain?.key === key ? gain.text : "";
  return <Context.Provider value={{ state, earn, inform, editInbox, feedback }}>
    {children}
    <output className={styles.gain} role="status">{feedback}</output>
  </Context.Provider>;
}
