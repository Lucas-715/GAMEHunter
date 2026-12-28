import painel from "../../fixtures/painel.json";

const email = "gh-qa-" + crypto.randomUUID() + "@example.invalid";
const senha = crypto.randomUUID();
const perfil = 'nav button[data-link="profile"]';
const alertas = 'nav button[data-link="alerts"]';
const jogo = { ...painel.games[0], id: "1245620", name: "Elden Ring" };

function preencherLogin() {
  cy.get('input[placeholder="seu@email.com"]').type(email);
  cy.get('input[type="password"]').type(senha, { log: false }).closest("form").submit();
  cy.get(perfil).should("have.attr", "title", "Logado como Hunter QA");
}

function abrirJogo(id: string) {
  const game = { ...jogo, id };
  cy.intercept("GET", "/api/games/dashboard", { body: { ...painel, games: [game] } });
  cy.intercept("GET", "/api/games/" + id, { body: { game } });
  cy.visit("/");
  cy.contains("button", "Comparar Lojas").click();
}

function lista(id: string, salvo: boolean) {
  cy.request("/api/wishlist").then(({body}) => {
    expect(body.wishlists.some((entry: {gameId: string}) => entry.gameId === id)).to.eq(salvo);
  });
}

describe("Conta local de QA", () => {
  beforeEach(() => {
    expect(Cypress.config("baseUrl"), "Servidor isolado").to.eq("http://127.0.0.1:3100");
    cy.intercept("GET", "/api/games/dashboard", { fixture: "painel.json" });
    cy.session(email, () => {
      cy.visit("/");
      cy.get(perfil).click();
      cy.contains("button", "Criar conta grátis").click();
      cy.get('input[placeholder="Seu nickname ou nome"]').type("Hunter QA");
      preencherLogin();
    }, {
      validate() {
        cy.request("/api/auth/session").its("body.user.email").should("eq", email);
      },
    });
  });

  it("CON-01 mantém a sessão após recarga, encerra e entra novamente", () => {
    cy.visit("/");
    cy.get(perfil).should("contain", "Hunter QA");
    cy.reload();
    cy.get(perfil).should("contain", "Hunter QA").click();
    cy.contains("button", "Encerrar Sessão").click();
    cy.get(perfil).should("contain", "Entrar");
    cy.request("/api/auth/session").its("body").should("deep.equal", {});
    cy.get(perfil).click();
    preencherLogin();
  });

  it("CON-02 altera região e moeda na tela e abre preferências e lojas", () => {
    cy.visit("/");
    cy.get(perfil).click();
    cy.contains("button", "Configurações Regionais").click();
    cy.get('select:has(option[value=USD])').select("USD");
    cy.get('select:has(option[value=US])').select("US");
    cy.contains("button", "Salvar Preferências").click();
    cy.contains("button", "USD • US").should("be.visible");
    cy.contains("button", "Preferências de Notificação").click();
    cy.contains("Os avisos de preço usam o e-mail da conta").should("be.visible");
    cy.contains("button", "Voltar").click();
    cy.contains("button", "Lojas Conectadas").click();
    cy.contains("Epic Games Store").should("be.visible");
  });

  it("CON-03 adiciona e remove pela interface e confere a lista no servidor", () => {
    const id = "1091500";
    abrirJogo(id);
    cy.contains("button", "Adicionar à Wishlist").click();
    cy.contains("button", "Salvo na Wishlist").should("be.visible");
    lista(id, true);
    cy.reload();
    cy.contains("button", "Comparar Lojas").click();
    cy.contains("button", "Salvo na Wishlist").click();
    cy.contains("button", "Adicionar à Wishlist").should("be.visible");
    lista(id, false);
  });

  it("CON-04 mostra o alerta criado nos detalhes imediatamente e após recarga", () => {
    abrirJogo(jogo.id);
    cy.contains("button", "Definir Alerta de Preço").click();
    cy.get('input[placeholder="50,00"]').clear().type("39.90");
    cy.contains("button", "Ativar Monitoramento").click();
    cy.contains("Alerta Ativo com Sucesso!").should("be.visible");
    cy.contains("Envio de e-mail indisponível neste ambiente").should("be.visible");
    cy.contains("Alerta Ativo com Sucesso!").should("not.exist");
    lista(jogo.id, true);
    cy.contains("button", "Salvo na Wishlist").should("be.visible");
    cy.get(alertas).click();
    cy.contains("main", "R$ 39,90").should("be.visible");
    cy.window().its("scrollY").should("eq", 0);
    if (Cypress.expose("relatorio")) cy.screenshot("alertas-conta", { capture: "viewport", overwrite: true });
    cy.reload();
    cy.get(alertas).click();
    cy.contains("main", "R$ 39,90").should("be.visible");
  });

  it("CON-05 filtra, pausa, retoma, edita e exclui um alerta persistido", () => {
    cy.request("POST", "/api/alerts", { gameId: "292030", conditionValue: 23.44 }).then(({body}) => {
      const id = body.alert.id;
      cy.intercept("PATCH", "/api/alerts").as("patch");
      cy.intercept("DELETE", "/api/alerts?id=" + id).as("remover");
      cy.visit("/");
      cy.get(alertas).click();
      cy.contains("main", "R$ 23,44").should("be.visible");
      cy.get('[placeholder="Filtrar por nome do jogo..."]').type("inexistente");
      cy.contains("Nenhum alerta encontrado").should("be.visible");
      cy.get('[placeholder="Filtrar por nome do jogo..."]').clear();
      cy.get('[data-alert-id="' + id + '"]').within(() => {
        cy.get('[title="Pausar Alerta"]').click();
        cy.wait("@patch").its("response.body.alert.status").should("eq", "PAUSED");
        cy.get('[title="Retomar Monitoramento"]').click();
        cy.wait("@patch").its("response.body.alert.status").should("eq", "ACTIVE");
        cy.get('[title="Ajustar Preço Alvo"]').click();
        cy.get('input[type=number]').clear().type("24.99");
        cy.contains("button", /^OK$/).click();
        cy.wait("@patch").its("response.body.alert.conditionValue").should("eq", 24.99);
        cy.contains("R$ 24,99").should("be.visible");
        cy.get('[title="Excluir Alerta"]').click();
      });
      cy.wait("@remover").its("response.statusCode").should("eq", 200);
      cy.request("/api/alerts").then(res => expect(res.body.alerts.map((a: {id: string}) => a.id)).not.to.include(id));
      cy.contains("main", "R$ 24,99").should("not.exist");
    });
  });

  it("CON-06 reativa um alerta existente sem duplicar e repõe o item removido", () => {
    const gameId = "413150";
    cy.request("POST", "/api/alerts", { gameId, conditionValue: 30 }).then(({body}) => {
      const id = body.alert.id;
      cy.request("PATCH", "/api/alerts", { id, status: "PAUSED" });
      cy.request("DELETE", "/api/wishlist?gameId=" + gameId);
      lista(gameId, false);
      cy.request("POST", "/api/alerts", { gameId, conditionValue: 25 }).then(res => {
        expect(res.status).to.eq(200);
        expect(res.body.alert).to.include({ id, status: "ACTIVE", conditionValue: 25 });
      });
      lista(gameId, true);
      cy.request("/api/alerts").then(res => {
        expect(res.body.alerts.filter((a: {gameId: string}) => a.gameId === gameId)).to.have.length(1);
      });
    });
  });

  it("CON-07 mantém o alerta intacto se a atualização falhar", () => {
    cy.request("POST", "/api/alerts", { gameId: "620", conditionValue: 11 }).then(({body}) => {
      cy.intercept("PATCH", "/api/alerts", { statusCode: 503 });
      cy.visit("/wishlist");
      const button = '[data-alert-id="' + body.alert.id + '"] [title="Pausar Alerta"]';
      cy.get(button).click();
      cy.contains('[role="alert"]', "Não foi possível salvar").should("be.visible");
      cy.get(button).should("be.enabled");
    });
  });

  it("CON-08 conclui um pedido local com cartão fictício e sessão ativa", () => {
    cy.visit("/");
    cy.get(perfil).should("contain", "Hunter QA");
    cy.contains("button", "Simular compra").click();
    cy.contains("button", "Simular pagamento").click();
    cy.get("#order-email").should("not.exist");
    cy.contains("button", "Cartão simulado").click();
    cy.get("dialog input").should("not.exist");
    cy.get("dialog [role=note]").should("contain", "sem transações bancárias reais");
    cy.contains("button", "Concluir simulação").click();
    cy.contains("h2", "Minhas Keys & Biblioteca").should("be.visible");
    cy.window().then(win => {
      const [pedido] = JSON.parse(win.localStorage.getItem("gamehunter_orders") || "[]");
      expect(pedido).to.include({ paymentMethod: "CARD", totalPaid: 80 });
      expect(pedido.items[0].activationKey).to.match(/\S+/);
    });
  });

  it("CON-09 não anuncia sucesso se a API recusar uma importação simulada", () => {
    cy.intercept("GET", "/api/games/search?q=popular", { fixture: "painel.json" });
    cy.intercept("POST", "/api/alerts", { statusCode: 503 });
    cy.visit("/wishlist");
    cy.contains("button", "Importar Steam").click();
    cy.get('#steam-demo-id').type("hunterqa");
    cy.contains("button", "Pré-visualizar jogos").click();
    cy.contains("button", "Confirmar 1 Alerta").click();
    cy.contains("Foram salvos 0 de 1 alertas").should("be.visible");
    cy.contains("Importação Concluída com Sucesso!").should("not.exist");
  });

  it("CON-10 confirma o lote simulado com um jogo e consulta o alerta gravado", () => {
    const game = { ...jogo, id: "400", name: "Portal" };
    cy.intercept("GET", "/api/games/search?q=popular", { body: { games: [game] } });
    cy.intercept("POST", "/api/alerts").as("importar");
    cy.visit("/wishlist");
    cy.contains("button", "Importar Steam").click();
    cy.get('#steam-demo-id').type("hunterqa");
    cy.contains("button", "Pré-visualizar jogos").click();
    cy.contains("button", "Desmarcar todos").click();
    cy.contains("button", "Confirmar 0").should("be.disabled");
    cy.contains("button", "Selecionar todos").click();
    cy.contains("button", "Confirmar 1 Alerta").click();
    cy.wait("@importar").its("response.statusCode").should("eq", 201);
    cy.contains("Importação Concluída com Sucesso!").should("be.visible");
    cy.request("/api/alerts").then(res => {
      expect(res.body.alerts.find((a: {gameId: string}) => a.gameId === game.id)).to.include({conditionValue: 56});
    });
  });

  it("MAIL-01 impede disparos manuais e mantém a conta como destinatária", () => {
    cy.request("POST", "/api/alerts", {
      gameId: "440", conditionValue: 15, notificationChannel: "PUSH", email: "outro@example.invalid",
    }).then(({body}) => {
      expect(body.alert).to.include({ notificationChannel: "EMAIL", status: "ACTIVE" });
      expect(body.emailConfigured).to.eq(false);
      cy.request({ method: "PATCH", url: "/api/alerts", failOnStatusCode: false,
        body: { id: body.alert.id, status: "TRIGGERED" },
      }).its("status").should("eq", 400);
      cy.request({ method: "PATCH", url: "/api/alerts", failOnStatusCode: false,
        body: { id: body.alert.id, conditionValue: -1 },
      }).its("status").should("eq", 400);
      cy.request("DELETE", "/api/alerts?id=" + body.alert.id).its("status").should("eq", 200);
    });
  });

  it("MAIL-02 retoma o mesmo jogo depois do login iniciado pelo alerta", () => {
    cy.clearCookies();
    abrirJogo("620");
    cy.contains("button", "Definir Alerta de Preço").click();
    cy.contains("Entre com seu e-mail para criar alertas");
    preencherLogin();
    cy.contains("O alerta usa o e-mail da sua conta").should("contain", email);
    cy.get('[placeholder="50,00"]').should("be.visible");
    cy.intercept("POST", "/api/alerts", { statusCode: 503, body: {} });
    cy.contains("button", "Ativar Monitoramento").click();
    cy.contains("Não foi possível salvar o alerta").should("be.visible");
    cy.contains("Alerta Ativo com Sucesso!").should("not.exist");
    cy.window().then(win => expect(win.localStorage.getItem("gamehunter_local_alerts")).to.be.null);
  });

  it("CON-11 não reativa alertas locais antigos ao entrar ou sair da conta demo", () => {
    cy.clearCookies();
    cy.visit("/wishlist", { onBeforeLoad(win) {
      win.localStorage.setItem("gamehunter_local_alerts", JSON.stringify([{
        id: "local-qa", gameId: "qa", gameName: "Jogo só do visitante", currentPrice: 80,
        targetPrice: 10, active: true, store: "Steam", image: "/fantasy.jpg",
      }]));
    } });
    cy.contains("main", "Jogo só do visitante").should("not.exist");
    cy.get(perfil).click();
    cy.contains("button", "Entrar com Conta Demo").click();
    cy.get(perfil).should("contain", "Caçador Demo");
    cy.contains("main", "Jogo só do visitante").should("not.exist");
    cy.get(perfil).click();
    cy.contains("button", "Encerrar Sessão").click();
    cy.contains("main", "Jogo só do visitante").should("not.exist");
  });
});
