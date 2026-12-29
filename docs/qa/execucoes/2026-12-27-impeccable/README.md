# Vitrine 3D e pedidos no celular

Experimento de 27/12/2026 na branch `experiment/impeccable`. O ponto de partida é [05bedd1](https://github.com/Lucas-715/GAMEHunter/commit/05bedd1), salvo em `qa/tdd`.

![Vitrine de jogos em leque com preço, loja e mínimo histórico](leque-desktop.png)

## Como experimentar

Na página inicial, arraste uma capa para os lados ou use as setas. Clique na capa central para comparar até quatro lojas no verso. Com o teclado, use Tab até chegar ao grupo de capas, as setas para selecionar, Enter para virar e Escape para voltar. **Comparar Lojas** abre os detalhes completos.

Alterne entre [Fileira](fileira-desktop.png) e [Grade](grade-desktop.png). Na grade, selecione um jogo para voltar ao leque. Cada página mostra até dez títulos. A vitrine usa as ofertas do painel e tenta buscar a capa vertical da Steam pelo ID do jogo. Se ela falhar, usa a imagem disponível no catálogo e exibe o título. A troca automática de jogos foi removida para que a pessoa possa comparar os preços no seu ritmo.

Em **Pedidos**, consulte data, valor e plataforma de cada compra. As chaves ficam ocultas ao reabrir o histórico. No protótipo, os pedidos ficam no navegador e o checkout é simulado. Use dados fictícios. O teste de cópia intercepta a área de transferência e as capturas do histórico usam um pedido fictício.

| Antes em 390 px | Depois em 390 px | Pedidos em 320 px |
| --- | --- | --- |
| ![Preço quebrado em duas linhas e busca sem espaço](antes-mobile.png) | ![Capas, busca e preço da loja](leque-mobile.png) | ![Duas chaves ocultas no histórico](pedidos-320.png) |

[Ver o verso de uma capa](verso-mobile.png) · [Ver a vitrine em 768 px](tablet.png)

## Revisão com Impeccable

- **Overdrive**. A transformação 3D usa CSS e eventos de ponteiro. O gesto horizontal navega no leque e na fileira. A rolagem vertical continua disponível. A interface respeita a preferência por movimento reduzido.
- **Adapt**. A busca ganhou uma linha própria no celular. A janela de pedidos ocupa a tela, mantém o cabeçalho visível e tem uma única área de rolagem. Os controles do histórico têm pelo menos 44 × 44 px.
- **Audit e Polish**. A revisão visual identificou preço quebrado, setas sobre o título, brilho excessivo e o atalho flutuante sobre as conquistas. O preço atual e o mínimo histórico têm rótulos distintos. O atalho Economia fica antes do rodapé.
- **Medições**. O comando `detect --json --changed` retornou `[]` na revisão visual. O comando `measure align` em `main` analisou 180 elementos e 127 pares em 1440 × 900 sem apontar desalinhamentos. São verificações heurísticas. A inspeção das capturas e a suíte de interação complementam os resultados.

## Verificação

**104 casos passaram** em 27/12/2026 no horário de Brasília. Foram 91 cenários no Cypress 16.7.0 com Chrome 159, sem falhas, pendências ou testes ignorados, e [13 testes unitários](unitarios.tap) no Node.js. O build de produção, a checagem de tipos do Cypress e o ESLint dos arquivos TypeScript modificados também passaram.

[Spec Cypress](../../../../cypress/e2e/jogos/vitrine.cy.ts) · [Resultado da regressão](regressao.json)

| Caso | Critério |
| --- | --- |
| EXP-01 | O preço do carrinho corresponde à loja mesmo quando o mínimo histórico é menor. |
| EXP-02 | A grade permite atravessar o limite de dez jogos e selecionar o último. |
| EXP-03 | O teclado troca o jogo e vira a capa nos dois sentidos. |
| EXP-04 | Arrastar horizontalmente troca de jogo. O gesto vertical preserva a seleção. |
| EXP-05 | Um pedido com dois jogos cabe em 320 px. A cópia envia a chave correta e reabrir a janela a oculta. |
| EXP-06 | Carrinho, cupom e pagamento por cartão cabem em 360 px. |
| EXP-07 | A vitrine usa o catálogo integrado e oferece os três formatos no navegador. |

O teste EXP-05 encontrou primeiro um excedente horizontal de 4 px. Depois da correção, o mesmo fluxo revelou que Escape podia deixar a janela aberta após copiar uma chave. A suíte foi repetida com as duas correções.

As larguras foram simuladas no navegador de desktop. Ainda falta conferir gestos e desempenho em aparelhos físicos. As APIs, cotas, cache e mecanismos de contingência existentes foram preservados. As 67 integrações de lojas continuam usando respostas HTTP controladas. Preços e imagens do painel integrado podem variar.

## Reproduzir no Windows

Depois de instalar as dependências conforme o [guia de QA](../../README.md), execute no PowerShell da raiz do projeto.

```powershell
npm.cmd test
npm.cmd run cy:types
$env:DATABASE_URL='file:./cypress.db'
npm.cmd run build
npm.cmd run cy:server
```

Em outro terminal, execute a regressão no Chrome. As capturas e o JSON ficam em uma pasta separada dos relatórios publicados.

```powershell
npm.cmd run cy:regressao -- --config screenshotsFolder=cypress/screenshots/impeccable-final,trashAssetsBeforeRuns=false,pageLoadTimeout=120000,defaultCommandTimeout=15000,requestTimeout=20000,responseTimeout=120000
```

Para rodar só o experimento, acrescente `--spec cypress/e2e/jogos/vitrine.cy.ts`. Para voltar à versão anterior, encerre o servidor e use `git switch qa/tdd` com as alterações salvas. Refaça o build para testar a versão anterior na porta 3100.
