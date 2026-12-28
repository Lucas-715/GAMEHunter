<div align="center">
  <img src="public/logo.png" alt="GameHunter Logo" width="120" height="120" />
  <h1>GameHunter — Plataforma de Venda de Keys, Comparação de Preços & Alertas</h1>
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

> O **GameHunter** é um protótipo acadêmico em desenvolvimento. Pagamentos e entrega de chaves são simulados. A persistência de contas no Cloudflare Worker segue em avaliação. Consulte o [escopo dos testes](#qa) antes de interpretar os resultados.

---

O **GameHunter** é uma plataforma para comercialização de chaves digitais (*Keys*), comparação de preços em tempo real entre lojas oficiais, gamificação de caçadores de ofertas e monitoramento inteligente de descontos para jogos de PC.

A identidade visual do projeto traz a logo oficial **Green Skull Headset** (`public/logo.png`), acompanhada de **efeitos interativos de Universo no fundo** (nebulosas cósmicas, campo estelar 3D com paralaxe ao mover o mouse, constelações dinâmicas, poeira estelar e estrelas cadentes).

---

<a id="qa"></a>

## Qualidade de software e testes automatizados

Nesta branch, a [vitrine 3D e a tela de pedidos](docs/qa/execucoes/2026-12-27-impeccable/README.md) acrescentam sete cenários à suíte. O relatório inclui capturas em desktop, tablet e celular e as instruções para voltar à versão anterior.

[Guia de execução](docs/qa/README.md) · [TDD das lojas](docs/qa/execucoes/2026-12-27-lojas/README.md) · [TDD de busca, câmbio e checkout](docs/qa/execucoes/2026-12-26-tdd/README.md) · [Relatório inicial com 11 capturas](docs/qa/execucoes/2026-12-26/README.md)

### O que os testes verificam

Na regressão local da branch experimental em 27/12/2026, **104 de 104 casos passaram**. O [Cypress executou 91 cenários](docs/qa/execucoes/2026-12-27-impeccable/regressao.json) e o [Node.js executou 13 testes unitários](docs/qa/execucoes/2026-12-27-impeccable/unitarios.tap). No ciclo de integração das lojas, 64 dos 67 novos casos falharam antes da correção. Depois, os 67 passaram. A [matriz de resultados](docs/qa/execucoes/2026-12-27-lojas/matriz.md) permite conferir cada cenário e os três controles que já passavam.

| Camada | Casos | Fluxos e regras |
| --- | ---: | --- |
| [Unitários](tests/) | 13 | Cotação USD/BRL, validade do cache, contingência, arredondamento de cupom e PIX |
| [Integração de lojas com Cypress](cypress/e2e/integracao/lojas.cy.ts) | 67 | Adaptadores reais de Steam, GOG, Green Man Gaming e GamersGate com respostas HTTP simuladas |
| [API com Cypress](cypress/e2e/api/) | 6 | Catálogo, busca vazia, sessão de visitante e acesso a alertas e wishlist |
| [Navegação](cypress/e2e/smoke/) e [compras simuladas](cypress/e2e/jogos/) | 11 | Painel, celular, busca, comparador, cupons, carrinho, checkout e biblioteca |
| [Vitrine e pedidos](cypress/e2e/jogos/vitrine.cy.ts) | 7 | Preço atual, grade, teclado, arraste, chaves, pagamento e catálogo integrado |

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

### 1. Visão Geral da Plataforma (Dashboard Atualizado, Logo Oficial & Fundo de Universo)
![Dashboard Atualizado do Sistema GameHunter](public/screenshots/dashboard-atual.png)

### 2. Comparador de Preços entre Lojas, Histórico e Compra de Key
![Comparador de Lojas e Detalhes do Jogo](public/screenshots/comparador-lojas.png)

### 3. Gerenciador de Alertas de Preço & Wishlist
![Gerenciador de Alertas e Wishlist](public/screenshots/alertas-precos.png)

---

## 👨‍💻 Autoria e Declaração sobre o Uso de Inteligência Artificial

Este projeto foi idealizado, estruturado e desenvolvido pelo desenvolvedor responsável pelo repositório (**Lucas**), utilizando ferramentas de Inteligência Artificial de forma pontual como apoio técnico durante o desenvolvimento:

1. **Escopo de Uso da IA:**
   - **Auxílio na Conexão com as APIs Externas:** Suporte na implementação dos adaptadores de comunicação e rotinas de tratamento de *timeout*/contingência para as APIs públicas das lojas de jogos (Steam, GOG, CheapShark, Nuuvem e RAWG).
   - **Melhoramento Pontual do Design:** Apoio no refinamento visual de componentes da interface e nos efeitos visuais interativos de fundo.
   - **Qualidade de software:** Apoio na criação e execução dos testes, no diagnóstico de falhas de implantação e na documentação das evidências.
2. **Desenvolvimento e Validação Integral pelo Desenvolvedor:**
   - **Todo o restante do sistema** — incluindo concepção, regras de negócio, fluxo de e-commerce, estrutura de rotas, modelagem de dados e integração entre módulos — **foi feito pelo próprio desenvolvedor com o auxílio da IA**.
   - **Tudo o que a IA produziu ou sugeriu foi rigorosamente revisado, testado e validado pelo desenvolvedor**, garantindo total controle técnico e conformidade com os objetivos do projeto.

---

## ⚠️ Nota Técnica: Funcionamento do Sistema vs. Instabilidade das APIs Externas

> As consultas de preços dependem da disponibilidade, das cotas e do tempo de resposta de cada fornecedor.

### Por que algumas cotações ou links de APIs externas de jogos apresentam limitações?
O projeto implementa o consumo real de múltiplas APIs públicas do mercado de jogos (`lib/prices/adapters/` e `lib/search-engine/`), porém **essas APIs externas possuem bloqueios e limites que não dependem do nosso código**:

1. **Steam Storefront API (`store.steampowered.com/api/storesearch` e `appdetails`):**
   - Não é uma API comercial aberta para agregadores; a Valve aplica *rate-limiting* severo por IP e bloqueia frequentemente requisições automatizadas.
2. **Nuuvem (`nuuvem.com/br-pt/catalog/search`):**
   - Não disponibiliza API pública aberta. O coletor (`lib/scrapers/nuuvem.ts`) utiliza *web scraping* com `cheerio`, porém o firewall da **Cloudflare** na Nuuvem bloqueia requisições automatizadas com erro `HTTP 403 Forbidden`.
3. **CheapShark API (`cheapshark.com/api/1.0/games`):**
   - Os adaptadores da *Green Man Gaming* e da *GamersGate* convertem preços em USD para BRL com a cotação da AwesomeAPI em [lib/currency.ts](lib/currency.ts).
4. **GOG Catalog API (`catalog.gog.com/v1/catalog`) & RAWG API (`api.rawg.io`):**
   - Sofrem oscilações de latência e exigem chaves de API com limite restrito de requisições mensais.

### 🛡️ Solução de Contingência Implementada:
Para garantir que o sistema funcione perfeitamente mesmo quando uma API externa falha ou bloqueia a requisição, implementamos uma **Arquitetura de Contingência Multi-Camadas**:
- Todas as chamadas às APIs externas são executadas com `AbortController` (timeout controlado por adaptador).
- Quando uma API externa responde normalmente, os preços e metadados ao vivo são exibidos e salvos no histórico do banco (`Prisma`).
- Caso a API externa falhe, demore ou bloqueie a conexão, o `PriceAggregator` e o `SearchEngine` acionam automaticamente o **Fallback Resiliente** (usando os dados persistidos no banco SQLite/Prisma e no catálogo local estruturado), gerando URLs diretas e funcionais para cada loja (`Steam`, `Nuuvem`, `GOG`, `Green Man Gaming` e `GamersGate`).

---

## ✨ Funcionalidades do Sistema

### 1. 🛒 Sistema de Venda de Jogos (Carrinho, Checkout & Entrega de Keys)
- **Carrinho de Compras Persistente:** Adicione qualquer jogo do catálogo ou da busca ao carrinho com 1 clique.
- **Cupons de Desconto Funcionais:** Aplique cupons promocionais diretamente no carrinho (`HUNTER10`, `PRIMEIRACOMPRA`, `HUNTER20` e `HUNTER25`).
- **Checkout Transparente (Simulado para Desenvolvimento):**
  - **PIX Instantâneo:** Concede +5% de desconto extra, gera QR Code e código *PIX Copia e Cola*.
  - **Cartão de Crédito:** Simulação completa com validação de campos e parcelamento em até 3x sem juros.
- **Biblioteca / Minhas Keys (`Orders`):** Após confirmar a compra, o sistema gera automaticamente a **Chave de Ativação Digital (`XXXX-YYYY-ZZZZ-WWWW`)**, permitindo revelar a key, copiá-la para a área de transferência e abrir a página de ativação da Steam.

### 2. 🏆 Rank de Caçador e Sistema de Gamificação (`GamificationWidget`)
- **Progressão Real de Nível e XP:** A barra de XP e o nível do Caçador evoluem em tempo real conforme você interage com o sistema (adicionando Keys ao carrinho, criando alertas de preço, resgatando jogos grátis ou completando missões).
- **Conquistas, Missões Diárias e Recompensas VIP:** Clique sobre qualquer conquista ou no cabeçalho do Rank para resgatar XP, concluir missões diárias e desbloquear cupons exclusivos por nível.

### 3. 🔐 Sistema de Login Flexível (Com ou Sem Login Obrigatório)
- **Modo Visitante Completo:** Visitantes podem pesquisar jogos, comparar preços, subir de nível no Rank de Caçador, adicionar itens ao carrinho, finalizar compras, criar alertas e favoritar jogos sem obrigatoriedade de login.
- **Autenticação Completa (`NextAuth` + `bcrypt` + `Prisma`):**
  - Cadastro de novos usuários (`/api/auth/register`) e login seguro (`/api/auth/[...nextauth]`).
  - **Botão "Entrar com Conta Demo (1 Clique)"** no modal de perfil (`demo@gamehunter.com` / `123456`) para testes imediatos.

### 4. 📊 Comparador de Preços, Score Hunter & Alertas
- **Score Hunter (0 a 100):** Algoritmo que avalia o quão vantajosa é a oferta atual em relação ao menor preço histórico (*Historical Low*) e ao preço cheio de tabela.
- **Gerenciador de Alertas & Importador da Steam:** Crie alertas personalizados por preço alvo, filtre por *Todos*, *Ativos* ou *Atingidos*, edite valores inline e importe sua Wishlist da Steam.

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
