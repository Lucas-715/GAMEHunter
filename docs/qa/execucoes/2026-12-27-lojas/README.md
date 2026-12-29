# GameHunter · TDD das integrações de lojas

**27 de dezembro de 2026** · [Matriz dos 67 cenários](matriz.md) · [Especificação Cypress](../../../../cypress/e2e/integracao/lojas.cy.ts) · [Guia de QA](../../README.md)

## Regressão local

**97 de 97 casos aprovados.** A execução completa no Chrome passou pelos oito arquivos do Cypress de uma só vez, incluindo o painel, a navegação móvel e o checkout. Os testes unitários rodaram em um processo separado.

| Execução | Aprovados | Falhas | Evidência |
| --- | ---: | ---: | --- |
| Cypress 16.7.0 com Chrome 159 | 84 | 0 | [Resultado completo por cenário](regressao.json) |
| Node.js 24 com tsx | 13 | 0 | [Saída TAP](unitarios.tap) |

Os 67 casos das lojas já fazem parte dos 84 do Cypress. A compilação do Next.js terminou com as 14 páginas geradas. A validação foi local, com dados de teste. O [histórico anterior](../2026-12-26-tdd/README.md) conserva as dificuldades da rodada anterior e as limitações de persistência no Worker estão no [guia](../../README.md).

## Resultado dos 67 novos casos

O Cypress executou a mesma especificação antes e depois das correções. **64 casos passaram de falha para aprovação** e três permaneceram aprovados. Os três controles verificam a gratuidade declarada na Steam, os caracteres especiais na busca brasileira e o código de oferta já escapado do CheapShark.

| Grupo | IDs | Antes | Depois |
| --- | --- | ---: | ---: |
| Steam | CT-018 a CT-032 | 2/15 | 15/15 |
| GOG | CT-033 a CT-048 | 0/16 | 16/16 |
| CheapShark, Green Man Gaming e GamersGate | CT-049 a CT-068 | 1/20 | 20/20 |
| Identidade do jogo | CT-069 a CT-084 | 0/16 | 16/16 |
| **Total** | **67 casos** | **3/67** | **67/67** |

A contagem inclui variações parametrizadas. Por exemplo, receber um item sem ID e receber um preço negativo são duas entradas inválidas diferentes no mesmo fluxo de catálogo. Vários testes podem revelar a mesma causa.

## Evidências do ciclo

1. **Vermelho.** No [commit dos testes](https://github.com/Lucas-715/GAMEHunter/commit/0a7f7fe), os adaptadores ainda tinham o comportamento original de `d3d8402`. O [primeiro JSON](antes.json) registra cada estado. O [extrato das asserções](falhas.txt) preserva as 64 mensagens de erro sem os caminhos locais do computador.
2. **Verde.** A [segunda execução](depois.json) usou os mesmos dados, expectativas e IDs. O caso CT-046, por exemplo, recebeu R$ 70,00 do primeiro produto antes da correção. Depois encontrou os R$ 19,99 do ID solicitado.
3. **Refatoração e regressão.** O [commit da implementação](https://github.com/Lucas-715/GAMEHunter/commit/3ee11fa) compartilha a validação dos preços e a integração CheapShark. A versão final também permite gerar o relatório do Cypress sem capturar telas. A regressão reúne os testes anteriores e os novos sem somar repetições.

## Incidentes e decisões

| Registro | Problema reproduzido | Regra aplicada |
| --- | --- | --- |
| BUG-006 | Um item inválido podia descartar a lista inteira da Steam ou GOG | Validar cada produto isoladamente, preservar os itens vizinhos e recusar moeda explícita diferente de BRL |
| BUG-007 | A GOG podia cotar outro produto pela posição na lista | Selecionar o ID solicitado. Se ele não existir, deixar a oferta indisponível |
| BUG-008 | O CheapShark podia fornecer um corpo utilizável junto de HTTP 429 ou 503 | Parar na resposta de erro. Não avançar para a próxima etapa nem repetir a chamada |
| BUG-009 | Ofertas de uma loja podiam ficar ocultas por registros inválidos ou aparecer com link incorreto | Selecionar o menor preço válido da loja solicitada e preservar o código no redirecionamento |
| BUG-010 | A primeira sugestão podia fornecer o preço de outro jogo | Priorizar o título exato. Na comparação por similaridade, manter o limiar de 0,80 e verificar números de sequência e marcadores de conteúdo extra |

### O que foi simulado

A especificação importa os adaptadores da aplicação na janela de testes. Substitui `fetch` por respostas controladas e restaura a função após cada caso. A oferta de teste custa R$ 19,99 na Steam e na GOG. O câmbio de referência para os testes do CheapShark é R$ 5,00 por dólar. Não há acesso às lojas reais nesses 67 casos.

As cotas externas, o bloqueio da Nuuvem e a contingência do catálogo permanecem. A validação é mais conservadora e pode deixar de cotar títulos com nomes muito diferentes entre lojas. As regras de sequência e de conteúdo extra são heurísticas. Os testes não comprovam que as lojas estão online ou que o preço de um jogo real continua disponível.

## Como reproduzir

No Windows com Node.js 24, Chrome e as dependências instaladas por `npm ci`, siga as instruções do [servidor de QA](../../README.md). Ele usa o SQLite de teste em `prisma/cypress.db` e a porta 3100.

```sh
npm test
npm run cy:lojas
npm run cy:regressao -- --config screenshotsFolder=cypress/screenshots/regressao84,trashAssetsBeforeRuns=false,pageLoadTimeout=120000,defaultCommandTimeout=20000,requestTimeout=20000,responseTimeout=120000
```

O comando de lojas grava `cypress/screenshots/resultado.json`. Na regressão, os parâmetros acima criam uma pasta separada e aumentam os tempos de espera do Cypress apenas para essa execução. O CT-008 pode usar a rede e o catálogo local. As configurações de timeout dos fornecedores na aplicação não foram ampliadas.

Para reproduzir a fase vermelha em uma cópia separada do repositório, use o commit `0a7f7fe` e execute `npm run cy:lojas -- --config screenshotOnRunFailure=false`. Os erros esperados estão na [matriz](matriz.md).
