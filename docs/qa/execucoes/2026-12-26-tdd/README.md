# GameHunter · Ciclo de TDD e regressão

**26 e 27 de dezembro de 2026** · [Guia de execução](../../README.md) · [Código da correção](https://github.com/Lucas-715/GAMEHunter/commit/8dc628f)

## Resultado local de 27/12

Os **13 testes unitários passaram**. Na execução completa do Cypress, **16 dos 17 casos passaram**. O CT-003 passou em uma execução isolada. O total de casos distintos é 30. Os retestes abaixo repetem casos já contabilizados.

| Execução | Resultado | Evidência |
| --- | --- | --- |
| Node.js 24.18.0 e tsx | 9 testes de câmbio e 4 de checkout aprovados | [Relatório TAP](unitarios.tap) |
| Cypress 16.7.0, Chrome 159 | 16 aprovados, 1 falha de carregamento, nenhum ignorado | [JSON completo](resultado.json) · [Tela do painel](prints/ct-003-timeout.png) |
| CT-003 com captura | A tabela conferiu com a API, mas a captura excedeu 30 segundos antes do clique no rodapé | [JSON do reteste](reteste-captura.json) |
| CT-003 sem captura | Passou em 12 segundos, incluindo o link para a página Sobre | [JUnit XML](painel.xml) |
| Confirmação com captura | CT-003, CT-016 e CT-017 passaram, incluindo as capturas do painel e do checkout | [JSON da confirmação](confirmacao.json) · [Painel](prints/ct-003-painel.png) |

Na execução completa, `cy.visit("/")` excedeu 60 segundos no painel. No reteste, ampliamos o tempo permitido para o carregamento. Para separar a coleta de imagens da validação funcional, executamos o mesmo arquivo sem `cy.evidencia` ativo. A causa da demora permanece em investigação. Os limites das APIs e as comparações de jogos e scores foram mantidos.

Na confirmação final, aumentamos também o tempo permitido para as respostas do Cypress e repetimos o checkout após ajustar a sintaxe da asserção de pedido ausente em CT-017. Esses tempos valem apenas para os comandos indicados abaixo.

O build e a verificação de tipos do Cypress passaram. O ESLint encontrou em `CartModal.tsx` o mesmo erro de atualização de estado dentro de um efeito e os mesmos três avisos de variáveis sem uso da versão `28dd70c`. Os demais arquivos de código alterados passaram nessa verificação.

### Reprodução

Com o servidor de QA ativo, execute os comandos abaixo em outro terminal. Para preservar os arquivos gerados, execute a suíte completa antes dos retestes.

```sh
npm test
npm run cy:evidencias -- --config defaultCommandTimeout=15000,requestTimeout=15000
npm run cy:evidencias -- --spec cypress/e2e/smoke/dashboard.cy.ts --config screenshotsFolder=cypress/screenshots/reteste,trashAssetsBeforeRuns=false,pageLoadTimeout=120000,defaultCommandTimeout=20000,requestTimeout=20000
npm run cy:run -- --browser chrome --spec cypress/e2e/smoke/dashboard.cy.ts --config trashAssetsBeforeRuns=false,pageLoadTimeout=120000,defaultCommandTimeout=20000,requestTimeout=20000 --reporter junit --reporter-options mochaFile=cypress/screenshots/painel.xml
npm run cy:evidencias -- --spec cypress/e2e/smoke/dashboard.cy.ts,cypress/e2e/jogos/checkout.cy.ts --config screenshotsFolder=cypress/screenshots/confirmacao,responseTimeout=120000,trashAssetsBeforeRuns=false,pageLoadTimeout=120000,defaultCommandTimeout=20000,requestTimeout=20000
```

## Como os testes orientaram as correções

O ciclo começou na [versão integrada pelo PR #1](https://github.com/Lucas-715/GAMEHunter/commit/28dd70c). Primeiro executamos os testes com as regras existentes. Depois ajustamos a aplicação e repetimos as mesmas verificações. Os commits que reproduzem as falhas permanecem no histórico para facilitar a revisão.

| Incidente | Falha reproduzida | Regra esperada | Histórico |
| --- | --- | --- | --- |
| BUG-003 · Busca em branco | A API devolveu dez jogos para três espaços | Responder HTTP 200 com `{"games":[]}`, como na ausência de `q` | [Teste](https://github.com/Lucas-715/GAMEHunter/commit/d369a6b) · [Correção](https://github.com/Lucas-715/GAMEHunter/commit/0dea6ed) |
| BUG-004 · Câmbio | Seis dos nove testes falharam. Por exemplo, `5,20` virou `5` e `5.20 USD` virou `5.2` | Ignorar cotações inválidas, usar 5,50 e permitir nova consulta sem aguardar seis horas | [Testes](../../../../tests/currency.test.ts) · [Correção](https://github.com/Lucas-715/GAMEHunter/commit/0dea6ed) |
| BUG-005 · Checkout | O pedido exibia R$ 68,39 e guardava `68.39145` no navegador | Calcular o desconto de cada etapa em centavos e salvar o mesmo total mostrado ao visitante | [Teste](https://github.com/Lucas-715/GAMEHunter/commit/84a801d) · [Correção](https://github.com/Lucas-715/GAMEHunter/commit/8dc628f) |

### Busca sem termos

O [CT-011](../../../../cypress/e2e/api/visitante.cy.ts) envia `GET /api/games/search?q=%20%20%20`. O código HTTP foi 200 nas duas execuções. A comparação do corpo da resposta revelou a falha.

[Antes da correção](prints/ct-011-antes.png) · [Após a correção](prints/ct-011-espacos.png)

### Pedido de um visitante

O [CT-016](../../../../cypress/e2e/jogos/checkout.cy.ts) usa uma oferta fictícia de R$ 79,99. O HUNTER10 desconta R$ 8,00. O desconto de PIX é calculado sobre R$ 71,99 e arredondado para R$ 3,60. O saldo é **R$ 68,39**. Após recarregar a página, o teste confere o pedido na biblioteca, a chave oculta e o campo `totalPaid` no armazenamento local.

| Antes da correção | Após a correção |
| --- | --- |
| ![O teste encontrou 68.39145 no pedido](prints/ct-016-antes.png) | ![A biblioteca e o armazenamento apresentam o mesmo total](prints/ct-016-biblioteca.png) |

### Outras evidências dos novos fluxos

| Caso | Verificação | Captura |
| --- | --- | --- |
| CT-012 | A consulta de sessão sem login retornou HTTP 200 e um objeto vazio | [Sessão](prints/ct-012-visitante.png) |
| CT-013 | O cupom de 25% substituiu o anterior. Remover o desconto restaurou R$ 80,00 | [Troca de cupom](prints/ct-013-troca-cupom.png) |
| CT-014 | O total alternou entre R$ 60,80 no PIX e R$ 64,00 no cartão | [PIX após cupom](prints/ct-014-pix.png) |
| CT-015 | A limpeza do carrinho persistiu após recarregar | [Carrinho vazio](prints/ct-015-limpar.png) |
| CT-017 | O checkout bloqueou e-mail vazio ou inválido e nenhum pedido foi criado | [Validação do formulário](prints/ct-017-email.png) |

## Ambiente e limites

O servidor Next.js usa o banco de QA `prisma/cypress.db` em `127.0.0.1:3100`. O pedido simulado permanece no navegador isolado pelo Cypress. Não houve cobrança, uso de cartão real ou ativação de chaves. Os cenários de visitante não comprovam persistência de contas no Cloudflare.

Os testes de câmbio usam respostas HTTP simuladas. A busca por Elden Ring pode consultar fornecedores reais e também pode retornar o catálogo local. O teste demonstra o funcionamento da busca e não mede a disponibilidade individual das lojas.
