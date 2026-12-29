# Matriz de integração das lojas

[Relatório do ciclo](README.md) · [Código dos 67 casos](../../../../cypress/e2e/integracao/lojas.cy.ts) · [Antes](antes.json) · [Depois](depois.json) · [Mensagens de falha](falhas.txt)

Cada ID identifica um teste do Cypress. As linhas com entradas diferentes que exercitam a mesma regra são casos parametrizados. As colunas comparam duas execuções da mesma especificação. Os três controles que já passavam ajudam a detectar regressões.

## Steam

A resposta de busca mistura um item inválido e um jogo de R$ 19,99. A verificação exige que a oferta válida permaneça intacta. A consulta por ID verifica preço final em centavos e respeita a indicação de jogo gratuito.

| Caso | Comportamento esperado | Antes | Depois |
| --- | --- | --- | --- |
| CT-018 | Preserva a oferta vizinha quando recebe linha nula | Falhou | Passou |
| CT-019 | Preserva a oferta vizinha quando recebe AppID ausente | Falhou | Passou |
| CT-020 | Preserva a oferta vizinha quando recebe AppID não numérico | Falhou | Passou |
| CT-021 | Preserva a oferta vizinha quando recebe nome em branco | Falhou | Passou |
| CT-022 | Preserva a oferta vizinha quando recebe nome fora do tipo texto | Falhou | Passou |
| CT-023 | Preserva a oferta vizinha quando recebe centavos negativos | Falhou | Passou |
| CT-024 | Preserva a oferta vizinha quando recebe valor final fracionário em centavos | Falhou | Passou |
| CT-025 | Preserva a oferta vizinha quando recebe preço explícito em outra moeda | Falhou | Passou |
| CT-026 | Recusa detalhes com valor final negativo | Falhou | Passou |
| CT-027 | Recusa detalhes com meio centavo no total | Falhou | Passou |
| CT-028 | Recusa detalhes com moeda diferente de BRL | Falhou | Passou |
| CT-029 | Recusa detalhes com total acima da precisão inteira | Falhou | Passou |
| CT-030 | Não consulta o catálogo para uma busca em branco | Falhou | Passou |
| CT-031 | Mantém a gratuidade declarada mesmo sem price_overview | Passou | Passou |
| CT-032 | Preserva caracteres especiais e a região brasileira na consulta | Passou | Passou |

## GOG

Os testes conferem a lista filtrada, o preço, o ID e a URL. Quando o ID 42 é solicitado, uma oferta de outro ID não pode ocupar o lugar do jogo de R$ 19,99.

| Caso | Comportamento esperado | Antes | Depois |
| --- | --- | --- | --- |
| CT-033 | Isola produto nulo sem perder o produto válido | Falhou | Passou |
| CT-034 | Isola produto sem ID sem perder o produto válido | Falhou | Passou |
| CT-035 | Isola identificador em branco sem perder o produto válido | Falhou | Passou |
| CT-036 | Isola título ausente sem perder o produto válido | Falhou | Passou |
| CT-037 | Isola nome vazio sem perder o produto válido | Falhou | Passou |
| CT-038 | Isola preço com texto residual sem perder o produto válido | Falhou | Passou |
| CT-039 | Isola separador decimal ambíguo sem perder o produto válido | Falhou | Passou |
| CT-040 | Isola cotação de outra moeda sem perder o produto válido | Falhou | Passou |
| CT-041 | Rejeita texto sem valor na consulta por identificador | Falhou | Passou |
| CT-042 | Rejeita preço infinito na consulta por identificador | Falhou | Passou |
| CT-043 | Rejeita lista no lugar do preço na consulta por identificador | Falhou | Passou |
| CT-044 | Rejeita preço truncável na consulta por identificador | Falhou | Passou |
| CT-045 | Rejeita moeda estrangeira na consulta por identificador | Falhou | Passou |
| CT-046 | Localiza o ID solicitado mesmo que outro jogo venha antes | Falhou | Passou |
| CT-047 | Não atribui o preço de outro ID ao jogo solicitado | Falhou | Passou |
| CT-048 | Remove espaços do ID e constrói um link quando a loja o omite | Falhou | Passou |

## CheapShark, Green Man Gaming e GamersGate

A simulação distingue pesquisa, detalhes e câmbio. A taxa é de R$ 5,00 por dólar. Os testes verificam a interrupção de consultas indevidas, a seleção do menor preço da loja e o código contido no link.

| Caso | Comportamento esperado | Antes | Depois |
| --- | --- | --- | --- |
| CT-049 | Interrompe a busca ao receber HTTP 429 mesmo com JSON preenchido | Falhou | Passou |
| CT-050 | Descarta uma página de detalhes com HTTP 503 | Falhou | Passou |
| CT-051 | Evita chamadas para identificador vazio | Falhou | Passou |
| CT-052 | Normaliza espaços antes de pesquisar um jogo | Falhou | Passou |
| CT-053 | Não requisita detalhes sem gameID | Falhou | Passou |
| CT-054 | Descarta ID malformado sem criar parâmetros adicionais | Falhou | Passou |
| CT-055 | Pula uma linha nula e aceita o ID da próxima correspondência | Falhou | Passou |
| CT-056 | Prefere a correspondência exata sobre o primeiro resultado | Falhou | Passou |
| CT-057 | Não consulta detalhes de título sem correspondência | Falhou | Passou |
| CT-058 | Não publica preço negativo na Green Man Gaming | Falhou | Passou |
| CT-059 | Não publica valor com sufixo na Green Man Gaming | Falhou | Passou |
| CT-060 | Não publica preço não finito na Green Man Gaming | Falhou | Passou |
| CT-061 | Não publica preço em lista na Green Man Gaming | Falhou | Passou |
| CT-062 | Não publica oferta sem código de redirecionamento na Green Man Gaming | Falhou | Passou |
| CT-063 | Não publica código de oferta em branco na Green Man Gaming | Falhou | Passou |
| CT-064 | Recupera a oferta GamersGate depois de uma linha nula | Falhou | Passou |
| CT-065 | Pula o primeiro preço inválido da própria loja | Falhou | Passou |
| CT-066 | Seleciona a oferta mais barata sem misturar lojas | Falhou | Passou |
| CT-067 | Mantém o código com sinais reservados em um único parâmetro | Falhou | Passou |
| CT-068 | Evita dupla codificação na URL de uma oferta já escapada | Passou | Passou |

## Identidade do jogo

Os adaptadores de Steam e GOG recebem títulos incompletos ou ambíguos. A cotação deve identificar o jogo solicitado. Se os resultados forem incompatíveis, a função retorna null.

| Caso | Comportamento esperado | Antes | Depois |
| --- | --- | --- | --- |
| CT-069 | Impede cotar “Caminhos do Sul” no lugar de “Luz do Norte” | Falhou | Passou |
| CT-070 | Impede cotar “Aventura Espacial 3” no lugar de “Aventura Espacial 2” | Falhou | Passou |
| CT-071 | Impede cotar “Aventura Espacial 2” no lugar de “Aventura Espacial” | Falhou | Passou |
| CT-072 | Impede cotar “Aventura Espacial” no lugar de “Aventura Espacial 2” | Falhou | Passou |
| CT-073 | Impede cotar “Aventura Espacial III” no lugar de “Aventura Espacial II” | Falhou | Passou |
| CT-074 | Impede cotar “Luz do Norte Demo” no lugar de “Luz do Norte” | Falhou | Passou |
| CT-075 | Impede cotar “Luz do Norte Soundtrack” no lugar de “Luz do Norte” | Falhou | Passou |
| CT-076 | Impede cotar “Luz do Norte DLC” no lugar de “Luz do Norte” | Falhou | Passou |
| CT-077 | Impede cotar “Luz do Norte Season Pass” no lugar de “Luz do Norte” | Falhou | Passou |
| CT-078 | Impede cotar “Luz do Norte Playtest” no lugar de “Luz do Norte” | Falhou | Passou |
| CT-079 | Impede cotar “Luz do Norte Artbook” no lugar de “Luz do Norte” | Falhou | Passou |
| CT-080 | Impede cotar “Luz do Norte Bundle” no lugar de “Luz do Norte” | Falhou | Passou |
| CT-081 | Não troca a edição exata pela primeira edição encontrada | Falhou | Passou |
| CT-082 | Preserva acentos na identificação do jogo e no link escolhido | Falhou | Passou |
| CT-083 | Recusa um título GOG incompatível mesmo com preço válido | Falhou | Passou |
| CT-084 | Prioriza o título correto entre nomes em alfabetos não latinos | Falhou | Passou |
