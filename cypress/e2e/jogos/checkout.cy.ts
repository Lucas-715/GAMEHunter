import painel from "../../fixtures/painel.json";

describe("Checkout simulado do visitante", () => {
  beforeEach(() => {
    const oferta = structuredClone(painel);
    oferta.games[0].stores[0].price = 79.99;
    cy.intercept("GET", "/api/games/dashboard", { body: oferta });
    cy.visit("/");
    cy.get("nav [role=note]").should("be.visible").and("contain", "em desenvolvimento");
    cy.contains("main button", "Simular compra").click();
    cy.get("dialog [role=note]").should("be.visible").and("contain", "sem transações bancárias reais");
    cy.get('input[placeholder^="Cupom de desconto"]').type("HUNTER10{enter}");
    cy.contains("button", "Simular pagamento").click();
    cy.contains("span", "Total simulado").siblings("span").should("have.text", "R$ 68,39");
  });

  it("SIM-01 mantém o aviso e não oferece código PIX, QR, cartão ou link de cobrança", () => {
    cy.get("dialog [role=note]").should("be.visible");
    cy.contains("dialog [data-cy=simulation]", "não gera chave PIX").should("be.visible");
    cy.get("dialog").should("not.contain", "Copiar Código").and("not.contain", "BR.GOV.BCB");
    cy.get("dialog img, dialog canvas, dialog a, dialog [title*=Copiar]").should("not.exist");
    if (Cypress.expose("relatorio")) cy.screenshot("pix-depois", { capture: "viewport", overwrite: true });
    cy.contains("button", "Cartão simulado").click();
    cy.get("dialog input").should("have.length", 1).and("have.attr", "type", "email");
    cy.get("dialog [data-cy=simulation]").should("contain", "cartão de teste é fictício");
    cy.get("dialog [role=note]").should("be.visible");
  });

  it("CT-016 salva em centavos o total exibido e mantém o pedido após recarregar", () => {
    cy.get('input[type="email"]').filter(":visible").type("visitante@example.org");
    cy.contains("button", "Concluir simulação").click();
    cy.contains("h2", "Minhas Keys & Biblioteca").should("be.visible");
    cy.contains("Simulação via PIX (R$ 68,39)").should("be.visible");
    cy.contains("dialog code", /^DEMO-/).should("be.visible");
    cy.get("dialog [role=note]").should("be.visible");
    cy.contains("button", "Carrinho (0)").should("be.visible");
    cy.reload();
    cy.get('nav button[title="Carrinho de Compras"]').click();
    cy.contains("button", "Minhas Keys (1)").click();
    cy.contains("h4", "Aventura de Teste").should("be.visible");
    cy.contains("button", "Revelar Key").should("be.visible");
    cy.contains("Simulação via PIX (R$ 68,39)").should("be.visible");
    cy.window().then(({ localStorage }) => {
      const pedidos = JSON.parse(localStorage.getItem("gamehunter_orders") ?? "[]");
      expect(pedidos).to.have.length(1);
      expect(pedidos[0].totalPaid).to.be.closeTo(68.39, 1e-10);
    });
    cy.evidencia("ct-016-biblioteca");
  });

  it("CT-017 exige e-mail válido antes de liberar o pedido", () => {
    const email = 'input[placeholder="teste@example.invalid"]';
    cy.contains("button", "Concluir simulação").click();
    cy.get(email).should("match", ":invalid").its("0.validity.valueMissing").should("be.true");
    cy.get(email).type("invalido");
    cy.contains("button", "Concluir simulação").click();
    cy.get(email).its("0.validity.typeMismatch").should("be.true");
    cy.contains("button", "Concluir simulação").should("be.enabled");
    cy.contains("button", "Minhas Keys (0)").should("be.visible");
    cy.window().then(({ localStorage }) => {
      assert.isNull(localStorage.getItem("gamehunter_orders"));
    });
    cy.evidencia("ct-017-email");
  });
});
