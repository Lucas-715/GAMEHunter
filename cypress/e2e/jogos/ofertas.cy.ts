describe("Oferta com preço controlado", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/games/dashboard", { fixture: "painel.json" });
    cy.visit("/");
    cy.get("main h1").should("have.text", "Aventura de Teste");
  });

  it("CT-009 mantém a oferta do painel quando a atualização dos detalhes falha", () => {
    cy.intercept("GET", "/api/games/jogo-qa", {
      statusCode: 503,
      body: { error: "Serviço indisponível" },
    }).as("detalhes");
    cy.contains("main button", "Comparar Lojas").click();
    cy.wait("@detalhes").its("response.statusCode").should("eq", 503);
    cy.contains("main button", "Lojas & Cotações (1)").should("be.visible");
    cy.get('main a[title="Visitar oferta em Steam"]')
      .should("be.visible")
      .and("have.attr", "href", "https://example.org/oferta");
    cy.contains("main", "R$ 80,00").should("be.visible");
    cy.scrollTo("top");
    cy.evidencia("ct-009-contingencia");
  });

  it("CT-010 valida cupons, mantém o jogo após recarregar e permite removê-lo", () => {
    cy.contains("main button", "Comprar Key").click();
    cy.contains("h2", "Carrinho de Compras").should("be.visible");
    const cupom = 'input[placeholder^="Cupom de desconto"]';
    cy.get(cupom).type("INVALIDO{enter}");
    cy.contains("Cupom inválido").should("be.visible");
    cy.contains("span", /^Total$/).parent().should("contain.text", "R$ 80,00");
    cy.get(cupom).clear().type("HUNTER10{enter}");
    cy.contains("Cupom HUNTER10 ativo (-10%)").should("be.visible");
    cy.contains("span", /^Total$/).parent().should("contain.text", "R$ 72,00");
    cy.evidencia("ct-010-cupom");

    cy.reload();
    cy.get('nav button[title="Carrinho de Compras"]').should("contain.text", "1").click();
    cy.contains("h4", "Aventura de Teste").should("be.visible");
    cy.get('button[title="Remover do carrinho"]').click();
    cy.contains("h3", "Seu carrinho está vazio").should("be.visible");
    cy.evidencia("ct-010-remocao");
  });
});
