export const missions = {
  checkin: { title: "Check-in diário", xp: 15, max: 1 },
  search: { title: "Encontre um jogo na busca", xp: 20, max: 5 },
  store: { title: "Abra uma oferta na loja", xp: 25, max: 5 },
  cart: { title: "Adicione um jogo ao carrinho", xp: 35, max: 5 },
  alert: { title: "Defina um preço alvo", xp: 50, max: 3 },
  free: { title: "Visite a seleção gratuita", xp: 20, max: 3 },
  inspect: { title: "Compare uma oferta com score 80+", xp: 30, max: 3 },
};
export type Mission = keyof typeof missions;
export const achievements = [
  { id: "scout", title: "Na trilha", action: "search", goal: 5, text: "Encontre 5 jogos pela busca", xp: 100 },
  { id: "fast_trigger", title: "Gatilho rápido", action: "cart", goal: 3, text: "Adicione 3 jogos ao carrinho", xp: 100 },
  { id: "first_hunt", title: "Primeira caçada", action: "inspect", goal: 1, text: "Compare uma oferta com score 80+", xp: 75 },
  { id: "night_watcher", title: "Vigilante noturno", action: "alert", goal: 3, text: "Crie 3 alertas", xp: 150 },
  { id: "free_collector", title: "Colecionador", action: "free", goal: 2, text: "Explore 2 ofertas gratuitas", xp: 80 },
  { id: "explorer", title: "De loja em loja", action: "store", goal: 5, text: "Visite 5 ofertas nas lojas", xp: 125 },
] as const;

export interface Notice { id: string; title: string; text: string; at: number; read?: boolean }
export interface Hunter {
  xp: number;
  day: string;
  counts: Partial<Record<Mission, number>>;
  today: string[];
  claimed: string[];
  notices: Notice[];
  seen: string[];
}

const dayOf = (ms: number) => new Date(ms).toLocaleDateString("sv-SE");
export const levelOf = (xp: number) => Math.floor(xp / 200) + 1;
export function rankOf(level: number) {
  if (level >= 18) return "Lenda cósmica";
  if (level >= 15) return "Predador esmeralda";
  if (level >= 12) return "Caçador de elite";
  if (level >= 5) return "Explorador de lojas";
  return "Rastreador de ofertas";
}

export function createHunter(guest: boolean, at: number, xp = 0): Hunter {
  return {
    xp, day: dayOf(at), counts: {}, today: [], claimed: [], seen: [],
    notices: guest ? [{
      id: "welcome", at, title: "Boas-vindas ao GameHunter!",
      text: "Quer pagar menos no próximo jogo? Crie uma conta grátis, salve sua lista de desejos e acompanhe seus alertas de preço em outros dispositivos.",
    }] : [],
  };
}

export function startDay(h: Hunter, at: number): Hunter {
  const day = dayOf(at);
  return day === h.day ? h : { ...h, day, today: [] };
}

export function notify(h: Hunter, info: Notice): Hunter {
  if (h.seen.includes(info.id)) return h;
  return { ...h, seen: [info.id, ...h.seen].slice(0, 200),
    notices: [info, ...h.notices].sort((a,b) => b.at - a.at).slice(0, 30) };
}

export function award(previous: Hunter, kind: Mission | "bonus", id: string, at: number): Hunter {
  const h = startDay(previous, at);
  if (!id) return h;
  let next: Hunter;
  if (kind === "bonus") {
    const badge = achievements.find(a => a.id === id);
    if (!badge || h.claimed.includes(id) || (h.counts[badge.action] ?? 0) < badge.goal) return h;
    next = { ...h, xp: h.xp + badge.xp, claimed: [...h.claimed, id] };
  } else {
    const key = kind + ":" + id;
    const rule = missions[kind];
    if (h.today.includes(key) || h.today.filter(x => x.startsWith(kind + ":")).length >= rule.max) return h;
    next = { ...h, xp: h.xp + rule.xp, today: [...h.today, key],
      counts: { ...h.counts, [kind]: (h.counts[kind] ?? 0) + 1 } };
  }
  const level = levelOf(next.xp);
  if (level > levelOf(h.xp)) {
    next = notify(next, { id: "level-" + level, at, title: "Você chegou ao nível " + level + "!",
      text: "Confira suas conquistas e recompensas no Rank de Caçador." });
  }
  return next;
}
