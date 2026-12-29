import painel from "../../fixtures/painel.json";

const vitrine = 'section[aria-label="Vitrine de jogos"]';
const palco = '[role="group"][aria-label^="Capas"]';
const pedidos = 'nav button[title="Meus pedidos simulados"]';
const jogos = Array.from({ length: 11 }, (_, i) => ({
  ...painel.games[0],
  id: "teste-" + i,
  name: "Aventura " + (i + 1),
  allTimeLow: { price: 20, date: "2026-01-01" },
}));

function semCorte(seletor: string) {
  cy.get<HTMLElement>(seletor).should(elements => {
    for (const el of elements.toArray()) {
      expect(el.scrollWidth, el.tagName).to.be.at.most(el.clientWidth + 1);
    }
  });
}

describe("Vitrine interativa e pedidos", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/games/dashboard", { body: { ...painel, games: jogos } });
    cy.visit("/");
    cy.get("main h1").should("have.text", "Aventura 1");
  });

  it("EXP-01 separa o mínimo histórico do preço cobrado", () => {
    cy.contains(vitrine + " p", "Mínimo histórico R$ 20,00");
    cy.contains(vitrine + " strong", "R$ 80,00").should("be.visible");
    cy.contains("button", "Simular compra").click();
    cy.contains("dialog span", /^Total$/).siblings().should("have.text", "R$ 80,00");
  });

  it("EXP-02 organiza as capas, atravessa a última página e seleciona pela grade", () => {
    cy.get('button[aria-label="Fileira"]').click().should("have.attr", "aria-pressed", "true");
    cy.get(vitrine).should("have.attr", "data-mode", "row");
    cy.get('button[aria-label="Grade"]').click();
    cy.get(palco).find("button").should("have.length", 10);
    cy.get('[aria-label="Jogo anterior"]').click();
    cy.get(palco).find("button").should("have.length", 1).click();
    cy.get(vitrine).should("have.attr", "data-mode", "fan");
    cy.get("h1").should("have.text", "Aventura 11");
    cy.get('[aria-label="Próximo jogo"]').click();
    cy.get("h1").should("have.text", "Aventura 1");
  });

  it("EXP-03 navega pelo teclado, vira a capa e volta com Escape", () => {
    cy.get(palco + ' button[aria-current="true"]').should("have.attr", "tabindex", "0").focus();
    cy.press(Cypress.Keyboard.Keys.RIGHT);
    cy.get("h1").should("have.text", "Aventura 2");
    cy.get(palco + ' button[aria-current="true"]').should("be.focused");
    cy.press(Cypress.Keyboard.Keys.ENTER);
    cy.get('#cover-prices').should("have.attr", "aria-hidden", "false");
    cy.press(Cypress.Keyboard.Keys.ESC);
    cy.get('#cover-prices').should("have.attr", "aria-hidden", "true");
  });

  it("EXP-04 arrasta na horizontal e preserva a rolagem vertical", () => {
    cy.viewport(390, 844);
    const pointer = { eventConstructor: "PointerEvent", pointerId: 1, button: 0, isPrimary: true };
    cy.get(palco).trigger("pointerdown", 180, 120, pointer)
      .trigger("pointermove", 160, 200, pointer).trigger("pointerup", 160, 200, pointer);
    cy.get("h1").should("have.text", "Aventura 1");
    cy.get(palco).trigger("pointerdown", 230, 130, pointer)
      .trigger("pointermove", 120, 130, pointer).trigger("pointerup", 120, 130, pointer);
    cy.get("h1").should("have.text", "Aventura 2");
  });

  it("EXP-05 consulta e copia uma chave fictícia em 320 px e volta a ocultá-la", () => {
    cy.viewport(320, 680);
    semCorte("html, nav, main table");
    cy.window().then(win => {
      const item = {
        ...jogos[0], gameId: "1", price: 80, platform: "GOG DRM-Free Key",
        name: "Aventura nas montanhas e nos vales do norte", activationKey: "DEMO-TEST-0000-1111",
      };
      win.localStorage.setItem("gamehunter_orders", JSON.stringify([{
        orderId: "GH-102030", date: "27 dez. 2026, 15h10", totalPaid: 160, paymentMethod: "CARD",
        items: [item, { ...item, gameId: "2", platform: "Chave Steam Oficial", name: "Aventura 2", activationKey: "DEMO-TEST-0000-2222" }],
      }]));
      cy.stub(win.navigator.clipboard, "writeText").as("copiar").resolves();
    });
    cy.get(pedidos).click();
    cy.contains("dialog h3", "Pedido #GH-102030").should("be.visible");
    cy.get("dialog a").should("not.exist");
    cy.contains("dialog", "Chave fictícia, sem ativação.");
    semCorte("dialog, dialog article, dialog section, dialog code");
    cy.get("dialog button, dialog a").each(el => {
      expect(el.outerHeight()).to.be.at.least(44);
      expect(el.outerWidth()).to.be.at.least(44);
    });
    cy.screenshot("pedidos-320", { capture: "viewport", overwrite: true });
    cy.contains("button", "Revelar Key").click();
    cy.contains("button", "Copiar").click();
    cy.contains("dialog button", "Copiada").should("be.visible");
    cy.get("@copiar").should("have.been.calledOnceWith", "DEMO-TEST-0000-1111");
    cy.press(Cypress.Keyboard.Keys.ESC);
    cy.get("dialog").should("not.exist");
    cy.get(pedidos).click();
    cy.get("dialog").should("not.contain.text", "DEMO-TEST");
  });

  it("EXP-06 mantém carrinho e pagamento acessíveis em 360 px", () => {
    cy.viewport(360, 740);
    cy.contains("button", "Simular compra").click();
    semCorte("dialog, dialog form, dialog input");
    cy.contains("button", "Simular pagamento").click();
    cy.contains("button", "Cartão simulado").click();
    semCorte("dialog, dialog form, dialog select");
    cy.get("#order-email").should("be.visible");
    cy.get('button[aria-label="Fechar"]').click();
    cy.get("dialog").should("not.exist");
  });
});

describe("Reprodução e navegação móvel", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/games/dashboard", { body: { ...painel, games: jogos } });
  });

  it("EXP-08 avança sozinho, pausa por comando e conserva a seleção na grade", () => {
    // aria-live muda no render. O efeito instala ou cancela o timer após o render.
    // Deixe o navegador concluir a pintura antes de avançar apenas os timers simulados.
    function avancar(ms: number) {
      cy.window().then(win => new Cypress.Promise<void>(resolve => {
        win.requestAnimationFrame(() => win.requestAnimationFrame(() => resolve()));
      }));
      cy.tick(ms);
    }
    cy.clock(Date.now(), ["setTimeout", "clearTimeout"]);
    cy.visit("/", { onBeforeLoad(win) { win.sessionStorage.setItem("gh_splash_shown", "1"); } });
    cy.get("h1").should("have.text", "Aventura 1");
    cy.get(vitrine + ' [aria-live="off"]').should("exist");
    avancar(6500);
    cy.get("h1", { timeout: 10500 }).should("have.text", "Aventura 2");
    cy.get('[data-play], button[title="Virar capa"], button[aria-label$="carrossel"]').should("not.exist");
    cy.get(palco + ' button[aria-current="true"]').should("have.attr", "tabindex", "0").focus();
    cy.get(vitrine + ' [aria-live="polite"]').should("exist");
    avancar(7000);
    cy.get("h1").should("have.text", "Aventura 2");
    cy.press(Cypress.Keyboard.Keys.SPACE);
    cy.get(vitrine + ' [aria-live="off"]').should("exist");
    avancar(6500);
    cy.get("h1", { timeout: 10500 }).should("have.text", "Aventura 3");
    cy.get('button[aria-label="Grade"]').click({ scrollBehavior: false });
    avancar(7000);
    cy.get("h1").should("have.text", "Aventura 3");
  });

  it("EXP-09 respeita movimento reduzido e permite usar os controles", () => {
    cy.visit("/", {
      onBeforeLoad(win) {
        const original = win.matchMedia.bind(win);
        cy.stub(win, "matchMedia").callsFake((query: string) =>
          original(query === "(prefers-reduced-motion: reduce)" ? "all" : query));
      },
    });
    cy.get(vitrine + ' [aria-live="polite"]').should("exist");
    cy.get('button[aria-label="Próximo jogo"]').click();
    cy.get("h1").should("have.text", "Aventura 2");
  });

  it("EXP-11 compara, volta e usa no carrinho o novo preço em 360 px", () => {
    cy.viewport(360, 800);
    const game = {
      ...jogos[0],
      stores: [{...jogos[0].stores[0], price: 49.95, id: "gog", name: "GOG"}, ...jogos[0].stores],
      priceCheckedAt: "2026-12-27T15:00:00Z", priceSource: "live",
    };
    cy.intercept("GET", "/api/games/teste-0", {body: {game}});
    cy.visit("/");
    cy.contains("button", "Comparar Lojas").click();
    cy.contains("button", "Lojas & Cotações (2)").should("be.visible");
    cy.contains("main", "R$ 49,95").should("be.visible");
    semCorte("main");
    cy.scrollTo("top");
    cy.get('output[role="status"]').should("be.empty");
    if (Cypress.expose("relatorio")) cy.screenshot("comparador-360", { capture: "viewport", overwrite: true });
    cy.contains("button", "Voltar").click();
    cy.contains(vitrine + " strong", "R$ 49,95").should("be.visible");
    cy.contains("button", "Simular compra").click();
    cy.contains("dialog span", /^Total$/).siblings().should("have.text", "R$ 49,95");
  });

  it("EXP-10 mantém busca, atalhos, pedidos e ícones de layout acessíveis em 320 px", () => {
    cy.viewport(320, 740);
    cy.visit("/");
    cy.get('nav button[aria-label="Buscar jogos"]').click();
    cy.get("#global-search-input").should("be.focused");
    cy.press(Cypress.Keyboard.Keys.ESC);
    cy.get("#global-search-input").should("not.be.visible");
    cy.contains("nav button", "Alertas").should("be.visible");
    cy.contains("nav button", "Entrar").should("be.visible");
    cy.get('nav [data-link="rank"]').should("be.visible");
    cy.get(pedidos).should("be.visible");
    for (const name of ["Leque", "Fileira", "Grade"]) {
      cy.get('button[aria-label="' + name + '"]').should("be.visible").and("have.text", "");
    }
    semCorte("html, nav");
  });
});

describe("Vitrine com o catálogo integrado", () => {
  it("EXP-07 mostra jogos do painel em três formatos sem ultrapassar a tela", () => {
    cy.viewport(1440, 960);
    // SITE-01 testa a primeira visita. Para fotografar só o catálogo, use uma aba que já viu a logo.
    cy.visit("/", { onBeforeLoad(win) { win.sessionStorage.setItem("gh_splash_shown", "1"); } });
    cy.get(vitrine + " h1").should("not.be.empty");
    const conferir = (nome: string) => {
      cy.document().then(doc => { (doc.activeElement as HTMLElement | null)?.blur(); });
      cy.get('[data-cy="abertura"]').should("not.exist");
      cy.scrollTo("top");
      semCorte("html, nav");
      cy.get(palco + " button").filter('[aria-current="true"]').should("be.visible");
      if (Cypress.expose("relatorio")) {
        cy.get(vitrine).should(section => {
          const imagens = section.find("img").toArray() as HTMLImageElement[];
          expect(imagens.every(img => img.complete)).to.equal(true);
        });
        cy.get(palco).then(stage => Promise.all(
          stage[0].getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => null))
        ));
        cy.screenshot(nome, { capture: "viewport", overwrite: true });
      }
    };
    conferir("leque-desktop");
    cy.get('button[aria-label="Fileira"]').click();
    conferir("fileira-desktop");
    cy.get('button[aria-label="Grade"]').click();
    conferir("grade-desktop");
    cy.viewport(390, 844);
    cy.get('button[aria-label="Leque"]').click();
    conferir("leque-mobile");
    cy.get(palco + ' button[aria-current="true"]').click({ scrollBehavior: false });
    cy.get('#cover-prices').should("have.attr", "aria-hidden", "false");
    conferir("verso-mobile");
  });
});
