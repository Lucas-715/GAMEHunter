<div align="center">
  <img src="public/logo.png" alt="GameHunter Logo" width="120" height="120" />
  <h1>GameHunter — Comparação de preços, alertas e compras simuladas</h1>
  <p>
    <strong>Repositório Oficial:</strong> <a href="https://github.com/Lucas-715/GAMEHunter">https://github.com/Lucas-715/GAMEHunter</a> •
    <strong>Acesse Online:</strong> <a href="https://gamehunter.lucas-s-almeida715.workers.dev/">https://gamehunter.lucas-s-almeida715.workers.dev/</a> •
    <a href="#qa"><strong>Testes e evidências de QA</strong></a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Status-Em%20Desenvolvimento-eab308?style=for-the-badge" alt="Status: Em Desenvolvimento" />
    <a href="docs/qa/README.md"><img src="https://img.shields.io/badge/QA-Cypress%20%2B%20TypeScript-167D65?style=for-the-badge" alt="QA com Cypress e TypeScript" /></a>
  </p>
</div>

---

## 🚧 Status do Projeto: Sistema em Desenvolvimento

> O **GameHunter** é um protótipo acadêmico em desenvolvimento. **O GameHunter não realiza transações bancárias reais.** Pagamentos e entrega de chaves são simulações. Nunca transfira dinheiro para um código exibido em versões anteriores. A persistência de contas no Cloudflare Worker segue em avaliação. Consulte o [escopo dos testes](#qa) antes de interpretar os resultados.

---

O **GameHunter** é uma plataforma para simulação de compras de jogos, comparação de preços entre lojas, gamificação de caçadores de ofertas e monitoramento inteligente de descontos para jogos de PC.

A abertura revela a marca **Green Skull Headset** (`public/logo.png`) uma vez por aba. A vitrine permite arrastar e virar as capas. No celular, a barra inferior reúne Ofertas, Alertas, Rank, Pedidos e Conta. O troféu abre o progresso sem tirar espaço da lista de jogos.

---

<a id="qa"></a>

## Qualidade de software e testes automatizados

A [revisão do PR #2](docs/qa/execucoes/2026-12-28-revisao/README.md) mostra a correção do perfil em quatro larguras e os seis itens do PR encerrados pelo SonarCloud. A [verificação das APIs](docs/qa/execucoes/2026-12-28-revisao/apis.md) compara os dez preços do painel com os da Steam e documenta os limites da medição.

A [primeira análise oficial do SonarCloud](docs/qa/execucoes/2026-12-28-sonarcloud/README.md) registrou 77 apontamentos na `master` em `28dd70c`. Consulte o [painel atual](https://sonarcloud.io/summary/overall?id=Lucas-715_GAMEHunter&branch=master) para acompanhar novas revisões.

A [avaliação de qualidade, pagamentos e alertas](docs/qa/execucoes/2026-12-28-sonar/README.md) reúne os testes com Resend simulado e as capturas das três etapas do SonarJS local.

A [revisão de interface e rank](docs/qa/execucoes/2026-12-28-design/README.md) reúne a nova navegação, os testes de XP e os avisos da conta, com seis capturas de tela.

A [regressão com conta fictícia](docs/qa/execucoes/2026-12-27-conta/README.md) inclui as capturas do carrossel, a abertura com a logo e a correção da fila de preços. Veja também a [auditoria das seis páginas](docs/qa/execucoes/2026-12-27-conta/auditoria.md).

Veja a [validação dos preços e do carrossel automático](docs/qa/execucoes/2026-12-27-precos/README.md), com a comparação dos dez jogos da Steam, e a [primeira versão da vitrine](docs/qa/execucoes/2026-12-27-impeccable/README.md).

[Guia de execução](docs/qa/README.md) · [TDD das lojas](docs/qa/execucoes/2026-12-27-lojas/README.md) · [TDD de busca, câmbio e checkout](docs/qa/execucoes/2026-12-26-tdd/README.md) · [Relatório inicial com 11 capturas](docs/qa/execucoes/2026-12-26/README.md)

### O que os testes verificam

Na regressão local da branch experimental em 28/12/2026, **164 de 164 casos passaram**. O [Cypress executou 130 cenários](docs/qa/execucoes/2026-12-28-sonarcloud/depois/regressao.json) e o [Node.js executou 34 testes](docs/qa/execucoes/2026-12-28-sonarcloud/depois/unitarios.tap). No ciclo de integração das lojas, 64 dos 67 novos casos falharam antes da correção. Depois, os 67 passaram. A [matriz de resultados](docs/qa/execucoes/2026-12-27-lojas/matriz.md) permite conferir cada cenário e os três controles que já passavam.

| Camada | Casos | Fluxos e regras |
| --- | ---: | --- |
| [Navegação e rank](cypress/e2e/jogos/hunter.cy.ts) | 8 | Convite, cadastro, check-in, XP, sino, filtros, troca de perfil e alerta em 320 px |
| [Progressão no Node.js](tests/hunter.test.ts) | 5 | Limite diário, bônus, nível e deduplicação de avisos |
| [Conta local e alertas](cypress/e2e/conta/conta.cy.ts) | 13 | Cadastro, sessão, perfil, lista, alertas, checkout, importação simulada e conta demo |
| [Acessibilidade dos formulários](cypress/e2e/smoke/acessibilidade.cy.ts) | 4 | Foco no cadastro e nas preferências, estado selecionado no desconto e no pagamento simulado |
| [Páginas e ferramentas](cypress/e2e/smoke/rotas.cy.ts) | 9 | Abertura, privacidade, contato, detalhes, votos, favoritos, avisos, economia, rank e login obrigatório para alertas |
| [Rotinas do servidor](tests/rotinas.test.ts) | 6 | Lote vazio, catálogo sem duplicação e avanço da coleta até o 11º jogo em SQLite temporário, aceite e falha de e-mail |
| [Preços e cache com Node.js](tests/prices.test.ts) | 10 | Validação em BRL, dados de referência, correspondência, lote, expiração, HTTP 429 e concorrência |
| [Câmbio e carrinho](tests/) | 13 | Cotação USD/BRL, validade do cache, contingência, arredondamento de cupom e PIX |
| [Integração de lojas com Cypress](cypress/e2e/integracao/lojas.cy.ts) | 67 | Adaptadores reais de Steam, GOG, Green Man Gaming e GamersGate com respostas HTTP simuladas |
| [API com Cypress](cypress/e2e/api/) | 6 | Catálogo, busca vazia, sessão de visitante e acesso a alertas e wishlist |
| [Navegação](cypress/e2e/smoke/) e [compras simuladas](cypress/e2e/jogos/) | 12 | Painel, celular, busca, comparador, cupons, carrinho, checkout e biblioteca |
| [Vitrine e pedidos](cypress/e2e/jogos/vitrine.cy.ts) | 11 | Preço, grade, teclado, arraste, chaves, pagamento, catálogo, reprodução automática, movimento reduzido e navegação no celular |

No ciclo de **desenvolvimento orientado por testes (TDD)**, reproduzimos três problemas antes de alterar a aplicação. Uma busca só com espaços retornava dez jogos, o conversor aceitava taxas inválidas e o checkout gravava frações de centavo. O [relatório](docs/qa/execucoes/2026-12-26-tdd/README.md) reúne os commits das falhas e correções, as capturas e os resultados de cada execução.

Com Node.js 24 e as dependências instaladas, rode `npm test` para as regras de negócio. Para os testes no Chrome, rode `npm run build` e depois `npm run cy:server`. Em outro terminal, execute `npm run cy:lojas` para as integrações ou `npm run cy:regressao` para todos os casos Cypress. O resumo fica em `cypress/screenshots/resultado.json`. Use `npm run cy:evidencias` quando também precisar das capturas de interface.

### Histórico de integração do Cypress

O [PR #1](https://github.com/Lucas-715/GAMEHunter/pull/1) introduziu os testes de interface e de API. Comparamos as respostas do servidor local com as da prévia do Cloudflare e repetimos a suíte após a correção.

| Etapa | Resultado observado |
| --- | --- |
| Primeira execução local | [10 de 10 cenários aprovados](docs/qa/execucoes/2026-12-26/resultado.json) no Chrome, incluindo busca, tela móvel, carrinho e contingência diante de HTTP 503 |
| Implantação da prévia | O [build falhou](https://github.com/Lucas-715/GAMEHunter/runs/160790560557) por falta de configuração de prévias no Wrangler. A correção incluiu o OpenNext e as rotas dinâmicas |
| Regressão na prévia | 8 de 10 passaram. Alertas e wishlist retornaram HTTP 500 sem sessão. A reprodução local identificou uma dependência nativa incompatível com o Worker |
| Validação de `c325755` | [Build aprovado](https://github.com/Lucas-715/GAMEHunter/runs/160816611242) e 10 de 10 testes aprovados na prévia. As duas rotas voltaram a responder HTTP 401. O [merge](https://github.com/Lucas-715/GAMEHunter/commit/28dd70c) integrou as alterações à `master` |

O Cypress foi executado separadamente das verificações de implantação. As consultas sem sessão não validam o login com credenciais. Um resultado de busca pode vir do catálogo local quando uma loja está indisponível.

---

## 📸 Imagens do Sistema Atualizado em Execução

### 1. Vitrine com preços da Steam e comparação por loja
![Vitrine com preço atual, preço cheio e data da consulta](docs/qa/execucoes/2026-12-28-design/desktop.png)

| Barra inferior | Rank | Boas-vindas |
| --- | --- | --- |
| ![Catálogo no celular](docs/qa/execucoes/2026-12-28-design/celular.png) | ![Missões de XP](docs/qa/execucoes/2026-12-28-design/rank.png) | ![Convite de cadastro](docs/qa/execucoes/2026-12-28-design/convite.png) |

### 2. Comparador de Preços entre Lojas, Histórico e Compra de Key
![Comparador de Lojas e Detalhes do Jogo](public/screenshots/comparador-lojas.png)

### 3. Gerenciador de Alertas de Preço & Wishlist
![Alerta de preço criado pela conta fictícia com oferta simulada](docs/qa/execucoes/2026-12-28-design/alertas.png)

---

## 👨‍💻 Autoria e Declaração sobre o Uso de Inteligência Artificial

Este projeto foi idealizado, estruturado e desenvolvido pelo desenvolvedor responsável pelo repositório (**Lucas**), utilizando ferramentas de Inteligência Artificial de forma pontual como apoio técnico durante o desenvolvimento:

1. **Escopo de Uso da IA:**
   - **Auxílio na Conexão com as APIs Externas:** Suporte na implementação dos adaptadores de comunicação e rotinas de tratamento de *timeout*/contingência para as APIs públicas das lojas de jogos (Steam, GOG, CheapShark, Nuuvem e RAWG).
   - **Design de interface** Apoio na hierarquia móvel, nas capas interativas, nas notificações e no painel de progresso.
   - **Qualidade de software:** Apoio na criação e execução dos testes, no diagnóstico de falhas de implantação e na documentação das evidências.
2. **Desenvolvimento e Validação Integral pelo Desenvolvedor:**
   - **Todo o restante do sistema** — incluindo concepção, regras de negócio, fluxo de e-commerce, estrutura de rotas, modelagem de dados e integração entre módulos — **foi feito pelo próprio desenvolvedor com o auxílio da IA**.
   - **Tudo o que a IA produziu ou sugeriu foi rigorosamente revisado, testado e validado pelo desenvolvedor**, garantindo total controle técnico e conformidade com os objetivos do projeto.

---

## Como o GameHunter consulta os preços

A vitrine e a busca por populares consultam a Steam em BRL por lote. O servidor reutiliza o resultado por duas horas. Ao abrir **Comparar Lojas**, o sistema consulta as fontes disponíveis para o título e mostra as ofertas encontradas. O desconto sobre o preço cheio da Steam e o mínimo observado em consultas anteriores são informações distintas.

| Fonte | Uso e limites |
| --- | --- |
| Steam | O painel usa `appdetails` por AppID. A busca usa `storesearch`. O lote respeita o prazo de cache e o aviso de espera da loja em caso de HTTP 429. |
| GOG | O comparador pesquisa pelo título e pede preços brasileiros em BRL. |
| CheapShark | GMG e GamersGate dependem da disponibilidade de ofertas. O [conversor](lib/currency.ts) usa a AwesomeAPI e uma taxa de referência se o serviço falhar. |
| Nuuvem | O [coletor](lib/scrapers/nuuvem.ts) depende dos produtos presentes no HTML. Bloqueios e páginas sem produtos válidos deixam essa loja fora da comparação. |
| RAWG | Metadados opcionais quando há chave configurada. |

Quando uma fonte falha, o sistema pode exibir a última cotação com data ou um preço de referência identificado. A compra simulada fica desabilitada para referências. A ausência de uma loja não gera descontos calculados. O [diagnóstico de preços](scripts/check-prices.mjs) permite comparar a resposta local com o lote público da Steam.

---

## ✨ Funcionalidades do Sistema

### 1. 🛒 Sistema de Venda de Jogos (Carrinho, Checkout & Entrega de Keys)
- **Carrinho de Compras Persistente:** Adicione uma oferta elegível diretamente na lista ou na busca. Os preços de referência ficam fora do checkout.
- **Cupons de Desconto Funcionais:** Aplique cupons promocionais diretamente no carrinho (`HUNTER10`, `PRIMEIRACOMPRA`, `HUNTER20` e `HUNTER25`).
- **Checkout de demonstração** permite comparar o desconto de 5% no PIX com o valor no cartão. Nenhum código PIX ou QR é gerado. A tela não pede dados bancários.
- **Biblioteca de demonstração** guarda os pedidos no navegador e exibe chaves fictícias sem ativação.

### 2. 🏆 Rank de Caçador e Sistema de Gamificação (`GamificationWidget`)
Abra o troféu para consultar missões, resgatar bônus de conquistas e ver os cupons do carrinho simulado. Cada 200 XP concedem um nível.

| Atividade | XP | Limite diário |
| --- | ---: | ---: |
| Encontrar um título pela busca com pelo menos três caracteres | 20 | 5 |
| Adicionar um jogo ao carrinho | 35 | 5 |
| Abrir o link de uma oferta em uma loja | 25 | 5 |
| Salvar uma meta de preço | 50 | 3 |
| Comparar um jogo com score de 80 ou mais | 30 | 3 |
| Abrir uma seleção de jogos gratuitos | 20 | 3 |
| Fazer check-in pelo troféu | 15 | 1 |

O progresso fica neste navegador e é separado por conta e visitante. A mesma ação no mesmo jogo pontua uma vez ao dia. Para links, cada combinação de jogo e loja conta uma vez. O GameHunter observa o clique de saída, sem validar a visita ou a compra em outro site.

O sino dá boas-vindas ao visitante e permite abrir o cadastro. A caixa guarda confirmações de alertas, mudanças de nível e metas atingidas informadas pela API. Os avisos lidos ou descartados mantêm esse estado no navegador.

### 3. 🔐 Sistema de Login Flexível (Com ou Sem Login Obrigatório)
- **Modo visitante** — Visitantes podem pesquisar jogos, comparar preços, subir de nível no Rank de Caçador, adicionar itens ao carrinho, simular pedidos e favoritar jogos. Criar um alerta exige uma sessão com e-mail.
- **Autenticação Completa (`NextAuth` + `bcrypt` + `Prisma`):**
  - Cadastro de novos usuários (`/api/auth/register`) e login seguro (`/api/auth/[...nextauth]`).
  - **Botão "Entrar com Conta Demo (1 Clique)"** no modal de perfil (`demo@gamehunter.com` / `123456`) para testes imediatos.

### 4. 📊 Comparador de Preços, Score Hunter & Alertas

Com a conta conectada, o preço alvo fica associado ao e-mail da sessão. Quando uma coleta encontra uma oferta no valor da meta ou abaixo, o servidor solicita o envio ao Resend. O aceite pelo provedor é necessário para marcar o alerta como atingido. A conta demo e o ambiente de QA não enviam mensagens.

Para rodar localmente, configure `CRON_SECRET`, `RESEND_API_KEY` e `RESEND_FROM` no ambiente privado, com remetente verificado, e reinicie o servidor na porta 3000. Em outro terminal, `npm run alerts:check` processa um lote de até dez jogos. Use `npm run alerts:check -- --watch` para repetir a cada duas horas enquanto o terminal estiver aberto. **Esses comandos podem enviar mensagens reais** quando configurados. Confira o [procedimento de validação](docs/qa/execucoes/2026-12-28-sonar/README.md#alertas).

- **Score Hunter (0 a 100)** compara o preço atual com o menor valor registrado pelo GameHunter. O índice aparece a partir da segunda observação.
- **Gerenciador de Alertas & Importador da Steam:** Crie alertas personalizados por preço alvo, filtre por *Todos*, *Ativos* ou *Atingidos*, edite valores inline e simule uma importação com até oito jogos do catálogo. A demonstração não acessa a conta Steam.

---

## 🛠️ Stack Tecnológica

- **Frontend:** Next.js 16 (App Router & Turbopack), React 19, TypeScript, Tailwind CSS, Lucide Icons.
- **Backend:** Next.js Route Handlers (`/api/games/dashboard`, `/api/games/search`, `/api/games/[id]`, `/api/alerts`, `/api/wishlist`, `/api/auth/*`, `/api/cron/update-prices`).
- **Banco de Dados:** Prisma ORM + SQLite (`prisma/dev.db` já pré-populado para execução local).

---

## 🚀 Como Executar o Projeto Localmente

```bash
# 1. Clone o repositório
git clone https://github.com/Lucas-715/GAMEHunter.git
cd GAMEHunter

# 2. Instale as dependências
npm install

# 3. Gere o cliente Prisma
npx prisma generate

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Abra [localhost:3000](http://localhost:3000) para desenvolvimento. O [servidor de testes](docs/qa/README.md) usa a porta 3100 e um banco SQLite separado.
