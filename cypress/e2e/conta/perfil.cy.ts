import painel from "../../fixtures/painel.json";

const profile = 'nav [data-link="profile"]';
const sizes = [[1366, 900], [768, 1024], [390, 844], [320, 640]];
function open(width: number, height: number, long = false) {
  cy.viewport(width, height);
  const name = long ? "AlexandradeAlbuquerqueMacielDosSantos" : "Caçador Demo";
  const email = long ? "alexandradealbuquerquemaciel+perfil@example.invalid" : "demo@gamehunter.com";
  cy.intercept("GET", "/api/auth/session", {body: {
    user: {name, email}, expires: new Date(Date.now() + 3600000).toISOString(),
  }});
  cy.intercept("GET", "/api/games/dashboard", {body: painel});
  cy.intercept("GET", "/api/alerts", {body: {alerts: []}});
  cy.intercept("GET", "/api/wishlist", {body: {wishlists: []}});
  cy.visit("/", {onBeforeLoad(win) { win.sessionStorage.setItem("gh_splash_shown","1"); }});
  cy.get(profile).should("have.attr", "title", "Logado como " + name);
  cy.get(profile).click();
  cy.contains("h2", name).should("be.visible");
  cy.contains("p", email).should("be.visible");
}
function capture(name: string) {
  if (Cypress.expose("relatorio")) cy.screenshot(name, { capture: "viewport", overwrite: true });
}
function checkLayout() {
  cy.contains("h2", /Caçador Demo|Alexandra/).should($title => {
    const root = $title[0].ownerDocument;
    const avatar = root.querySelector('[data-cy="profile-avatar"]');
    assert.isNotNull(avatar, "avatar");
    const box = avatar!.getBoundingClientRect();
    const title = $title[0].getBoundingClientRect();
    const intersection = Math.min(box.right, title.right) - Math.max(box.left, title.left);
    const height = Math.min(box.bottom, title.bottom) - Math.max(box.top, title.top);
    expect(Math.max(0, intersection) * Math.max(0, height), "área coberta pelo avatar").to.eq(0);
    expect(root.documentElement.scrollWidth).to.be.at.most(root.documentElement.clientWidth + 1);
  });
  cy.get('button[aria-label="Fechar perfil"]').should("be.visible");
  cy.contains("button","Encerrar Sessão").scrollIntoView().should("be.visible");
  cy.get("dialog[open]").should($modal => {
    expect($modal[0].scrollWidth).to.be.at.most($modal[0].clientWidth + 1);
  });
  cy.press(Cypress.Keyboard.Keys.ESC);
  cy.get(profile).should("be.focused");
}

describe("Perfil do Caçador", () => {
  for (const [width, height] of sizes) {
    it("PERFIL-" + width + " mantém a identidade sem sobreposição e devolve o foco", () => {
      open(width, height);
      capture("perfil-" + width);
      checkLayout();
    });
  }

  it("PERFIL-LONGO quebra nome e e-mail sem encobrir o menu em 320 px", () => {
    open(320, 640, true);
    capture("perfil-longo");
    checkLayout();
  });

  it("PERFIL-ABAS atualiza os resumos das preferências de demonstração", () => {
    open(390, 844);
    cy.contains("button", "Lojas Conectadas").click();
    cy.contains("Steam Community").parent().parent().find("button").click();
    cy.contains("button", "Voltar").click();
    cy.contains("button", "Lojas Conectadas").should("contain","Nuuvem").and("not.contain","Steam");
    cy.contains("button", "Preferências de Notificação").click();
    cy.get('dialog input[type=checkbox]:checked').each($el => {cy.wrap($el).uncheck();});
    cy.contains("button", "Voltar").click();
    cy.contains("button", "Preferências de Notificação").should("contain","Inativo");
  });
});
