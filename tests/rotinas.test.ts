import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import type { PrismaClient } from "@prisma/client";

// O Node executa este arquivo num processo próprio. O cliente e os handlers só
// são importados depois de apontar o Prisma para um arquivo vazio e exclusivo.
const file = join(tmpdir(), "gamehunter-qa-" + randomUUID() + ".db");
const url = "file:" + file.replaceAll("\\", "/");
let db: PrismaClient;
let catalog: typeof import("../app/api/admin/sync-catalog/route").GET;
let update: typeof import("../app/api/cron/update-prices/route").GET;
let prices: typeof import("../lib/prices/price-aggregator").priceAggregator;

before(async () => {
  writeFileSync(file, "", { flag: "wx" });
  Object.assign(process.env, {
    DATABASE_URL: url, CRON_SECRET: "qa-local", ADMIN_SECRET: "qa-catalog", RESEND_API_KEY: "",
  });
  execFileSync(process.execPath, [require.resolve("prisma"), "db", "push", "--skip-generate"], {
    env: process.env, stdio: "pipe",
  });
  db = (await import("../lib/prisma")).prisma;
  const databases = await db.$queryRaw<{ file: string }[]>`PRAGMA database_list`;
  assert.equal(databases[0].file.replaceAll("\\", "/"), url.slice(5));
  catalog = (await import("../app/api/admin/sync-catalog/route")).GET;
  update = (await import("../app/api/cron/update-prices/route")).GET;
  prices = (await import("../lib/prices/price-aggregator")).priceAggregator;
});

after(async () => {
  await db?.$disconnect();
  unlinkSync(file);
});

const cron = () => update(new Request("http://localhost/api/cron/update-prices", {
  headers: { authorization: "Bearer qa-local" },
}));

test("a rotina de preços encerra um lote vazio sem buscar ofertas", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => { throw new Error("Sem rede"); });
  const result = await cron();
  assert.equal(result.status, 200);
  assert.equal((await result.json()).message, "No games to update");
  assert.equal(fetch.mock.callCount(), 0);
});

test("o catálogo respeita o limite e não duplica um AppID já importado", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({
    applist: { apps: [{ appid: 1, name: "Primeiro" }, { appid: 2, name: "Segundo" }] },
  }));
  const request = () => new Request("http://localhost/api/admin/sync-catalog?secret=qa-catalog&limit=1");
  assert.equal((await catalog(request())).status, 200);
  assert.equal((await catalog(request())).status, 200);
  const rows = await db.game.findMany({ where: { steamAppId: { in: ["1", "2"] } } });
  assert.deepEqual(rows.map(row => row.steamAppId), ["2"]);
});

test("duas execuções de dez jogos alcançam o 11º título e registram preço em BRL", async t => {
  t.mock.method(globalThis, "fetch", async () => { throw new Error("Sem rede"); });
  t.mock.method(prices, "getGamePrices", async () => [
    { id: "qa", name: "Loja QA", price: 29.9, isOfficial: true, url: "https://example.invalid" },
  ]);
  for (let i = 0; i < 11; i++) {
    await db.game.create({ data: { id: "qa-" + i, name: "Jogo " + i, updatedAt: new Date(2020, 0, i + 1) } });
  }
  const first = await (await cron()).json();
  assert.equal(first.successes, 10);
  assert.equal(await db.priceHistory.count({ where: { gameId: "qa-10" } }), 0);
  const second = await (await cron()).json();
  assert.equal(second.successes, 10);
  const row = await db.priceHistory.findFirst({ where: { gameId: "qa-10" } });
  assert.equal(row?.price, 29.9, "O 11º jogo precisa entrar no segundo lote");
  assert.equal(row?.currency, "BRL");
  assert.equal(row?.region, "BR");
});

async function seedAlert(slug: string) {
  const user = await db.user.create({ data: { email: slug + '@example.invalid', name: 'Ana <QA>' } });
  const game = await db.game.create({ data: { id: slug, name: 'Jogo <QA>', updatedAt: new Date(0) } });
  return db.alert.create({ data: {
    gameId: game.id, userId: user.id, type: 'TARGET_PRICE', conditionValue: 35, notificationChannel: 'EMAIL',
  } });
}

const sampleOffers = [
  { id: 'qa', name: 'Loja QA', price: 35, isOfficial: true, url: 'https://example.invalid/oferta' },
];
const statusOf = async (id: string) => (await db.alert.findUniqueOrThrow({ where: { id } })).status;

test('sem credencial o preço atingido não gera sucesso fictício', async t => {
  const alert = await seedAlert('sem-chave');
  t.mock.method(prices, 'getGamePrices', async () => sampleOffers);
  const send = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Sem rede'); });
  const result = await (await cron()).json();
  assert.equal(await statusOf(alert.id), 'ACTIVE');
  assert.equal(result.email.pending, 1);
  assert.equal(send.mock.callCount(), 0);
  await db.alert.delete({ where: { id: alert.id } });
});

test('alerta no limite aguarda aceite do Resend e não repete o envio', async t => {
  const alert = await seedAlert('destinatario');
  const calls: Request[] = [];
  process.env.RESEND_API_KEY = 're_test_local';
  process.env.RESEND_FROM = 'GameHunter <alertas@example.invalid>';
  t.after(() => { process.env.RESEND_API_KEY = ''; process.env.RESEND_FROM = ''; });
  t.mock.method(prices, 'getGamePrices', async () => [
    ...sampleOffers, { ...sampleOffers[0], name: 'Outra loja', price: 49 },
  ]);
  t.mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
    calls.push(new Request(url, init));
    if (calls.length === 1) return Response.json({ message: 'Indisponível' }, { status: 503 });
    return Response.json({ id: 'local-qa' });
  });
  await cron();
  assert.equal(await statusOf(alert.id), 'ACTIVE');
  await db.game.update({ where: { id: alert.gameId }, data: { updatedAt: new Date(0) } });
  const result = await (await cron()).json();
  assert.equal(result.email.accepted, 1);
  const latest = await db.priceHistory.findMany({
    where: { gameId: alert.gameId }, orderBy: [{ collectionDate: 'desc' }, { price: 'asc' }], take: 2,
  });
  assert.equal(latest[0].collectionDate.getTime(), latest[1].collectionDate.getTime());
  assert.deepEqual(latest.map(row => row.price), [35, 49]);
  assert.equal(await statusOf(alert.id), 'TRIGGERED');
  await db.game.update({ where: { id: alert.gameId }, data: { updatedAt: new Date(0) } });
  await cron();
  assert.equal(calls.length, 2);
  const payload = await calls[1].json();
  assert.deepEqual(payload.to, ['destinatario@example.invalid']);
  assert.match(payload.html, /35,00/);
  assert.match(payload.html, /Jogo &lt;QA&gt;/);
  assert.match(payload.html, /Loja QA/);
  assert.ok(calls[0].headers.get('Idempotency-Key'));
  assert.equal(calls[1].headers.get('Idempotency-Key'), calls[0].headers.get('Idempotency-Key'));
});

test('preço acima da meta e alertas pausados não enviam e-mail', async t => {
  const alert = await seedAlert('acima');
  t.mock.method(prices, 'getGamePrices', async () => [{ ...sampleOffers[0], price: 35.01 }]);
  const send = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Sem rede'); });
  await cron();
  assert.equal(await statusOf(alert.id), 'ACTIVE');
  await db.alert.update({ where: { id: alert.id }, data: { conditionValue: 80, status: 'PAUSED' } });
  await db.game.update({ where: { id: alert.gameId }, data: { updatedAt: new Date(0) } });
  await cron();
  assert.equal(await statusOf(alert.id), 'PAUSED');
  assert.equal(send.mock.callCount(), 0);
});
