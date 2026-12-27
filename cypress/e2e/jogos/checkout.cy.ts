import painel from "../../fixtures/painel.json";

describe("Checkout simulado do visitante", () => {
  beforeEach(() => {
    const oferta = structuredClone(painel);
    oferta.games[0].stores[0].price = 79.99;
    cy.intercept("GET", "/api/games/dashboard", { body: oferta });
    cy.visit("/");
    cy.contains("main button", "Comprar Key").click();
    cy.get('input[placeholder^="Cupom de desconto"]').type("HUNTER10{enter}");
    cy.contains("button", "Avançar para Pagamento").click();
    cy.contains("span", "Total a Pagar").siblings("span").should("have.text", "R$ 68,39");
  });

  it("CT-016 salva em centavos o total exibido e mantém o pedido após recarregar", () => {
    cy.get('input[type="email"]').filter(":visible").type("visitante@example.org");
    cy.contains("button", "Confirmar e Liberar Keys").click();
    cy.contains("h2", "Minhas Keys & Biblioteca").should("be.visible");
    cy.contains("Pago via PIX (R$ 68,39)").should("be.visible");
    cy.contains("button", "Carrinho (0)").should("be.visible");
    cy.reload();
    cy.get('nav button[title="Carrinho de Compras"]').click();
    cy.contains("button", "Minhas Keys (1)").click();
    cy.contains("h4", "Aventura de Teste").should("be.visible");
    cy.contains("button", "Revelar Key").should("be.visible");
    cy.contains("Pago via PIX (R$ 68,39)").should("be.visible");
    cy.window().then(({ localStorage }) => {
      const pedidos = JSON.parse(localStorage.getItem("gamehunter_orders") ?? "[]");
      expect(pedidos).to.have.length(1);
      expect(pedidos[0].totalPaid).to.equal(68.39);
    });
    cy.evidencia("ct-016-biblioteca");
  });

  it("CT-017 exige e-mail válido antes de liberar o pedido", () => {
    const email = 'input[placeholder="seuemail@exemplo.com"]';
    cy.contains("button", "Confirmar e Liberar Keys").click();
    cy.get(email).should("match", ":invalid").its("0.validity.valueMissing").should("be.true");
    cy.get(email).type("invalido");
    cy.contains("button", "Confirmar e Liberar Keys").click();
    cy.get(email).its("0.validity.typeMismatch").should("be.true");
    cy.contains("button", "Confirmar e Liberar Keys").should("be.enabled");
    cy.contains("button", "Minhas Keys (0)").should("be.visible");
    cy.window().then(({ localStorage }) => {
      expect(localStorage.getItem("gamehunter_orders")).to.equal(null);
    });
    cy.evidencia("ct-017-email");
  });
});
