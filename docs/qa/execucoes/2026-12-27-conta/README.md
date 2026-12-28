# GameHunter · Conta, vitrine e atualização de preços

**27 de dezembro de 2026 · 141 casos aprovados**

[Resultados do Cypress](regressao.json) · [Resultados do Node.js](unitarios.tap) · [Auditoria Impeccable](auditoria.md)

O Chrome executou 115 cenários e o Node.js executou 26 testes. O ciclo acrescentou 11 casos com sessão, nove de interface e três para rotinas do servidor. A suíte usa o build de produção em ambiente local. As limitações da auditoria continuam abertas mesmo com todos os casos aprovados.

## Vitrine e abertura

![Vitrine do GameHunter no Chrome](desktop.png)

A [reexecução dos 11 casos da vitrine](vitrine.json) gerou a imagem acima com uma aba que já tinha exibido a abertura. Todos passaram de novo e entram uma única vez na contagem geral.

A página mostra uma varredura verde na logo na primeira visita da aba. A marca desaparece antes de a vitrine aparecer. A abertura dura 1,07 s e é dispensada ao interagir. Com preferência por movimento reduzido, a página abre diretamente e o carrossel não começa a rodar.

| Varredura | Marca completa | Vitrine no celular |
| --- | --- | --- |
| ![A linha revela a marca](varredura.png) | ![Logo revelada](marca.png) | ![Capas, indicadores discretos e preço](celular.png) |

Os dois primeiros quadros são da medição isolada do CSS compilado com `motion-capture`, sobre uma captura do Cypress com oferta de teste. O fundo dinâmico e o avanço automático impediram a estabilização da página inteira no medidor. A região analisada foi de 390 × 760 px. A revisão comparou 13 quadros em cada modo e confirmou duração zero no reduzido. Os casos SITE-01 e SITE-02 verificam a aplicação em execução. A medição não estima FPS nem tempo de rede. A terceira imagem mostra o catálogo integrado.

- O avanço automático mantém o intervalo de 6,5 s. Arraste ou use as setas para trocar de jogo.
- Toque na capa central ou use Enter com foco na galeria para ver o [verso](verso.png). Escape volta à frente.
- O foco de teclado pausa a reprodução. Espaço sobre a galeria alterna a pausa. A grade e o verso mantêm a seleção. Os dois botões extras foram removidos.
- As setas preservam alvos de 44 px e ganham contraste na interação. O contador continua disponível em 320 px.

## O que os testes encontraram

| Fluxo | Falha observada | Resultado após a correção |
| --- | --- | --- |
| CON-03 | O segundo clique mudava o botão e fazia outro POST. | O aplicativo lê a lista do servidor e usa DELETE para remover. A suíte confere a resposta de GET após cada ação. |
| CON-04 e CON-06 | Criar um alerta no detalhe deixava o botão da lista desatualizado. | O alerta aparece sem recarregar. Criar ou reativar um alerta atualiza a lista na mesma transação, sem duplicar a regra. |
| CON-05 e CON-07 | A interface ignorava falhas HTTP ao editar alertas. | A tela aguarda a resposta, mantém o estado salvo se houver erro e mostra a falha. |
| SITE-09 | O formulário aberto por link direto perdia o jogo selecionado. | O visitante consegue criar, pausar e excluir seu alerta local. CON-11 confirma a separação em relação à conta demo. |
| CON-09 e CON-10 | O importador anunciava sucesso mesmo com HTTP 503. | A simulação identifica a fonte, contabiliza apenas gravações confirmadas e apresenta falha parcial ou total. |
| Fila de preços | Com onze jogos ordenados por data, duas chamadas de dez itens deixavam o último sem preço. | O servidor grava explicitamente a data do processamento. O 11º jogo recebe R$ 29,90 no segundo lote do teste, em BRL e região BR. |

A falha da fila foi reproduzida em SQLite temporário com ofertas simuladas. Ela ajuda a explicar históricos parados quando a rotina é chamada. O painel usa outra consulta, com cache de duas horas. O teste não confirma que existe um agendamento em produção nem que uma loja mudou seu preço.

## Conta fictícia

![Conta Hunter QA e alerta de R$ 39,90 com preço simulado](alertas.png)

A suíte cria uma conta Hunter QA com endereço aleatório no domínio reservado `example.invalid`. Cadastro, login, recarga da sessão, saída, novo login, lista e alertas usam NextAuth, as rotas locais e Prisma com `prisma/cypress.db`. O banco de QA persiste entre execuções. O relatório omite senha, cookies e identificadores de sessão. A oferta de R$ 80,00 e a meta de R$ 39,90 são dados de teste.

| Conjunto | Casos | Escopo |
| --- | ---: | --- |
| [Conta](../../../../cypress/e2e/conta/conta.cy.ts) | 11 | Sessão, perfil, lista, alertas, cartão fictício, importação demonstrativa e troca entre visitante e demo |
| [Páginas e utilitários](../../../../cypress/e2e/smoke/rotas.cy.ts) | 9 | Abertura, privacidade, contato demonstrativo, jogo, votos, favoritos, avisos, economia, rank e alertas |
| [Vitrine e pedidos](../../../../cypress/e2e/jogos/vitrine.cy.ts) | 11 | Teclado, toque simulado, grade, reprodução, preço, chaves, pagamento e larguras móveis |
| [Integração de lojas](../../../../cypress/e2e/integracao/lojas.cy.ts) | 67 | Adaptadores com respostas controladas |
| Demais casos Cypress | 17 | API, sessão de visitante, sobre, busca, catálogo, cupons, PIX e carrinho |
| [Rotinas do servidor](../../../../tests/rotinas.test.ts) | 3 | Lote vazio, catálogo limitado sem duplicação e fila de preços |
| [Demais testes do Node.js](../../../../tests/) | 23 | Preços, cache, câmbio, centavos e descontos |

## Repetir localmente

Use Node.js 24, Chrome e as dependências do projeto. No PowerShell, com a porta 3100 livre, execute na raiz do repositório

```powershell
npm.cmd test
npm.cmd run cy:types
$env:DATABASE_URL='file:./cypress.db'
npm.cmd run build
npm.cmd run cy:server
```

Em outro terminal, execute `npm.cmd run cy:regressao`. O resultado do Cypress fica em `cypress/screenshots/resultado.json`. Para repetir apenas a conta, use `npm.cmd run cy:regressao -- --spec cypress/e2e/conta/conta.cy.ts`. Os limites de autenticação da aplicação continuam valendo. Consulte o [guia de QA](../../README.md) para detalhes.

## Limites da validação

- Foram usados Chrome em Windows e dimensões de tela simuladas. Não houve execução em aparelhos físicos, Safari, Firefox ou no Worker publicado.
- Pagamento, ativação de chaves, envio de contato e leitura da lista Steam são demonstrações. A simulação de importação usa o catálogo e pode gravar alertas no banco de QA. Nenhuma conta externa foi conectada.
- As preferências foram verificadas na interface durante a sessão. Os testes não comprovam persistência das preferências, entrega de e-mail ou push, execução de todos os resgates do rank nem agendamento remoto.
- O relatório distingue a consulta integrada do catálogo dos testes com respostas simuladas. Consulte a [comparação anterior com a Steam](../2026-12-27-precos/README.md) para o diagnóstico dos preços externos.
