# Auditoria do GameHunter com Impeccable

27 de dezembro de 2026 · Branch `experiment/impeccable` · Ambiente local

| Dimensão | Nota | Principal evidência |
| --- | ---: | --- |
| Acessibilidade | 2/4 | A vitrine aceita teclado e movimento reduzido. Há botões de fechar sem nome acessível e saltos de h1 para h3. |
| Desempenho | 3/4 | A consulta em lote e o cache evitam chamadas repetidas. A consulta de alertas traz o histórico inteiro para mostrar uma única cotação. |
| Consistência visual | 2/4 | A vitrine usa variáveis próprias e cores fixas em paralelo aos tokens globais. |
| Responsividade | 3/4 | Carrinho e pedidos passaram nas larguras testadas. O painel de conquistas usa textos de 10 px e alguns controles de alerta são pequenos. |
| Integridade da implementação | 2/4 | Há controles ativos sem ação e mensagens que prometem persistência ou entrega ainda indisponíveis. |
| **Total** | **12/20** | **Aceitável, com melhorias importantes antes de disponibilizar ao público.** |

## Parecer

A identidade da vitrine funciona bem. A hierarquia entre capa, preço e comparação é clara, a abertura usa a própria marca e o valor de referência recebe tratamento distinto. O site ainda falha em consistência funcional entre páginas. O maior risco é alguém acreditar que enviou uma mensagem ou configurou um canal de notificação sem que a ação tenha sido concluída.

A nota aplica a rubrica de cinco dimensões do Impeccable. É uma avaliação técnica manual informada pelo detector, pelos testes e pela leitura do código. Não representa certificação de acessibilidade nem medição de desempenho em aparelhos físicos.

## Varredura das seis rotas

| Rota | Sinais do detector | Verificação |
| --- | ---: | --- |
| `/` | 17 | Sete textos de 10 px ligados ao rank e às recompensas. Três textos marcados como cobertos pertencem ao verso intencionalmente oculto da capa. O teste EXP-03 confirma que aparecem ao virá-la. |
| `/about` | 8 | Quatro blocos repetem o padrão ícone e título. O h1 é seguido por h3. |
| `/contact` | 6 | Aviso com texto de 11 px dentro de outro painel. O envio é simulado. |
| `/privacy` | 3 | O segundo tópico chegou a cerca de 133 caracteres por linha na renderização analisada. |
| `/wishlist` | 9 | O estado vazio pula de h1 para h3. A lista preenchida foi verificada separadamente com conta de teste. |
| `/game/1245620` | 3 | O indicador de avisos pulsa. Foram conferidos também o histórico, os votos, a lista, os favoritos e o caminho de jogo inexistente. |

Os **46 sinais** da varredura durante a revisão incluem repetições. A fonte comum às seis páginas e os textos escondidos no verso da capa não foram contabilizados como defeitos. A repetição de padrões visuais não comprova autoria por IA. A revisão das telas internas também incluiu checkout, pedidos, perfil, avisos, economia, importação demonstrativa e rank.

## Achados priorizados

São oito recomendações consolidadas, com uma P0, quatro P1 e três P2.

| Prioridade | Local e impacto | Ação proposta |
| --- | --- | --- |
| P0 | [Contato](../../../../app/contact/page.tsx#L16) confirma envio após um temporizador, sem transmitir a mensagem. O usuário pode perder uma solicitação. | Identificar o formulário como demonstração antes de preencher. Na versão real, exibir a confirmação apenas quando o servidor aceitar a mensagem. |
| P1 | [Sobre](../../../../app/about/page.tsx#L22), [Contato](../../../../app/contact/page.tsx#L41) e [Privacidade](../../../../app/privacy/page.tsx#L21) exibem login e avisos sem ação. A busca encaminha o termo para a URL, mas a página inicial não o lê. | Compartilhar a navegação e os modais. Testar o mesmo clique e a mesma pesquisa a partir de cada rota. |
| P1 | [Perfil](../../../../components/ProfileModal.tsx#L84) mostra retorno de salvamento, mas moeda, região, notificações e lojas ficam em estado React. [Carrinho e pedidos](../../../../components/CartModal.tsx) ficam no navegador e podem continuar visíveis ao trocar de conta no mesmo dispositivo. | Persistir as preferências por usuário. Separar dados locais de visitante e conta, com regra explícita de migração na entrada. Não converter preços antes de obter uma cotação válida. |
| P1 | [Novo alerta](../../../../components/NewAlertModal.tsx#L365) oferece push, mas a [API de alertas](../../../../app/api/alerts/route.ts) grava e-mail. A [rotina](../../../../app/api/cron/update-prices/route.ts#L96) marca o alerta como disparado sem conferir a entrega. | Identificar o canal indisponível, salvar apenas opções suportadas e conferir o retorno do provedor antes de marcar o disparo. Monitorar o agendamento da coleta. |
| P1 | [Perfil](../../../../components/ProfileModal.tsx#L111), [avisos](../../../../components/NotificationModal.tsx#L44) e [rank](../../../../components/GamificationWidget.tsx#L265) têm controles sem nome ou dependentes de clique. | Usar botões nativos, nomes acessíveis, fechamento por Escape e restauração do foco. Corrigir a ordem dos títulos e associar rótulos aos campos. |
| P2 | [Rank](../../../../components/GamificationWidget.tsx) usa 10 px em instruções e recompensas. [Alertas](../../../../components/WishlistAlertsView.tsx) concentra ações pequenas. A pausa por teclado na vitrine tem pouca descoberta no toque. | Elevar textos funcionais para 12–14 px, ampliar alvos para 44 px e oferecer preferência de reprodução no menu de acessibilidade sem recolocar os botões removidos. |
| P2 | [API de alertas](../../../../app/api/alerts/route.ts#L53) envia todo o histórico. [Lista](../../../../components/useAlerts.ts) usa só o registro mais recente, que pode ser de outra loja mais cara. | Calcular a menor oferta do último lote válido por jogo e devolver apenas o necessário com data e origem. Testar duas lojas com horários diferentes. |
| P2 | [Vitrine](../../../../components/GameShelf.module.css), [Sobre](../../../../app/about/page.tsx) e [Privacidade](../../../../app/privacy/page.tsx) variam em cor, densidade e largura de leitura. | Consolidar tokens, limitar prosa a 65–75 caracteres por linha e substituir o excesso de painéis decorativos por seções simples. |

## Ordem sugerida

1. **P0** `$impeccable clarify` para as confirmações de contato e os limites de cada simulação.
2. **P1** `$impeccable harden` para navegação, foco, sessão e estados de erro. Persistência e entrega também precisam de implementação e testes no servidor.
3. **P2** `$impeccable adapt` para rank e alertas em telas pequenas, depois `$impeccable optimize` para as consultas.
4. Repetir `$impeccable audit` nas mesmas rotas e finalizar com `$impeccable polish`.
