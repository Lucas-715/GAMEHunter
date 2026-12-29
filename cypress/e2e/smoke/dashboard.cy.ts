import type { GameItem } from "../../../lib/types";

describe("Painel de ofertas", () => {
  it("CT-003 mostra na tabela os jogos recebidos da API, ordenados por score", () => {
    cy.intercept("GET", "/api/games/dashboard").as("painel");
    cy.visit("/");
    cy.wait<unknown, { games: GameItem[] }>("@painel").then(({ response }) => {
      expect(response?.statusCode).to.equal(200);
      const games = response!.body.games;
      expect(games).to.be.an("array").and.have.length.greaterThan(0);
      const expected = games.map((game) => ({
        name: game.name,
        score: game.opportunityScore ?? 0,
      }));
      cy.get<HTMLTableRowElement>("main tbody tr").should(($rows) => {
        const displayed = $rows.toArray().map((row) => ({
          name: row.cells[0].querySelector("h3 button")!.textContent!.trim(),
          score: Number(row.cells[1].innerText),
        }));
        expect(displayed).to.have.deep.members(expected);
        const scores = displayed.map((game) => game.score);
        expect(scores).to.deep.equal([...scores].sort((a, b) => b - a));
      });
    });
    cy.contains("main button", "Comparar Lojas").should("be.visible");
    cy.contains("main h2", "Melhores Oportunidades").scrollIntoView({ offset: { top: -100, left: 0 } });
    cy.evidencia("ct-003-painel");
    cy.contains("footer a", "Como Funciona o Score").click();
    cy.location("pathname").should("eq", "/about");
    cy.get("main h1").should("have.text", "Sobre o GameHunter");
  });
});
