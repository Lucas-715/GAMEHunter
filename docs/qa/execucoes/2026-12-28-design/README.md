# GameHunter · Navegação, avisos e Rank de Caçador

28 de dezembro de 2026 · `experiment/impeccable` · Ambiente local de QA

[Resultados do Chrome](regressao.json) · [Resultados do Node.js](unitarios.tap) · [Casos de interface](../../../../cypress/e2e/jogos/hunter.cy.ts) · [Regras de XP](../../../../tests/hunter.test.ts)

**154 de 154 casos passaram**. O Cypress 16.7.0 executou 123 cenários no Chrome 159.0.8154.113 e o Node.js executou 31 testes. O build, a tipagem do Cypress e o ESLint dos arquivos TypeScript alterados passaram.

## Objetivo

No celular, a primeira decisão deve ser escolher um jogo pelo título, pela capa e pelo preço. O troféu abre o Rank sobre a página atual. Ao fechar, o visitante continua na mesma busca ou oferta. O carrinho e os pedidos também podem ser abertos fora da página inicial.

![Vitrine, ordenação e primeira oferta no desktop](desktop.png)

| Catálogo | Rank | Convite de visitante |
| --- | --- | --- |
| ![Leque de capas, preço, filtros e barra inferior](celular.png) | ![Missões e check-in no painel do troféu](rank.png) | ![Boas-vindas com data e convite de cadastro](convite.png) |

O catálogo integrado consulta os preços disponíveis para a aplicação. Os valores são uma fotografia daquela execução e podem vir do cache. As capturas de rank e boas-vindas usam uma oferta de teste. A abertura com a logo continua coberta pelos casos SITE-01 e SITE-02.

## Revisão de design

A revisão com Impeccable e frontend-design priorizou leitura de preços, acesso com uma mão e clareza sobre o que o protótipo realmente faz. A identidade mantém a caveira verde e o leque de capas. O fundo escuro é estático, o verde indica ação ou preço e o dourado identifica o progresso.

| Área | Decisão aplicada |
| --- | --- |
| Início e busca | A lista compartilha capa, nome, loja, preço e carrinho. O desconto vem do preço cheio. O mínimo histórico fica separado. Em telas estreitas o toque no título abre as lojas. |
| Navegação | A busca se expande no topo. O sino indica pendências. A barra inferior tem cinco destinos, com o troféu no centro. |
| Detalhes do jogo | O clique no link da loja rende XP. A comparação de uma oferta com score de pelo menos 80 também pontua. O acesso direto usa o carrinho compartilhado. |
| Alertas | A conta consulta a API. O visitante vê que a meta fica no dispositivo. A economia potencial usa apenas metas ativas com cotação disponível. |
| Sobre | Títulos em sequência e explicações curtas sobre score, lojas, alertas, importação e progresso. |
| Contato e privacidade | O formulário identifica a simulação antes e depois da ação. A página de privacidade explica quais dados ficam no navegador. |

### O que ainda vale melhorar

O detector estático do Impeccable terminou sem achados nos arquivos alterados. A inspeção da interface em execução nas seis rotas passou de 26 sinais na revisão intermediária para 11 na final. São observações heurísticas. A contagem não mede conformidade de acessibilidade.

- Seis sinais tratam da escolha tipográfica comum. Mantivemos Sora para títulos e Geist para leitura.
- Três sinalizam a frente da capa sobrepondo o nome, a loja e o valor do verso. O verso deve ficar oculto até o toque. Os cenários de teclado e de troca de lado verificam a interação.
- Na página Sobre, o subtítulo da importação Steam quebra de forma desigual em duas linhas. Na página de privacidade, o parágrafo sobre dados do dispositivo chega a cerca de 88 caracteres por linha. A próxima revisão pode encurtar o subtítulo e limitar o texto a 70 caracteres por linha.
- Para uma próxima versão, vale oferecer **Salvar busca** e uma opção de **sincronizar o rank** entre dispositivos. A sincronização exigiria persistência e validação dos pontos no servidor antes de vincular recompensas de valor real.

A primeira rodada expôs cortes na margem dos filtros e na ação de dispensar o convite. O Escape também falhou após o check-in. Os ajustes foram validados com nova execução. Uma tentativa intermediária excedeu o tempo de carregamento da página. A regressão final usou um novo build local e concluiu sem repetir a falha.

## Como o XP e o sino funcionam

- Uma busca a partir de três caracteres com correspondência vale 20 XP pelo primeiro título encontrado. Uma inclusão nova no carrinho vale 35 XP. Abrir uma oferta vale 25 XP por par de jogo e loja. Cada categoria admite até cinco créditos por dia.
- Definir uma meta vale 50 XP, comparar uma oferta de score alto vale 30 XP e abrir uma seleção gratuita vale 20 XP. Cada uma dessas ações pontua até três vezes por dia. O check-in diário vale 15 XP.
- A lista diária reinicia à meia-noite local. O saldo e o progresso de conquistas permanecem. A cada 200 XP o nível aumenta e gera um aviso. O usuário resgata cada conquista uma vez. Os cupons são do checkout demonstrativo.
- Cada visitante recebe uma mensagem ao iniciar um novo perfil local. Limpar ou dispensar a mensagem impede sua repetição enquanto os dados locais existirem. O botão abre o cadastro diretamente.
- A caixa recebe uma confirmação ao salvar a meta. Quando a API devolve um alerta `TRIGGERED`, o site usa a data de atualização do registro e deduplica pelo alerta e pelo instante. A abertura do sino consulta novamente os alertas da conta. Não há conexão contínua com o servidor.
- XP e avisos são locais e separados por conta e visitante. O saldo de visitante não migra para outra identidade ao entrar. A migração de um valor antigo de `gh_hunter_xp` é limitada ao visitante. O carrinho e os pedidos simulados continuam locais ao navegador.

## Validação

| Caso | Resultado observado |
| --- | --- |
| UX-01 e UX-02 | Data, unicidade, dispensa, recarga e abertura direta do cadastro. |
| UX-03 | Check-in, persistência de 15 XP e fechamento por Escape. |
| UX-04 | Busca, carrinho, comparação e clique de saída acumulam 110 XP. O bônus e o check-in levam a 200 XP e geram o aviso de nível 2. O teste cancela a navegação externa. |
| UX-05 | Uma sessão simulada recebe o disparo da API, sem repetir o aviso descartado nem herdar o progresso do visitante. |
| UX-06 e UX-07 | Ordenação, filtros, resultado vazio e largura da listagem em 320, 390, 768, 880 e 1440 px. |
| UX-08 | Um jogo de R$ 80 com meta de R$ 45 gera R$ 35 de economia potencial. A comparação e o alerta somam 80 XP. |

![Conta fictícia de QA com um alerta no desktop](alertas.png)

[Ver a captura do alerta local em 320 px](alerta-320.png)

A conta de QA usa um endereço fictício, o fluxo local de cadastro e um SQLite isolado. O caso UX-05 controla a resposta de sessão para testar a separação de perfis. As integrações de lojas usam respostas HTTP simuladas nos 67 cenários de adaptadores. A busca integrada permite o mecanismo normal de contingência. O teste de clique de saída não confirma que a loja carregou. A execução não verifica pagamentos, entrega de chaves, envio de e-mail, implantação ou uso em um telefone físico.

## Reprodução

Com as dependências instaladas, use um terminal PowerShell na raiz do repositório.

```powershell
$env:DATABASE_URL='file:./cypress.db'
npm.cmd run build
npm.cmd run cy:server
```

Em outro terminal, execute os comandos abaixo. O servidor de QA escuta em `http://127.0.0.1:3100`. O resumo exporta apenas versão, navegador, tempos e resultados.

```powershell
npm.cmd run cy:types
npm.cmd test
npm.cmd run cy:regressao
```
