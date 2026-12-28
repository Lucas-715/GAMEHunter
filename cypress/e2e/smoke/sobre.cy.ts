describe("Sobre o GameHunter", () => {
  it("CT-001 explica o score, as lojas e os alertas", () => {
    cy.visit("/about");
    cy.get("main h1").should("be.visible").and("have.text", "Sobre o GameHunter");
    cy.contains("main h3", "Score Hunter (0 a 100)").should("be.visible");
    cy.contains("main h3", "Apenas Lojas Verificadas").should("be.visible");
    cy.contains("main h3", "Alertas Sem Spam").should("be.visible");
    cy.contains("main h3", "Sincronização com Steam").should("be.visible");
    cy.evidencia("ct-001-sobre");
  });

  it("CT-002 permite voltar ao painel pelo rodapé no celular", () => {
    cy.viewport(390, 844);
    // O link já existe no HTML antes de a navegação do cliente estar pronta.
    cy.intercept("GET", "/api/auth/session").as("sessaoSobre");
    cy.visit("/about");
    cy.wait("@sessaoSobre").its("response.statusCode").should("eq", 200);
    cy.contains("footer a", "Painel de Ofertas").should("have.attr", "href", "/");
    cy.contains("footer a", "Painel de Ofertas").click();
    cy.location("pathname").should("eq", "/");
    cy.contains("main", "Oferta em Destaque").should("be.visible");
    cy.evidencia("ct-002-mobile");
  });
});
