import stringSimilarity from 'string-similarity';

function titleKey(title: string): string {
  return title.toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const edition = / (standard edition|premium edition|deluxe edition|ultimate edition|game of the year edition|goty edition|goty|director s cut|directors cut|remastered|remake|pc|steam|epic|gog)$/;

export function normalizeTitle(title: string): string {
  let key = titleKey(title);
  while (edition.test(key)) key = key.replace(edition, '');
  return key;
}

// Uma semelhança alta no nome da série não identifica a sequência ou o tipo de produto.
function variant(key: string): string {
  const numbers = key.match(/\b(?:\d+|i{1,3}|iv|v|vi{1,3}|ix|x)\b/g) ?? [];
  const extras = key.match(/\b(?:demo|soundtrack|dlc|season pass|playtest|artbook|bundle)\b/g) ?? [];
  return [...numbers, ...extras].join(' ');
}

export function matchGameTitle(
  targetTitle: string,
  candidates: string[],
  threshold = 0.80,
): { bestMatch: string; rating: number } | null {
  const target = normalizeTitle(targetTitle);
  if (!target || !candidates?.length) return null;
  const exactKey = titleKey(targetTitle);
  const exact = candidates.find(title => titleKey(title) === exactKey);
  if (exact && threshold <= 1) return { bestMatch: exact, rating: 1 };

  const requiredVariant = variant(target);
  let best: { bestMatch: string; rating: number } | null = null;
  for (const title of candidates) {
    const key = normalizeTitle(title);
    if (!key || variant(key) !== requiredVariant) continue;
    const rating = stringSimilarity.compareTwoStrings(target, key);
    if (rating >= threshold && (!best || rating > best.rating)) best = { bestMatch: title, rating };
  }
  return best;
}
