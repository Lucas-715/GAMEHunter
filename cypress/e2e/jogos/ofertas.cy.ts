describe("Oferta com preço controlado", () => {
  const cupom = 'input[placeholder^="Cupom de desconto"]';

  function abrirCarrinho() {
    cy.contains("main button", "Comprar Key").click();
    cy.contains("h2", "Carrinho de Compras").should("be.visible");
  }

  function conferirTotal(valor: string, checkout = false) {
    cy.contains("span", checkout ? /^Total a Pagar$/ : /^Total$/)
      .siblings("span").should("have.text", valor);
  }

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
    abrirCarrinho();
    cy.get(cupom).type("INVALIDO{enter}");
    cy.contains("Cupom inválido").should("be.visible");
    conferirTotal("R$ 80,00");
    cy.get(cupom).clear().type("HUNTER10{enter}");
    cy.contains("Cupom HUNTER10 ativo (-10%)").should("be.visible");
    conferirTotal("R$ 72,00");
    cy.evidencia("ct-010-cupom");

    cy.reload();
    cy.get('nav button[title="Carrinho de Compras"]').should("contain.text", "1").click();
    cy.contains("h4", "Aventura de Teste").should("be.visible");
    cy.get('button[title="Remover do carrinho"]').click();
    cy.contains("h3", "Seu carrinho está vazio").should("be.visible");
    cy.evidencia("ct-010-remocao");
  });

  it("CT-013 normaliza, substitui e remove cupons sem acumular descontos", () => {
    abrirCarrinho();
    cy.get(cupom).type("  primeiracompra  {enter}");
    cy.contains("Cupom PRIMEIRACOMPRA ativo (-15%)").should("be.visible");
    conferirTotal("R$ 68,00");
    cy.get(cupom).type("HUNTER25{enter}");
    cy.contains("Cupom PRIMEIRACOMPRA ativo").should("not.exist");
    conferirTotal("R$ 60,00");
    cy.evidencia("ct-013-troca-cupom");
    cy.contains("button", /^Remover$/).click();
    conferirTotal("R$ 80,00");
  });

  it("CT-014 aplica o PIX após o cupom e recalcula ao alternar o pagamento", () => {
    abrirCarrinho();
    cy.get(cupom).type("HUNTER20{enter}");
    conferirTotal("R$ 64,00");
    cy.contains("button", "Avançar para Pagamento").click();
    cy.contains("span", "Desconto PIX (5%)").siblings("span").should("have.text", "- R$ 3,20");
    conferirTotal("R$ 60,80", true);
    cy.contains("button", "Cartão de Crédito").click();
    cy.contains("Desconto PIX (5%)").should("not.exist");
    conferirTotal("R$ 64,00", true);
    cy.contains("button", "PIX Instantâneo").click();
    conferirTotal("R$ 60,80", true);
    cy.contains("span", "Total a Pagar").scrollIntoView();
    cy.evidencia("ct-014-pix");
  });

  it("CT-015 mantém o carrinho vazio após limpar e recarregar", () => {
    abrirCarrinho();
    cy.contains("button", /^Limpar$/).click();
    cy.contains("h3", "Seu carrinho está vazio").should("be.visible");
    cy.reload();
    cy.get('nav button[title="Carrinho de Compras"]').click();
    cy.contains("h3", "Seu carrinho está vazio").should("be.visible");
    cy.contains("h4", "Aventura de Teste").should("not.exist");
    cy.evidencia("ct-015-limpar");
  });
});
