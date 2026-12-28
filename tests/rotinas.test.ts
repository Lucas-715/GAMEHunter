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
