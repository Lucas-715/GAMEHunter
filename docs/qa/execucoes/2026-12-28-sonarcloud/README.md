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
