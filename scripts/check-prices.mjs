// Diagnóstico opcional. Lê o servidor local e faz uma consulta pública à Steam.
// Não autentica, não dispara o cron, não contorna limites e não repete falhas.
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:3100/api/games';
const sample = '1091500';
const checks = [];
async function get(url) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'GameHunter/1.0' },
    signal: AbortSignal.timeout(20000),
  });
  checks.push({ method: 'GET', url, status: response.status });
  if (!response.ok) throw new Error('HTTP ' + response.status + ' em ' + url);
  return response.json();
}

const panel = await get(base + '/dashboard');
const games = panel.games.filter(game => /^\d+$/.test(game.steamAppId));
assert.ok(games.length > 0, 'Nenhum AppID para comparar');
const steam = await get('https://store.steampowered.com/api/appdetails?appids=' +
  games.map(game => game.steamAppId).join(',') + '&cc=br&filters=price_overview');
const rows = games.map(game => {
  const quote = steam[game.steamAppId]?.data?.price_overview;
  const api = quote?.currency === 'BRL' && Number.isSafeInteger(quote.final) ? quote.final / 100 : null;
  const listed = game.stores.find(store => store.id === 'steam')?.price ?? null;
  return { id: game.steamAppId, name: game.name, api, listed, source: game.priceSource,
    at: game.priceCheckedAt, match: api !== null && listed === api && game.priceSource === 'live' };
});
const search = await get(base + '/search?q=Cyberpunk%202077');
const detail = await get(base + '/' + sample);
function summarize(game) {
  assert.equal(game?.steamAppId, sample);
  return { source: game.priceSource, offers: game.stores.map(({ name, price }) => ({ name, price })) };
}
const result = {
  at: new Date().toISOString(), checks, rows,
  search: summarize(search.games.find(game => game.steamAppId === sample)),
  detail: summarize(detail.game),
};
console.log(JSON.stringify(result, null, 2));
if (rows.some(row => !row.match)) {
  console.error('Há diferenças ou cotações indisponíveis. Confira moeda, origem e horário do cache.');
  process.exitCode = 1;
}
