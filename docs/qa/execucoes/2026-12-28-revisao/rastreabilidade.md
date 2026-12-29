# Rastreabilidade da revisão de 28/12

Os 77 identificadores vêm da [exportação da master](../2026-12-28-sonarcloud/antes/analise.json). Conferimos cada linha de origem nos intervalos removidos ou substituídos de `git diff -U0 28dd70c f3cb37c`. As 77 linhas constam na diferença. A coluna da direita leva ao arquivo revisado ou ao componente que passou a implementar o comportamento.

A mudança de uma linha só prova que ela foi tocada. O [resultado do SonarCloud](pr-depois.json) avalia o código novo do PR. Os itens originais ficam vinculados à análise da master até outra análise dessa branch.

## S2068 · 2

O usuário da sessão é criado sem preencher uma senha fictícia.

| ID original | Arquivo e linha na master | Revisão |
| --- | --- | --- |
| `AaK9vjVz8F3M-064r1nt` | [app/api/alerts/route.ts:14](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/api/alerts/route.ts#L14) | [account-records.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/account-records.ts) |
| `AaK9vjVx8F3M-064r1ns` | [app/api/wishlist/route.ts:14](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/api/wishlist/route.ts#L14) | [account-records.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/account-records.ts) |

## S2245 · 4

A simulação usa UUID e a carga de exemplos tem valores determinísticos.

| ID original | Arquivo e linha na master | Revisão |
| --- | --- | --- |
| `AaK9vjWO8F3M-064r1oV` | [components/CartModal.tsx:54](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L54) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWO8F3M-064r1oW` | [components/CartModal.tsx:132](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L132) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWV8F3M-064r1op` | [prisma/seed.ts:119](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/prisma/seed.ts#L119) | [seed.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/prisma/seed.ts) |
| `AaK9vjWV8F3M-064r1oq` | [prisma/seed.ts:138](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/prisma/seed.ts#L138) | [seed.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/prisma/seed.ts) |

## S5148 · 1

O link externo isola a janela de origem com `noopener,noreferrer`.

| ID original | Arquivo e linha na master | Revisão |
| --- | --- | --- |
| `AaK9vjV38F3M-064r1nx` | [app/page.tsx:282](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/page.tsx#L282) | [page.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/page.tsx) |

## S9383 · 9

As operações assíncronas tratam erros ou foram removidas na reestruturação.

| ID original | Arquivo e linha na master | Revisão |
| --- | --- | --- |
| `AaK9vjWW8F3M-064r1os` | [scratch/cheapshark.js:16](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/scratch/cheapshark.js#L16) | [cheapshark.js](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/scratch/cheapshark.js) |
| `AaK9vjV68F3M-064r1nz` | [app/game/\[id\]/page.tsx:43](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/game/%5Bid%5D/page.tsx#L43) | [page.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/game/%5Bid%5D/page.tsx) |
| `AaK9vjV38F3M-064r1nv` | [app/page.tsx:130](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/page.tsx#L130) | [page.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/page.tsx) |
| `AaK9vjV38F3M-064r1nw` | [app/page.tsx:192](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/page.tsx#L192) | [page.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/page.tsx) |
| `AaK9vjV58F3M-064r1ny` | [app/wishlist/page.tsx:68](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/wishlist/page.tsx#L68) | [page.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/wishlist/page.tsx) |
| `AaK9vjWO8F3M-064r1oX` | [components/CartModal.tsx:165](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L165) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWO8F3M-064r1oY` | [components/CartModal.tsx:171](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L171) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjV_8F3M-064r1n3` | [components/GamificationWidget.tsx:241](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/GamificationWidget.tsx#L241) | [GamificationWidget.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/GamificationWidget.tsx) |
| `AaK9vjWU8F3M-064r1oo` | [scripts/test-dashboard.ts:21](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/scripts/test-dashboard.ts#L21) | [test-dashboard.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/scripts/test-dashboard.ts) |

## S6853 · 22

Os campos têm rótulos, os grupos têm legenda e a seleção usa controles nativos.

| ID original | Arquivo e linha na master | Revisão |
| --- | --- | --- |
| `AaK9vjV78F3M-064r1n0` | [app/contact/page.tsx:108](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/contact/page.tsx#L108) | [page.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/contact/page.tsx) |
| `AaK9vjV78F3M-064r1n1` | [app/contact/page.tsx:119](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/contact/page.tsx#L119) | [page.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/contact/page.tsx) |
| `AaK9vjV78F3M-064r1n2` | [app/contact/page.tsx:130](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/contact/page.tsx#L130) | [page.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/contact/page.tsx) |
| `AaK9vjWO8F3M-064r1oa` | [components/CartModal.tsx:350](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L350) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWO8F3M-064r1ob` | [components/CartModal.tsx:365](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L365) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWO8F3M-064r1oc` | [components/CartModal.tsx:426](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L426) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWO8F3M-064r1od` | [components/CartModal.tsx:439](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L439) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWO8F3M-064r1oe` | [components/CartModal.tsx:451](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L451) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWO8F3M-064r1of` | [components/CartModal.tsx:463](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L463) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWO8F3M-064r1og` | [components/CartModal.tsx:472](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L472) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjWJ8F3M-064r1oR` | [components/NewAlertModal.tsx:310](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L310) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWJ8F3M-064r1oT` | [components/NewAlertModal.tsx:364](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L364) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWC8F3M-064r1n9` | [components/ProfileModal.tsx:131](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L131) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWC8F3M-064r1n-` | [components/ProfileModal.tsx:143](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L143) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWC8F3M-064r1n_` | [components/ProfileModal.tsx:154](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L154) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWC8F3M-064r1oB` | [components/ProfileModal.tsx:310](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L310) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWC8F3M-064r1oC` | [components/ProfileModal.tsx:323](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L323) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWC8F3M-064r1oD` | [components/ProfileModal.tsx:352](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L352) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWC8F3M-064r1oE` | [components/ProfileModal.tsx:365](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L365) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWC8F3M-064r1oF` | [components/ProfileModal.tsx:378](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L378) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWQ8F3M-064r1oj` | [components/SteamImportModal.tsx:146](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/SteamImportModal.tsx#L146) | [SteamImportModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/SteamImportModal.tsx) |
| `AaK9vjWQ8F3M-064r1ol` | [components/SteamImportModal.tsx:160](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/SteamImportModal.tsx#L160) | [SteamImportModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/SteamImportModal.tsx) |

## S6848 · 15

Ações ficam em botões e diálogos com suporte ao teclado.

| ID original | Arquivo e linha na master | Revisão |
| --- | --- | --- |
| `AaK9vjWA8F3M-064r1n6` | [components/AuthModal.tsx:77](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/AuthModal.tsx#L77) | [AuthModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/AuthModal.tsx) |
| `AaK9vjWA8F3M-064r1n7` | [components/AuthModal.tsx:78](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/AuthModal.tsx#L78) | [AuthModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/AuthModal.tsx) |
| `AaK9vjWO8F3M-064r1oZ` | [components/CartModal.tsx:180](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/CartModal.tsx#L180) | [CartModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/CartModal.tsx) |
| `AaK9vjV_8F3M-064r1n4` | [components/GamificationWidget.tsx:264](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/GamificationWidget.tsx#L264) | [GamificationWidget.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/GamificationWidget.tsx) |
| `AaK9vjV_8F3M-064r1n5` | [components/GamificationWidget.tsx:388](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/GamificationWidget.tsx#L388) | [GamificationWidget.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/GamificationWidget.tsx) |
| `AaK9vjWK8F3M-064r1oU` | [components/Navbar.tsx:56](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/Navbar.tsx#L56) | [Navbar.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/Navbar.tsx) |
| `AaK9vjWJ8F3M-064r1oN` | [components/NewAlertModal.tsx:176](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L176) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWJ8F3M-064r1oQ` | [components/NewAlertModal.tsx:252](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L252) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWG8F3M-064r1oK` | [components/NotificationModal.tsx:27](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NotificationModal.tsx#L27) | [NotificationModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NotificationModal.tsx) |
| `AaK9vjWC8F3M-064r1n8` | [components/ProfileModal.tsx:108](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L108) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWC8F3M-064r1oA` | [components/ProfileModal.tsx:229](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/ProfileModal.tsx#L229) | [ProfileModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/ProfileModal.tsx) |
| `AaK9vjWF8F3M-064r1oJ` | [components/SavingsModal.tsx:51](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/SavingsModal.tsx#L51) | [SavingsModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/SavingsModal.tsx) |
| `AaK9vjWR8F3M-064r1on` | [components/SearchResultsView.tsx:192](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/SearchResultsView.tsx#L192) | [SearchResultsView.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/SearchResultsView.tsx) |
| `AaK9vjWQ8F3M-064r1oi` | [components/SteamImportModal.tsx:113](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/SteamImportModal.tsx#L113) | [SteamImportModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/SteamImportModal.tsx) |
| `AaK9vjWQ8F3M-064r1om` | [components/SteamImportModal.tsx:221](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/SteamImportModal.tsx#L221) | [SteamImportModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/SteamImportModal.tsx) |

## S7773 · 20

As conversões usam `Number` ou saíram junto com o cálculo antigo.

| ID original | Arquivo e linha na master | Revisão |
| --- | --- | --- |
| `AaK9vjV08F3M-064r1nu` | [app/api/admin/sync-catalog/route.ts:37](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/app/api/admin/sync-catalog/route.ts#L37) | [route.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/app/api/admin/sync-catalog/route.ts) |
| `AaK9vjWJ8F3M-064r1oL` | [components/NewAlertModal.tsx:105](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L105) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWJ8F3M-064r1oM` | [components/NewAlertModal.tsx:106](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L106) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWJ8F3M-064r1oO` | [components/NewAlertModal.tsx:218](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L218) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWQ8F3M-064r1oh` | [components/SteamImportModal.tsx:80](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/SteamImportModal.tsx#L80) | [SteamImportModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/SteamImportModal.tsx) |
| `AaK9vjWE8F3M-064r1oG` | [components/WishlistAlertsView.tsx:106](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/WishlistAlertsView.tsx#L106) | [WishlistAlertsView.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/WishlistAlertsView.tsx) |
| `AaK9vjWE8F3M-064r1oH` | [components/WishlistAlertsView.tsx:107](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/WishlistAlertsView.tsx#L107) | [WishlistAlertsView.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/WishlistAlertsView.tsx) |
| `AaK9vjVw8F3M-064r1np` | [lib/currency.ts:15](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/currency.ts#L15) | [currency.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/currency.ts) |
| `AaK9vjVw8F3M-064r1nq` | [lib/currency.ts:16](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/currency.ts#L16) | [currency.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/currency.ts) |
| `AaK9vjVw8F3M-064r1nr` | [lib/currency.ts:36](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/currency.ts#L36) | [currency.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/currency.ts) |
| `AaK9vjVr8F3M-064r1ni` | [lib/prices/adapters/gamersgate.ts:37](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/prices/adapters/gamersgate.ts#L37) | [gamersgate.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/prices/adapters/gamersgate.ts) |
| `AaK9vjVr8F3M-064r1nj` | [lib/prices/adapters/gamersgate.ts:38](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/prices/adapters/gamersgate.ts#L38) | [gamersgate.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/prices/adapters/gamersgate.ts) |
| `AaK9vjVr8F3M-064r1nk` | [lib/prices/adapters/gog.ts:29](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/prices/adapters/gog.ts#L29) | [gog.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/prices/adapters/gog.ts) |
| `AaK9vjVs8F3M-064r1nl` | [lib/prices/adapters/gog.ts:73](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/prices/adapters/gog.ts#L73) | [gog.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/prices/adapters/gog.ts) |
| `AaK9vjUr8F3M-064r1ng` | [lib/prices/adapters/greenmangaming.ts:38](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/prices/adapters/greenmangaming.ts#L38) | [greenmangaming.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/prices/adapters/greenmangaming.ts) |
| `AaK9vjUr8F3M-064r1nh` | [lib/prices/adapters/greenmangaming.ts:39](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/prices/adapters/greenmangaming.ts#L39) | [greenmangaming.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/prices/adapters/greenmangaming.ts) |
| `AaK9vjVt8F3M-064r1nm` | [lib/prices/price-aggregator.ts:81](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/prices/price-aggregator.ts#L81) | [price-aggregator.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/prices/price-aggregator.ts) |
| `AaK9vjVu8F3M-064r1nn` | [lib/scrapers/nuuvem.ts:52](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/scrapers/nuuvem.ts#L52) | [nuuvem.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/scrapers/nuuvem.ts) |
| `AaK9vjVu8F3M-064r1no` | [lib/scrapers/nuuvem.ts:54](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/lib/scrapers/nuuvem.ts#L54) | [nuuvem.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/lib/scrapers/nuuvem.ts) |
| `AaK9vjWV8F3M-064r1or` | [prisma/seed.ts:143](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/prisma/seed.ts#L143) | [seed.ts](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/prisma/seed.ts) |

## S9379 · 4

Os campos deixaram de tomar o foco na abertura.

| ID original | Arquivo e linha na master | Revisão |
| --- | --- | --- |
| `AaK9vjWJ8F3M-064r1oP` | [components/NewAlertModal.tsx:232](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L232) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWJ8F3M-064r1oS` | [components/NewAlertModal.tsx:324](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/NewAlertModal.tsx#L324) | [NewAlertModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/NewAlertModal.tsx) |
| `AaK9vjWQ8F3M-064r1ok` | [components/SteamImportModal.tsx:155](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/SteamImportModal.tsx#L155) | [SteamImportModal.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/SteamImportModal.tsx) |
| `AaK9vjWE8F3M-064r1oI` | [components/WishlistAlertsView.tsx:273](https://github.com/Lucas-715/GAMEHunter/blob/28dd70c/components/WishlistAlertsView.tsx#L273) | [WishlistAlertsView.tsx](https://github.com/Lucas-715/GAMEHunter/blob/f3cb37c/components/WishlistAlertsView.tsx) |
