// Amostra pontual de leitura. Sem chaves, cron, repetição ou teste de carga.
const checks = [];
const blocked = new Set();
async function probe(service, url, inspect, type = 'json') {
  const {host} = new URL(url);
  if (blocked.has(host)) return;
  const entry = {service, host, at: new Date().toISOString()};
  checks.push(entry);
  const start = Date.now();
  try {
    const res = await fetch(url, {headers: {Accept: type === 'json' ? 'application/json' : 'text/html', 'User-Agent': 'GameHunter/1.0'},
      signal: AbortSignal.timeout(10000)});
    entry.status = res.status;
    entry.limits = Object.fromEntries([...res.headers].filter(([name]) => /^(retry-after|(?:x-)?rate-?limit(?:-.*)?)$/i.test(name)));
    if (res.status === 429 || res.status === 403) blocked.add(host);
    if (!res.ok) { await res.body?.cancel(); return; }
    const data = type === 'json' ? await res.json() : await res.text();
    entry.sample = inspect(data);
    return data;
  } catch (error) {
    entry.error = error.cause?.code ?? error.name;
  } finally { entry.ms = Date.now() - start; }
}

const title = 'Cyberpunk%202077';
const games = await probe('Painel local', 'http://127.0.0.1:3100/api/games/dashboard',
  data => data.games.map(g => ({name:g.name, appId:g.steamAppId, source:g.priceSource, checked:g.priceCheckedAt,
    steamBRL:g.stores.find(s => s.id==='steam')?.price ?? null})));
const ids = [...new Set((games?.games ?? []).map(g=>g.steamAppId).filter(id=>/^\d+$/.test(id)))].slice(0,14);
if (!ids.length) ids.push('1091500');
await probe('Steam · lote', 'https://store.steampowered.com/api/appdetails?appids='+ids.join(',')+'&cc=br&filters=price_overview',
  data => ids.map(id => {
    const q=data[id]?.data?.price_overview;
    return {appId:id,steamBRL:q?.currency==='BRL' && Number.isInteger(q.final) ? q.final/100 : null};
  }));
await probe('Steam · busca', 'https://store.steampowered.com/api/storesearch/?term='+title+'&l=portuguese&cc=BR', data => ({results:data.items?.length}));
await probe('GOG', 'https://catalog.gog.com/v1/catalog?query=like%3A'+title+'&limit=5&countryCode=BR&currencyCode=BRL&locale=en-US',data=>({results:data.products?.length}));
const shark='https://www.cheapshark.com/api/1.0/games?';
const hits=await probe('CheapShark · busca',shark+'title='+title+'&limit=3',data=>({results:data.length}));
const id=Array.isArray(hits) && hits.find(h=>h.external?.toLowerCase()==='cyberpunk 2077')?.gameID;
if (id && /^\d+$/.test(id)) await probe('CheapShark · lojas',shark+'id='+id,data=>({
  offers:data.deals?.length, gmg:data.deals?.some(d=>String(d.storeID)==='3'), gamersgate:data.deals?.some(d=>String(d.storeID)==='2')
}));
await probe('AwesomeAPI', 'https://economia.awesomeapi.com.br/last/USD-BRL',data=>({hasRate:Number(data.USDBRL?.bid)>0}));
await probe('Nuuvem · HTML', 'https://www.nuuvem.com/br-pt/catalog/search/'+title,body=>({titlePresent:/cyberpunk/i.test(body)}),'html');
console.log(JSON.stringify({checks},null,2));
