# Revisão visual e de qualidade do GameHunter

28/12/2026 · [PR #2 em rascunho](https://github.com/Lucas-715/GAMEHunter/pull/2) · [Uso das APIs](apis.md) · [Mapa dos 77 itens](rastreabilidade.md)

O GameHunter está em desenvolvimento. O checkout é uma simulação sem transações bancárias reais. Usamos o banco de QA, contas de teste e envio de e-mail desabilitado.

## A tela inicial no começo da branch e hoje

| Antes · catálogo e rank na mesma tela | Depois · preço, origem e comparação |
| --- | --- |
| [![Tela inicial antiga com banner de Elden Ring e rank ao lado das ofertas](antes/inicio-1440.png)](antes/inicio-1440.png) | [![Vitrine de capas com horário da cotação e lista de preços](depois/inicio-1366.png)](depois/inicio-1366.png) |
| [Abrir imagem original](antes/inicio-1440.png) | [Abrir imagem atual](depois/inicio-1366.png) · [Versão móvel](depois/inicio-390.png) |

A primeira imagem é a [captura que já fazia parte do repositório em 05bedd1](https://github.com/Lucas-715/GAMEHunter/blob/05bedd1/public/screenshots/dashboard-atual.png), ponto de partida da branch `experiment/impeccable`. A segunda vem da [auditoria de 28/12](depois/telas.json). Ambas mostram Elden Ring. O destaque antigo cita Nuuvem e o novo cita Steam. **As imagens comparam a interface.** Para comparar preços, usamos a mesma loja e o mesmo jogo.

No [painel antigo](https://github.com/Lucas-715/GAMEHunter/blob/05bedd1/components/DashboardView.tsx), o banner usava o mínimo histórico como valor em destaque em alguns casos. O rank ocupava uma coluna ao lado da lista. Na [nova vitrine](../../../../components/GameShelf.tsx), as capas giram com arraste ou teclado, e o preço atual aparece com a loja e o horário da coleta. A [lista móvel](depois/lista-390.png) deixa o preço e o desconto ao lado do jogo. O [Rank](depois/rank-mobile.png) abre pela navegação.

### A mesma vitrine no celular

| Antes · 390 × 844 | Depois · 390 × 844 |
| --- | --- |
| [![Elden Ring com o preço quebrado em duas linhas e o Rank abaixo do banner](../2026-12-27-impeccable/antes-mobile.png)](../2026-12-27-impeccable/antes-mobile.png) | [![Preço em uma linha com loja e horário, primeira oferta visível e Rank na navegação](depois/inicio-390.png)](depois/inicio-390.png) |

Na [captura inicial do experimento](../2026-12-27-impeccable/README.md), a seta encostava no título e o Rank ocupava o espaço logo abaixo do destaque. Na revisão, a primeira oferta já aparece sem rolar a tela. O Rank abre pela barra inferior.

## Por que a oferta podia mudar ao abrir a loja

A [busca popular antiga](https://github.com/Lucas-715/GAMEHunter/blob/05bedd1/lib/search-engine/index.ts) partia de um catálogo fixo. Um registro da Steam para Cyberpunk 2077 trazia R$ 199,90. Na [comparação de 27/12](../2026-12-27-precos/README.md), a Steam e o painel corrigido indicavam R$ 59,97. A diferença de R$ 139,93 mede a divergência entre fontes. Não há evidência de que o preço tenha caído esse valor durante o teste.

A [consulta de detalhe de 28/12](detalhe.json) devolveu o AppID 1091500, Steam a R$ 59,97 e GOG a R$ 59,95. Esses dois centavos são uma diferença entre lojas na mesma consulta. O painel mostra a Steam e o comparador pode encontrar outra oferta. Esses valores pertencem à coleta registrada.

Agora o painel consulta a Steam em lote, reutiliza a resposta por duas horas e distingue uma cotação anterior de uma referência de catálogo. A compra simulada fica indisponível para referências. Na [rodada TDD das lojas](../2026-12-27-lojas/README.md), CT-046 expôs outro risco. Com dados controlados, a primeira opção custava R$ 70,00 e o ID solicitado custava R$ 19,99. Depois da correção o adaptador escolheu o produto pedido. A mesma bateria passou de 3 para 67 aprovações em 67 cenários, incluindo variações parametrizadas. Essa rodada precedeu a criação da branch de design.

## O que foi verificado em cada rota

As seis páginas e os nove arquivos de rota da API têm verificações em níveis diferentes. A tabela associa cada grupo a uma evidência. Os testes usam navegador, requisições locais, respostas controladas e chamadas diretas a funções de servidor. A matriz não mede cobertura de linhas, todos os métodos HTTP possíveis ou a disponibilidade permanente dos provedores.

| Rota | Como foi verificada |
| --- | --- |
| `/`, `/game/[id]`, `/wishlist`, `/about`, `/contact`, `/privacy` | [14 verificações visuais](depois/telas.json), [navegação e formulários](../../../../cypress/e2e/smoke/rotas.cy.ts) e [página Sobre](../../../../cypress/e2e/smoke/sobre.cy.ts) |
| `/api/games/dashboard` | [Resposta local e amostra de dez preços](apis.json) |
| `/api/games/search` | [Busca popular e vazia](../../../../cypress/e2e/api/catalogo.cy.ts) e [consulta em branco](../../../../cypress/e2e/api/visitante.cy.ts) |
| `/api/games/[id]` | [GET real no servidor de QA](detalhe.json) e [tratamento de falha com resposta controlada](../../../../cypress/e2e/jogos/ofertas.cy.ts) |
| `/api/auth/register` e `/api/auth/[...nextauth]` | [Cadastro, login, recarga, saída e sessão de uma conta fictícia](../../../../cypress/e2e/conta/conta.cy.ts) e [limite de tentativas](antes/cadastro-429.png) |
| `/api/alerts` e `/api/wishlist` | [Visitante sem sessão](../../../../cypress/e2e/api/catalogo.cy.ts) e [alterações persistidas na conta de QA](depois/regressao.json) |
| `/api/admin/sync-catalog` e `/api/cron/update-prices` | [Funções GET chamadas pelo Node.js](../../../../tests/rotinas.test.ts) com banco de teste e integrações controladas, sem acionar a produção |

Usei **API Request Builder** para organizar as consultas e conferir as respostas. **Impeccable** e **Frontend Design** orientaram a revisão de hierarquia e a leitura das capturas. O TDD transformou falhas em casos reproduzíveis. O Cypress repetiu as interações e o SonarCloud apontou problemas no código. A inspeção humana das imagens revelou falhas que as verificações de largura e visibilidade deixaram passar.

## O avatar escondia o nome

O nome existia na página e o teste de visibilidade passava. O avatar posicionado de forma absoluta cobria parte da caixa do título. Antes de alterar o componente, escrevemos [seis cenários do perfil](../../../../cypress/e2e/conta/perfil.cy.ts) e registramos as [seis falhas](antes/perfil.json) e a [captura do Cypress](antes/cypress.png). Cinco mediram sobreposição. O sexto mostrou que desconectar a Steam mantinha o nome dela no resumo.

| Antes, 390 px | Depois, 390 px |
| --- | --- |
| ![Inicial cobrindo o início do nome](antes/perfil-390.png) | ![Avatar e dados em colunas separadas](depois/perfil-390.png) |

| Janela em pixels CSS | Interseção das caixas antes → depois | Evidências |
| --- | ---: | --- |
| 1366 × 900 | 1.792 → 0 px² | [Antes](antes/perfil-1366.png) · [Depois](depois/perfil-1366.png) |
| 768 × 1024 | 1.792 → 0 px² | [Antes](antes/perfil-768.png) · [Depois](depois/perfil-768.png) |
| 390 × 844 | 1.792 → 0 px² | [Antes](antes/perfil-390.png) · [Depois](depois/perfil-390.png) |
| 320 × 640 | 1.792 → 0 px² | [Antes](antes/perfil-320.png) · [Depois](depois/perfil-320.png) |
| 320 × 640, nome longo | 2.048 → 0 px² | [Antes](antes/perfil-longo.png) · [Depois](depois/perfil-longo.png) |

As medidas usam `getBoundingClientRect()` da inicial e do título. A primeira execução procurou a inicial pelo texto. A versão final usa `data-cy` para identificar o avatar e mantém a mesma fórmula. A sessão e o catálogo deste teste são simulados.

O [perfil](../../../../components/ProfileModal.tsx) agora reserva uma coluna para a inicial e permite quebrar nomes e endereços longos. No celular os valores aparecem abaixo das opções. Escape fecha o diálogo e devolve o foco ao botão de origem. Os resumos de canais e lojas acompanham as escolhas durante a demonstração. Essas preferências locais não alteram os alertas de preço por e-mail.

## SonarQube Cloud

A [primeira análise da master](../2026-12-28-sonarcloud/README.md) apontou 77 itens em `28dd70c`. O [mapa linha a linha](rastreabilidade.md) liga os 77 identificadores às alterações. A análise de um PR mede o código novo. Só uma nova análise da master poderá confirmar o fechamento dos 77 nessa branch.

| Resultado do PR | Revisão | Vulnerabilidades | Manutenibilidade | Bugs | Duplicação nova |
| --- | --- | ---: | ---: | ---: | ---: |
| [Reprovado](antes/sonar.png) | [dfef5e9](pr-antes.json) | 2 | 4 | 0 | 0,4% |
| [Aprovado](depois/sonar.png) | [f3cb37c](pr-depois.json) | 0 | 0 | 0 | 0,4% |

A [reanálise de 4b4d39c](pr-final.json), com o atalho e o ajuste de XP, também passou. Conferimos os [seis identificadores encerrados como FIXED](pr-historico.json) na Web API. A análise não informou cobertura. Nenhum alerta foi silenciado, nenhuma regra foi desabilitada e a master permaneceu intacta.

- **S4036, dois itens.** O script de auditoria local chama Git por caminho absoluto. Ele espera `C:/Program Files/Git/cmd/git.exe` no Windows ou `/usr/bin/git` em outros sistemas. Instalações em outros diretórios exigem ajustar esse caminho no script.
- **S6853, três itens.** Os dois rótulos de preferências têm texto direto. A seleção na importação Steam usa o nome do jogo e associa a descrição do preço à caixa de seleção.
- **S6845, um item.** O foco da vitrine passou para a capa ativa. As setas movem o foco com a seleção. Enter vira a capa, Escape retorna e espaço controla a reprodução. Na tabela de ofertas a ação da linha passou para o botão do título.

A [regressão intermediária](antes/regressao-intermediaria.json) passou em 134 de 136 cenários. SITE-01 excedeu 45 segundos até o evento de carregamento em uma visita. EXP-03 mostrou que o foco mudava, mas Enter ainda não virava a capa. Tratamos a tecla explicitamente e mantivemos a verificação do foco. A captura do comparador também passou a aguardar a saída do aviso temporário de XP.

## O segundo defeito apareceu nas próprias capturas

Em 390 px, o aviso de +30 XP cobria as ações da loja por 2,4 segundos. O documento cabia na largura da tela e a primeira auditoria de dimensões passou. Adicionamos uma [verificação que falhou](antes/telas.json) antes de corrigir a navegação. Em telas de até 860 px o ganho aparece temporariamente no lugar do troféu do Rank. O texto completo continua na região de status para tecnologias assistivas.

| Antes | Depois |
| --- | --- |
| ![Aviso sobre as ações da loja](antes/xp-mobile.png) | ![Ganho de XP na aba Rank com as ações livres](depois/xp-mobile.png) |

## Capturas das seis páginas

O [roteiro visual](telas.cy.js) registra sete visões em duas larguras. Ele consulta o painel local uma vez e reutiliza a resposta ao visitar a página inicial e o detalhe. O detalhe usa um jogo do painel com score a partir de 80 para acionar a missão. Se faltar uma oferta elegível, o cenário sinaliza a ausência dessa pré-condição. As imagens documentam o conteúdo visível em cada janela, inclusive a barra fixa. As verificações de largura e visibilidade são complementadas por inspeção das capturas.

| Visão | Celular | Desktop |
| --- | --- | --- |
| Início | [390 × 844](depois/inicio-390.png) | [1366 × 900](depois/inicio-1366.png) |
| Lista de ofertas | [390 × 844](depois/lista-390.png) | [1366 × 900](depois/lista-1366.png) |
| Detalhe do jogo | [390 × 844](depois/jogo-390.png) | [1366 × 900](depois/jogo-1366.png) |
| Alertas de visitante | [390 × 844](depois/alertas-390.png) | [1366 × 900](depois/alertas-1366.png) |
| Sobre | [390 × 844](depois/sobre-390.png) | [1366 × 900](depois/sobre-1366.png) |
| Contato | [390 × 844](depois/contato-390.png) | [1366 × 900](depois/contato-1366.png) |
| Privacidade | [390 × 844](depois/privacidade-390.png) | [1366 × 900](depois/privacidade-1366.png) |

Outros estados com dados controlados incluem [alertas em 320 px](depois/alerta-320.png), [preferências](depois/preferencias.png), [missões](depois/rank-mobile.png), [comparação de lojas](depois/comparador-360.png), [pedidos](depois/pedidos-320.png) e [simulação de pagamento](depois/simulacao.png).

## APIs e preços

As [sete consultas externas](apis.md) responderam com HTTP 200. O painel local mostrou os mesmos dez preços da consulta direta à Steam Brasil. O CheapShark respondeu em 3.421 ms na busca, perto do limite de 3.500 ms do adaptador. As respostas não informaram a cota restante. Os resultados não medem o tráfego de produção.

## Temporização do carrossel

Após a correção de teclado, [136 casos passaram](antes/regressao-teclado.json). Na repetição após o ajuste de XP, [135 passaram e EXP-08 falhou](antes/regressao-temporizador.json). O primeiro avanço simulado de 6,5 segundos deixou a capa inicial na tela. O teste observava a mudança de `aria-live` e avançava o relógio imediatamente. A mudança do atributo não garante que o efeito do React já instalou o temporizador.

Agora o cenário aguarda dois quadros de animação antes de avançar o tempo virtual. Os intervalos, a aplicação e as verificações de avanço, pausa e seleção na grade foram preservados. Uma repetição bem-sucedida não descarta intermitência em outros ambientes.

## Limite local de cadastro

Na [repetição seguinte](antes/regressao-cadastro.json), os 11 cenários da vitrine passaram. Ao criar a conta de QA, o cadastro devolveu [HTTP 429](antes/cadastro-429.png) após as tentativas da sequência. Houve 123 aprovações, uma falha na preparação da conta e 12 cenários ignorados. A [proteção local](apis.md#limite-local-de-autenticação) permaneceu habilitada. Repetimos a suíte inteira em uma instância nova do servidor local, com o mesmo banco de QA e a mesma configuração de limites.

## Resultado da rodada

| Conjunto | Aprovados | Falhas | Evidência |
| --- | ---: | ---: | --- |
| Cypress 16.7.0, Chrome 159, regressão | 136 | 0 | [Casos e duração](depois/regressao.json) |
| Node.js | 34 | 0 | [Saída TAP](depois/unitarios.tap) |
| Roteiro visual adicional, Cypress | 14 | 0 | [Janelas verificadas](depois/telas.json) |

A regressão e a auditoria visual foram executadas separadamente. O roteiro visual revisita fluxos da suíte. Não somamos repetições de execução, capturas do SonarCloud ou tentativas anteriores ao total de casos. A mensagem 503 no TAP simula uma falha do serviço de e-mail. Não houve envio real.

## Como repetir

Com as dependências do projeto instaladas, use o banco isolado de QA e deixe a prévia em execução.

```powershell
$env:DATABASE_URL = 'file:./cypress.db'
npm.cmd run build
npm.cmd run cy:server
```

Em outro terminal, na raiz do projeto, execute as suítes em sequência. A busca integrada pode consultar serviços externos. As capturas de QA ficam separadas dos arquivos históricos deste diretório.

```powershell
npm.cmd run cy:types
npm.cmd test
npm.cmd run cy:regressao -- --config screenshotsFolder=cypress/screenshots/revisao-5,trashAssetsBeforeRuns=false,pageLoadTimeout=45000,defaultCommandTimeout=12000,requestTimeout=20000,responseTimeout=120000
npm.cmd run cy:regressao -- --spec docs/qa/execucoes/2026-12-28-revisao/telas.cy.js --config specPattern=docs/qa/execucoes/2026-12-28-revisao/telas.cy.js,screenshotsFolder=cypress/screenshots/telas-final,trashAssetsBeforeRuns=false,defaultCommandTimeout=11000
```
