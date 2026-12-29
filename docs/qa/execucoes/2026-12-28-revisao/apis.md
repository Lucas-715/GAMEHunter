# As APIs chegaram ao limite?

Em 28/12/2026 por volta das 15h13 de Brasília, as sete consultas externas diretas responderam HTTP 200. Nenhuma retornou 429 ou cabeçalhos de saldo de cota. O painel local também respondeu 200. Este teste observa um instante e um IP. Para conhecer o consumo em produção, seria preciso consultar os contadores de cada provedor e os registros de saída da implantação.

[Dados da execução](apis.json) · [Sonda de leitura](../../../../scripts/check-api-usage.mjs) · [Painel de preços](../../../../lib/prices/panel.ts)

| Consulta | Tempo total | Observação |
| --- | ---: | --- |
| Painel local | 160 ms | 10 jogos com preço da Steam |
| Steam Brasil, lote | 657 ms | 10 de 10 valores iguais aos do painel, em reais |
| Steam, busca | 237 ms | 5 resultados |
| GOG | 453 ms | 5 resultados |
| CheapShark, busca | 3.421 ms | 3 resultados |
| CheapShark, detalhes | 304 ms | 2 ofertas, nenhuma das duas lojas filtradas |
| AwesomeAPI | 176 ms | Cotação positiva de USD para BRL |
| Nuuvem, HTML | 749 ms | O título apareceu no HTML. A extração do preço exige outra verificação. |

## Por que o preço pode ficar igual

O painel consultou a Steam às 13h27 e reaproveitou a coleta durante a verificação. Às 15h13, a consulta direta ainda mostrava Cyberpunk 2077 por R$ 59,97 e Elden Ring por R$ 178,42. A coleta em lote tem validade de duas horas. O servidor compartilha consultas simultâneas e respeita um `Retry-After` maior em caso de 429. Quando a loja não fornece uma cotação válida, a tela distingue a última cotação e a referência do catálogo. Uma nova consulta depende de acesso após a expiração.

A busca do CheapShark ficou a 79 ms do limite de 3.500 ms usado no [adaptador](../../../../lib/prices/adapters/cheapshark.ts). Uma consulta lenta pode deixar a comparação incompleta. Mesmo com HTTP 200, o resultado de Cyberpunk 2077 não incluía GMG ou GamersGate. As duas lojas compartilham o mesmo pedido enquanto ele está em andamento.

## Limite local de autenticação

Durante a regressão repetida no servidor de QA, o [cadastro local devolveu HTTP 429](antes/cadastro-429.png) na preparação do teste CON-01. A conta usa um endereço aleatório no domínio reservado `example.invalid`. A [regra do servidor](../../../../lib/rate-limit.ts) permite cinco tentativas por IP identificado em uma janela de 15 minutos. [Cadastro](../../../../app/api/auth/register/route.ts) e [login](../../../../lib/auth.ts) consultam essa proteção. A contagem fica na memória do processo. Quando a mensagem aparecer em uso normal, aguarde a janela indicada. A regra permaneceu ativa nas execuções.

## Repetição controlada

Com a prévia local em 127.0.0.1 na porta 3100, execute uma vez `node scripts/check-api-usage.mjs`. A sonda consulta serviços reais, espera até dez segundos por chamada e interrompe as chamadas seguintes ao mesmo host depois de 403 ou 429. O acesso ao painel também pode causar uma coleta se o cache tiver expirado. Não use em loop. A saída não contém chaves nem corpos brutos de resposta.

A medição não inclui a cota da RAWG, a entrega pelo Resend, o consumo do Codex ou a cobrança das contas. O ambiente de QA mantém o envio de e-mails desligado. O GameHunter está em desenvolvimento e não realiza transações bancárias reais.
