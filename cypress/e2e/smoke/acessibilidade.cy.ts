import painel from "../../fixtures/painel.json";

function evidencia(nome: string) {
  if (Cypress.expose("relatorio")) cy.screenshot(nome, {capture: "viewport", overwrite: true});
}

function rotulo(texto: string, seletor: string) {
  cy.contains("label", texto).should("be.visible").click();
  cy.get(seletor).should("be.focused");
}

describe("Acessibilidade dos formulários", () => {
  beforeEach(() => {
    cy.intercept("GET", "/api/games/dashboard", { body: painel });
    cy.intercept("GET", "/api/auth/session", {body: {
      user: {name: "Hunter QA", email: "hunter@example.invalid"},
      expires: new Date(Date.now() + 3600000).toISOString(),
    }});
    cy.intercept("GET", "/api/alerts", {body: {alerts: []}});
    cy.intercept("GET", "/api/wishlist", {body: {wishlists: []}});
  });

  it("A11Y-01 liga nome, e-mail e senha aos campos de cadastro", () => {
    cy.intercept("GET", "/api/auth/session", {body: {}});
    cy.visit("/");
    cy.get('nav button[data-link="profile"]').click();
    cy.contains("button", "Criar conta grátis").click();
    cy.contains("label", "Nome Gamer").should("be.visible");
    evidencia("cadastro");
    rotulo("Nome Gamer", 'input[placeholder="Seu nickname ou nome"]');
    rotulo("E-mail", 'input[placeholder="seu@email.com"]');
    rotulo("Senha", 'input[type=password]');
  });

  it("A11Y-02 liga os rótulos aos seletores de região e moeda", () => {
    cy.visit("/");
    cy.get('nav button[data-link="profile"]').should("contain", "Hunter QA").click();
    cy.contains("button", "Configurações Regionais").click();
    cy.contains("label", "Moeda Principal").should("be.visible");
    evidencia("preferencias");
    rotulo("Moeda Principal", "select:has(option[value=USD])");
    rotulo("Região Padrão", "select:has(option[value=US])");
  });

  it("A11Y-03 informa o desconto selecionado na importação", () => {
    cy.visit("/wishlist");
    cy.contains("button", "Importar Steam").click();
    cy.contains("button", "Avisar com 50% OFF").click();
    evidencia("desconto");
    cy.contains("legend", "Regra Padrão").should("be.visible");
    cy.contains("button", "Avisar com 50% OFF").should("have.attr", "aria-pressed", "true");
    cy.contains("button", "Avisar com 30% OFF").should("have.attr", "aria-pressed", "false");
  });

  it("A11Y-04 expõe a forma selecionada sem depender da cor do botão", () => {
    cy.visit("/");
    cy.contains("main button", "Simular compra").click();
    cy.contains("button", "Simular pagamento").click();
    cy.contains("button", "Cartão simulado").click();
    evidencia("simulacao");
    cy.contains("legend", "Forma de pagamento simulada").should("be.visible");
    cy.contains("button", "Cartão simulado").should("have.attr", "aria-pressed", "true");
    cy.contains("button", "PIX simulado").should("have.attr", "aria-pressed", "false");
  });
});
