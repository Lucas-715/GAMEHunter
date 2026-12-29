# Preços do catálogo e carrossel automático

Validação local em 27/12/2026 na branch `experiment/impeccable`. A revisão anterior está em `6d46720`. A produção não foi alterada.

## Por que os preços pareciam congelados

A busca por populares carregava o catálogo fixo sem consultar as lojas. A pesquisa por título descartava resultados que já apareciam no catálogo. O comparador preenchia lacunas com descontos calculados e o gráfico simulava uma série mensal. Por isso a expiração do cache, por si só, não corrigia o valor mostrado.

Agora o painel e a busca popular usam um lote da Steam em reais por janela de duas horas. Uma página aberta consulta o painel novamente a cada duas horas. A rotação das capas usa dados já carregados. A virada de uma capa não dispara chamadas às lojas. O botão **Comparar Lojas** pede ao servidor as cotações disponíveis para aquele título.

## Comparação com a Steam

Em 27/12 às 22h37 de Brasília, a consulta direta e o painel local corrigido coincidiram nos **10 jogos**. A coluna anterior usa o preço da própria Steam no catálogo local antigo. Os valores representam uma coleta, não uma promessa de preço futuro ou uma promoção entre duas datas.

| Jogo | Steam no catálogo antigo | Steam na API | Steam no painel corrigido |
| --- | ---: | ---: | ---: |
| Elden Ring | R$ 229,90 | R$ 178,42 | R$ 178,42 |
| Cyberpunk 2077 | R$ 199,90 | R$ 59,97 | R$ 59,97 |
| Baldur's Gate 3 | R$ 199,99 | R$ 129,99 | R$ 129,99 |
| Red Dead Redemption 2 | R$ 299,90 | R$ 74,97 | R$ 74,97 |
| The Witcher 3: Wild Hunt | R$ 129,99 | R$ 63,99 | R$ 63,99 |
| Black Myth: Wukong | R$ 229,99 | R$ 160,99 | R$ 160,99 |
| Resident Evil 4 | R$ 139,00 | R$ 42,25 | R$ 42,25 |
| God of War | R$ 199,90 | R$ 79,96 | R$ 79,96 |
| Hollow Knight | R$ 46,99 | R$ 23,49 | R$ 23,49 |
| HELLDIVERS 2 | R$ 199,50 | R$ 149,62 | R$ 149,62 |

[Respostas resumidas com status, valores e horários em UTC](consultas.json)

- **GOG** retornou resultados alheios à busca antiga. A consulta por título com `query=like:…`, `countryCode=BR`, `currencyCode=BRL` e `locale=en-US` localizou a edição correta. Nos detalhes de Cyberpunk 2077, o servidor exibiu GOG por R$ 59,95 e Steam por R$ 59,97.
- **CheapShark** retornou HTTP 400 na primeira consulta via PowerShell. Com o cliente Node identificado como GameHunter, as consultas por título e ID retornaram HTTP 200. O ID 202350 não tinha ofertas das lojas 2 e 3 na resposta. GamersGate e Green Man Gaming agora compartilham as solicitações simultâneas ao provedor. O [guia da API](https://apidocs.cheapshark.com/) descreve identificação e limites de uso.
- **AwesomeAPI** retornou HTTP 200 e taxa de venda de 5,6497 BRL por USD. Os valores em dólar convertidos dependem do câmbio disponível.
- **Nuuvem** retornou HTTP 200 sem cartões de produto no HTML reconhecido pelo coletor. A loja foi omitida da comparação. Um HTTP 200 sozinho não comprova a existência de uma oferta.
- **RAWG** fornece metadados opcionais. Não foi avaliada como fonte de preços. Nenhum teste acionou o cron de alertas ou enviou e-mails.

## Cache, histórico e limites

O servidor grava o lote no cache do Prisma. Se o armazenamento estiver indisponível, a memória local cobre a instância ativa. Quando uma nova consulta falha, o painel identifica a última cotação disponível e preserva seu horário. Sem coleta anterior, mostra uma referência do catálogo com a compra desabilitada. O histórico do painel guarda até 30 observações por jogo e preserva o menor valor coletado enquanto o cache existir. As consultas avulsas do comparador atualizam a sessão e não substituem o lote persistido. O score aparece quando há duas ou mais observações. O preço cheio riscado vem da oferta da loja.

O teste de expiração usou relógio de cache controlado. Não aguardamos duas horas nem alteramos os preços das lojas. Não foi necessário aumentar cotas, contornar bloqueios ou usar credenciais de produção.

## Interface e testes

A regressão final em 27/12/2026 às 22h45 de Brasília passou nos **95 cenários Cypress e 23 testes do Node.js**, sem casos ignorados. O build de produção, a verificação dos tipos do Cypress e o ESLint dos arquivos alterados passaram. O Impeccable não sinalizou padrões no código revisado nem desalinhamentos entre os 120 pares analisados em 1440 × 900.

Na execução anterior, o CT-002 falhou ao navegar pelo rodapé e passou isoladamente. O teste agora aguarda a sessão de visitante e confere o destino do link antes do clique. O EXP-08 mede a troca de capa e a pausa com o temporizador real do navegador.

![Vitrine automática com controles de organização por ícones](desktop.png)

| Início em 390 px | Início em 320 px | Comparador em 360 px com dados de teste |
| --- | --- | --- |
| ![Vitrine em 390 px](mobile.png) | ![Vitrine em 320 px](compacto.png) | ![Cotações simuladas](comparador-360.png) |

A vitrine avança a cada 6,5 segundos. O controle de pausa, o teclado, a preferência por movimento reduzido, a grade e a leitura do verso permitem interromper o avanço. Os botões de formato preservam nomes acessíveis. O menu do celular reúne navegação, alertas, avisos e perfil. O primeiro plano fica com o título, o preço e a comparação.

Os oito primeiros [testes de preços](../../../../tests/prices.test.ts) falharam com o código anterior. Também verificamos a preservação do horário após um HTTP 429 e a consolidação de consultas simultâneas. Os casos [EXP-08 a EXP-11](../../../../cypress/e2e/jogos/vitrine.cy.ts) cobrem o temporizador real, movimento reduzido, menu compacto e propagação de uma oferta atualizada até o carrinho. As dimensões móveis foram simuladas no Chrome.

[Relatório do Cypress](regressao.json) · [Testes unitários](unitarios.tap) · [Guia de execução](../../README.md)

## Reproduzir

Use os comandos do guia para compilar e iniciar o servidor de QA. Em outro terminal na raiz, execute a regressão e, separadamente, o diagnóstico de preços. A última chamada usa a internet.

```powershell
npm.cmd test
npm.cmd run cy:types
npm.cmd run cy:regressao -- --config screenshotsFolder=cypress/screenshots/precos-validado,trashAssetsBeforeRuns=false,pageLoadTimeout=120000,defaultCommandTimeout=12000,requestTimeout=20000,responseTimeout=120000
node scripts/check-prices.mjs
```

Para inspecionar somente a resposta local, faça um GET sem corpo ou autenticação. O cabeçalho Accept indica o formato esperado. O comando imprime o status e os preços. Confira a data antes de interpretar uma divergência com a loja.

```powershell
$r = Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3100/api/games/dashboard' -Headers @{Accept='application/json'}
$r.StatusCode
($r.Content | ConvertFrom-Json).games | Select-Object name,priceSource,priceCheckedAt,@{Name='BRL';Expression={$_.stores[0].price}}
```
