import assert from "node:assert/strict";
import { test, type TestContext } from "node:test";
import { prisma } from "../lib/prisma";
import { searchEngine } from "../lib/search-engine";
import { priceAggregator } from "../lib/prices/price-aggregator";
import { GogAdapter } from "../lib/prices/adapters/gog";
import { mockGames } from "../lib/gamesData";

const steam = (final: number, currency = "BRL") => ({
  success: true, data: { price_overview: { currency, final, initial: 19990 } },
});

function fixture(t: TestContext, reply: (url: URL) => Response) {
  const urls: URL[] = [];
  t.mock.method(globalThis, "fetch", async (input: string) => {
    const url = new URL(input);
    urls.push(url);
    return reply(url);
  });
  const original = { game: prisma.game, searchCache: prisma.searchCache };
  t.after(() => { Object.assign(prisma, original); });
  const cache = {
    row: null as {data: string; expiresAt: Date} | null,
    async findUnique() { return this.row; },
    async upsert({create}: {create: {data: string; expiresAt: Date}}) { this.row = create; },
  };
  Object.assign(prisma, {
    game: { findMany: async () => [], findFirst: async () => null },
    searchCache: cache,
  });
  return {urls, cache};
}

test("o painel atualiza vários AppIDs em uma chamada e substitui os valores fixos", async t => {
  const {urls: calls} = fixture(t, () => Response.json({ 1091500: steam(5997), 1245620: steam(17842) }));
  const { games } = await searchEngine.searchGames("popular");
  assert.equal(calls.length, 1);
  assert.equal(calls[0].searchParams.get("filters"), "price_overview");
  assert.equal(calls[0].searchParams.get("cc"), "br");
  assert.ok(calls[0].searchParams.get("appids")?.includes("1091500"));
  assert.equal(games.find(g => g.id === "1091500")?.stores[0].price, 59.97);
  assert.equal(games.find(g => g.id === "1245620")?.stores[0].price, 178.42);
  assert.equal(games.find(g => g.id === "1091500")?.stores[0].regularPrice, 199.90);
  assert.equal(mockGames.find(g => g.id === "1091500")?.stores[0].price, 99.95);
});

test("resposta parcial não aceita moeda incorreta nem inventa desconto", async t => {
  fixture(t, () => Response.json({ 1091500: steam(100, "USD"), 1245620: steam(1234) }));
  const { games } = await searchEngine.searchGames("popular");
  assert.equal(games.find(g => g.id === "1091500")?.priceSource, "reference");
  assert.deepEqual(games.find(g => g.id === "1245620")?.stores.map(s => s.name), ["Steam"]);
});

test("cache válido evita rede e a próxima coleta reflete a mudança em centavos", async t => {
  let cents = 9990;
  const {urls, cache} = fixture(t, () => Response.json({ 1091500: steam(cents) }));
  const read = async () => (await searchEngine.searchGames("popular")).games.find(g => g.id === "1091500")!;
  assert.equal((await read()).stores[0].price, 99.90);
  cents = 5997;
  assert.equal((await read()).stores[0].price, 99.90);
  assert.equal(urls.length, 1);
  cache.row!.expiresAt = new Date(0);
  const game = await read();
  assert.equal(game.stores[0].price, 59.97);
  assert.deepEqual(game.priceHistory.map(p => p.price), [99.90, 59.97]);
  assert.equal(urls.length, 2);
});

test("a busca pelo nome atualiza o mesmo jogo sem duplicar nem calcular outras lojas", async t => {
  fixture(t, url => url.hostname.includes("steam")
    ? Response.json({ items: [{ id: 1091500, name: "Cyberpunk 2077", price: { currency: "BRL", final: 5997 } }] })
    : Response.json([]));
  const { games } = await searchEngine.searchGames("Cyberpunk 2077");
  assert.deepEqual(games.map(g => g.stores.map(s => s.price)), [[59.97]]);
});

test("uma oferta válida já basta para atualizar os detalhes", async t => {
  fixture(t, url => url.hostname.includes("steam") ? Response.json({ 1091500: steam(5997) }) : new Response("", {status: 503}));
  t.mock.method(console, "error", () => {});
  const game = await searchEngine.getGameDetails("1091500");
  assert.deepEqual(game?.stores.map(s => [s.name, s.price]), [["Steam", 59.97]]);
});

test("Nuuvem não troca o jogo original por uma sequência mais barata", async t => {
  fixture(t, url => url.hostname.includes("nuuvem")
    ? new Response('<div class="product-card--grid" data-track-product-name="Portal 2" data-track-product-price="7.99"><a class="product-card--wrapper" href="https://www.nuuvem.com/portal2"></a></div>')
    : new Response("", { status: 503 }));
  assert.deepEqual(await priceAggregator.getGamePrices({ name: "Portal" }), []);
});

test("a GOG recebe a consulta de título com país e moeda do Brasil", async t => {
  const {urls} = fixture(t, () => Response.json({ products: [] }));
  await new GogAdapter().searchByTitle("Cyberpunk 2077");
  assert.equal(urls[0].searchParams.get("query"), "like:Cyberpunk 2077");
  assert.equal(urls[0].searchParams.get("countryCode"), "BR");
  assert.equal(urls[0].searchParams.get("currencyCode"), "BRL");
});

test("429 no lote preserva referências identificadas sem repetir a requisição", async t => {
  const {urls} = fixture(t, () => new Response("", { status: 429 }));
  const { games } = await searchEngine.searchGames("popular");
  assert.equal(urls.length, 1);
  assert.ok(games.every(game => game.priceSource === "reference" && !game.priceCheckedAt));
});

test("falha após expirar preserva preço e hora da última coleta sem inventar histórico", async t => {
  let online = true;
  const { cache, urls } = fixture(t, () => online ? Response.json({1091500: steam(5997)}) :
    new Response("", {status: 429, headers: {"Retry-After": "10800"}}));
  const read = async () => (await searchEngine.searchGames("popular")).games.find(g => g.id === "1091500")!;
  const before = await read();
  cache.row!.expiresAt = new Date(0);
  online = false;
  const saved = await read();
  assert.equal(saved.priceSource, "saved");
  assert.equal(saved.priceCheckedAt, before.priceCheckedAt);
  assert.equal(saved.stores[0].price, 59.97);
  assert.deepEqual(saved.priceHistory, before.priceHistory);
  assert.ok(cache.row!.expiresAt.getTime() - Date.now() > 10799000);
  assert.equal(urls.length, 2);
});

test("requisições simultâneas de populares compartilham uma única consulta", async t => {
  const {urls} = fixture(t, () => Response.json({1091500: steam(5997)}));
  await Promise.all(["popular", "ofertas", "destaques"].map(term => searchEngine.searchGames(term)));
  assert.equal(urls.length, 1);
});
