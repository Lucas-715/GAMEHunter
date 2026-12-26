describe("Busca integrada", () => {
  it("CT-008 encontra um jogo do catálogo e volta ao painel ao limpar a busca", () => {
    // Apenas observa a requisição. O servidor mantém as consultas externas e o fallback.
    cy.intercept({
      method: "GET",
      pathname: "/api/games/search",
      query: { q: "Elden Ring" },
    }).as("busca");
    cy.visit("/");
    cy.contains("main", "Oferta em Destaque").should("be.visible");
    cy.get("#global-search-input").type("Elden Ring");
    cy.wait("@busca").its("response.statusCode").should("eq", 200);
    cy.contains("main h3", /^Elden Ring$/).should("be.visible");
    cy.evidencia("ct-008-busca");
    cy.get("#global-search-input").clear();
    cy.contains("main", "Oferta em Destaque").should("be.visible");
  });
});
