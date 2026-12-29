import painel from "../../fixtures/painel.json";

const game = painel.games[0];
const second = { ...game, id: "outra", name: "Outra Aventura", opportunityScore: 40,
  stores: [{ ...game.stores[0], price: 33, regularPrice: 66 }] };
const bell = 'nav [data-link="notifications"]';
const rank = 'nav [data-link="rank"]';
const close = 'dialog button[aria-label="Fechar"]';
const visit = () => cy.visit("/", { onBeforeLoad(win) { win.sessionStorage.setItem("gh_splash_shown", "1"); } });
function points(n: number) {
  cy.get(rank).click();
  cy.get('[data-cy="total-xp"]').should("have.text", n + " XP");
  cy.get(close).click();
}
function fit(selector: string) {
  cy.get<HTMLElement>(selector).should(elements => {
    for (const el of elements.toArray()) expect(el.scrollWidth, el.tagName).to.be.at.most(el.clientWidth + 1);
  });
}
function capture(name: string) {
  if (Cypress.expose("relatorio")) cy.screenshot(name, { capture: "viewport", overwrite: true });
}

describe("Descoberta e progresso do caçador", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/games/dashboard", { body: { ...painel, games: [game, second] } });
    cy.intercept("GET", "/api/games/jogo-qa", { body: { game } });
    cy.intercept("GET", "/api/games/search*", { body: { games: [game, second] } });
  });

  it("UX-01 recebe uma única mensagem datada e abre diretamente o cadastro", () => {
    cy.viewport(390, 844);
    visit();
    cy.get(bell).should("have.attr", "title", "Avisos não lidos (1)");
    cy.reload();
    cy.get(bell).click();
    cy.get("dialog time").should("have.length", 1).and("have.attr", "datetime");
    cy.contains("dialog", "Boas-vindas ao GameHunter!");
    fit("dialog, dialog li");
    capture("convite");
    cy.contains("dialog button", "Criar conta grátis").click();
    cy.contains("Criar Nova Conta").should("be.visible");
    cy.contains("button", "Concluir Cadastro").should("be.visible");
  });

  it("UX-02 respeita a dispensa do convite após atualizar a página", () => {
    visit();
    cy.get(bell).click();
    cy.get('button[aria-label^="Dispensar Boas-vindas"]').click();
    cy.reload();
    cy.get("main h1").should("exist");
    cy.get(bell).click();
    cy.contains("dialog", "Nenhuma notificação no momento.");
  });

  it("UX-03 abre o rank pelo troféu, faz check-in uma vez e fecha com Escape", () => {
    cy.viewport(390, 844);
    visit();
    cy.get(rank).click();
    cy.get("dialog").should("be.visible");
    cy.get('[data-cy="total-xp"]').should("have.text", "0 XP");
    fit("dialog, dialog li");
    capture("rank-mobile");
    cy.contains("dialog button", "+15 XP").click();
    cy.get('[data-cy="total-xp"]').should("have.text", "15 XP");
    cy.press(Cypress.Keyboard.Keys.ESC);
    cy.get("dialog").should("not.exist");
    cy.reload();
    cy.get(rank).click();
    cy.contains("dialog li", "Check-in diário").should("contain", "Feito");
    cy.get('[data-cy="total-xp"]').should("have.text", "15 XP");
  });

  it("UX-04 soma busca, carrinho, comparação e clique de saída sem duplicar ou sair da aplicação", () => {
    cy.viewport(1366, 880);
    visit();
    cy.get("#global-search-input").type("Aventura");
    cy.get("tbody tr").should("have.length", 2);
    points(20);
    const add = '[aria-label="Adicionar Aventura de Teste ao carrinho"]';
    for (let i = 0; i < 2; i++) {
      cy.get(add).click();
      if (i === 0) cy.contains("dialog output", "+35 XP").should("be.visible");
      cy.get(close).click();
      points(55);
    }
    cy.contains("tbody button", game.name).click();
    points(85);
    for (let i = 0; i < 2; i++) {
      cy.get('[title="Visitar oferta em Steam"]').then(el => {
        el[0].addEventListener("click", e => e.preventDefault(), { once: true });
      }).click();
    }
    points(110);
    cy.get(rank).click();
    cy.contains("dialog button", "Conquistas").click();
    cy.get('[aria-label$="por Primeira caçada"]').click();
    cy.contains("dialog li", "Primeira caçada").should("contain", "Recebido");
    cy.get(close).click();
    cy.reload();
    points(185);
    cy.get(rank).click();
    cy.contains("dialog button", "+15 XP").click();
    cy.contains("dialog", "Nível 2");
    cy.get(close).click();
    cy.get(bell).click();
    cy.contains("dialog", "Você chegou ao nível 2!");
    cy.contains("button", "Ver rank").click();
    cy.get('[data-cy="total-xp"]').should("have.text", "200 XP");
  });

  it("UX-05 separa conta e visitante e evita repetir o mesmo disparo da API", () => {
    visit();
    cy.get(bell).should("have.attr", "title", "Avisos não lidos (1)");
    cy.get(rank).click();
    cy.contains("dialog button", "+15 XP").click();
    cy.get(close).click();
    cy.intercept("GET", "/api/auth/session", { body: { user: { id: "qa-hunter", email: "qa@example.test", name: "Luz" } } });
    cy.intercept("GET", "/api/alerts", { body: { alerts: [{
      id: "alerta", gameId: game.id, status: "TRIGGERED", updatedAt: new Date().toISOString(),
      conditionValue: 80, game,
    }] } }).as("alerta");
    cy.reload();
    cy.wait("@alerta");
    points(0);
    cy.get(bell).click();
    cy.get("dialog li").should("have.length", 1).and("contain", "Seu preço alvo foi atingido");
    cy.contains("dialog", "Boas-vindas").should("not.exist");
    cy.contains("button", "Limpar todas").click();
    cy.reload();
    cy.wait("@alerta");
    cy.get(bell).click();
    cy.contains("dialog", "Nenhuma notificação no momento.");
  });

  it("UX-06 alterna filtros e ordenação, com a linha inteira dentro da tela", () => {
    visit();
    for (const width of [1440, 880, 768, 390, 320]) {
      cy.viewport(width, 844);
      cy.get("tbody tr").should("have.length", 2);
      fit("html, nav, main section[aria-labelledby=deals], table, tbody tr, tbody td:first-child");
    }
    cy.get('[aria-label="Ordenar ofertas"]').select("price");
    cy.get("tbody tr").first().should("contain", second.name);
    for (const filter of ["Em promoção", "Até R$ 50"]) {
      cy.contains("button", filter).click();
      cy.get("tbody tr").should("have.length", 1).and("contain", "−50%");
    }
    cy.contains("button", "Grátis").click();
    cy.contains("Seleções gratuitas").should("be.visible");
    cy.contains("button", "Todos").click();
    cy.get("tbody tr").should("have.length", 2);
  });

  it("UX-07 filtra lojas na busca mobile, limpa e não pontua resultado vazio", () => {
    cy.viewport(320, 740);
    visit();
    cy.get('button[aria-label="Buscar jogos"]').click();
    cy.get("#global-search-input").type("Ausente");
    cy.contains("Nenhum jogo encontrado");
    points(0);
    cy.get("#global-search-input").clear().type("Aventura");
    cy.contains("button", "Filtros").click();
    cy.contains("label", "Steam").click();
    cy.contains("Nenhum resultado com estes filtros.");
    fit("html, nav, main, main section");
    cy.contains("button", "Limpar filtros").click();
    cy.get("tbody tr").should("have.length", 2);
    points(20);
  });

  it("UX-08 confirma alerta da conta, pontos e economia potencial em 320 px", () => {
    cy.viewport(320, 740);
    cy.intercept("GET", "/api/auth/session", { body: { user: { id: "conta-qa", name: "Luz", email: "qa@example.invalid" } } });
    cy.intercept("GET", "/api/alerts", { body: { alerts: [] } }).as("alertas");
    cy.intercept("POST", "/api/alerts", { statusCode: 201, body: { alert: { id: "alerta-teste" }, emailConfigured: true } }).as("salvar");
    visit();
    cy.wait("@alertas");
    cy.contains("button", "Comparar Lojas").click();
    cy.contains("button", "Definir Alerta de Preço").click();
    cy.get('input[placeholder="50,00"]').clear().type("45.00");
    cy.contains("button", "Ativar Monitoramento").click();
    cy.contains("O aviso irá para qa@example.invalid").should("be.visible");
    cy.wait("@salvar").its("request.body").should("deep.equal", { gameId: game.id, conditionValue: 45 });
    cy.contains("Alerta Ativo com Sucesso!").should("not.exist");
    points(80);
    cy.get(bell).click();
    cy.contains("dialog li", "Alerta de preço salvo").should("contain", game.name);
    cy.get(close).click();
    cy.get("nav [data-link=alerts]").click();
    cy.contains("main", "R$ 45,00").should("be.visible");
    fit("html, main, [data-alert-id]");
    cy.contains("output", "+50 XP").should("not.exist");
    capture("alerta-320");
    cy.get('[title="Ver economia potencial"]').click();
    cy.contains("R$ 35,00").should("be.visible");
  });
});
