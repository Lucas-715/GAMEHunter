# GameHunter · Pagamentos, alertas e qualidade do código

**28/12/2026 · Branch `experiment/impeccable` · Base `2e28a07` · Correções `1d40e94`**

O GameHunter está em desenvolvimento e **não realiza transações bancárias reais**. Não use códigos PIX de versões anteriores. As capturas anteriores servem apenas como registro do problema.

## Resultado

Passaram [126 cenários no Chrome](regressao.json) e [34 testes no Node.js](unitarios.tap). A compilação do Next.js, a verificação de tipos do Cypress e o ESLint dos arquivos alterados passaram. Após reforçar duas verificações da consulta à GOG, os [67 casos de integração](lojas.json) passaram novamente. São os mesmos casos da regressão, contados uma vez.

| Fluxo | Antes | Depois |
| --- | --- | --- |
| Simular pagamento | [Tela que oferecia copiar PIX](pix-antes.png) | [Simulação com aviso, sem dados bancários](pix-depois.png) |
| Solicitar alerta como visitante | [Formulário de visitante](alerta-antes.png) | [Login para receber o alerta no e-mail da conta](alerta-depois.png) |

![Checkout após a correção](pix-depois.png)

O teste [SIM-01](../../../../cypress/e2e/jogos/checkout.cy.ts) verifica a ausência de meios de cobrança. Os pedidos e códigos de demonstração permanecem locais. O aviso acompanha a navegação e o carrinho. Uma compra feita diretamente numa loja externa segue as regras daquela loja.

## Alertas

[MAIL-01 e MAIL-02](../../../../cypress/e2e/conta/conta.cy.ts) cobrem a identidade da sessão, a proteção do estado do alerta e o retorno ao jogo após entrar. O servidor exige sessão com e-mail. A autenticação local não comprova a posse da caixa postal.

Os [testes da rotina de preços](../../../../tests/rotinas.test.ts) reproduziram duas falhas. Sem credenciais e após HTTP 503, a rotina antiga marcava a meta como atingida sem aceite do provedor. Os testes passaram depois da correção, em SQLite temporário com a chamada HTTP do SDK simulada. O 503 no TAP foi provocado pelo teste. Nenhum e-mail externo foi enviado.

| Situação | Resultado esperado |
| --- | --- |
| Oferta acima da meta ou alerta em pausa | Nenhum envio |
| Oferta igual ou inferior à meta | A rotina usa a menor oferta do lote e o e-mail da conta |
| Falta de configuração, conta demo ou recusa do provedor | O alerta permanece ativo e pode ser reavaliado em uma coleta futura |
| Resend aceita e devolve um identificador | A rotina marca o alerta inalterado como atingido. A coleta seguinte não o reenvia |
| Várias lojas na mesma coleta | A listagem mostra o menor preço daquela coleta |

O aceite indica que o provedor recebeu a solicitação. A chegada à caixa de entrada depende da entrega. A [chave de idempotência do Resend](https://resend.com/docs/dashboard/emails/idempotency-keys) usa o identificador e a versão do alerta. O provedor retém a chave por 24 horas.

### Operação local

1. Em ambiente privado, configure `CRON_SECRET`, `RESEND_API_KEY` e `RESEND_FROM` com remetente verificado. Use o mesmo segredo no servidor e no coletor. Mantenha as variáveis fora do Git e dos prints.
2. Reinicie o servidor com `npm run dev` na porta 3000. Para validar entrega real, use banco separado com apenas a sua própria conta e crie uma meta para um jogo com oferta atual.
3. Rode `npm run alerts:check` para consultar até dez jogos, começando pelos mais antigos na fila. O [coletor](../../../../scripts/check-alerts.mjs) chama a rota local com autenticação e pode enviar e-mails reais. Confira os contadores, o painel do provedor e a caixa de entrada.
4. Para repetir enquanto o processo estiver aberto, use `npm run alerts:check -- --watch`. Ele aguarda duas horas após cada lote. Para encerrar, pressione Ctrl+C. A periodicidade de cada jogo depende do tamanho da fila, da disponibilidade das lojas e dos limites das APIs.

O modo contínuo e o agendamento em produção ficaram desligados. O servidor Cypress na porta 3100 desabilita o envio. A persistência no Worker continua pendente de validação.

## Análise local com SonarJS

Executamos o [plugin SonarJS](https://github.com/SonarSource/SonarJS/blob/master/packages/analysis/src/jsts/rules/README.md) 4.2.3, perfil recomendado, usando o parser TypeScript sem análise de tipos. Cada JSON contém arquivo, linha, coluna, regra e mensagem. O relatório mostra 42 ocorrências a menos entre a base e a última etapa. Cada página contém até dez resultados.

| Etapa | Arquivos | Ocorrências | Capturas do relatório local |
| --- | ---: | ---: | --- |
| [Base intacta](antes/analise.json) | 96 | 69 | [1](antes/01.png) · [2](antes/02.png) · [3](antes/03.png) · [4](antes/04.png) · [5](antes/05.png) · [6](antes/06.png) · [7](antes/07.png) |
| [Após o ajuste do pagamento](pagamento/analise.json) | 97 | 67 | [1](pagamento/01.png) · [2](pagamento/02.png) · [3](pagamento/03.png) · [4](pagamento/04.png) · [5](pagamento/05.png) · [6](pagamento/06.png) · [7](pagamento/07.png) |
| [Após alertas e revisão de código](depois/analise.json) | 100 | 27 | [1](depois/01.png) · [2](depois/02.png) · [3](depois/03.png) |

| Regra | Inicial | Pagamento | Final |
| --- | ---: | ---: | ---: |
| no-nested-conditional | 28 | 28 | 18 |
| cognitive-complexity | 11 | 11 | 9 |
| prefer-specific-assertions | 14 | 14 | 0 |
| no-floating-point-equality | 4 | 4 | 0 |
| pseudo-random | 4 | 2 | 0 |
| no-hardcoded-passwords | 2 | 2 | 0 |
| no-fixed-wait-in-tests | 2 | 2 | 0 |
| link-with-target-blank | 1 | 1 | 0 |
| unused-import | 1 | 1 | 0 |
| no-unused-vars | 1 | 1 | 0 |
| no-dead-store | 1 | 1 | 0 |

Foram removidos valores de senha provisórios na criação de contas e duplicações nas rotas. O carrossel passou a ser testado com relógio controlado. Os testes de loja diferenciam ausência de oferta de zero e verificam as consultas da GOG.

Restam 18 condicionais aninhadas e nove funções acima do limiar de complexidade. A próxima revisão deve separar a busca e o cálculo do painel em funções menores, repetir os testes de preço e só então avançar para perfil, detalhes e componentes visuais.

### Versão disponível no GitHub

Em 28/12/2026, `git ls-remote` confirmou que a branch padrão `master` apontava para [28dd70c](https://github.com/Lucas-715/GAMEHunter/commit/28dd70cddd49b9e01d97bc9645732c443288590f). Na consulta, a branch local `experiment/impeccable` estava em `8cd94b2`, 22 commits à frente, sem uma branch homônima publicada.

O SonarJS local leu os arquivos diretamente dos objetos Git dessa revisão, sem alterar a cópia de trabalho. Foram [57 ocorrências em 72 arquivos analisados](github/analise.json). Os maiores grupos foram 15 imports sem uso, 12 condicionais aninhadas e 11 funções complexas. O perfil com sete ocorrências e a lista de alertas com seis concentraram o maior número de apontamentos por arquivo.

[Captura 1](github/01.png) · [2](github/02.png) · [3](github/03.png) · [4](github/04.png) · [5](github/05.png) · [6](github/06.png)

O rótulo `GITHUB` nas imagens identifica a origem do código. O analisador é local. Essa medição serve de referência para a importação no SonarCloud e não integra a sequência 69 → 67 → 27, que começou em `2e28a07`. A nova execução em `8cd94b2` reproduziu as 27 ocorrências finais com as mesmas regras, arquivos, mensagens e posições.

### Reprodução local

Na raiz do projeto com dependências instaladas, use Node.js 24 e PowerShell. Os artefatos são gravados em `cypress/screenshots/sonar-local`. O argumento identifica a etapa. Para reproduzir a base, execute o analisador no código de `2e28a07`, com uma cópia do script em `cypress/screenshots`.

```powershell
npm.cmd install --prefix cypress/screenshots/sonar-tools --no-audit --no-fund --ignore-scripts --legacy-peer-deps eslint-plugin-sonarjs@4.2.3
node docs/qa/execucoes/2026-12-28-sonar/analise-local.mjs github
node docs/qa/execucoes/2026-12-28-sonar/analise-local.mjs depois
```

Abra os HTML numerados no Chrome. As capturas desta execução usaram uma janela de 1500 × 1400. O campo `dirty` registra se os arquivos analisados tinham alterações locais em relação ao commit base.

## SonarQube Cloud

**Organização `lucas-715` conectada pelo GitHub. Importação pendente.** O painel informou que `GAMEHunter` seria criado como projeto público. Ainda não há resultado de Quality Gate, cobertura ou classificação oficial do projeto. As regras e o escopo do serviço podem diferir do plugin local.

1. [Importar via GitHub](https://docs.sonarsource.com/sonarqube-cloud/getting-started/github) apenas `Lucas-715/GAMEHunter`. Conferir a organização, a região e a chave atribuída ao projeto.
2. Para comparar o código local, usar o modo de análise por scanner, com `SONAR_TOKEN` no ambiente privado do processo. A análise automática da branch remota não inclui essas mudanças locais.
3. Rodar o [scanner npm](https://docs.sonarsource.com/sonarqube-cloud/analyzing-source-code/scanners/sonarscanner-for-npm/using) com o mesmo [escopo](../../../../sonar-project.properties), perfil e projeto, primeiro numa árvore de trabalho de `2e28a07` e depois na versão corrigida. Copiar o arquivo de configuração para a árvore inicial. Aguardar o processamento e salvar a lista de ocorrências, a visão geral e o Quality Gate antes de iniciar a próxima análise.

Exemplo para a região europeia, após definir as variáveis no PowerShell. Para a região americana, usar `-Dsonar.region=us` conforme o painel.

```powershell
npx.cmd --yes @sonar/scan@5.1.0 "-Dsonar.organization=$env:SONAR_ORGANIZATION" "-Dsonar.projectKey=$env:SONAR_PROJECT_KEY" "-Dsonar.host.url=https://sonarcloud.io"
```
