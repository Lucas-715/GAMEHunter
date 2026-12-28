import { SteamAdapter } from "../../../lib/prices/adapters/steam";
import { GogAdapter } from "../../../lib/prices/adapters/gog";
import { GreenManGamingAdapter } from "../../../lib/prices/adapters/greenmangaming";
import { GamersGateAdapter } from "../../../lib/prices/adapters/gamersgate";

// O módulo da loja roda na janela da spec. Nenhuma chamada sai para a internet.
const originalFetch = globalThis.fetch;
const calls: URL[] = [];
type Reply = (url: URL) => Response;
let respond: Reply;

beforeEach(() => {
  calls.length = 0;
  respond = () => { throw new Error("Resposta de teste ausente"); };
  globalThis.fetch = async (input) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    calls.push(url);
    return respond(url);
  };
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

const steam = new SteamAdapter();
const gog = new GogAdapter();
const title = "Luz do Norte";
const game = { id: 42, name: title, price: { final: 1999 } };
const product = { id: "42", title, storeLink: "https://www.gog.com/en/game/norte" };
const money = (amount: unknown, currency = "BRL") => ({ finalMoney: { amount, currency } });
const validGog = { ...product, price: money("19.99") };

describe("Steam | integridade da busca e dos detalhes", () => {
  for (const [id, reason, invalid] of [
    ["018", "linha nula", null],
    ["019", "AppID ausente", { name: title, price: 3000 }],
    ["020", "AppID não numérico", { ...game, id: "sem-id" }],
    ["021", "nome em branco", { ...game, name: "  " }],
    ["022", "nome fora do tipo texto", { ...game, name: 17 }],
    ["023", "centavos negativos", { ...game, price: -100 }],
    ["024", "valor final fracionário em centavos", { ...game, price: { final: 3.5 } }],
    ["025", "preço explícito em outra moeda", { ...game, price: { final: 500, currency: "USD" } }],
  ] as const) {
    it(`CT-${id} preserva a oferta vizinha quando recebe ${reason}`, async () => {
      respond = () => Response.json({ items: [invalid, game] });
      const results = await steam.searchByTitle(title);
      expect(results).to.deep.equal([{
        title, price: 19.99, storeInternalId: "42", url: "https://store.steampowered.com/app/42",
      }]);
    });
  }

  for (const [id, reason, overview] of [
    ["026", "valor final negativo", { final: -1 }],
    ["027", "meio centavo no total", { final: 2450.5 }],
    ["028", "moeda diferente de BRL", { final: 500, currency: "EUR" }],
    ["029", "total acima da precisão inteira", { final: Number.MAX_SAFE_INTEGER + 1 }],
  ] as const) {
    it(`CT-${id} recusa detalhes com ${reason}`, async () => {
      respond = () => Response.json({ 42: { success: true, data: { price_overview: overview } } });
      assert.isNull(await steam.getPriceByIdentifier("42"));
      expect(calls[0].searchParams.get("appids")).to.equal("42");
    });
  }

  it("CT-030 não consulta o catálogo para uma busca em branco", async () => {
    respond = () => Response.json({ items: [game] });
    expect(await steam.searchByTitle("   ")).to.deep.equal([]);
    expect(calls).to.have.length(0);
  });

  it("CT-031 mantém a gratuidade declarada mesmo sem price_overview", async () => {
    respond = () => Response.json({ 42: { success: true, data: { is_free: true } } });
    expect(await steam.getPriceByIdentifier(" 42 ")).to.deep.include({ storeId: "steam", price: 0 });
  });

  it("CT-032 preserva caracteres especiais e a região brasileira na consulta", async () => {
    respond = () => Response.json({ items: [{ ...game, price: 4599 }] });
    expect((await steam.searchByTitle("Água & Fogo + 2"))[0].price).to.be.closeTo(45.99, 1e-10);
    expect(calls[0].searchParams.get("term")).to.equal("Água & Fogo + 2");
    expect(calls[0].searchParams.get("cc")).to.equal("BR");
  });
});

describe("GOG | catálogo e seleção por ID", () => {
  for (const [id, reason, invalid] of [
    ["033", "produto nulo", null],
    ["034", "produto sem ID", { title, price: money("3") }],
    ["035", "identificador em branco", { ...validGog, id: " " }],
    ["036", "título ausente", { id: 5, price: money(30) }],
    ["037", "nome vazio", { ...validGog, title: "  " }],
    ["038", "preço com texto residual", { ...product, price: money("8 BRL") }],
    ["039", "separador decimal ambíguo", { ...product, price: money("8,99") }],
    ["040", "cotação de outra moeda", { ...product, price: money("10", "USD") }],
  ] as const) {
    it(`CT-${id} isola ${reason} sem perder o produto válido`, async () => {
      respond = () => Response.json({ products: [invalid, validGog] });
      expect(await gog.searchByTitle(title)).to.deep.equal([{
        title, url: product.storeLink, price: 19.99, storeInternalId: "42",
      }]);
    });
  }

  for (const [id, reason, price] of [
    ["041", "texto sem valor", money("indisponível")],
    ["042", "preço infinito", money("Infinity")],
    ["043", "lista no lugar do preço", money(["35"])],
    ["044", "preço truncável", money("12.30x")],
    ["045", "moeda estrangeira", money(40, "EUR")],
  ] as const) {
    it(`CT-${id} rejeita ${reason} na consulta por identificador`, async () => {
      respond = () => Response.json({ products: [{ ...product, price }] });
      assert.isNull(await gog.getPriceByIdentifier("42"));
      expect(calls[0].searchParams.get("id")).to.equal("42");
    });
  }

  it("CT-046 localiza o ID solicitado mesmo que outro jogo venha antes", async () => {
    respond = () => Response.json({ products: [{ ...validGog, id: 7, price: money("70") }, validGog] });
    expect((await gog.getPriceByIdentifier("42"))?.price).to.be.closeTo(19.99, 1e-10);
  });

  it("CT-047 não atribui o preço de outro ID ao jogo solicitado", async () => {
    respond = () => Response.json({ products: [validGog] });
    assert.isNull(await gog.getPriceByIdentifier("7"));
    expect(calls[0].searchParams.get("id")).to.eq("7");
  });

  it("CT-048 remove espaços do ID e constrói um link quando a loja o omite", async () => {
    respond = () => Response.json({ products: [{ ...validGog, storeLink: null }] });
    const offer = await gog.getPriceByIdentifier(" 42 ");
    expect(calls[0].searchParams.get("id")).to.equal("42");
    expect(new URL(offer!.url).searchParams.get("query")).to.equal(title);
  });
});

const gmg = new GreenManGamingAdapter();
const gate = new GamersGateAdapter();
const deal = { storeID: "3", price: "10", dealID: "sale33" };
const gameHit = { gameID: "42", external: title };

function cheapShark(options: {
  hits?: unknown[];
  deals?: unknown[];
  searchStatus?: number;
  detailsStatus?: number;
} = {}) {
  respond = (url) => {
    if (url.hostname === "economia.awesomeapi.com.br") {
      return Response.json({ USDBRL: { ask: "5.00" } });
    }
    return url.searchParams.has("title")
      ? Response.json(options.hits ?? [gameHit], { status: options.searchStatus ?? 200 })
      : Response.json({ deals: options.deals ?? [deal] }, { status: options.detailsStatus ?? 200 });
  };
}

const requestsToStore = () => calls.filter((url) => url.hostname === "www.cheapshark.com");

describe("CheapShark | consulta, detalhes, conversão e link da loja", () => {
  it("CT-049 interrompe a busca ao receber HTTP 429 mesmo com JSON preenchido", async () => {
    cheapShark({ searchStatus: 429 });
    assert.isNull(await gmg.getPriceByIdentifier(title));
    expect(calls).to.have.length(1);
  });

  it("CT-050 descarta uma página de detalhes com HTTP 503", async () => {
    cheapShark({ detailsStatus: 503 });
    assert.isNull(await gmg.getPriceByIdentifier(title));
    expect(calls).to.have.length(2);
  });

  it("CT-051 evita chamadas para identificador vazio", async () => {
    cheapShark();
    assert.isNull(await gate.getPriceByIdentifier(" "));
    expect(calls).to.have.length(0);
  });

  it("CT-052 normaliza espaços antes de pesquisar um jogo", async () => {
    cheapShark();
    await gmg.getPriceByIdentifier(" Luz do Norte  ");
    expect(calls[0].searchParams.get("title")).to.equal(title);
  });

  it("CT-053 não requisita detalhes sem gameID", async () => {
    cheapShark({ hits: [{ external: title }] });
    assert.isNull(await gmg.getPriceByIdentifier(title));
    expect(requestsToStore()).to.have.length(1);
  });

  it("CT-054 descarta ID malformado sem criar parâmetros adicionais", async () => {
    cheapShark({ hits: [{ ...gameHit, gameID: "42&extra=7" }] });
    assert.isNull(await gmg.getPriceByIdentifier(title));
    expect(requestsToStore()).to.have.length(1);
  });

  it("CT-055 pula uma linha nula e aceita o ID da próxima correspondência", async () => {
    cheapShark({ hits: [null, gameHit] });
    expect((await gmg.getPriceByIdentifier(title))?.price).to.equal(50);
    expect(requestsToStore()[1].searchParams.get("id")).to.equal("42");
  });

  it("CT-056 prefere a correspondência exata sobre o primeiro resultado", async () => {
    cheapShark({ hits: [{ external: "Outro jogo", gameID: "11" }, gameHit] });
    await gmg.getPriceByIdentifier(title);
    expect(requestsToStore()[1].searchParams.get("id")).to.equal("42");
  });

  it("CT-057 não consulta detalhes de título sem correspondência", async () => {
    cheapShark({ hits: [{ ...gameHit, external: "Oceano" }] });
    assert.isNull(await gmg.getPriceByIdentifier(title));
    expect(requestsToStore()).to.have.length(1);
  });

  for (const [id, reason, invalid] of [
    ["058", "preço negativo", { ...deal, price: "-10" }],
    ["059", "valor com sufixo", { ...deal, price: "10USD" }],
    ["060", "preço não finito", { ...deal, price: "Infinity" }],
    ["061", "preço em lista", { ...deal, price: ["10"] }],
    ["062", "oferta sem código de redirecionamento", { price: "5", storeID: "3" }],
    ["063", "código de oferta em branco", { ...deal, dealID: "  " }],
  ] as const) {
    it(`CT-${id} não publica ${reason} na Green Man Gaming`, async () => {
      cheapShark({ deals: [invalid] });
      assert.isNull(await gmg.getPriceByIdentifier(title));
      expect(calls).to.have.length(2);
    });
  }

  it("CT-064 recupera a oferta GamersGate depois de uma linha nula", async () => {
    cheapShark({ deals: [null, { ...deal, storeID: "2" }] });
    expect(await gate.getPriceByIdentifier(title)).to.deep.include({ storeId: "gamersgate", price: 50 });
  });

  it("CT-065 pula o primeiro preço inválido da própria loja", async () => {
    cheapShark({ deals: [{ ...deal, price: "n/d" }, deal] });
    expect((await gmg.getPriceByIdentifier(title))?.price).to.equal(50);
  });

  it("CT-066 seleciona a oferta mais barata sem misturar lojas", async () => {
    cheapShark({ deals: [deal, { ...deal, storeID: "2", price: 1 }, { ...deal, price: 8, dealID: "melhor" }] });
    expect(await gmg.getPriceByIdentifier(title)).to.deep.include({
      price: 40, url: "https://www.cheapshark.com/redirect?dealID=melhor",
    });
  });

  it("CT-067 mantém o código com sinais reservados em um único parâmetro", async () => {
    cheapShark({ deals: [{ ...deal, storeID: "2", dealID: "a+b&c=d" }] });
    const offer = await gate.getPriceByIdentifier(title);
    expect(new URL(offer!.url).searchParams.get("dealID")).to.equal("a+b&c=d");
  });

  it("CT-068 evita dupla codificação na URL de uma oferta já escapada", async () => {
    cheapShark({ deals: [{ ...deal, dealID: "a%2Bb%3D" }] });
    const offer = await gmg.getPriceByIdentifier(title);
    expect(new URL(offer!.url).searchParams.get("dealID")).to.equal("a+b=");
  });
});

describe("Identidade do jogo | correspondência entre lojas", () => {
  for (const [id, query, other] of [
    ["069", "Luz do Norte", "Caminhos do Sul"],
    ["070", "Aventura Espacial 2", "Aventura Espacial 3"],
    ["071", "Aventura Espacial", "Aventura Espacial 2"],
    ["072", "Aventura Espacial 2", "Aventura Espacial"],
    ["073", "Aventura Espacial II", "Aventura Espacial III"],
    ["074", "Luz do Norte", "Luz do Norte Demo"],
    ["075", "Luz do Norte", "Luz do Norte Soundtrack"],
    ["076", "Luz do Norte", "Luz do Norte DLC"],
    ["077", "Luz do Norte", "Luz do Norte Season Pass"],
    ["078", "Luz do Norte", "Luz do Norte Playtest"],
    ["079", "Luz do Norte", "Luz do Norte Artbook"],
    ["080", "Luz do Norte", "Luz do Norte Bundle"],
  ] as const) {
    it(`CT-${id} impede cotar “${other}” no lugar de “${query}”`, async () => {
      respond = () => Response.json({ items: [{ ...game, name: other }] });
      assert.isNull(await steam.getPriceByIdentifier(query));
      expect(calls).to.have.length(1);
    });
  }

  it("CT-081 não troca a edição exata pela primeira edição encontrada", async () => {
    respond = () => Response.json({ products: [
      { ...validGog, id: 3, title: title + " Deluxe Edition", price: money("70") }, validGog,
    ] });
    expect((await gog.getPriceByIdentifier(title))?.price).to.be.closeTo(19.99, 1e-10);
  });

  it("CT-082 preserva acentos na identificação do jogo e no link escolhido", async () => {
    respond = () => Response.json({ items: [
      { ...game, name: "Outro", id: 999 }, { ...game, name: "Acao" },
    ] });
    expect((await steam.getPriceByIdentifier("Ação"))?.url).to.equal("https://store.steampowered.com/app/42");
  });

  it("CT-083 recusa um título GOG incompatível mesmo com preço válido", async () => {
    respond = () => Response.json({ products: [validGog] });
    assert.isNull(await gog.getPriceByIdentifier("Ventos"));
    expect(calls[0].searchParams.get("query")).to.eq("like:Ventos");
  });

  it("CT-084 prioriza o título correto entre nomes em alfabetos não latinos", async () => {
    respond = () => Response.json({ items: [
      { ...game, name: "海", id: 999 }, { ...game, name: "空" },
    ] });
    expect((await steam.getPriceByIdentifier("空"))?.url).to.equal("https://store.steampowered.com/app/42");
  });
});
