describe("Consultas públicas do visitante", () => {
  it("CT-011 trata uma busca só com espaços como uma consulta vazia", () => {
    cy.request("/api/games/search?q=%20%20%20").then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body.games).to.deep.equal([]);
    });
    cy.evidencia("ct-011-espacos", "api");
  });

  it("CT-012 retorna uma sessão vazia para o visitante", () => {
    cy.request("/api/auth/session").then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body).to.deep.equal({});
    });
    cy.evidencia("ct-012-visitante", "api");
  });
});
