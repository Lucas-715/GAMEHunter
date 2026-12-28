# Primeira avaliação oficial do GameHunter

Em 28/12/2026 às 14h41 de Brasília, o SonarQube Cloud analisou a [master pública em 28dd70c](https://github.com/Lucas-715/GAMEHunter/commit/28dd70cddd49b9e01d97bc9645732c443288590f) por integração automática com o GitHub. A análise `06add0c9-5fa1-4179-aa81-207a2f50c57e` pertence ao projeto [Lucas-715_GAMEHunter](https://sonarcloud.io/summary/overall?id=Lucas-715_GAMEHunter&branch=master) na organização `lucas-715`. O painel ao vivo pode mudar. As imagens e a exportação abaixo registram a primeira execução.

## Evidências iniciais

**77 apontamentos distintos** em 10.100 linhas de código. Duplicação de 1,9%. Esforço estimado de manutenção de 245 minutos. O Quality Gate estava **não calculado** (`NONE`). A análise automática não informou cobertura. A aprovação dos testes funcionais não fornece esse percentual.

![Painel público com revisão, notas e status do Quality Gate](antes/painel-publico.png)

| Dimensão no painel | Nota | Apontamentos que afetam a dimensão |
| --- | --- | ---: |
| Segurança | C | 7 |
| Confiabilidade | C | 70 |
| Manutenibilidade | A | 39 |

Um item pode afetar mais de uma dimensão. Pela classificação `type` da API, os 77 itens se dividem em 7 classificados como vulnerabilidade, 9 bugs e 61 problemas de manutenção. O serviço não listou hotspots. Os sete alertas de segurança exigem revisão de contexto. A classificação automática por si só não comprova exploração nem vazamento.

[Lista completa com links para as linhas do código](antes/apontamentos.md) · [Exportação JSON](antes/analise.json) · [Lista no painel](antes/lista-publica.png) · [Execução do Cypress](antes/resultado.json)

Os dois prints do painel público foram obtidos pelo Cypress sem sessão autenticada. As oito capturas a seguir mostram um relatório separado gerado da [Web API do SonarCloud](https://docs.sonarsource.com/sonarqube-cloud/advanced-setup/web-api). O [gerador](relatorio.mjs) confere a revisão da análise, a contagem total e a unicidade dos identificadores antes de gerar os arquivos.

[1–10](antes/01.png) · [11–20](antes/02.png) · [21–30](antes/03.png) · [31–40](antes/04.png) · [41–50](antes/05.png) · [51–60](antes/06.png) · [61–70](antes/07.png) · [71–77](antes/08.png)

| Regra | Itens | O que revisar |
| --- | ---: | --- |
| S2068 | 2 | Valores de senha provisórios nas rotas de alertas e favoritos |
| S5148 | 1 | Isolamento da aba ao abrir a loja |
| S2245 | 4 | Uso de números pseudoaleatórios no carrinho e nos dados de teste |
| S9383 | 9 | Tratamento de Promises em componentes e scripts |
| S6853 | 22 | Nome acessível e associação entre rótulo e campo |
| S6848 | 15 | Interações por clique em elementos sem semântica de controle |
| S7773 | 20 | Conversão numérica e validação de números |
| S9379 | 4 | Foco automático em formulários |

## Como interpretar a comparação

A [análise local com SonarJS](../2026-12-28-sonar/README.md) usou outro perfil, com 57 ocorrências para a mesma revisão da master. A sequência local de 69, 67 e 27 corresponde a outras revisões da branch experimental. As contagens de ferramentas ou revisões diferentes não medem diretamente quantos itens o Cloud encerrou.

Na branch experimental, antes desta rodada, as duas rotas já usavam [criação de usuário sem senha provisória](../../../../lib/account-records.ts). O acesso à loja em [app/page.tsx](../../../../app/page.tsx) já usava `noopener,noreferrer`. O [carrinho](../../../../components/CartModal.tsx) e a [carga de dados de exemplo](../../../../prisma/seed.ts) já tinham substituído as quatro chamadas identificadas. A confirmação oficial depende da análise da revisão correspondente.

## Primeiro lote de correções · 1608f58

O commit `4bd2b87` preservou as evidências da master antes de mudar a aplicação. No ambiente de QA em `127.0.0.1:3100`, escrevemos [quatro testes de acessibilidade](../../../../cypress/e2e/smoke/acessibilidade.cy.ts) e registramos as [quatro falhas iniciais](tdd/falhas.json). A sessão, as ofertas e os dados do perfil desses casos são simulados. Após a correção, os quatro testes passaram na regressão completa.

| Caso | Comportamento verificado | Falha no Cypress | Tela após a correção |
| --- | --- | --- | --- |
| A11Y-01 | Clicar no rótulo leva o foco ao nome, e-mail ou senha | [Antes](tdd/01.png) | [Cadastro](depois/cadastro.png) |
| A11Y-02 | Clicar em moeda e região leva o foco ao seletor correspondente | [Antes](tdd/02.png) | [Preferências](depois/preferencias.png) |
| A11Y-03 | O grupo de descontos tem legenda e o botão selecionado informa seu estado | [Antes](tdd/03.png) | [Importação de demonstração](depois/desconto.png) |
| A11Y-04 | O grupo de formas de pagamento tem legenda e expõe a opção ativa | [Antes](tdd/04.png) | [Simulação](depois/simulacao.png) |

As capturas mostram a tela. Os testes verificam o foco e o atributo `aria-pressed`, que não podem ser confirmados só pela aparência. O GameHunter está em desenvolvimento e não realiza transações bancárias reais.

Também substituímos áreas clicáveis por controles nativos, removemos o foco automático dos campos apontados e identificamos o campo de preço alvo. A seleção de um jogo na importação usa a própria caixa de seleção. As conversões restantes usam os métodos de `Number`. O encerramento da sessão trata falhas, e os dois scripts de diagnóstico retornam código de erro em caso de rejeição. A consulta de detalhes mantém tratamento de erro interno e explicita que roda em segundo plano.

### Validação

- [130 cenários no Chrome](depois/regressao.json) em 13 arquivos e [34 testes no Node.js](depois/unitarios.tap) aprovados. Sem falhas ou casos ignorados. Os dois testes do painel externo ficam separados dessa soma.
- Compilação do Next.js, tipos do Cypress e ESLint dos arquivos alterados aprovados.
- [SonarJS local](depois/sonarjs-local.json) registrou 27 ocorrências em 101 arquivos. São 18 condicionais aninhadas e nove funções complexas. O perfil local não cobre todas as regras da análise automática.
- Atualização posterior [no PR #2](../2026-12-28-revisao/README.md). O SonarCloud confirmou seis itens corrigidos no código novo. A lista da master permanece como referência. Nenhum item foi marcado manualmente como resolvido.

### Reprodução

Com as dependências do projeto instaladas, rode na raiz do repositório. O primeiro comando recria a lista Markdown, o JSON e as páginas HTML em `cypress/screenshots/cloud-audit/relatorio` a partir da cópia preservada. O segundo inicia o servidor de QA com envio de e-mail desabilitado.

```powershell
node docs/qa/execucoes/2026-12-28-sonarcloud/relatorio.mjs
npm.cmd run cy:server
```

Em outro terminal, execute a suíte do Node.js e o Cypress em uma pasta separada. Os testes de integração usam respostas controladas para as lojas. Uma busca integrada pode consultar APIs externas.

```powershell
npm.cmd test
npm.cmd run cy:regressao -- --config screenshotsFolder=cypress/screenshots/regressao-local,trashAssetsBeforeRuns=false
```

O [teste do painel público](painel.cy.js) registra a primeira revisão e a contagem inicial. É uma evidência histórica, fora da suíte regular. O painel pode mudar após novos envios.
