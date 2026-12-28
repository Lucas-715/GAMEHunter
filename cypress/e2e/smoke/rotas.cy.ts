import painel from "../../fixtures/painel.json";

const abertura = '[data-cy="abertura"]';

describe("Abertura, páginas públicas e ferramentas do visitante", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/games/dashboard", { fixture: "painel.json" });
  });

  it("SITE-01 revela a marca uma vez por aba sem capturar cliques", () => {
    cy.viewport(390, 844);
    cy.visit("/");
    cy.get(abertura).should("have.css", "pointer-events", "none");
    cy.get(abertura + " img").should(img => expect((img[0] as HTMLImageElement).naturalWidth).to.be.greaterThan(0));
    cy.get(abertura).should("not.exist");
    cy.reload();
    cy.contains("main h1", "Aventura de Teste");
    cy.window().its("sessionStorage.gh_splash_shown").should("eq", "1");
    cy.get(abertura).should("not.exist");
  });

  it("SITE-02 pula a abertura para quem prefere movimento reduzido", () => {
    cy.viewport(390, 844);
    cy.visit("/", { onBeforeLoad(win) {
      const media = win.matchMedia.bind(win);
      cy.stub(win, "matchMedia").callsFake((q: string) => media(q.includes("prefers-reduced-motion") ? "all" : q));
    } });
    cy.contains("main h1", "Aventura de Teste");
    cy.get(abertura).should("not.exist");
    cy.window().then(win => expect(win.sessionStorage.getItem("gh_splash_shown")).to.be.null);
    if (Cypress.expose("relatorio")) cy.screenshot("sem-movimento", { capture: "viewport", overwrite: true });
  });

  it("SITE-03 abre privacidade no celular e volta ao início", () => {
    cy.viewport(360, 800);
    cy.visit("/privacy");
    cy.contains("h1", "Privacidade e Diretrizes").should("be.visible");
    cy.get('nav [aria-label="GameHunter, início"]').click();
    cy.location("pathname").should("eq", "/");
  });

  it("SITE-04 exercita o formulário demonstrativo de contato e o limpa", () => {
    cy.visit("/contact");
    cy.get("main form input").first().type("Hunter QA");
    cy.get("main form input").last().type("Interface de teste");
    cy.get("main form textarea").type("Teste local sem envio externo.");
    cy.get("main form button[type=submit]").click();
    cy.contains("Simulação concluída").should("be.visible");
    cy.contains("button", "Simular outra mensagem").click();
    cy.get("main form textarea").should("have.value", "");
  });

  it("SITE-05 vota, favorita, abre histórico e volta à loja no link direto", () => {
    cy.intercept("GET", "/api/games/jogo-qa", { body: { game: painel.games[0] } });
    cy.visit("/game/jogo-qa");
    cy.get('[title="Recomendar preço"]').click().should("contain", "143");
    cy.get('[title="Ainda não vale a pena"]').click().should("contain", "7");
    cy.get('[title="Recomendar preço"]').should("contain", "142");
    cy.get('[title="Favoritar Jogo"]').click();
    cy.contains("button", "Histórico de Preços").click();
    cy.get('[title="Visitar oferta em Steam"]').should("not.exist");
    cy.contains("button", "Lojas & Cotações").click();
    cy.get('[title="Visitar oferta em Steam"]').should("have.attr", "href", "https://example.org/oferta");
    cy.reload();
    cy.get('[title="Remover dos Favoritos"]').click();
    cy.get('[title="Favoritar Jogo"]').should("exist");
  });

  it("SITE-06 oferece retorno ao início quando o jogo não existe", () => {
    cy.intercept("GET", "/api/games/ausente", { statusCode: 404, body: {} });
    cy.visit("/game/ausente");
    cy.contains("h2", "Jogo não encontrado");
    cy.get("main button").click();
    cy.location("pathname").should("eq", "/");
  });

  it("SITE-07 marca os avisos como lidos e esvazia a caixa", () => {
    cy.visit("/");
    cy.get('nav [data-link="notifications"]').click();
    cy.get('[title="Marcar todas como lidas"]').click();
    cy.get('nav [data-link="notifications"]').should("have.attr", "title", "Notificações");
    cy.contains("button", "Limpar todas as notificações").click();
    cy.contains("Nenhuma notificação no momento.").should("be.visible");
  });

  it("SITE-08 abre e fecha economia e percorre missões e recompensas", () => {
    cy.visit("/");
    cy.get('[title="Ver economia potencial"]').click();
    cy.contains("Relatório de Economia").should("be.visible");
    cy.contains("Crie um alerta com preço alvo").should("be.visible");
    cy.contains("button", "Continuar Caçando").click();
    cy.get('[title^="Clique para abrir Missões"]').click();
    cy.contains("Rank de Caçador").should("be.visible");
    cy.contains("button", "Missões").click();
    cy.contains("Encontre um jogo na busca").should("be.visible");
    cy.contains("button", "Recompensas").click();
    cy.contains("10% de desconto").should("be.visible");
  });

  it("SITE-09 exige login para alertas no detalhe, na lista e na importação", () => {
    cy.intercept("GET", "/api/games/jogo-qa", { body: { game: painel.games[0] } });
    cy.intercept("POST", "/api/alerts").as("gravar");
    cy.visit("/game/jogo-qa");
    cy.contains("button", "Definir Alerta de Preço").click();
    cy.contains("Entre com seu e-mail para criar alertas").should("be.visible");
    cy.get('[placeholder="50,00"]').should("not.exist");
    if (Cypress.expose("relatorio")) cy.screenshot("alerta-depois", { capture: "viewport", overwrite: true });
    cy.get('[aria-label="Fechar perfil"]').click();
    cy.visit("/wishlist");
    for (const label of ["Criar Novo Alerta", "Importar Steam"]) {
      cy.contains("button", label).click();
      cy.contains("Entre com seu e-mail para criar alertas").should("be.visible");
      cy.get('[aria-label="Fechar perfil"]').click();
    }
    cy.get("@gravar.all").should("have.length", 0);
    cy.window().then(win => expect(win.localStorage.getItem("gamehunter_local_alerts")).to.be.null);
    cy.request({ method: "POST", url: "/api/alerts", failOnStatusCode: false,
      body: { gameId: "jogo-qa", conditionValue: 40, email: "qa@example.invalid" },
    }).its("status").should("eq", 401);
  });
});
