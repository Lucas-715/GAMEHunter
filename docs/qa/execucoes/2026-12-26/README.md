# GameHunter · Relatório de testes

**26 de dezembro de 2026 · 17h24 (Brasília)**

[Guia de execução](../../README.md) · [Código testado](https://github.com/Lucas-715/GAMEHunter/commit/a5e214e350abffa3047fa28ffe0c419ae8c9b8b1) · [Resultados em JSON](resultado.json) · [11 capturas](prints/)

| Aprovados | Falhas | Pendentes | Ignorados | Duração informada pelo Cypress |
| :---: | :---: | :---: | :---: | ---: |
| **10 de 10** | 0 | 0 | 0 | 12,659 s |

A busca encontrou Elden Ring, o painel exibiu os jogos na ordem de score esperada e as rotas privadas recusaram consultas sem sessão. Quando o teste simulou uma falha na atualização de detalhes, o comparador manteve a oferta disponível. No carrinho, o cupom de 10% reduziu o total de R$ 80,00 para R$ 72,00.

![CT-008 — O Cypress registra a consulta por Elden Ring e o navegador exibe as ofertas](prints/ct-008-busca.png)

## Resultados por caso

Cada identificador abre o teste automatizado. As imagens registram o momento da verificação, enquanto o [JSON da execução](resultado.json) contém os estados finais e as durações individuais.

| Caso | Resultado observado | Evidência |
| --- | --- | --- |
| [CT-001](../../../../cypress/e2e/smoke/sobre.cy.ts) | A página Sobre exibiu as seções de score, lojas, alertas e Steam. | [Sobre](prints/ct-001-sobre.png) |
| [CT-002](../../../../cypress/e2e/smoke/sobre.cy.ts) | Em 390 × 844, o link do rodapé abriu a página inicial com uma oferta em destaque. | [Tela móvel](prints/ct-002-mobile.png) |
| [CT-003](../../../../cypress/e2e/smoke/dashboard.cy.ts) | Os jogos e scores da tabela coincidiram com a API, em ordem decrescente. O link do score abriu a página Sobre. | [Painel](prints/ct-003-painel.png) |
| [CT-004](../../../../cypress/e2e/api/catalogo.cy.ts) | A busca por `popular` retornou HTTP 200 e 10 jogos com lojas e preços não negativos. | [Catálogo](prints/ct-004-catalogo.png) |
| [CT-005](../../../../cypress/e2e/api/catalogo.cy.ts) | A busca sem o parâmetro `q` retornou HTTP 200 e uma lista vazia. | [Busca vazia](prints/ct-005-busca-vazia.png) |
| [CT-006](../../../../cypress/e2e/api/catalogo.cy.ts) | `GET /api/alerts` sem sessão retornou HTTP 401 e `Unauthorized`. | [Alertas](prints/ct-006-sessao.png) |
| [CT-007](../../../../cypress/e2e/api/catalogo.cy.ts) | `GET /api/wishlist` sem sessão retornou HTTP 401 e `Unauthorized`. | [Wishlist](prints/ct-007-sessao.png) |
| [CT-008](../../../../cypress/e2e/jogos/busca.cy.ts) | A busca por Elden Ring retornou HTTP 200 e exibiu o jogo. Limpar o campo restaurou o painel. | [Busca](prints/ct-008-busca.png) |
| [CT-009](../../../../cypress/e2e/jogos/ofertas.cy.ts) | Após o HTTP 503 simulado, o comparador preservou o preço e o link da oferta. | [Contingência](prints/ct-009-contingencia.png) |
| [CT-010](../../../../cypress/e2e/jogos/ofertas.cy.ts) | O cupom inválido manteve o total. O HUNTER10 descontou R$ 8,00. O jogo permaneceu após recarregar e pôde ser removido. | [Cupom](prints/ct-010-cupom.png) · [Remoção](prints/ct-010-remocao.png) |

## Evidências em destaque

### Painel de ofertas

O teste confrontou os nomes e scores exibidos com a resposta de `/api/games/dashboard`. A ordem esperada depende dos dados retornados naquela execução.

![CT-003 — Jogos ordenados pelo Score Hunter e verificações no painel do Cypress](prints/ct-003-painel.png)

### Acesso sem sessão

O retorno HTTP 401 é o resultado esperado para os dois recursos privados. Como essas consultas usam `cy.request()`, as capturas mostram apenas o painel de comandos do Cypress.

| Alertas | Wishlist |
| :---: | :---: |
| ![CT-006 — Requisição de alertas sem sessão](prints/ct-006-sessao.png) | ![CT-007 — Requisição da wishlist sem sessão](prints/ct-007-sessao.png) |

### Comparador e carrinho

Uma [oferta fictícia](../../../../cypress/fixtures/painel.json) permitiu verificar o desconto e a recuperação dos detalhes com um preço conhecido. A resposta HTTP 503 foi simulada no navegador para a rota de detalhes do GameHunter.

![CT-009 — Comparador com a oferta preservada após o erro simulado](prints/ct-009-contingencia.png)

![CT-010 — Carrinho com subtotal de R$ 80,00 e total de R$ 72,00](prints/ct-010-cupom.png)

## Ambiente e limites

- **Execução local** com `npm run cy:evidencias`, Cypress 16.7.0, Chrome 159.0.8154.113 em modo headless, Node.js 24.18.0 e Next.js 16.3.3.
- **Dados** em SQLite separado, com o servidor de teste na porta 3100. Nenhuma compra ou entrega de chave foi executada.
- **Integrações** com busca real no CT-008. O catálogo local também contém Elden Ring. A aprovação confirma o resultado na interface, sem comprovar a disponibilidade ou o preço ao vivo de cada loja.
- **Escopo** de cinco arquivos de teste. A cobertura móvel se limita ao fluxo do CT-002 em uma janela redimensionada do Chrome. A autenticação com credenciais e os fluxos de compra completa ficam fora desta execução.
