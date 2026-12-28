# Testes do GameHunter com Cypress

A [revisão do PR #2](execucoes/2026-12-28-revisao/README.md) reúne o antes e depois do perfil, as medidas da sobreposição, o resultado do Quality Gate e a [amostra de preços e tempos de resposta](execucoes/2026-12-28-revisao/apis.md). O [mapa dos 77 apontamentos](execucoes/2026-12-28-revisao/rastreabilidade.md) separa a análise da master das seis correções confirmadas no PR.

O [primeiro relatório oficial do SonarCloud](execucoes/2026-12-28-sonarcloud/README.md) inclui as notas da `master`, dois prints do painel e [todos os 77 apontamentos](execucoes/2026-12-28-sonarcloud/antes/apontamentos.md) com regra e linha de origem. A [primeira rodada de correções](execucoes/2026-12-28-sonarcloud/README.md#primeiro-lote-de-correções--1608f58) inclui as quatro falhas iniciais de acessibilidade e a regressão com 130 cenários do Cypress e 34 testes do Node.js aprovados.

A [avaliação de pagamentos, alertas e qualidade](execucoes/2026-12-28-sonar/README.md) de 28/12 registra 126 cenários no Chrome e 34 testes no Node.js, todos aprovados. Inclui 17 capturas do SonarJS local, quatro imagens dos fluxos antes e depois e seis capturas da [análise local da versão do GitHub](execucoes/2026-12-28-sonar/README.md#versão-disponível-no-github).

A [revisão de interface de 28/12](execucoes/2026-12-28-design/README.md) inclui seis capturas do catálogo, do rank, do convite de cadastro e dos alertas. A execução local passou em 123 cenários no Chrome e 31 testes no Node.js. Os casos UX-01 a UX-08 cobrem a nova navegação e as atividades que rendem XP.

A [regressão com conta de QA](execucoes/2026-12-27-conta/README.md) validou 115 cenários no Chrome e 26 testes no Node.js, incluindo o avanço da fila de preços. Confira a [auditoria das seis páginas com Impeccable](execucoes/2026-12-27-conta/auditoria.md).

O [experimento com Impeccable](execucoes/2026-12-27-impeccable/README.md) reúne os casos EXP-01 a EXP-07 da vitrine 3D e dos pedidos em telas pequenas, com capturas e resultados da regressão.

O [relatório de preços e navegação móvel](execucoes/2026-12-27-precos/README.md) inclui os casos EXP-08 a EXP-11, dez testes da integração de preços e a comparação direta de dez títulos com a Steam. Naquele ciclo, a branch experimental passou nos 95 cenários Cypress e nos 23 testes do Node.js.

## Primeira execução

O [relatório inicial](execucoes/2026-12-26/README.md) associa os dez primeiros casos às capturas e ao código da época. O [primeiro ciclo de TDD](execucoes/2026-12-26-tdd/README.md) cobre busca, câmbio e checkout. O [ciclo das lojas](execucoes/2026-12-27-lojas/README.md) acrescenta 67 cenários de integração.

Em um clone novo, use Node.js 24 e instale as dependências com `npm ci`. Execute `npm test` para testar preços, cache, câmbio, totais do carrinho e rotinas do servidor. Os testes de rotinas usam um SQLite temporário exclusivo e respostas simuladas. Para o Cypress, execute na raiz do projeto os dois comandos abaixo.

```sh
npm run build
npm run cy:server
```

O build usa o Google Fonts e pode precisar de internet. O servidor de teste usa o build local em [127.0.0.1:3100](http://127.0.0.1:3100). O servidor de desenvolvimento pode continuar aberto na porta 3000.

Em outro terminal, execute `npm run cy:open`. Escolha o Chrome e abra **smoke/sobre.cy.ts** na aba **Specs**. Se a janela do Cypress já estiver aberta, selecione o teste diretamente. Cada comando no painel à esquerda mostra uma etapa do teste.

Para encerrar o servidor, use Ctrl+C no primeiro terminal. Depois de alterar a aplicação, pare o servidor de teste, refaça o build e inicie-o novamente. Alterações em testes dispensam um novo build.

## Comandos

| Comando | O que faz |
| --- | --- |
| `node scripts/check-prices.mjs` | Com o servidor de QA ativo, consulta as APIs e compara o painel com a Steam. Requer internet |
| `npm test` | Executa os testes unitários com Node.js e tsx, com relógio e respostas HTTP simulados |
| `npm run cy:server` | Prepara o SQLite de testes e inicia o build local na porta 3100 |
| `npm run cy:open` | Abre o Cypress no modo interativo |
| `npm run cy:smoke` | Executa as verificações rápidas de Sobre e painel |
| `npm run cy:api` | Executa os testes HTTP do catálogo e de acesso sem sessão |
| `npm run cy:lojas` | Executa CT-018 a CT-084 no Chrome e grava o resumo em JSON |
| `npm run cy:regressao` | Executa os 115 cenários Cypress desta branch e grava o resumo em JSON |
| `npm run cy:run -- --browser chrome` | Executa todos os testes no Chrome sem abrir a interface |
| `npm run cy:evidencias` | Executa a suíte no Chrome, salva as capturas e grava o resumo em JSON |
| `npm run cy:types` | Verifica o TypeScript do Cypress sem precisar de servidor |
| `npm run check:worker` | Empacota o Worker com o Wrangler em modo de simulação, sem publicar |

## BUG-001 · Falha na prévia do Cloudflare

No [PR #1](https://github.com/Lucas-715/GAMEHunter/pull/1), o Next.js concluiu a compilação do commit `a1c0ac5`. A [verificação do Cloudflare](https://github.com/Lucas-715/GAMEHunter/runs/160790560557) falhou ao executar `npx wrangler preview` porque faltava o bloco `previews`.

O [wrangler.jsonc](../../wrangler.jsonc) declara a prévia e chama `npm run build:worker` para o OpenNext gerar o código do Worker e os arquivos estáticos. A prévia tem seu próprio vínculo de imagens e não recebe o vínculo de serviço para o Worker de produção. As rotas dinâmicas continuam no pacote.

Para reproduzir em um clone limpo, rode `npm ci` e `npm run check:worker` com Node.js 24, de preferência no Linux ou WSL. Use um ambiente sem arquivos de segredos locais. A simulação verifica o pacote. Para confirmar a implantação, confira o resultado de **Workers Builds** no commit do PR e teste a URL de prévia, quando disponível. A execução do Cypress local cobre os fluxos do GameHunter separadamente.

## BUG-002 · Rotas de sessão no Worker

Na prévia de `13e0313`, CT-006 e CT-007 receberam HTTP 500 em vez de 401. As mesmas consultas sem sessão também retornaram 500 na produção de `e117e66`. A consulta a `/api/auth/session` apresentou o mesmo erro nos dois ambientes.

Na reprodução local com o Wrangler, o erro foi `Failed to load external module bcrypt`. O alias sozinho, testado em `7bf97f3`, ainda deixou uma chamada ao módulo nativo no pacote. O [Next.js](../../next.config.ts) agora inclui `bcrypt` em `transpilePackages` durante a compilação iniciada pelo Wrangler para aplicar o alias para `bcryptjs`. O build comum para Node.js continua usando o pacote nativo.

Na simulação local do Worker com esse ajuste, alertas e wishlist retornaram HTTP 401 sem sessão e `/api/auth/session` retornou HTTP 200 com `{}`. O Prisma ainda registrou `EvalError` ao iniciar o mecanismo nativo do SQLite nesse ambiente. A persistência de dados no Worker permanece uma limitação a avaliar separadamente.

Para testar a prévia, copie a URL **Preview** do comentário do Cloudflare no PR e substitua `URL_DA_PREVIA` em `npm run cy:run -- --browser chrome --spec "cypress/e2e/api/**/*.cy.ts,cypress/e2e/smoke/sobre.cy.ts" --config baseUrl=URL_DA_PREVIA`. Use a URL da revisão em análise. Este teste não valida login com credenciais nem persistência de contas.

## Como registrar outra execução

1. Com o servidor de testes ativo, rode `npm run cy:evidencias`. O comando exige Chrome instalado. O Cypress executa os mesmos testes com o painel de comandos visível nas imagens.
2. Confira `cypress/screenshots/resultado.json`, os estados finais de cada caso e as imagens nas subpastas. Os nomes começam pelo identificador do caso. A captura registra uma etapa do teste e o JSON registra o desfecho.
3. Revise os arquivos antes de publicá-los. Confira se as imagens não mostram credenciais, cookies ou dados pessoais. O Cypress pode limpar a pasta de capturas no início da próxima execução.
4. Para manter o histórico, copie os arquivos revisados para uma pasta nova em `docs/qa/execucoes/`, registre o ambiente e os limites da validação e atualize os links. Use um sufixo para execuções adicionais no mesmo dia. O comando não altera relatórios anteriores.

## Casos cobertos

| Caso | Ação | Resultado esperado |
| --- | --- | --- |
| CT-001 | Abrir Sobre | Título e seções de score, lojas, alertas e Steam visíveis |
| CT-002 | Voltar pelo rodapé em 390 × 844 | Página inicial com oferta em destaque |
| CT-003 | Abrir o painel e seguir o link do score | Jogos e scores conferem com a API, em ordem decrescente. O link abre Sobre |
| CT-004 | Buscar `q=popular` | Lista com jogos identificados, lojas e preços não negativos |
| CT-005 | Buscar sem `q` | HTTP 200 e lista vazia |
| CT-006 | Consultar alertas sem sessão | HTTP 401 |
| CT-007 | Consultar wishlist sem sessão | HTTP 401 |
| CT-008 | Pesquisar Elden Ring e limpar o campo | Jogo visível e retorno ao painel |
| CT-009 | Simular HTTP 503 nos detalhes | A oferta disponível no painel continua acessível no comparador |
| CT-010 | Adicionar jogo, validar cupons, recarregar e remover | Cupom inválido mantém R$ 80,00. HUNTER10 reduz para R$ 72,00. O jogo persiste até a remoção |
| CT-011 | Buscar apenas espaços | HTTP 200 e lista vazia, como na consulta sem `q` |
| CT-012 | Consultar a sessão de um visitante | HTTP 200 e objeto vazio |
| CT-013 | Normalizar PRIMEIRACOMPRA, substituir por HUNTER25 e remover | O total passa por R$ 68,00, R$ 60,00 e R$ 80,00 |
| CT-014 | Alternar entre PIX e cartão após HUNTER20 | O PIX reduz R$ 64,00 para R$ 60,80. A troca remove e reaplica apenas o desconto de PIX |
| CT-015 | Limpar o carrinho e recarregar a página | O carrinho permanece vazio |
| CT-016 | Simular uma compra com HUNTER10 e PIX | O valor salvo é o mesmo da tela. Após recarregar, há um pedido, com a chave fictícia oculta |
| CT-017 | Tentar finalizar sem e-mail e com endereço inválido | O navegador bloqueia o envio e a biblioteca permanece vazia |
| SIM-01 | Abrir a simulação de PIX e cartão | Aviso permanente de desenvolvimento, sem QR, código de cobrança ou campos bancários |
| MAIL-01 | Solicitar alerta com outra identidade e tentar marcá-lo como atingido | A sessão define o destinatário e a API rejeita a alteração manual |
| MAIL-02 | Iniciar um alerta sem sessão e entrar na conta | O formulário retoma o jogo selecionado |

### CT-018 a CT-084 · Integração com as lojas

| Casos | Alvo | Cobertura |
| --- | --- | --- |
| CT-018 a CT-032 | Steam | Itens malformados, AppID, região, moeda, centavos e gratuidade |
| CT-033 a CT-048 | GOG | Produto correto por ID, lista parcial, preço decimal e URL alternativa |
| CT-049 a CT-068 | CheapShark | Respostas HTTP, seleção de jogo e loja, conversão e redirecionamento |
| CT-069 a CT-084 | Correspondência de títulos | Sequências, conteúdo extra, edições, acentos e outros alfabetos |

Veja o [resultado de cada cenário](execucoes/2026-12-27-lojas/matriz.md). Esses testes carregam os adaptadores na janela da especificação do Cypress e substituem `fetch` durante o caso. O navegador não faz pedidos às lojas nessa bateria. A busca integrada CT-008 permanece separada.

## Regras de negócio

[Os testes de checkout](../../tests/checkout.test.ts) verificam o cálculo em centavos. O desconto do cupom é arredondado primeiro. O PIX desconta 5% sobre o saldo e arredonda novamente. Uma fração de meio centavo arredonda para cima. Os testes também cobrem cartão, vários itens, carrinho vazio e jogos gratuitos.

[Os testes de câmbio](../../tests/currency.test.ts) substituem `fetch` e o relógio apenas durante cada teste. Uma cotação válida permanece em memória por seis horas. A primeira consulta após esse prazo deve buscar uma nova taxa. Respostas inválidas e HTTP 503 usam R$ 5,50 por dólar como estimativa e permitem outra consulta. O teste de conversão verifica o arredondamento e uma oferta gratuita. Nenhum desses testes consome a cota da AwesomeAPI.

## Como interpretar os resultados

- Os testes CON-01 a CON-11 exigem o servidor local na porta 3100. Eles criam uma conta fictícia com senha aleatória, exercitam a conta demo e não devem ser apontados para ambientes públicos. Use `npm run cy:regressao -- --spec cypress/e2e/conta/conta.cy.ts` para repetir apenas essa suíte. As tentativas de autenticação continuam sujeitas aos limites da aplicação.
- O servidor prepara `prisma/cypress.db` com o schema do projeto, sem copiar usuários do banco de desenvolvimento. O arquivo persiste entre execuções. O envio via Resend fica desativado nesse processo.
- CT-003 observa a resposta do painel. CT-004 usa a busca genérica, que consulta o catálogo e o banco sem pesquisar títulos nas lojas.
- CT-008 passa pelo servidor real e pode consumir consultas à Steam, CheapShark e ao serviço de câmbio. O catálogo local também contém Elden Ring. Um resultado positivo confirma a busca na aplicação, sem garantir que cada fornecedor respondeu ou que o preço é ao vivo.
- CT-009, CT-010 e CT-013 a CT-017 usam [uma oferta de teste](../../cypress/fixtures/painel.json) no navegador. O erro 503 de CT-009 é simulado na rota de detalhes. O checkout grava o pedido apenas no armazenamento local do navegador. O teste usa um endereço fictício e não realiza pagamento, envio de e-mail ou ativação na loja.
- Em caso de falha, consulte o comando destacado no Cypress e a captura em `cypress/screenshots/` nas execuções automáticas. Registre o caso, o resultado esperado, o observado e os logs relevantes, sem credenciais.
