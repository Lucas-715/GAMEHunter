import type { GameItem } from "../../../lib/types";

describe("API do catálogo", () => {
  it("CT-004 retorna jogos populares com lojas e preços válidos", () => {
    cy.request<{ games: GameItem[] }>("/api/games/search?q=popular").then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body.games).to.be.an("array").and.have.length.greaterThan(0);
      for (const game of body.games) {
        expect(game.id).to.be.a("string").and.match(/\S/);
        expect(game.name).to.be.a("string").and.match(/\S/);
        expect(game.stores, game.name).to.be.an("array").and.have.length.greaterThan(0);
        for (const store of game.stores) {
          expect(store.name, game.name).to.be.a("string").and.match(/\S/);
          expect(store.price, game.name).to.be.a("number").and.at.least(0);
        }
      }
      cy.log(`GET /api/games/search?q=popular • ${status} • ${body.games.length} jogos validados`);
    });
    cy.evidencia("ct-004-catalogo", "api");
  });

  it("CT-005 retorna uma lista vazia quando a busca não recebe q", () => {
    cy.request("/api/games/search").then(({ status, body }) => {
      expect(status).to.equal(200);
      expect(body.games).to.deep.equal([]);
    });
    cy.evidencia("ct-005-busca-vazia", "api");
  });

  for (const [id, path] of [["CT-006", "/api/alerts"], ["CT-007", "/api/wishlist"]]) {
    it(`${id} exige sessão para consultar ${path}`, () => {
      cy.request({ url: path, failOnStatusCode: false }).then(({ status, body }) => {
        expect(status).to.equal(401);
        expect(body.message).to.equal("Unauthorized");
      });
      cy.evidencia(id.toLowerCase() + "-sessao", "api");
    });
  }
});
