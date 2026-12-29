import assert from "node:assert/strict";
import { test } from "node:test";
import { award, createHunter, levelOf, notify, startDay } from "../lib/hunter";

const now = new Date(2026, 11, 28, 14).getTime();

test("apenas o visitante recebe um convite inicial, com horário de chegada", () => {
  const guest = createHunter(true, now);
  assert.equal(guest.notices[0].id, "welcome");
  assert.equal(guest.notices[0].at, now);
  assert.deepEqual(createHunter(false, now).notices, []);
  assert.equal(guest.xp, 0);
  assert.equal(levelOf(0), 1);
});

test("a mesma busca, inclusão ou visita não dá pontos duas vezes por dia", () => {
  let h = createHunter(true, now);
  for (const kind of ["search", "cart", "store"] as const) {
    h = award(h, kind, "A", now);
    assert.equal(award(h, kind, "A", now), h);
  }
  assert.equal(h.xp, 20 + 35 + 25);
  assert.equal(h.counts.cart, 1);
});

test("as missões têm limite diário e o saldo permanece no dia seguinte", () => {
  let h = createHunter(true, now);
  for (let n = 0; n < 10; n++) h = award(h, "search", String(n), now);
  assert.equal(h.xp, 100);
  const tomorrow = now + 86400000;
  assert.equal(startDay(h, tomorrow).today.length, 0);
  const next = award(h, "search", "1", tomorrow);
  assert.equal(next.xp, 120);
  assert.equal(next.counts.search, 6);
});

test("subir de nível gera um aviso único e o bônus exige cumprir a meta", () => {
  let h = createHunter(false, now);
  assert.equal(award(h, "bonus", "scout", now), h);
  for (let n = 0; n < 5; n++) h = award(h, "search", String(n), now);
  h = award(h, "bonus", "scout", now);
  assert.equal(award(h, "bonus", "scout", now), h);
  assert.equal(levelOf(h.xp), 2);
  assert.equal(h.notices.filter(n => n.id === "level-2").length, 1);
});

test("um alerta já descartado não reaparece na próxima consulta", () => {
  const info = { id: "price-123", title: "Meta atingida", text: "Jogo de teste", at: now };
  const h = notify(createHunter(false, now), info);
  const cleared = { ...h, notices: [] };
  assert.equal(notify(cleared, info), cleared);
});
